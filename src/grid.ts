import {
  dateOf,
  serialize,
  withDate,
  type Fields,
  type CalendarId,
} from "./core.js";
import type { Customization, Weekday } from "./custom.js";
export interface MonthOptions {
  host: HTMLElement;
  custom: Customization;
  value: Fields;
  page: Fields;
  calendar: CalendarId;
  locale: string;
  start: number;
  rtl: boolean;
  selected: string[];
  min?: string;
  max?: string;
  today: string;
  navigate: (month: Fields, focus?: number) => void;
  select: (date: Fields) => void;
}
export function calendarGrid(o: MonthOptions) {
  const first = dateOf({ ...o.page, day: 1 }, o.calendar);
  const count = first.calendar.getDaysInMonth(first);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(o.locale, {
      ...options,
      calendar: o.calendar,
      timeZone: "UTC",
    });
  // Persian has its own order here, because Intl puts the year first or adds an era.
  const heading = (d: typeof first) =>
    o.calendar === "persian"
      ? format({ month: "long" }).format(d.toDate("UTC")) +
        " " +
        new Intl.NumberFormat(o.locale, { useGrouping: false }).format(d.year)
      : format({ month: "long", year: "numeric" }).format(d.toDate("UTC"));
  const title = heading(first);
  const full = format({ dateStyle: "full" });
  const weekday = format({ weekday: "narrow" });
  const number = new Intl.NumberFormat(o.locale);
  const root = document.createElement("div");
  root.className = "sdw-grid";
  const nav = document.createElement("div");
  nav.className = "sdw-nav";
  const caption = document.createElement("strong");
  caption.setAttribute("aria-live", "polite");
  caption.textContent = title;
  const fields = (d: typeof first) => withDate(o.value, d);
  function arrow(delta: number) {
    const next = first.add({ months: delta });
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.key = delta < 0 ? "prev" : "next";
    // The flex row mirrors the buttons. Keep the chosen glyph from mirroring twice.
    b.dir = "ltr";
    b.textContent = delta < 0 !== o.rtl ? "‹" : "›";
    b.setAttribute("aria-label", heading(next));
    b.disabled = next.compare(first) === 0;
    b.onclick = () => o.navigate(fields(next));
    return b;
  }
  nav.append(arrow(-1), caption, arrow(1));
  o.custom.controls?.navigation(o, caption);
  const grid = document.createElement("div");
  grid.className = "sdw-days";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", title);
  for (let i = 0; i < 7; i++) {
    const h = document.createElement("span");
    h.textContent = weekday.format(Date.UTC(2023, 0, 1 + o.start + i));
    grid.append(h);
  }
  const offset = (first.toDate("UTC").getUTCDay() + 7 - o.start) % 7;
  const [start, end] = o.selected;
  const {
    weekendDays = [o.calendar === "persian" ? 5 : 0],
    holidays,
    disabledDates,
    renderDay,
  } = o.custom;
  const events = new Map(holidays?.map((h) => [h.date, h]));
  const closed = new Set(disabledDates);
  const min = o.min?.slice(0, 10) ?? "",
    max = o.max?.slice(0, 10) ?? "~";
  const blocked = (d: typeof first) => {
    const key = serialize(fields(d), "date");
    return key < min || key > max || closed.has(d.toString());
  };
  for (let day = 1; day <= count; day++) {
    const d = first.set({ day });
    const key = serialize(fields(d), "date");
    const cell = document.createElement("button");
    cell.type = "button";
    cell.tabIndex = -1;
    cell.dataset.key = "day" + day;
    if (day === 1) cell.style.gridColumnStart = String(offset + 1);
    const isStart = start === key,
      isEnd = end === key;
    const inRange = !!end && key >= start && key <= end;
    cell.className = "sdw-cell";
    if ((day + offset - 1) % 7 === 0) cell.classList.add("sdw-left");
    if ((day + offset) % 7 === 0) cell.classList.add("sdw-right");
    if (inRange && start !== end)
      cell.classList.add(
        isStart ? "sdw-first" : isEnd ? "sdw-last" : "sdw-between",
      );
    cell.setAttribute("aria-pressed", String(isStart || isEnd));
    if (key === o.today) cell.setAttribute("aria-current", "date");
    const weekday = ((offset + o.start + day - 1) % 7) as Weekday;
    const weekend = weekendDays.includes(weekday);
    if (weekend) cell.dataset.rest = "";
    const date = d.toString();
    const holiday = events.get(date);
    cell.disabled = blocked(d);
    const face = document.createElement("span");
    face.textContent = number.format(day);
    cell.append(face);
    const note = renderDay?.({
      date,
      day,
      weekday,
      weekend,
      holiday,
      selected: isStart || isEnd,
      inRange,
      disabled: cell.disabled,
    });
    if (note != null) {
      const small = document.createElement("small");
      small.append(note);
      face.append(small);
    }
    const label = [
      full.format(d.toDate("UTC")),
      holiday?.title,
      face.lastElementChild?.textContent,
    ]
      .filter(Boolean)
      .join(", ");
    cell.setAttribute("aria-label", label);
    if (holiday) {
      cell.title = holiday.title;
      cell.style.setProperty("--holiday", holiday.color || "currentColor");
    }
    cell.onclick = () => o.select(fields(d));
    cell.onkeydown = (e) => {
      const delta: Record<string, number> = {
        ArrowLeft: o.rtl ? 1 : -1,
        ArrowRight: o.rtl ? -1 : 1,
        ArrowUp: -7,
        ArrowDown: 7,
      };
      const month = e.key === "PageUp" ? -1 : e.key === "PageDown" ? 1 : 0;
      if (!month && !(e.key in delta)) return;
      e.preventDefault();
      let next = d.add(month ? { months: month } : { days: delta[e.key] });
      const days = Math.sign(month || delta[e.key]);
      for (let i = 0; i < closed.size && closed.has(next.toString()); i++)
        next = next.add({ days });
      // Past a limit, stop at the last day that can take the focus.
      while (blocked(next) && next.compare(d)) next = next.subtract({ days });
      o.navigate(fields(next), next.day);
    };
    grid.append(cell);
  }
  // One day takes the Tab key, and the arrow keys reach the others.
  const days = grid.querySelectorAll("button");
  const stop = [days[o.page.day - 1], ...days].find((b) => !b.disabled);
  if (stop) stop.tabIndex = 0;
  root.append(nav, grid);
  // Slide in from the side of the new month.
  const month = o.page.year * 13 + o.page.month;
  const last =
    o.host.querySelector<HTMLElement>(".sdw-grid")?.dataset.month ?? month;
  root.dataset.month = String(month);
  if (+last !== month) root.dataset.turn = month > +last ? "next" : "prev";
  return root;
}
