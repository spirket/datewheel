import type { CalendarId, Fields } from "./core.js";
import { dateOf } from "./core.js";
type CalendarDate = ReturnType<typeof dateOf>;

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export interface Holiday {
  date: string;
  title: string;
  color?: string;
}
export interface DayInfo {
  /** Gregorian civil date in the display zone, yyyy-MM-dd. */
  date: string;
  day: number;
  weekday: Weekday;
  weekend: boolean;
  holiday?: Holiday;
  selected: boolean;
  inRange: boolean;
  disabled: boolean;
}
type Icon =
  | "calendar"
  | "cancel"
  | "keyboard"
  | "picker"
  | "prev"
  | "next"
  | "today"
  | "confirm";
export interface Customization {
  controls?: ReturnType<typeof import("./controls.js").calendarControls>;
  icons?: Partial<Record<Icon, string | (() => Node)>>;
  holidays?: readonly Holiday[];
  weekendDays?: readonly Weekday[];
  /** Gregorian dates, or a function that says whether a day is closed. */
  disabledDates?:
    | readonly string[]
    | ((day: { date: string; weekday: Weekday }) => boolean);
  /** A short, non-interactive annotation below the localized day. */
  renderDay?: (day: DayInfo) => Node | string | null | undefined;
}

export function blocked(
  { disabledDates: dates }: Customization,
  draft: Fields[],
  calendar: CalendarId,
) {
  const [from, to = from] = draft.map((d) => dateOf(d, calendar));
  if (typeof dates !== "function")
    return !!dates?.some((d) => d >= from.toString() && d <= to.toString());
  const closed = closedDays(dates);
  for (let d = from; d.compare(to) <= 0; d = d.add({ days: 1 })) {
    if (closed(d)) return true;
    // The last day of the calendar has no next day.
    if (!d.add({ days: 1 }).compare(d)) break;
  }
  return false;
}

export function closedDays(dates: Customization["disabledDates"]) {
  if (typeof dates === "function")
    return (d: CalendarDate) =>
      !!dates({
        date: d.toString(),
        weekday: d.toDate("UTC").getUTCDay() as Weekday,
      });
  const closed = new Set(dates);
  return (d: CalendarDate) => closed.has(d.toString());
}

export function decorate(
  panel: HTMLElement,
  { icons }: Customization,
  manual: boolean,
) {
  if (!icons) return;
  const targets = {
    calendar: "title",
    cancel: "cancel",
    [manual ? "picker" : "keyboard"]: "toggle",
    prev: "prev",
    next: "next",
    today: "today",
    confirm: "confirm",
  };
  for (const [name, target] of Object.entries(targets)) {
    const icon = icons[name as Icon];
    const el = panel.querySelector(
      ".sdw-" + target + ",[data-key=" + target + "]",
    );
    if (icon === undefined || !el) continue;
    const mark = document.createElement("span");
    mark.className = "sdw-icon";
    mark.setAttribute("aria-hidden", "true");
    mark.append(typeof icon === "string" ? icon : icon());
    if (el.hasAttribute("aria-label")) el.replaceChildren(mark);
    else el.prepend(mark);
  }
}
