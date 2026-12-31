import type { Presentation } from "./surface.js";
import type { Disambiguation } from "./zone.js";
type Extras = typeof import("./extras.js");
import {
  convert,
  reformat,
  type DateFormat,
  parse,
  serialize,
  withDate,
  dateOf,
  type Fields,
  type Mode,
  type SelectionMode,
  type CalendarId,
  type Value,
} from "./core.js";
import { labels } from "./labels.js";
import { spinner } from "./spinner.js";

export interface Theme {
  mode?: "dark" | "light" | "system";
  colors?: Partial<
    Record<
      | "primary"
      | "background"
      | "foreground"
      | "selected"
      | "selection"
      | "muted"
      | "contrast",
      string
    >
  >;
  radius?: number;
  fontFamily?: string;
}
import type { Customization } from "./custom.js";
export interface Options extends Customization {
  mode?: SelectionMode;
  presentation?: Presentation;
  /** The legacy "hybrid" value renders a fixed calendar. */
  variant?: "wheel" | "calendar" | "hybrid";
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  timeZone?: string;
  inputTimeZone?: string;
  outputTimeZone?: string;
  disambiguation?: Disambiguation;

  inputCalendar?: CalendarId;
  outputCalendar?: CalendarId;
  displayCalendar?: CalendarId;
  inputFormat?: DateFormat;
  displayFormat?: DateFormat;
  outputFormat?: DateFormat;
  hourCycle?: 12 | 24;
  locale?: string;
  direction?: "rtl" | "ltr";
  theme?: Theme;
  minuteStep?: number;
  min?: string;
  max?: string;
  /** Show a button that clears the value. It needs onClear, or the clear event in Vue. */
  clearable?: boolean;
  disabled?: boolean;
  /** Submit the value with a form. A range is two entries of the same name. */
  name?: string;
  messages?: Partial<ReturnType<typeof labels>>;
}
export interface Props extends Options {
  value?: Value;
  onChange?: (value: Value) => void;
  onCancel?: () => void;
  onClear?: () => void;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls: string,
  text = "",
) {
  const el = document.createElement(tag);
  el.className = "sdw-" + cls;
  el.textContent = text;
  return el;
}

function action(key: string, text: string, handler: () => void) {
  const btn = element("button", key, text);
  btn.dataset.key = key;
  btn.type = "button";
  btn.onclick = handler;
  return btn;
}

