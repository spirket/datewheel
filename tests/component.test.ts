import { Window } from "happy-dom";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "../dist/picker.js";
import type { Value } from "../dist/core.js";
const window = new Window();
Object.assign(globalThis, {
  document: window.document,
  window,
  HTMLElement: window.HTMLElement,
  SVGElement: window.SVGElement,
  Element: window.Element,
  Node: window.Node,
});
function create() {
  const host = document.createElement("div");
  document.body.append(host);
  return host;
}
function click(root: HTMLElement, key: string) {
  const button = root.querySelector<HTMLButtonElement>(".sdw-" + key)!;
  assert.ok(button);
  button.click();
}
test("both adapters emit ISO and support Persian typing", async () => {
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const { createApp, h } = await import("vue");
  const { DateWheel: ReactWheel } = await import("../dist/react.js");
  const { DateWheel: VueWheel } = await import("../dist/vue.js");
  for (const framework of ["react", "vue"]) {
    const host = create();
    let result: Value = "";
    const onChange = (v: Value) => {
      result = v;
    };
    const opts = { displayCalendar: "persian", locale: "fa" } as const;
    const value = "2025-03-21";
    const react = framework === "react" ? createRoot(host) : null;
    const vue = react
      ? null
      : createApp({
          render: () =>
            h(VueWheel, {
              ...opts,
              modelValue: value,
              "onUpdate:modelValue": onChange,
            }),
        });
    if (react)
      flushSync(() =>
        react.render(createElement(ReactWheel, { ...opts, value, onChange })),
      );
    else vue!.mount(host);
    assert.equal(host.querySelector("section")?.dir, "rtl");
    assert.equal(
      host.querySelector("[data-key=year]")?.getAttribute("aria-valuenow"),
      "1404",
    );
    click(host, "toggle");
    const input = host.querySelector("input")!;
    input.value = "۱۴۰۴-۰۱-۰۲";
    input.dispatchEvent(new window.Event("input") as unknown as Event);
    click(host, "confirm");
    assert.equal(result, "2025-03-22");
    react?.unmount();
    vue?.unmount();
  }
});
test("chronological range, step and limits", () => {
  const host = create();
  let result: Value = "";
  const opts = {
    mode: "time-range",
    value: ["09:00", "12:00"],
    min: "08:00",
    max: "20:00",
    minuteStep: 15,
    onChange: (v: Value) => {
      result = v;
    },
  } as const;
  const update = mount(host, opts);
  click(host, "toggle");
  const input = host.querySelector("input")!;
  for (const time of ["07:00", "09:05", "13:00", "10:15"]) {
    input.value = time;
    input.dispatchEvent(new window.Event("input") as unknown as Event);
    click(host, "confirm");
    if (time !== "10:15") assert.equal(result, "");
  }
  assert.deepEqual(result, ["10:15", "12:00"]);
  update({ ...opts, theme: { mode: "dark" } });
  assert.equal(host.querySelector("input")!.value, "10:15");
  click(host, "cancel");
  click(host, "confirm");
  assert.deepEqual(result, opts.value);
});
test("separate formats and switching calendars without discarding the draft", () => {
  const host = create();
  let result: Value = "";
  const config = {
    value: "21/03/2025",
    inputFormat: "dd/MM/yyyy",
    displayFormat: "yyyy/MM/dd",
    outputFormat: "MM/dd/yyyy",
    displayCalendar: "persian",
    onChange: (v: Value) => {
      result = v;
    },
  } as const;
  const update = mount(host, config);
  click(host, "toggle");
  const input = host.querySelector("input")!;
  assert.equal(input.value, "1404/01/01");
  input.value = "1404/01/02";
  input.dispatchEvent(new window.Event("input") as unknown as Event);
  update({ ...config, displayCalendar: "buddhist" });
  assert.equal(host.querySelector("input")!.value, "2568/03/22");
  click(host, "confirm");
  assert.equal(result, "03/22/2025");
});
test("12 hour clock preserves midnight and noon", () => {
  const host = create();
  let result: Value = "";
  mount(host, {
    mode: "time",
    value: "00:05",
    hourCycle: 12,
    onChange: (v) => {
      result = v;
    },
  });
  assert.equal(
    host.querySelector("[data-key=hour]")!.getAttribute("aria-valuenow"),
    "12",
  );
  click(host, "period");
  click(host, "confirm");
  assert.equal(result, "12:05");
});
test("all 40 combinations have local labels and preserve the Gregorian model", () => {
  const host = create();
  for (const displayCalendar of [
    "gregory",
    "persian",
    "buddhist",
    "islamic-umalqura",
  ] as const) {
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
      let result: Value = "";
      mount(host, {
        locale,
        displayCalendar,
        value: "2025-03-21",
        onChange: (v) => {
          result = v;
        },
      });
      const name = host.querySelector(".sdw-title")!.textContent;
      assert.ok(name);
      assert.equal(host.querySelectorAll("[role=spinbutton]").length, 3);
      assert.ok(
        host.querySelector("[data-key=month]")!.getAttribute("aria-valuetext"),
      );
      click(host, "confirm");
      assert.equal(result, "2025-03-21");
    }
  }
});
test("zoned datetime rollover, DST gaps and overlaps", async () => {
  const extras = await import("../dist/extras.js");
  const host = create();
  let result: Value = "";
  const base = {
    mode: "datetime",
    inputTimeZone: "UTC",
    timeZone: "Asia/Tokyo",
    value: "2026-01-01T23:15",
    onChange: (v: Value) => (result = v),
  } as const;
  const update = mount(host, base, extras);
  click(host, "toggle");
  assert.equal(host.querySelector("input")!.value, "2026-01-02T08:15");
  click(host, "confirm");
  assert.equal(result, base.value);
  const ny = {
    ...base,
    timeZone: "America/New_York",
    inputTimeZone: "America/New_York",
    outputTimeZone: "UTC",
  };
  for (const value of ["2026-03-08T02:30", "2026-11-01T01:30"]) {
    update({ ...ny, value });
    assert.ok(host.querySelector<HTMLButtonElement>(".sdw-confirm")!.disabled);
  }
  for (const disambiguation of ["earlier", "later"] as const) {
    update({ ...ny, value: "2026-11-01T01:30", disambiguation });
    click(host, "confirm");
    assert.equal(
      result,
      disambiguation === "earlier" ? "2026-11-01T05:30" : "2026-11-01T06:30",
    );
  }
});
test("clicking before Start while editing End moves only Start", async () => {
  const extras = await import("../dist/extras.js");
  for (const mode of ["date-range", "datetime-range"] as const) {
    const host = create();
    const startTime = mode === "date-range" ? "" : "T09:30";
    const endTime = mode === "date-range" ? "" : "T17:00";
    const end = "2026-05-12" + endTime;
    let result: Value = "";
    mount(
      host,
      {
        variant: "calendar",
        mode,
        value: ["2026-05-10" + startTime, end],
        onChange: (v) => {
          result = v;
        },
      },
      extras,
    );
    const pick = (day: number) =>
      host.querySelector<HTMLButtonElement>(`[data-key="day${day}"]`)!.click();
    click(host, "endpoint1");
    pick(9);
    assert.ok(host.querySelector('[data-key="day9"].sdw-first'));
    assert.ok(host.querySelector('[data-key="day12"].sdw-last'));
    assert.equal(
      host.querySelector(".sdw-endpoint1")?.getAttribute("aria-pressed"),
      "true",
    );
    click(host, "confirm");
    assert.deepEqual(result, ["2026-05-09" + startTime, end]);
    pick(11);
    click(host, "confirm");
    assert.deepEqual(result, [
      "2026-05-09" + startTime,
      "2026-05-11" + endTime,
    ]);
  }
});

