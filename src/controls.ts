import { dateOf, type Fields, type CalendarId } from "./core.js";
import type { MonthOptions } from "./grid.js";
import { labels } from "./labels.js";

export interface CalendarControls {
  quickJump?: boolean;
  presets?: readonly { label: string; days: number }[];
}

export function calendarControls(config: CalendarControls) {
  const { quickJump, presets = [] } = config;
  for (const { days } of presets)
    if (!Number.isInteger(days) || days < 1 || days > 3652059)
      throw new RangeError("Invalid preset length");
  return {
    config,
    navigation(o: MonthOptions, caption: HTMLElement) {
      if (!quickJump) return;
      const first = dateOf({ ...o.page, day: 1 }, o.calendar);
      const fields = (d: typeof first) => ({
        ...o.value,
        year: d.year,
        month: d.month,
        day: d.day,
      });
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
      caption.replaceWith(months, year);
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
