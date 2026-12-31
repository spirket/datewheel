import { calendarControls } from "../dist/controls.js";
import { calendarAppearance, wheelAppearance } from "../demo/appearance.js";
import { createRoot } from "react-dom/client";
import { createElement } from "react";
import { createApp, h, shallowRef } from "vue";
import { DateWheel as Wheel, type Options } from "../dist/react.js";
import { DateWheel as VueWheel } from "../dist/vue.js";
import type { Value, CalendarId, SelectionMode } from "../dist/core.js";
const el = (id: string) => document.getElementById(id)!;
// The Persian home page has the same playground, and starts in the Jalali calendar.
const fa = document.documentElement.lang === "fa";
const t = (english: string, persian: string) => (fa ? persian : english);
void fetch("https://api.npmjs.org/downloads/point/last-month/@spirket%2Fdatewheel")
  .then(response => response.ok ? response.json() : null)
  .then(data => {
    if (Number.isSafeInteger(data?.downloads))
      el("downloads").textContent = data.downloads.toLocaleString(t("en", "fa")) + t(" downloads / month", " دانلود در ماه");
  })
  .catch(() => {}); // The static npm link remains usable offline.
const result = (v: Value) => JSON.stringify(v);
const seed: Value = ["2026-05-08", "2026-05-14"];
createRoot(el("hero")).render(
  createElement(Wheel, {
    value: seed,
    ...calendarAppearance,
    mode: "date-range",
    ...(fa && { locale: "fa", displayCalendar: "persian" as const }),
    onChange: (v: Value) => (el("example-out").textContent = result(v)),
    onCancel: () => (el("example-out").textContent = ""),
  }),
);
const calendars = ["gregory", "persian", "islamic-umalqura", "buddhist"];
const controls: Record<string, HTMLSelectElement> = {};
const labels: Record<string, string> = {
  date: t("Date", "تاریخ"),
  "date-range": t("Date range", "بازه‌ی تاریخ"),
  time: t("Time", "ساعت"),
  "time-range": t("Time range", "بازه‌ی ساعت"),
  datetime: t("Date & time", "تاریخ و ساعت"),
  "datetime-range": t("Date & time range", "بازه‌ی تاریخ و ساعت"),
  inline: t("Inline", "داخل صفحه"),
  popover: t("Popover", "پنجره‌ی کنار فیلد"),
  "bottom-sheet": t("Bottom sheet", "کشوی پایین صفحه"),
  responsive: t("Responsive", "متناسب با صفحه"),
  gregory: t("Gregorian", "میلادی"),
  persian: t("Jalali (Persian)", "شمسی"),
  buddhist: t("Buddhist", "بودایی"),
  "islamic-umalqura": t("Umm al-Qura", "قمری (ام‌القری)"),
  auto: t("Automatic", "خودکار"),
  rtl: t("RTL", "راست‌به‌چپ"),
  ltr: t("LTR", "چپ‌به‌راست"),
  "12": t("12-hour", "۱۲ ساعته"),
  "24": t("24-hour", "۲۴ ساعته"),
};
// The names of the fields on the Persian page.
const persian: Record<string, string> = {
  Mode: "نوع انتخاب",
  Presentation: "نمایش",
  "Display calendar": "تقویم نمایش",
  "Output calendar": "تقویم خروجی",
  Locale: "زبان",
  Direction: "جهت",
  "Date format": "قالب تاریخ",
  Clock: "ساعت",
  "Display zone": "منطقه‌ی نمایش",
  "Output zone": "منطقه‌ی خروجی",
};
const languages = new Intl.DisplayNames(t("en", "fa"), { type: "language" });
let group = "basic";
function add(name: string, choices: string[]) {
  const label = document.createElement("label");
  const caption = t(name, persian[name]!);
  label.textContent = caption;
  const field = document.createElement("select");
  for (const choice of choices) {
    const title =
      name === "Locale" && choice !== "auto"
        ? languages.of(choice)
        : labels[choice];
    field.add(new Option(title ?? choice, choice));
  }
  field.setAttribute("aria-label", caption);
  controls[name] = field;
  label.append(field);
  el(group).append(label);
}

add("Mode", [
  "date-range",
  "date",
  "datetime",
  "time",
  "time-range",
  "datetime-range",
]);