test("only props control view and color, including legacy hybrid", async () => {
  const extras = await import("../dist/extras.js");
  const host = create();
  const update = mount(host, { variant: "hybrid" }, extras);
  for (const variant of ["hybrid", "calendar", "wheel"] as const) {
    const grid = variant !== "wheel";
    update({ variant, theme: { mode: grid ? "light" : "dark" } });
    assert.equal(
      host.querySelector(".sdw-panel")!.getAttribute("data-theme"),
      grid ? "light" : "dark",
    );
    assert.equal(!!host.querySelector(".sdw-grid"), grid);
    assert.equal(host.querySelector(".sdw-switch"), null);
    click(host, "toggle");
    assert.ok(host.querySelector("input"));
    click(host, "toggle");
    assert.equal(!!host.querySelector(".sdw-grid"), grid);
    assert.equal(host.querySelector(".sdw-switch"), null);
  }
});

test("standalone spinner exports keyboard changes and settling", async () => {
  const { spinner } = await import("@spirket/datewheel/spinner");
  const values: number[] = [];
  const motion: boolean[] = [];
  const el = spinner(
    "Day",
    1,
    3,
    1,
    1,
    String,
    (v) => values.push(v),
    false,
    (v) => motion.push(v),
  );
  document.body.append(el);
  el.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "End" }) as unknown as Event,
  );
  assert.equal(el.getAttribute("aria-valuenow"), "3");
  assert.deepEqual(values, [3]);
  assert.equal(motion.at(-1), false);
  el.remove();
});

