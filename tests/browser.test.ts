import { chromium } from "@playwright/test";
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import type { Props } from "../dist/picker.js";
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

test("focus, limits and closing in dialogs, with the keyboard and the pointer", async () => {
  const { outputFiles } = await build({
    stdin: {
      contents: `export { mount } from "./dist/picker.js"; export * as extras from "./dist/extras.js"; export { calendarControls } from "./dist/controls.js";`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: "iife",
    globalName: "Datewheel",
    write: false,
  });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 700 },
    });
    page.setDefaultTimeout(3000);
    await page.setContent(
      '<!doctype html><dialog id="app"><div id="inner"></div></dialog><div id="host" style="margin-inline:300px"></div>',
    );
    await page.addStyleTag({ path: "src/lite.css" });
    await page.addStyleTag({
      content: readFileSync("src/style.css", "utf8").replace(/@import.*?;/, ""),
    });
    await page.addScriptTag({ content: outputFiles[0].text });
    const show = (
      options: Omit<Props, "icons" | "renderDay" | "controls">,
      id = "host",
      jump = false,
    ) =>
      page.evaluate(
        ([options, id, jump]) => {
          const { mount, extras, calendarControls } = (
            window as unknown as {
              Datewheel: typeof import("../dist/picker.js") & {
                extras: typeof import("../dist/extras.js");
              } & typeof import("../dist/controls.js");
            }
          ).Datewheel;
          const host = document.createElement("div");
          document.getElementById(id)!.replaceChildren(host);
          const controls = jump
            ? calendarControls({ quickJump: true })
            : undefined;
          mount(host, { ...options, controls }, extras);
        },
        [options, id, jump] as const,
      );
    const focused = () =>
      page.evaluate(
        () => (document.activeElement as HTMLElement).dataset.key ?? "none",
      );
    const value = "2025-03-10";
    const picker = page.locator("dialog.sdw-dialog[open]");

    // The arrow keys stop at a limit and keep the focus.
    await show({
      value,
      min: "2025-03-02",
      max: "2025-03-12",
      disabledDates: ["2025-03-12"],
      variant: "calendar",
    });
    await page.focus("[data-key=day10]");
    await page.keyboard.press("ArrowDown");
    assert.equal(await focused(), "day11");
    await page.keyboard.press("PageDown");
    assert.equal(await focused(), "day11");
    await page.keyboard.press("PageUp");
    assert.equal(await focused(), "day2");

    // The year field keeps the focus, or gives it to the next control.
    await show({ value, variant: "calendar" }, "host", true);
    await page.fill("[data-key=jumpYear]", "2027");
    await page.keyboard.press("Enter");
    assert.equal(await focused(), "jumpYear");
    await page.fill("[data-key=jumpYear]", "2028");
    await page.keyboard.press("Tab");
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLInputElement>("[data-key=jumpYear]")!
          .value === "2028" &&
        (document.activeElement as HTMLElement).dataset.key === "next",
    );
    await page.click(".sdw-toggle");
    await page.click(".sdw-toggle");
    assert.equal(await focused(), "toggle");

    // Selecting text to the outside keeps the picker open. A click there closes it.
    await show({ value, presentation: "popover" });
    await page.click(".sdw-trigger");
    await page.click(".sdw-toggle");
    await page.waitForTimeout(300);
    const field = (await page.locator(".sdw-input").boundingBox())!;
    await page.mouse.move(field.x + field.width / 2, field.y + 20);
    await page.mouse.down();
    await page.mouse.move(field.x + field.width + 100, field.y + 20, {
      steps: 4,
    });
    await page.mouse.up();
    assert.equal(await picker.count(), 1);
    await page.mouse.click(990, 690);
    assert.equal(await picker.count(), 0);

    // The next opening starts from the value again.
    await show({ value, variant: "calendar", presentation: "popover" });
    await page.click(".sdw-trigger");
    await page.click("[data-key=next]");
    await page.click(".sdw-confirm");
    await page.click(".sdw-trigger");
    assert.equal(
      await page.locator(".sdw-nav strong").innerText(),
      "March 2025",
    );
    await page.keyboard.press("Escape");

    // A right-to-left popover opens from the right edge of its button.
    await page.evaluate(() => (document.body.dir = "rtl"));
    await show({ value, locale: "fa", presentation: "popover" });
    await page.click(".sdw-trigger");
    await page.waitForTimeout(300);
    const edges = await page.evaluate(() =>
      [".sdw-trigger", ".sdw-dialog"].map(
        (s) => document.querySelector(s)!.getBoundingClientRect().right,
      ),
    );
    assert.ok(Math.abs(edges[0] - edges[1]) < 1, edges.join());
    await page.keyboard.press("Escape");

    // Escape closes the picker and leaves the dialog of the application open.
    await page.evaluate(() =>
      document.querySelector<HTMLDialogElement>("#app")!.showModal(),
    );
    await show({ value, presentation: "popover" }, "inner");
    await page.click("#inner .sdw-trigger");
    await page.keyboard.press("Escape");
    assert.equal(await picker.count(), 0);
    assert.equal(await page.locator("#app[open]").count(), 1);
  } finally {
    await browser.close();
  }
});