add("Presentation", ["inline", "bottom-sheet", "popover", "responsive"]);
group = "localization";
add(
  "Display calendar",
  fa ? ["persian", ...calendars.filter((id) => id !== "persian")] : calendars,
);
add("Output calendar", calendars);
add("Locale", [
  "auto",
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
]);
add("Direction", ["auto", "ltr", "rtl"]);
add("Date format", ["yyyy-MM-dd", "yyyy/MM/dd", "dd/MM/yyyy", "MM/dd/yyyy"]);
group = "zone-fields";
add("Clock", ["24", "12"]);
add("Display zone", [
  "UTC",
  "Asia/Tehran",
  "Europe/Berlin",
  "America/New_York",
  "Asia/Tokyo",
  "Asia/Kolkata",
  "Australia/Sydney",
]);
add("Output zone", [
  "UTC",
  "Asia/Tehran",
  "Europe/Berlin",
  "America/New_York",
  "Asia/Tokyo",
  "Asia/Kolkata",
  "Australia/Sydney",
]);
const get = (name: string) =>
  controls[name]?.value ??
  el("controls").querySelector<HTMLInputElement>(
    `input[name="${name}"]:checked`,
  )!.value;
const formats = el("formats") as HTMLDetailsElement;
const timing = el("timing") as HTMLDetailsElement;
formats.open = matchMedia("(min-width: 901px)").matches;
timing.open = true;
const show = (v: Value) => {
  el("result").textContent = result(v);
};
const clear = () => {
  el("result").textContent = t(
    "Confirm a selection to see its value.",
    "برای دیدن مقدار، انتخاب خود را تأیید کنید.",
  );
};
let adapter = "",
  cleanup = () => {},
  paint: (o: Options, v: Value) => void;
const checked = (id: string) => (el(id) as HTMLInputElement).checked;
const rates: Options["renderDay"] = ({ disabled, weekend }) =>
  disabled ? null : weekend ? t("$95", "۹۵۰") : t("$70", "۷۰۰");