test("Gregorian day rules follow the Jalali grid, arrows, range and live updates", async () => {
  const extra = await import("../dist/extras.js");
  const host = create();
  const base = {
    value: ["2025-03-21", "2025-03-25"],
    mode: "date-range",
    displayCalendar: "persian",
    locale: "fa",
    variant: "calendar",
    holidays: [{ date: "2025-03-21", title: "Nowruz", color: "red" }],
    weekendDays: [4, 5],
    disabledDates: ["2025-03-22"],
    icons: {
      calendar: "🌿",
      cancel: "×",
      keyboard: "K",
      picker: "P",
      prev: "A",
      next: "B",
      today: "T",
      confirm: "C",
    },
  } as const;
  const update = mount(
    host,
    {
      ...base,
      renderDay: (d) => (d.holiday ? "$30" : null),
    },
    extra,
  );
  const day = (n: number) =>
    host.querySelector<HTMLButtonElement>("[data-key=day" + n + "]")!;
  const confirm = () => host.querySelector<HTMLButtonElement>(".sdw-confirm")!;
  assert.equal(day(1).title, "Nowruz");
  assert.equal(day(1).style.getPropertyValue("--holiday"), "red");
  assert.equal(day(1).dataset.rest, "");
  assert.equal(day(2).dataset.rest, undefined);
  assert.match(day(1).getAttribute("aria-label")!, /Nowruz, \$30/);
  assert.equal(day(2).disabled, true);
  assert.equal(confirm().disabled, true);
  assert.equal(host.querySelectorAll(".sdw-icon").length, 7);
  day(1).dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "ArrowLeft",
    }) as unknown as KeyboardEvent,
  );
  assert.equal(document.activeElement, day(3));
  update({ ...base, disabledDates: [], weekendDays: [], holidays: [] });
  assert.equal(day(1).dataset.rest, undefined);
  assert.equal(day(1).title, "");
  assert.equal(confirm().disabled, false);
  update({
    ...base,
    disabledDates: [],
    weekendDays: [],
    holidays: [],
    renderDay: () => "<img>",
  });
  assert.equal(day(1).querySelector("small")!.textContent, "<img>");
  assert.equal(day(1).querySelector("img"), null);
  click(host, "toggle");
  assert.equal(host.querySelector(".sdw-toggle")!.textContent, "P");
  update.destroy();
});

test("disabled dates block wheel, typed input and datetime ranges in the display zone", async () => {
  const extra = await import("../dist/extras.js");
  const host = create();
  const opts = { value: "2026-05-04", disabledDates: ["2026-05-04"] };
  const update = mount(host, opts, extra);
  const confirm = () => host.querySelector<HTMLButtonElement>(".sdw-confirm")!;
  assert.equal(confirm().disabled, true);
  click(host, "toggle");
  const field = host.querySelector("input")!;
  for (const date of ["2026-05-05", "2026-05-04"]) {
    field.value = date;
    field.dispatchEvent(new window.Event("input") as unknown as Event);
    assert.equal(confirm().disabled, date === opts.value);
  }
  update({
    ...opts,
    mode: "datetime-range",
    inputTimeZone: "UTC",
    timeZone: "Asia/Tehran",
    value: ["2026-05-03T22:00", "2026-05-05T10:00"],
  });
  assert.equal(confirm().disabled, true);
  update({ ...opts, mode: "time", value: "09:00" });
  assert.equal(confirm().disabled, false);
  update.destroy();
});

