import type { CalendarId, Fields } from "./core.js";
import { dateOf } from "./core.js";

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
  disabledDates?: readonly string[];
  /** A short, non-interactive annotation below the localized day. */
  renderDay?: (day: DayInfo) => Node | string | null | undefined;
}

export function blocked(
  { disabledDates: dates }: Customization,
  draft: Fields[],
  calendar: CalendarId,
) {
  if (!dates?.length) return false;
  const [from, to = from] = draft.map((d) => dateOf(d, calendar).toString());
  return dates.some((d) => d >= from && d <= to);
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
