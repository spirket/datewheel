import { chromium, expect } from "@playwright/test";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
test("site, calendar navigation, range, modal surfaces and touch", async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage({
      hasTouch: true,
      viewport: { width: 1360, height: 850 },
    });
    page.setDefaultTimeout(2500);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("site-dist/index.html").href);
    const choose = (label: string, value: string) =>
      label === "Framework" || label === "View"
        ? page.getByRole("radio", { name: value, exact: true }).check()
        : page.getByLabel(label, { exact: true }).first().selectOption(value);
    const host = page.locator("#mount");
    await host.locator(".sdw-cell").first().waitFor();
    await page.screenshot({ path: "site-dist/desktop.png" });
    await page.locator("#play").scrollIntoViewIfNeeded();
    await page.screenshot({ path: "site-dist/play.png" });
    await choose("Mode", "time");
    await expect(page.locator("#picker-views")).toBeHidden();
    await expect(page.getByLabel("Clock", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Output zone")).toBeHidden();
    await choose("Mode", "datetime");
    await expect(page.getByLabel("Output zone")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Calendar" })).toBeChecked();
    await page.locator("#reset").click();
    await expect(page.getByLabel("Mode", { exact: true })).toHaveValue(
      "date-range",
    );
    for (const framework of ["React", "Vue"]) {
      await choose("Framework", framework);
      await choose("Mode", "date-range");
      await expect(
        page.locator(".sdw-switch, [aria-label=Theme], [aria-label=Accent]"),
      ).toHaveCount(0);
      await choose("Presentation", "inline");
      await choose("Display calendar", "gregory");
      await page.locator("#jump").check();
      await page.locator("#presets").check();
      await expect(host.locator(".sdw-grid")).toHaveCount(1);
      await host.locator("select").selectOption({ index: 11 });
      await expect(host.locator(".sdw-days")).toHaveAttribute(
        "aria-label",
        "December 2026",
      );
      const year = host.locator('[data-key="jumpYear"]');
      await year.fill("2030");
      await year.press("Enter");
      await host.locator('[data-key="next"]').click();
      await expect(host.locator(".sdw-days")).toHaveAttribute(
        "aria-label",
        "January 2031",
      );
      await host.locator('[data-key="prev"]').click();
      await expect(host.locator(".sdw-days")).toHaveAttribute(
        "aria-label",
        "December 2030",
      );
      await expect(host.locator(".sdw-grid")).toHaveCount(1);
      await host.getByText("Last 7 days").click();
      await expect(host.locator(".sdw-length")).toHaveText("7 days");
      await expect(page.locator("#snippet")).toContainText("calendarControls(");
      await page.locator("#reset").click();
      await choose("Framework", framework);
      await choose("Locale", "auto");
      await choose("Display calendar", "persian");
      const panel = host.locator(".sdw-panel");
      await expect(panel).toHaveAttribute("lang", "fa");
      await expect(panel).toHaveAttribute("dir", "rtl");
      await expect(page.locator("#snippet")).toContainText('"locale": "fa"');
      await expect(
        page.getByLabel("Output calendar", { exact: true }),
      ).toHaveValue("gregory");
      await choose("Locale", "en");
      await expect(panel).toHaveAttribute("dir", "ltr");
      await choose("Display calendar", "gregory");
      await choose("Display calendar", "persian");
      await expect(panel).toHaveAttribute("lang", "en");
      await choose("Locale", "auto");
      await choose("Direction", "ltr");
      await expect(panel).toHaveAttribute("dir", "ltr");
      await choose("Display calendar", "gregory");
      await expect(panel).toHaveAttribute("lang", "en");
      await choose("Direction", "rtl");
      const prev = host.locator("[data-key=prev]");
      const next = host.locator("[data-key=next]");
      await expect(prev).toHaveCSS("direction", "ltr");
      await expect(prev).toHaveText("›");
      await expect(next).toHaveText("‹");
      expect((await prev.boundingBox())!.x).toBeGreaterThan(
        (await next.boundingBox())!.x,
      );
      await choose("Direction", "auto");
      for (const mode of ["date", "datetime", "datetime-range", "date-range"]) {
        await choose("Mode", mode);
        for (const view of ["Wheel", "Calendar"]) {
          await choose("View", view);
          const target = view === "Wheel" ? "[data-key=day]" : ".sdw-grid";
          await expect(host.locator(target)).toBeVisible();
          await expect(page.locator("#snippet")).toContainText(
            '"variant": "' + view.toLowerCase() + '"',
          );
          if (mode.endsWith("range"))
            await expect(host.locator(".sdw-endpoint1")).toBeVisible();
          if (mode.startsWith("datetime")) {
            await host.locator(".sdw-time").click();
            await expect(host.locator("[data-key=hour]")).toBeVisible();
            await host.locator(".sdw-date").click();
          }
        }
      }
      await host.locator(".sdw-endpoint0").click();
      await host.locator("[data-key=day10]").tap();
      await host.locator("[data-key=day15]").tap();
      await host.locator(".sdw-confirm").tap();
      await expect(page.locator("#result")).toHaveText(
        '["2026-05-10","2026-05-15"]',
      );
      await host.locator("[data-key=next]").click();
      await expect(host.locator(".sdw-nav strong")).toContainText("June");
      await host.locator("[data-key=day10]").press("PageUp");
      await expect(host.locator(".sdw-nav strong")).toContainText("May");
      for (const kind of ["popover", "bottom-sheet", "responsive"]) {
        await choose("Presentation", kind);
        await host.locator(".sdw-trigger").tap();
        await expect(host.locator("dialog")).toBeVisible();
        await expect(host.locator("dialog")).toHaveAttribute(
          "data-sheet",
          String(kind === "bottom-sheet"),
        );
        await page.keyboard.press("Escape");
        await expect(host.locator("dialog")).toBeHidden();
        await expect(host.locator(".sdw-trigger")).toBeFocused();
      }
      await choose("View", "Wheel");
      await choose("Mode", "date");
      await page.setViewportSize({ width: 375, height: 790 });
      await host.locator(".sdw-trigger").tap();
      await expect(host.locator("dialog")).toHaveAttribute(
        "data-sheet",
        "true",
      );
      await expect(host.locator(".sdw-switch")).toHaveCount(0);
      await page.waitForTimeout(300);
      const day = host.locator("[data-key=day]");
      const before = Number(await day.getAttribute("aria-valuenow"));
      const bounds = (await day.boundingBox())!;
      const session = await page.context().newCDPSession(page);
      const x = bounds.x + bounds.width / 2,
        y = bounds.y + bounds.height / 2;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      for (let i = 1; i <= 5; i++)
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x, y: y - i * 10 }],
        });
      await page.waitForTimeout(110);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect(day).toHaveAttribute("aria-valuenow", String(before + 1));
      await host.locator(".sdw-confirm").tap();
      await expect(host.locator("dialog")).toBeHidden();
      await choose("Mode", "date-range");
      await choose("View", "Calendar");
      await choose("Locale", "fa");
      await choose("Display calendar", "persian");
      await host.locator(".sdw-trigger").tap();
      await expect(host.locator(".sdw-switch")).toHaveCount(0);
      await page.waitForTimeout(320);
      await page.screenshot({ path: "site-dist/sheet.png" });
      await page.keyboard.press("Escape");
      await choose("Locale", "en");
      await page.setViewportSize({ width: 1360, height: 850 });
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "site-dist/mobile.png" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    expect(errors).toEqual([]);
  } finally {
    await b.close();
  }
});
test("wheel bursts retain their target node and snap to the committed row", async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage();
    await page.goto(pathToFileURL("preview.html").href);
    for (const id of ["vue", "react"]) {
      const spin = page.locator("#" + id + " [data-key=day]");
      await spin.hover();
      const handle = await spin.elementHandle();
      for (let n = 0; n < 5; n++) await page.mouse.wheel(0, 100);
      await expect(spin).toHaveAttribute("aria-valuenow", "26");
      await expect(spin.locator(".sdw-active")).toHaveText("26");
      expect(await handle!.evaluate((node) => node.isConnected)).toBe(true);
      await page.locator("#" + id + " .sdw-confirm").click();
      await expect(page.locator("#" + id + "-out")).toHaveText("2025-03-26");
    }
  } finally {
    await b.close();
  }
});

