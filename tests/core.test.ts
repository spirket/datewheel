import { test } from "node:test";
import assert from "node:assert/strict";
import {
  convertDate,
  parse,
  serialize,
  type CalendarId,
} from "../dist/core.js";
const calendars: CalendarId[] = [
  "gregory",
  "persian",
  "buddhist",
  "islamic-umalqura",
];
for (const to of calendars)
  test("round trips " + to, () => {
    for (let year = 1901; year < 2076; year++)
      for (let month = 1; month <= 12; month++) {
        const iso = new Date(Date.UTC(year, month, 0))
          .toISOString()
          .slice(0, 10);
        const local = convertDate(iso, { from: "gregory", to });
        assert.equal(convertDate(local, { from: to, to: "gregory" }), iso);
      }
  });
test("known dates", () => {
  assert.equal(
    convertDate("۱۴۰۳-۱۲-۳۰", { from: "persian", to: "gregory" }),
    "2025-03-20",
  );
  assert.equal(
    convertDate("2025-03-21", { from: "gregory", to: "persian" }),
    "1404-01-01",
  );
  assert.equal(
    convertDate("2025-03-21", { from: "gregory", to: "buddhist" }),
    "2568-03-21",
  );
  assert.equal(
    convertDate("2024-03-11", { from: "gregory", to: "islamic-umalqura" }),
    "1445-09-01",
  );
  assert.equal(
    serialize(parse("٢٠٢٤-٠٢-٢٩T٢٣:٥٩", "datetime", "gregory"), "datetime"),
    "2024-02-29T23:59",
  );
});
test("rejects invalid values", () => {
  for (const bad of [
    "2025-02-29",
    "2025-13-01",
    "2024-04-31",
    "2024-00-01",
    "2024-01-00",
    "garbage",
  ])
    assert.throws(() => parse(bad, "date", "gregory"));
  assert.throws(() => parse("1404-12-30", "date", "persian"));
  for (const bad of ["24:00", "12:60", "1:20", "13:00Z"])
    assert.throws(() => parse(bad, "time", "gregory"));
});
import { readFileSync } from "node:fs";
test("Spirket Nowruz reference 1900–2100", () => {
  for (const line of readFileSync("tests/nowruz.csv", "utf8")
    .trim()
    .split("\n")) {
    const [year, date] = line.split(",");
    if (date < "1900" || date > "2100-12-31") continue;
    assert.equal(
      convertDate(date, { from: "gregory", to: "persian" }),
      year + "-01-01",
    );
  }
});
test("server rendering can import and render both hosts without browser globals", async () => {
  const { renderToString } = await import("react-dom/server");
  const { createElement } = await import("react");
  const { DateWheel: ReactWheel } = await import("../dist/react.js");
  const { DateWheel: VueWheel } = await import("../dist/vue.js");
  const { h } = await import("vue");
  const vue = await import("vue/server-renderer");
  assert.equal(
    renderToString(createElement(ReactWheel, { value: "2025-03-21" })),
    "<div></div>",
  );
  assert.equal(
    await vue.renderToString(h(VueWheel, { modelValue: "2025-03-21" })),
    "<div></div>",
  );
});