test("SVG factories retain accessible names and a disabled date cannot be confirmed with a blank error label", async () => {
  const extra = await import("../dist/extras.js");
  const host = create();
  const svg = () =>
    document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const update = mount(
    host,
    {
      value: "2026-05-04",
      variant: "calendar",
      disabledDates: ["2026-05-04"],
      messages: { invalid: "" },
      icons: {
        prev: svg,
        next: svg,
        calendar: svg,
        keyboard: svg,
        confirm: svg,
      },
      renderDay: (d) => (d.day === 4 ? document.createTextNode("Busy") : null),
    },
    extra,
  );
  assert.equal(host.querySelectorAll(".sdw-icon svg").length, 5);
  assert.ok(host.querySelector("[data-key=prev]")!.getAttribute("aria-label"));
  assert.equal(host.querySelector("small")!.textContent, "Busy");
  assert.equal(
    host.querySelector<HTMLButtonElement>(".sdw-confirm")!.disabled,
    true,
  );
  update.destroy();
});

test("React Hook Form and vee-validate receive confirmed values and touched state", async () => {
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const { useForm, useController } = await import("react-hook-form");
  const { createApp, h, nextTick } = await import("vue");
  const { useField } = await import("vee-validate");
  const { DateWheel: ReactWheel } = await import("../dist/react.js");
  const { DateWheel: VueWheel } = await import("../dist/vue.js");
  const { hookFormField, veeField } = await import("../dist/forms.js");
  const { calendarControls } = await import("../dist/controls.js");
  const controls = calendarControls({ quickJump: true });
  const host = create();
  const initial = "2026-12-10";
  let state: () => [string, boolean];
  function Field() {
    const { control, getValues, getFieldState } = useForm({
      defaultValues: { day: initial },
    });
    const { field } = useController({ control, name: "day" });
    state = () => [getValues("day"), getFieldState("day").isTouched];
    return createElement(ReactWheel, {
      variant: "calendar",
      controls,
      clearable: true,
      ...hookFormField(field),
    });
  }
  for (const adapter of ["react", "vue"]) {
    const react = adapter === "react" ? createRoot(host) : null;
    const vue = react
      ? null
      : createApp({
          setup() {
            const field = useField<string>("day", undefined, {
              initialValue: initial,
            });
            state = () => [field.value.value, field.meta.touched];
            return () =>
              h(VueWheel, {
                variant: "calendar",
                controls,
                clearable: true,
                ...veeField(field),
              });
          },
        });
    if (react) flushSync(() => react.render(createElement(Field)));
    else vue!.mount(host);
    assert.equal(host.querySelectorAll(".sdw-grid").length, 1);
    host.querySelector<HTMLButtonElement>('[data-key="next"]')!.click();
    host.querySelector<HTMLButtonElement>('[data-key="day3"]')!.click();
    assert.deepEqual(state!(), [initial, false]);
    click(host, "confirm");
    await nextTick();
    assert.deepEqual(state!(), ["2027-01-03", true]);
    click(host, "clear");
    await nextTick();
    assert.deepEqual(state!(), ["", true]);
    await new Promise((done) => setTimeout(done, 20));
    assert.equal(!!host.querySelector(".sdw-clear"), false);
    react?.unmount();
    vue?.unmount();
  }
});