function render() {
  const react = get("Framework") === "React";
  const mode = get("Mode") as SelectionMode;
  const time = mode.startsWith("time"),
    dateTime = mode.startsWith("datetime");
  el("picker-views").hidden = time;
  timing.hidden = !time && !dateTime;
  timing.querySelector("summary")!.textContent = time
    ? t("Clock", "ساعت")
    : t("Clock & time zones", "ساعت و منطقه‌ی زمانی");
  formats.querySelector("summary")!.textContent = time
    ? t("Language & direction", "زبان و جهت")
    : t("Calendar & language", "تقویم و زبان");
  for (const key of ["Display zone", "Output zone"])
    controls[key].parentElement!.hidden = !dateTime;
  for (const key of ["Date format", "Display calendar", "Output calendar"])
    controls[key].parentElement!.hidden = time;
  const dates: Value = time
    ? ["09:00", "17:30"]
    : dateTime
      ? ["2026-05-08T09:00", "2026-05-14T17:30"]
      : seed;
  const value: Value = mode.endsWith("range") ? dates : dates[0];
  const grid = !time && get("View") === "Calendar";
  for (const id of ["rates", "holidays", "weekend"])
    el(id).parentElement!.hidden = !grid;
  el("blocked").parentElement!.hidden = time;
  el("day-hint").hidden = !grid;
  el("holiday-key").hidden = !grid || !checked("holidays");
  el("custom").querySelector("summary")!.textContent = time
    ? t("Icons", "آیکون‌ها")
    : t("Icons & day rules", "آیکون‌ها و قانون روزها");
  const display = get("Display calendar") as CalendarId;
  const automatic = fa || (!time && display === "persian") ? "fa" : "en";
  const locale = get("Locale") === "auto" ? automatic : get("Locale");
  controls.Locale.options[0].text = t("Auto · ", "خودکار · ") + languages.of(automatic);
  controls.Direction.options[0].text =
    t("Auto · ", "خودکار · ") + labels[["fa", "ar"].includes(locale) ? "rtl" : "ltr"];
  const period = !time && mode.endsWith("range");
  el("features").hidden = !grid && !period;
  el("jump").parentElement!.hidden = !grid;
  el("presets").parentElement!.hidden = !period;
  const jump = grid && checked("jump");
  const presets = period && checked("presets");
  const opts: Options = {
    ...((jump || presets) && {
      controls: calendarControls({
        ...(jump && { quickJump: true }),
        ...(presets && {
          presets: [7, 30].map((days) => ({
            label:
              locale === "fa"
                ? new Intl.NumberFormat("fa").format(days) + " روز اخیر"
                : "Last " + days + " days",
            days,
          })),
        }),
      }),
    }),
    ...(checked("icons") && {
      icons: {
        calendar: "✦",
        confirm: "✓",
        cancel: "✕",
        keyboard: "⌨",
        picker: "↩",
      },
    }),
    ...(!time &&
      checked("blocked") && { disabledDates: ["2026-05-18", "2026-05-19"] }),
    ...(grid && checked("weekend") && { weekendDays: fa ? ([4, 5] as const) : ([5, 6] as const) }),
    ...(grid && checked("rates") && { renderDay: rates }),
    ...(grid &&
      checked("holidays") && {
        holidays: [
          { date: "2026-05-01", title: t("Labour Day", "روز کارگر"), color: "#b44120" },
          { date: "2026-05-12", title: t("Sample holiday", "تعطیلی نمونه"), color: "#8052b1" },
        ],
      }),
    mode,
    ...(time || get("View") === "Wheel" ? wheelAppearance : calendarAppearance),
    presentation: get("Presentation") as Options["presentation"],
    locale,
    direction:
      get("Direction") === "auto"
        ? undefined
        : (get("Direction") as Options["direction"]),
    ...(!time && {
      displayCalendar: display,
      outputCalendar: get("Output calendar") as CalendarId,
      displayFormat: get("Date format") as Options["displayFormat"],
    }),
    ...((time || dateTime) && { hourCycle: Number(get("Clock")) as 12 | 24 }),
    ...(dateTime && {
      inputTimeZone: "UTC",
      timeZone: get("Display zone"),
      outputTimeZone: get("Output zone"),
    }),
  };
  if (adapter !== get("Framework")) {
    cleanup();
    adapter = get("Framework");
    if (react) {
      const root = createRoot(el("mount"));
      paint = (o, v) =>
        root.render(
          createElement(Wheel, {
            ...o,
            value: v,
            onChange: show,
            onCancel: clear,
          }),
        );
      cleanup = () => root.unmount();
    } else {
      const data = shallowRef({ opts, value });
      const app = createApp({
        setup: () => () =>
          h(VueWheel, {
            ...data.value.opts,
            modelValue: data.value.value,
            "onUpdate:modelValue": show,
            onCancel: clear,
          }),
      });
      app.mount(el("mount"));
      paint = (opts, value) => {
        data.value = { opts, value };
      };
      cleanup = () => app.unmount();
    }
  }
  paint(opts, value);
  clear();
  let json = JSON.stringify(
    opts,
    (key, value) =>
      key === "controls"
        ? "__controls__"
        : key === "renderDay"
          ? "__dailyRate__"
          : value,
    2,
  ).replace(
    '"__dailyRate__"',
    '({ disabled, weekend }: { disabled: boolean; weekend: boolean }) => disabled ? null : weekend ? "' +
      t("$95", "۹۵۰") +
      '" : "' +
      t("$70", "۷۰۰") +
      '"',
  );
  if (opts.controls)
    json = json.replace(
      '"__controls__"',
      "calendarControls(" + JSON.stringify(opts.controls.config, null, 2) + ")",
    );
  const imports =
    "import { DateWheel } from '@spirket/datewheel/" +
    adapter.toLowerCase() +
    "'\nimport '@spirket/datewheel/style.css'\n" +
    (opts.controls
      ? "import { calendarControls } from '@spirket/datewheel/controls'\nimport '@spirket/datewheel/controls.css'\n"
      : "");
  el("language").textContent = adapter + " · TypeScript";
  el("snippet").textContent = react
    ? imports +
      "\nconst options = " +
      json +
      " as const\n\nexport function Example() {\n  return <DateWheel {...options}\n    value={" +
      result(value) +
      "}\n    onChange={console.log} />\n}"
    : '<script setup lang="ts">\n' +
      imports +
      "const options = " +
      json +
      " as const\nconst value = " +
      result(value) +
      ' as const\n<\/script>\n\n<template>\n  <DateWheel v-bind="options" :model-value="value"\n    @update:model-value="console.log($event)" />\n</template>';
}
el("controls").oninput = render;
el("reset").onclick = () => {
  for (const field of Object.values(controls)) field.selectedIndex = 0;
  el("controls")
    .querySelectorAll<HTMLInputElement>("input")
    .forEach((field) => {
      field.checked = field.defaultChecked;
    });
  el("custom")
    .querySelectorAll<HTMLInputElement>("input")
    .forEach((field) => (field.checked = false));
  cleanup();
  adapter = "";
  render();
};
render();
function copy(btn: HTMLElement, target: HTMLElement) {
  btn.onclick = async () => {
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(target.innerText);
      btn.textContent = t("Copied", "کپی شد");
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(target);
      btn.textContent = t("Text selected", "متن انتخاب شد");
    }
    setTimeout(() => (btn.textContent = original), 1500);
  };
}
copy(el("copy"), el("snippet"));
document
  .querySelectorAll<HTMLElement>("article pre,#command")
  .forEach((pre) => {
    const button = document.createElement("button");
    button.textContent = t("Copy", "کپی");
    pre.after(button);
    copy(button, pre);
  });
const managers =
  document.querySelectorAll<HTMLButtonElement>(".managers button");
const installTarget = el("command").textContent!.split(" ").at(-1)!;
function selectManager(btn: HTMLButtonElement) {
  managers.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  const manager = btn.innerText.toLowerCase();
  el("command").textContent =
    manager + (manager === "npm" ? " install " : " add ") + installTarget;
}
managers.forEach((btn) => (btn.onclick = () => selectManager(btn)));
