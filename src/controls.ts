import { dateOf, type Fields, type CalendarId } from "./core.js";
import type { MonthOptions } from "./grid.js";
import { labels } from "./labels.js";

export interface CalendarControls {
  months?: 1 | 2;
  quickJump?: boolean;
  presets?: readonly { label: string; days: number }[];
}

export function calendarControls(config: CalendarControls) {
  const { months = 1, quickJump, presets = [] } = config;
  for (const { days } of presets)
    if (!Number.isInteger(days) || days < 1 || days > 3652059)
      throw new RangeError("Invalid preset length");
  return {
    config,
    grid(o: MonthOptions, render: (options: MonthOptions) => HTMLDivElement) {
      const first = dateOf({ ...o.page, day: 1 }, o.calendar);
      const fields = (d: typeof first) => ({
        ...o.value,
        year: d.year,
        month: d.month,
        day: d.day,
      });
      const left = render(o);
      const nav = left.querySelector(".sdw-nav")!;
      if (quickJump) {
        const l = labels(new Intl.Locale(o.locale).language);
        const months = document.createElement("select");
        const year = document.createElement("input");
        months.dataset.key = "jumpMonth";
        year.dataset.key = "jumpYear";
        months.setAttribute("aria-label", l.month);
        year.setAttribute("aria-label", l.year);
        const names = new Intl.DateTimeFormat(o.locale, {
          month: "long",
          calendar: o.calendar,
          timeZone: "UTC",
        });
        for (let month = 1; month <= 12; month++) {
          const option = document.createElement("option");
          option.textContent = names.format(first.set({ month }).toDate("UTC"));
          option.selected = month === first.month;
          months.append(option);
        }
        year.type = "number";
        year.min = "1";
        year.max = "9999";
        year.value = String(first.year);
        months.onchange = () =>
          o.navigate(fields(first.set({ month: months.selectedIndex + 1 })));
        year.onchange = () => {
          const n = Number(year.value);
          if (Number.isInteger(n) && n >= 1 && n <= 9999)
            o.navigate(fields(first.set({ year: n })));
          else year.value = String(first.year);
        };
        year.onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            year.blur();
          }
        };
        nav.querySelector("strong")!.replaceWith(months, year);
      }
      if (months !== 2) return left;
      const next = first.add({ months: 1 });
      if (next.compare(first) <= 0 || next.year > 9999) return left;
      const right = render({
        ...o,
        page: fields(next),
        select: (date) => o.select(date, fields(first)),
      });
      right.querySelector("[data-key=prev]")!.remove();
      const forward =
        right.querySelector<HTMLButtonElement>("[data-key=next]")!;
      forward.onclick = () => o.navigate(fields(next));
      nav.querySelector("[data-key=next]")!.remove();
      for (const day of right.querySelectorAll<HTMLElement>(".sdw-cell"))
        day.dataset.key = "second" + day.dataset.key;
      const pair = document.createElement("div");
      pair.className = "sdw-pair";
      pair.append(left, right);
      return pair;
    },
    shortcuts(
      panel: HTMLElement,
      current: () => Fields,
      calendar: CalendarId,
      set: (pair: Fields[]) => void,
    ) {
      if (!presets.length) return;
      const row = document.createElement("div");
      row.className = "sdw-presets";
      presets.forEach(({ label, days }, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.key = "preset" + i;
        btn.textContent = label;
        btn.onclick = () => {
          const end = current();
          const { year, month, day } = dateOf(end, calendar).subtract({
            days: days - 1,
          });
          set([{ ...end, year, month, day }, end]);
        };
        row.append(btn);
      });
      panel.append(row);
    },
  };
}