test("range shortcuts are inclusive, keep output format and respect disabled dates", async () => {
  const { calendarControls } = await import("../dist/controls.js");
  const extra = await import("../dist/extras.js");
  const host = create();
  const controls = calendarControls({ presets: [{ label: "Week", days: 7 }] });
  let result: Value = "";
  const props = {
    mode: "date-range",
    displayCalendar: "persian",
    controls,
    onChange: (v: Value) => {
      result = v;
    },
  } as const;
  const update = mount(host, props, extra);
  const preset = () =>
    host.querySelector<HTMLButtonElement>('[data-key="preset0"]')!.click();
  preset();
  click(host, "confirm");
  assert.ok(Array.isArray(result));
  assert.equal(Date.parse(result[1]) - Date.parse(result[0]), 6 * 86400000);
  update({ ...props, disabledDates: [result[1]] });
  preset();
  assert.ok(host.querySelector<HTMLButtonElement>(".sdw-confirm")!.disabled);
  assert.throws(() =>
    calendarControls({ presets: [{ label: "invalid", days: 0 }] }),
  );
});

test("one day takes Tab, Persian months read in order and the trigger shows the value", async () => {
  const extras = await import("../dist/extras.js");
  const host = create();
  const props = {
    value: "2025-03-21",
    variant: "calendar" as const,
    presentation: "popover" as const,
    locale: "fa",
    displayCalendar: "persian" as const,
  };
  const update = mount(host, props, extras);
  const caption = () => host.querySelector(".sdw-nav strong")!.textContent;
  const stops = () =>
    [...host.querySelectorAll<HTMLElement>(".sdw-cell")]
      .filter((cell) => cell.tabIndex === 0)
      .map((cell) => cell.dataset.key);
  assert.equal(caption(), "فروردین ۱۴۰۴");
  assert.deepEqual(stops(), ["day1"]);
  const trigger = host.querySelector<HTMLElement>(".sdw-trigger")!;
  assert.equal(trigger.textContent, "۱ فروردین ۱۴۰۴");
  assert.equal(trigger.title, "انتخاب تاریخ");
  const turn = () => host.querySelector<HTMLElement>(".sdw-grid")!.dataset.turn;
  assert.equal(turn(), undefined);
  host.querySelector<HTMLElement>("[data-key=next]")!.click();
  assert.equal(caption(), "اردیبهشت ۱۴۰۴");
  assert.equal(turn(), "next");
  host.querySelector<HTMLElement>("[data-key=day10]")!.click();
  assert.equal(turn(), undefined);
  assert.deepEqual(stops(), ["day10"]);
  // The draft doesn't change what the trigger shows.
  assert.equal(trigger.textContent, "۱ فروردین ۱۴۰۴");
  update({ ...props, value: "2025-04-30", disabledDates: ["2025-04-30"] });
  assert.equal(trigger.textContent, "۱۰ اردیبهشت ۱۴۰۴");
  assert.deepEqual(stops(), ["day1"]);
  update({ ...props, value: undefined });
  assert.equal(trigger.textContent, "انتخاب تاریخ");
  update.destroy();
});

test("a limit between two minute steps and an empty form field are valid", async () => {
  const step = { mode: "datetime", minuteStep: 15 } as const;
  let result: Value = "";
  const onChange = (v: Value) => {
    result = v;
  };
  const host = create();
  mount(host, { ...step, max: "2025-03-12T23:59", onChange });
  click(host, "confirm");
  assert.equal(result, "2025-03-12T23:45");
  mount(host, { ...step, min: "2099-03-12T14:37", onChange });
  click(host, "confirm");
  assert.equal(result, "2099-03-12T14:45");
  assert.throws(
    () => mount(host, { ...step, value: "2025-03-12T10:07" }),
    /Minute outside step/,
  );
  const { hookFormField } = await import("../dist/forms.js");
  const field = { value: "", onChange() {}, onBlur() {} };
  assert.equal(hookFormField(field).value, undefined);
});