test("mobile playground keeps date preferences across time-only modes", async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
    page.setDefaultTimeout(3000);
    await page.goto(pathToFileURL("site-dist/index.html").href + "#play");
    const mode = page.getByLabel("Mode", { exact: true });
    await expect(page.locator("#localization")).toBeHidden();
    await page.screenshot({ path: "site-dist/play-mobile.png" });
    await page.getByRole("radio", { name: "Wheel" }).tap();
    await expect(page.locator("#mount [data-key=day]")).toBeVisible();
    await mode.selectOption("time-range");
    await expect(page.locator("#picker-views")).toBeHidden();
    await mode.selectOption("datetime-range");
    await expect(page.getByRole("radio", { name: "Wheel" })).toBeChecked();
    await page.locator("#formats summary").tap();
    await page.getByLabel("Locale", { exact: true }).selectOption("fa");
    await expect(page.locator("#mount .sdw-panel")).toHaveAttribute(
      "dir",
      "rtl",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await page.getByRole("radio", { name: "Vue" }).tap();
    await page.locator("#reset").tap();
    await expect(page.getByRole("radio", { name: "React" })).toBeChecked();
    await expect(page.locator("#mount .sdw-grid")).toBeVisible();
  } finally {
    await b.close();
  }
});

test("both frameworks apply, serialize and clear all five day and icon options", async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage({ viewport: { width: 1360, height: 940 } });
    page.setDefaultTimeout(3500);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("site-dist/index.html").href + "#play");
    const host = page.locator("#mount");
    const day = (n: number) => host.locator('[data-key="day' + n + '"]');
    await page.locator("#custom summary").click();
    for (const framework of ["React", "Vue"]) {
      await page.getByRole("radio", { name: framework, exact: true }).check();
      for (const key of ["icons", "blocked", "holidays", "weekend", "rates"])
        await page.locator("#" + key).check();
      await expect(day(12)).toHaveAttribute("title", "Sample holiday");
      await expect(day(18)).toBeDisabled();
      await expect(day(8).locator("small")).toHaveText("$95");
      await expect(day(10).locator("small")).toHaveText("$70");
      await expect(host.locator(".sdw-confirm .sdw-icon")).toHaveText("✓");
      await expect(host.locator(".sdw-title .sdw-icon")).toHaveText("✦");
      for (const name of [
        "renderDay",
        "holidays",
        "icons",
        "disabledDates",
        "weekendDays",
      ])
        await expect(page.locator("#snippet")).toContainText(name);
      await page.locator("#formats summary").click();
      await page.locator("#play").evaluate((el) => el.scrollIntoView());
      await page.screenshot({ path: "site-dist/custom-" + framework + ".png" });
      await day(15).click();
      await day(20).click();
      await expect(host.locator(".sdw-confirm")).toBeDisabled();
      await day(17).click();
      await expect(host.locator(".sdw-confirm")).toBeEnabled();
      await page.locator("#formats summary").click();
      await page
        .getByLabel("Display calendar", { exact: true })
        .selectOption("persian");
      await expect(
        host.locator(".sdw-cell[title='Sample holiday']"),
      ).toHaveCount(1);
      await expect(host.locator(".sdw-cell:disabled")).toHaveCount(2);
      await page.setViewportSize({ width: 360, height: 800 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(360);
      await page.setViewportSize({ width: 1360, height: 940 });
      await page.locator("#reset").click();
      await expect(day(18)).toBeEnabled();
      await expect(
        host.locator("small,.sdw-icon,.sdw-cell[title]"),
      ).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  } finally {
    await b.close();
  }
});

