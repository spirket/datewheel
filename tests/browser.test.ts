import { chromium } from "@playwright/test";
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
test("React and Vue browser interactions", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 980, height: 850 },
    });
    page.setDefaultTimeout(3000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("preview.html").href);
    const select = async (id: string, v: string) => {
      await page.selectOption("#" + id, v);
      await page.evaluate(
        () =>
          new Promise<void>((ok) =>
            requestAnimationFrame(() => requestAnimationFrame(() => ok())),
          ),
      );
    };
    await select("calendar", "persian");
    await select("locale", "fa");
    await page.screenshot({ path: "preview.png" });
    for (const framework of ["react", "vue"]) {
      const host = page.locator("#" + framework);
      const out = page.locator("#" + framework + "-out");
      assert.equal(await host.locator(".sdw-panel").getAttribute("dir"), "rtl");
      assert.equal(
        await host.locator("[data-key=year]").getAttribute("aria-valuenow"),
        "1404",
      );
      await host.locator("[data-key=day]").press("ArrowDown");
      assert.equal(
        await host.locator("[data-key=day]").getAttribute("aria-valuenow"),
        "31",
      );
      await host.locator("[data-key=day]").press("ArrowUp");
      await host.locator("[data-key=day]").press("ArrowUp");
      await host.locator(".sdw-confirm").click();
      assert.equal(await out.textContent(), "2025-03-22");
      await host.locator(".sdw-toggle").click();
      await host.locator("input").fill("1404-12-30");
      assert.ok(await host.locator(".sdw-confirm").isDisabled());
      await host.locator("input").fill("۱۴۰۳-۱۲-۳۰");
      await host.locator(".sdw-confirm").click();
      assert.equal(await out.textContent(), "2025-03-20");
    }
    for (const mode of [
      "date-range",
      "time-range",
      "datetime-range",
      "time",
      "datetime",
      "date",
    ]) {
      await select("mode", mode);
      for (const id of ["react", "vue"]) {
        const host = page.locator("#" + id);
        if (mode.endsWith("range"))
          await host.locator(".sdw-endpoint1").click();
        if (mode.startsWith("datetime"))
          await host.locator(".sdw-time").click();
        await host
          .locator(
            mode.startsWith("date-") || mode === "date"
              ? "[data-key=day]"
              : "[data-key=minute]",
          )
          .press("ArrowUp");
        await host.locator(".sdw-confirm").click();
        const output = await page.locator("#" + id + "-out").innerText();
        assert.equal(output.includes("→"), mode.endsWith("range"));
        assert.ok(
          output.endsWith(
            mode === "date"
              ? "03-22"
              : mode === "date-range"
                ? "03-24"
                : mode.endsWith("range")
                  ? "18:31"
                  : "09:01",
          ),
          output,
        );
      }
    }
    await select("calendar", "gregory");
    await select("locale", "en");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const day = page.locator("#react [data-key=day]");
    const bounds = await day.boundingBox();
    assert.ok(bounds);
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const initial = Number(await day.getAttribute("aria-valuenow"));
    await page.mouse.click(x, y + bounds.height / 5);
    assert.equal(Number(await day.getAttribute("aria-valuenow")), initial + 1);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - bounds.height / 5, { steps: 5 });
    await page.mouse.up();
    assert.equal(Number(await day.getAttribute("aria-valuenow")), initial + 2);
    await page.mouse.wheel(0, -100);
    await page.waitForFunction(
      (v) =>
        Number(
          document
            .querySelector("#react [data-key=day]")
            ?.getAttribute("aria-valuenow"),
        ) === v,
      initial + 1,
    );
    assert.equal(await page.locator("#dark,#accent,.sdw-switch").count(), 0);
    assert.equal(await day.getAttribute("aria-valuenow"), String(initial + 1));
    await day.press("Escape");
    assert.equal(await day.getAttribute("aria-valuenow"), "21");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.screenshot({ path: "mobile.png", fullPage: true });
    for (const calendar of [
      "gregory",
      "islamic-umalqura",
      "buddhist",
      "persian",
    ]) {
      await select("calendar", calendar);
      for (const locale of [
        "en",
        "fa",
        "ar",
        "de",
        "fr",
        "es",
        "tr",
        "zh",
        "ja",
        "th",
      ]) {
        await select("locale", locale);
        assert.equal(await page.locator(".sdw-spin").count(), 6);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