test("both adapters clear, disable and submit a value", async () => {
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const { createApp, h, reactive, nextTick } = await import("vue");
  const { DateWheel: ReactWheel } = await import("../dist/react.js");
  const { DateWheel: VueWheel } = await import("../dist/vue.js");
  for (const framework of ["react", "vue"]) {
    const host = create();
    let cleared = 0;
    const onClear = () => cleared++;
    const state = reactive<Record<string, unknown>>({
      mode: "date-range",
      name: "stay",
      value: ["2026-05-08", "2026-05-10"],
      presentation: "popover",
    });
    const root = framework === "react" ? createRoot(host) : undefined;
    const set = async (next: Record<string, unknown>) => {
      Object.assign(state, next);
      if (root)
        flushSync(() =>
          root.render(createElement(ReactWheel, { ...state, onClear })),
        );
      await nextTick();
    };
    if (!root)
      createApp({
        render: () => {
          const { value, ...rest } = state;
          return h(VueWheel, { ...rest, modelValue: value as Value, onClear });
        },
      }).mount(host);
    await set({});
    const fields = () =>
      [...host.querySelectorAll<HTMLInputElement>("[type=hidden]")].map(
        (el) => el.name + "=" + el.value + (el.disabled ? " off" : ""),
      );
    const trigger = () => host.querySelector<HTMLButtonElement>(".sdw-trigger")!;
    assert.deepEqual(fields(), ["stay=2026-05-08", "stay=2026-05-10"]);
    assert.equal(!!host.querySelector(".sdw-clear"), false);
    // Vue passes an attribute without a value as an empty string.
    await set({ clearable: root ? true : "" });
    click(host, "clear");
    assert.equal(cleared, 1);
    await set({ value: undefined });
    assert.equal(!!host.querySelector(".sdw-clear"), false);
    assert.deepEqual(fields(), ["stay=", "stay="]);
    await set({ disabled: root ? true : "", value: ["2026-05-08", "2026-05-08"] });
    assert.equal(trigger().disabled, true);
    assert.deepEqual(fields(), ["stay=2026-05-08 off", "stay=2026-05-08 off"]);
    await set({ presentation: "inline" });
    assert.equal(host.querySelector<HTMLElement>(".sdw-panel")!.inert, true);
    await set({ disabled: false, name: undefined });
    assert.equal(host.querySelector<HTMLElement>(".sdw-panel")!.inert, false);
    assert.deepEqual(fields(), []);
  }
});
test("a function closes days in the grid, the arrows, typing and a range", async () => {
  const extras = await import("../dist/extras.js");
  const host = create();
  const seen = new Set<string>();
  const options = {
    mode: "date-range",
    variant: "calendar",
    displayCalendar: "persian",
    // 4 June 2026 is a Thursday.
    value: ["2026-06-04", "2026-06-04"],
    disabledDates: (day: { date: string; weekday: number }) => {
      seen.add(day.date);
      return day.weekday === 5;
    },
  } as const;
  const update = mount(host, options, extras);
  const cells = () => [...host.querySelectorAll<HTMLButtonElement>(".sdw-cell")];
  assert.ok(seen.has("2026-06-05"));
  const closed = cells().filter((cell) => cell.disabled);
  assert.ok(closed.length >= 4 && closed.length <= 5);
  assert.ok(closed.every((cell) => cell.getAttribute("aria-label")!.includes("Friday")));
  const confirm = () => host.querySelector<HTMLButtonElement>(".sdw-confirm")!;
  assert.equal(confirm().disabled, false);
  // The arrow passes over Friday to Saturday.
  const thursday = cells().find((cell) => cell.getAttribute("aria-pressed") === "true")!;
  const day = Number(thursday.dataset.key!.slice(3));
  thursday.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight" }) as unknown as Event);
  assert.equal((document.activeElement as HTMLElement).dataset.key, "day" + (day + 2));
  // A range over a Friday can't be confirmed.
  update({ ...options, value: ["2026-06-04", "2026-06-06"] });
  assert.equal(confirm().disabled, true);
  // Another function closes other days.
  update({ ...options, value: ["2026-06-04", "2026-06-06"], disabledDates: () => false });
  assert.equal(confirm().disabled, false);
  assert.equal(cells().filter((cell) => cell.disabled).length, 0);
  // A month with no open day keeps the focus where it is.
  update({ ...options, disabledDates: (d) => d.date !== "2026-06-04" });
  cells()[day - 1]!.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown" }) as unknown as Event);
  assert.equal((document.activeElement as HTMLElement).dataset.key, "day" + day);
});