test("the guide has the same pages in both languages, and old links open them", async () => {
  const { existsSync, readdirSync, readFileSync } = await import("node:fs");
  const { createServer } = await import("node:http");
  const list = (path: string) =>
    readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== "fa")
      .map((entry) => entry.name);
  expect(list("site-dist/fa")).toEqual(list("site-dist"));
  const files = createServer((request, response) => {
    const path = "site-dist" + request.url!.replace(/\/$/, "/index.html");
    response.writeHead(existsSync(path) ? 200 : 404, {
      "content-type": path.endsWith(".css") ? "text/css" : path.endsWith(".svg") ? "image/svg+xml" : "text/html",
    });
    response.end(existsSync(path) ? readFileSync(path) : "");
  });
  await new Promise<void>((done) => files.listen(0, "127.0.0.1", done));
  const url = (path: string) =>
    `http://127.0.0.1:${(files.address() as { port: number }).port}/${path}`;
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage({ viewport: { width: 360, height: 800 } });
    page.setDefaultTimeout(3000);
    await page.route(/^https:/, (route) => route.abort());
    for (const folder of ["", "fa/"])
      for (const name of list("site-dist")) {
        await page.goto(url(folder + name + "/"));
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator(".manual aside [aria-current]")).toHaveCount(1);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(360);
        const links = await page
          .locator("a[href^='.']")
          .evaluateAll((all) =>
            all.map((a) => (a as HTMLAnchorElement).pathname),
          );
        for (const link of links)
          expect(existsSync("site-dist" + link + "index.html"), link).toBe(true);
      }
    for (const [from, to] of [
      ["#modes", "modes/"],
      ["#quickstart", "install/"],
      ["fa/#forms", "fa/forms/"],
      ["fa/#quickstart", "fa/install/"],
    ] as const) {
      await page.goto("about:blank");
      await page.goto(url(from), { waitUntil: "commit" });
      await expect(page).toHaveURL(url(to));
    }

    // The Persian home page starts in the Jalali calendar and gives a Gregorian value.
    await page.goto("about:blank");
    await page.goto(url("fa/"));
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await expect(page.locator("#mount")).toContainText("اردیبهشت");
    await page.locator("#mount .sdw-confirm, #mount button", { hasText: "تأیید" }).click();
    await expect(page.locator("#result")).toHaveText('["2026-05-08","2026-05-14"]');
    await expect(page.locator(".directory a")).toHaveCount(list("site-dist").length);
  } finally {
    files.close();
    await b.close();
  }
});