export function mount(host: HTMLElement, props: Props, extra?: Extras) {
  const view = extra?.surface(host) ?? {
    present: (panel: HTMLElement) => host.replaceChildren(panel),
    close: () => {},
  };

  let page: Fields | undefined;
  let options = props;
  const zone = () => options.timeZone ?? options.inputTimeZone;
  const sourceZone = () => options.inputTimeZone ?? zone();
  const destinationZone = () => options.outputTimeZone ?? sourceZone();
  function translate(
    v: Fields,
    from: CalendarId,
    to: CalendarId,
    src?: string,
    dest?: string,
  ) {
    return mode === "time"
      ? v
      : mode === "date" || !extra
        ? convert(v, from, to)
        : extra.shift(v, from, to, src, dest, options.disambiguation);
  }
  let draft: Fields[] = [];
  let index = 0,
    manual = false,
    clock = false;
  let mode: Mode,
    range: boolean,
    input: CalendarId,
    display: CalendarId,
    output: CalendarId,
    step: number;
  let min: string | undefined, max: string | undefined;
  function current() {
    // Swedish writes a date as 2025-03-21 09:30:00.
    const now = new Date().toLocaleString("sv", { timeZone: zone() });
    const fields = parse(
      now.slice(0, 16).replace(" ", "T"),
      "datetime",
      "gregory",
    );
    fields.minute -= fields.minute % step;
    return mode === "time" ? fields : convert(fields, "gregory", display);
  }
  const iso = "yyyy-MM-dd";
  function read(
    text: string,
    source: CalendarId,
    format: DateFormat = iso,
    external = false,
  ) {
    const value = parse(
      mode === "time" ? text : reformat(text, format, iso),
      mode,
      source,
    );
    return translate(
      value,
      source,
      display,
      external ? sourceZone() : zone(),
      zone(),
    );
  }
  const decode = (v: string) => read(v, input, options.inputFormat, true);
  // Only a value has to be on a step. A limit can be between two, such as 23:59.
  function onStep(value: Fields) {
    if (value.minute % step) throw new RangeError("Minute outside step");
    return value;
  }
  function bounds() {
    min = options.min && serialize(decode(options.min), mode);
    max = options.max && serialize(decode(options.max), mode);
    if (min && max && min > max) throw new RangeError("min exceeds max");
  }
  function reset() {
    if (
      !extra &&
      (options.variant ||
        options.presentation ||
        zone() ||
        options.outputTimeZone)
    )
      throw new Error("Use the full DateWheel adapter");
    const selection = options.mode ?? "date";
    range = selection.endsWith("-range");
    mode = selection.split("-")[0] as Mode;
    input = options.inputCalendar ?? "gregory";
    display = options.displayCalendar ?? input;
    output = options.outputCalendar ?? input;
    step = options.minuteStep ?? 1;
    if (!Number.isInteger(step) || step < 1 || 60 % step)
      throw new RangeError("minuteStep must divide 60");
    const raw = options.value;
    if (
      raw !== undefined &&
      (range
        ? !Array.isArray(raw) || raw.length !== 2
        : typeof raw !== "string")
    )
      throw new TypeError("Invalid value for " + selection);
    for (const z of [zone(), sourceZone(), destinationZone()])
      if (z) new Intl.DateTimeFormat("en", { timeZone: z });
    if (options.outputTimeZone && !zone())
      throw new RangeError("Set timeZone for outputTimeZone");
    bounds();
    const initial = serialize(current(), mode);
    const early = min && initial < min;
    const fallback = () => {
      const item = read(
        early ? min! : max && initial > max ? max : initial,
        display,
      );
      item.minute = Math.min(
        60 - step,
        Math[early ? "ceil" : "floor"](item.minute / step) * step,
      );
      return item;
    };
    draft =
      raw === undefined
        ? Array.from({ length: range ? 2 : 1 }, fallback)
        : [raw].flat().map((v) => onStep(decode(v)));
    index = 0;
    manual = false;
    clock = mode === "time";
    page = undefined;
  }
  function render(focusDay?: number) {
    const grid = options.variant === "calendar" || options.variant === "hybrid";
    const active = host.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined;
    const locale = options.locale ?? "en";
    const lang = new Intl.Locale(locale).language;
    const l = { ...labels(lang), ...options.messages };
    const panel = element("section", "panel");
    panel.lang = locale;
    panel.dir =
      options.direction ?? (["fa", "ar"].includes(lang) ? "rtl" : "ltr");
    panel.setAttribute("aria-label", l[mode]);
    panel.inert = !!options.disabled;
    const theme = options.theme;
    panel.dataset.theme = theme?.mode ?? "light";
    for (const [key, value] of Object.entries(theme?.colors ?? {}))
      panel.style.setProperty("--sdw-" + key, value);
    if (theme?.radius !== undefined)
      panel.style.borderRadius = theme.radius + "px";
    if (theme?.fontFamily) panel.style.fontFamily = theme.fontFamily;
    function cancel() {
      view.close();
      reset();
      render();
      options.onCancel?.();
    }
    panel.onkeydown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        // The browser would also close the application's own dialog around this one.
        e.preventDefault();
        cancel();
      }
    };
    const header = element("div", "header");
    const close = action("cancel", "×", cancel);
    close.setAttribute("aria-label", l.cancel);
    const toggle = action("toggle", "", () => {
      manual = !manual;
      render();
      host.querySelector<HTMLElement>(".sdw-input")?.focus();
    });
    const [svg, path] = ["svg", "path"].map((tag) =>
      document.createElementNS("http://www.w3.org/2000/svg", tag),
    );
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute(
      "d",
      manual
        ? "M6 4h12M6 20h12M4 9h16v6H4z"
        : "M2 5h20v14H2zM6 9h1m3 0h1m3 0h1m3 0h1M6 12h1m3 0h1m3 0h1m3 0h1M8 15h8",
    );
    svg.append(path);
    toggle.append(svg);
    toggle.title = manual ? l.wheel : l.type;
    toggle.setAttribute("aria-label", toggle.title);
    header.append(
      close,
      element(
        "strong",
        "title",
        (range &&
          mode === "date" &&
          {
            fa: ["از چه روزی؟", "تا چه روزی؟"],
            en: ["Start date", "End date"],
          }[lang]?.[index]) ||
          l[mode],
      ),
    );
    header.append(toggle);
    panel.append(header);
    const number = new Intl.NumberFormat(locale, { useGrouping: false });
    const digits = (s: string) =>
      s.replace(/\d/g, (d) => number.format(Number(d)));
    const value = draft[index];
    const shown = (item: Fields, part = mode) =>
      digits(
        part === "time"
          ? serialize(item, part)
          : reformat(serialize(item, part), iso, options.displayFormat ?? iso),
      );
    const error = element("div", "error");
    error.setAttribute("role", "alert");
    const confirm = action("confirm", l.confirm, () => {
      const result = draft.map((item) =>
        mode === "time"
          ? serialize(item, mode)
          : reformat(
              serialize(
                translate(item, display, output, zone(), destinationZone()),
                mode,
              ),
              iso,
              options.outputFormat ?? options.inputFormat ?? iso,
            ),
      );
      view.close();
      // Show the month of the value again, also when it is the same value.
      page = undefined;
      render();
      options.onChange?.(range ? [result[0], result[1]] : result[0]);
    });
    const words =
      mode === "date"
        ? new Intl.DateTimeFormat(locale, {
            calendar: display,
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })
        : undefined;
    const dateLabel = grid ? words : undefined;
    const brief = (item: Fields, label = dateLabel) =>
      label
        ? label.format(dateOf(item, display).toDate("UTC"))
        : shown(item).replace("T", " ");
    function validate(bad = false) {
      const parts = draft.map((item) => serialize(item, mode));
      const invalid =
        parts.some((v) => (min && v < min) || (max && v > max)) ||
        (range && parts[0] > parts[1]);
      if (mode !== "time") {
        try {
          if (extra?.blocked(options, draft, display)) bad = true;
          for (const item of draft) {
            if (mode === "datetime" && zone())
              extra!.zoned(item, display, zone()!, options.disambiguation);
            translate(item, display, output, zone(), destinationZone());
          }
        } catch {
          bad = true;
        }
      }
      panel
        .querySelectorAll(".sdw-summary")
        .forEach((el, i) => (el.textContent = brief(draft[i])));
      for (const part of ["date", "time"] as const) {
        const tab = panel.querySelector(".sdw-" + part);
        if (tab) tab.textContent = shown(draft[index], part);
      }
      error.textContent = bad ? l.invalid : invalid ? l.range : "";
      confirm.disabled = bad || invalid;
    }
    if (range) {
      const group = element("div", "group");
      draft.forEach((_, i) => {
        const tab = action("endpoint" + i, i ? l.end : l.start, () => {
          page = undefined;
          index = i;
          render();
        });
        const summary = element("bdi", "summary");
        summary.dir = dateLabel ? panel.dir : "ltr";
        tab.append(summary);
        tab.setAttribute("aria-pressed", String(index === i));
        group.append(tab);
      });
      panel.append(group);
    }
    if (extra && range && mode !== "time" && !manual)
      options.controls?.shortcuts(panel, current, display, (pair) => {
        draft = pair;
        page = undefined;
        clock = false;
        index = 0;
        render();
      });
    if (manual) {
      const field = element("input", "input");
      field.dataset.key = "manual";
      field.dir = "ltr";
      field.setAttribute("aria-label", l[mode]);
      field.value = shown(value);
      field.oninput = () => {
        try {
          draft[index] = onStep(
            read(field.value, display, options.displayFormat),
          );
          validate();
          field.removeAttribute("aria-invalid");
        } catch {
          field.setAttribute("aria-invalid", "true");
          validate(true);
        }
      };
      field.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          confirm.click();
        }
      };
      panel.append(field);
    } else {
      if (mode === "datetime") {
        const group = element("div", "group");
        for (const part of ["date", "time"] as const) {
          const tab = action(part, shown(value, part), () => {
            clock = part === "time";
            render();
          });
          tab.setAttribute("aria-pressed", String(clock === (part === "time")));
          group.append(tab);
        }
        panel.append(group);
      }
      if (grid && !clock) {
        const start =
          options.weekStartsOn ??
          (lang === "fa" || lang === "ar"
            ? 6
            : lang === "en" && locale !== "en-GB"
              ? 0
              : 1);
        panel.append(
          extra!.calendarGrid({
            host,
            custom: options,
            value,
            page: page ?? value,
            calendar: display,
            locale,
            start,
            rtl: panel.dir === "rtl",
            selected: draft.map((v) => serialize(v, "date")),
            min,
            max,
            today: serialize(current(), "date"),
            navigate: (next, focus) => {
              page = next;
              render(focus);
            },
            select: (next) => {
              if (
                index === 1 &&
                serialize(next, "date") < serialize(draft[0], "date")
              ) {
                // Grid clicks change the day only. Keep both endpoint times.
                draft[0] = withDate(draft[0], next);
              } else {
                draft[index] = next;
              }
              if (range && index === 0) {
                if (serialize(next, mode) > serialize(draft[1], mode))
                  draft[1] = { ...next };
                index = 1;
              }
              page = next;
              render(next.day);
            },
          }),
        );
      } else {
        const tracks = element("div", "tracks");
        const monthFormat = new Intl.DateTimeFormat(locale, {
          calendar: display,
          month: "long",
          timeZone: "UTC",
        });
        function column(key: keyof Fields) {
          const time = key === "hour" || key === "minute";
          const half = key === "hour" && options.hourCycle === 12;
          const limit = {
            year:
              max && mode !== "time"
                ? Math.max(value.year, Number(max.slice(0, 4)))
                : 9999,
            month: 12,
            day: dateOf(value, display).calendar.getDaysInMonth(
              dateOf(value, display),
            ),
            hour: half ? 12 : 23,
            minute: 60 - step,
          };
          const show = (n: number) => {
            if (key === "month")
              return monthFormat.format(
                dateOf({ ...value, month: n, day: 15 }, display).toDate("UTC"),
              );
            return digits(String(n).padStart(time ? 2 : 1, "0"));
          };
          const node = spinner(
            l[key],
            half
              ? 1
              : time
                ? 0
                : key === "year" && min
                  ? Math.min(value.year, Number(min.slice(0, 4)))
                  : 1,
            limit[key],
            half ? value.hour % 12 || 12 : value[key],
            key === "minute" ? step : 1,
            show,
            (n) => {
              value[key] = half ? (n % 12) + (value.hour >= 12 ? 12 : 0) : n;
              if (key === "year" || key === "month") {
                value.day = dateOf(value, display).day;
                const old = tracks.querySelector("[data-key=day]");
                if (old) {
                  column("day");
                  old.replaceWith(tracks.lastElementChild!);
                }
              }
              validate();
            },
            key !== "year",
          );
          node.dataset.key = key;
          tracks.append(node);
        }
        if (clock) {
          tracks.dir = "ltr";
          column("hour");
          column("minute");
          if (options.hourCycle === 12) {
            const period = new Intl.DateTimeFormat(locale, {
              hour: "numeric",
              hour12: true,
              timeZone: "UTC",
            });
            const part = period
              .formatToParts(Date.UTC(2025, 0, 1, value.hour))
              .find((p) => p.type === "dayPeriod")!.value;
            tracks.append(
              action("period", part, () => {
                value.hour = (value.hour + 12) % 24;
                render();
              }),
            );
          }
        } else {
          const order: (keyof Fields)[] = ["ja", "zh"].includes(lang)
            ? ["year", "month", "day"]
            : lang === "en" && locale !== "en-GB"
              ? ["month", "day", "year"]
              : ["day", "month", "year"];
          order.forEach(column);
        }
        panel.append(tracks);
      }
    }
    if (range && grid && mode === "date" && !manual) {
      const days =
        dateOf(draft[1], display).compare(dateOf(draft[0], display)) + 1;
      if (days > 0)
        panel.append(
          element(
            "div",
            "length",
            new Intl.NumberFormat(locale, {
              style: "unit",
              unit: "day",
              unitDisplay: "long",
            }).format(days),
          ),
        );
    }
    const footer = element("div", "footer");
    if (options.clearable && options.value)
      footer.append(
        action("clear", l.clear, () => {
          view.close();
          options.onClear?.();
        }),
      );
    footer.append(
      action("today", mode === "date" ? l.today : l.now, () => {
        page = undefined;
        draft[index] = current();
        render();
      }),
      confirm,
    );
    validate();
    panel.append(error, footer);
    if (zone() && mode !== "date")
      footer.before(element("div", "zone", zone()));
    extra?.decorate(panel, options, manual);
    view.present(
      panel,
      options.presentation ?? "inline",
      l[mode],
      cancel,
      options.presentation &&
        options.value &&
        [options.value]
          .flat()
          .map((v) => brief(decode(v), words))
          .join(" – "),
    );
    host.querySelectorAll(":scope > input").forEach((el) => el.remove());
    if (options.name)
      for (const v of [options.value ?? (range ? ["", ""] : "")].flat()) {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = options.name;
        field.value = v;
        field.disabled = !!options.disabled;
        host.append(field);
      }
    const target = focusDay ? "day" + focusDay : active;
    if (target)
      panel
        .querySelector<HTMLElement>('[data-key="' + target + '"]')
        ?.focus({ preventScroll: true });
  }
  reset();
  render();
  function model(p: Props) {
    return JSON.stringify([
      p.mode,
      p.timeZone,
      p.inputTimeZone,
      p.outputTimeZone,
      p.disambiguation,
      p.inputCalendar,
      p.inputFormat,
      p.value,
      p.minuteStep,
      p.min,
      p.max,
    ]);
  }
  let state = model(options),
    snapshot = JSON.stringify(options);
  function update(next: Props) {
    const nextState = model(next),
      nextSnapshot = JSON.stringify(next);
    const changed = state !== nextState;
    const repaint =
      snapshot !== nextSnapshot ||
      options.renderDay !== next.renderDay ||
      options.icons !== next.icons ||
      (typeof next.disabledDates === "function" &&
        options.disabledDates !== next.disabledDates);

    state = nextState;
    snapshot = nextSnapshot;
    if (
      options.variant !== next.variant ||
      options.displayCalendar !== next.displayCalendar
    )
      page = undefined;
    if (options.presentation !== next.presentation || next.disabled)
      view.close();
    options = next;
    if (changed) reset();
    else {
      const nextDisplay = next.displayCalendar ?? input;
      if (nextDisplay !== display && mode !== "time")
        draft = draft.map((item) => convert(item, display, nextDisplay));
      display = nextDisplay;
      output = next.outputCalendar ?? input;
      bounds();
    }
    if (repaint) render();
  }
  return Object.assign(update, { destroy: view.close });
}
