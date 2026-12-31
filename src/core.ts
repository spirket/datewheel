import {
  CalendarDate,
  GregorianCalendar,
  PersianCalendar,
  IslamicUmalquraCalendar,
  BuddhistCalendar,
  toCalendar,
} from "@internationalized/date";

const calendars = {
  gregory: new GregorianCalendar(),
  persian: new PersianCalendar(),
  "islamic-umalqura": new IslamicUmalquraCalendar(),
  buddhist: new BuddhistCalendar(),
};
export type CalendarId = keyof typeof calendars;
export type DateFormat =
  "yyyy-MM-dd" | "yyyy/MM/dd" | "dd/MM/yyyy" | "MM/dd/yyyy";

// Only reorder numeric fields. Time is a wall-clock value and never crosses a zone.
export function reformat(text: string, from: DateFormat, to: DateFormat) {
  if (from === to) return text;
  const [date, ...suffix] = text.split("T");
  const values = date.split(from[4] === "-" ? "-" : "/");
  if (values.length !== 3) throw new RangeError("Invalid date format");
  const keys = from.split(/[-/]/);
  return [
    to.replace(/yyyy|MM|dd/g, (token) => values[keys.indexOf(token)]),
    ...suffix,
  ].join("T");
}
export type Mode = "date" | "time" | "datetime";
export type SelectionMode = Mode | `${Mode}-range`;
export type Range = readonly [string, string];
export type Value = string | Range;
export type Fields = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export function ascii(text: string) {
  return text.replace(/[۰-۹٠-٩๐-๙]/g, (c) => String(c.charCodeAt(0) % 16));
}

export function dateOf({ year, month, day }: Fields, calendar: CalendarId) {
  return new CalendarDate(calendars[calendar], year, month, day);
}

/** @internal */
export function withDate(
  value: Fields,
  { year, month, day }: Pick<Fields, "year" | "month" | "day">,
): Fields {
  return { ...value, year, month, day };
}

export function serialize(value: Fields, mode: Mode) {
  const pad = (v: number) => String(v).padStart(2, "0");
  const date = [
    String(value.year).padStart(4, "0"),
    pad(value.month),
    pad(value.day),
  ].join("-");
  const time = [pad(value.hour), pad(value.minute)].join(":");
  return mode === "date" ? date : mode === "time" ? time : date + "T" + time;
}

export function parse(text: string, mode: Mode, calendar: CalendarId): Fields {
  const raw = ascii(text.trim());
  const [date, time] = mode === "time" ? ["2000-01-01", raw] : raw.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = (time ?? "00:00").split(":").map(Number);
  const value = { year, month, day, hour, minute };
  if (
    serialize(value, mode) !== raw ||
    !Object.values(value).every(Number.isInteger) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    (mode !== "time" &&
      serialize({ ...value, ...dateOf(value, calendar) }, "date") !== date)
  )
    throw new RangeError("Invalid " + mode + " for " + calendar);
  return value;
}

export function convert(
  value: Fields,
  from: CalendarId,
  to: CalendarId,
): Fields {
  if (from === to) return { ...value };
  const origin = dateOf(value, from);
  const target = toCalendar(origin, calendars[to]);
  if (target.era === "BC" || target.year > 9999 || origin.compare(target) !== 0)
    throw new RangeError("Date outside target calendar");
  return withDate(value, target);
}

export function convertDate(
  text: string,
  options: { from: CalendarId; to: CalendarId },
) {
  return serialize(
    convert(parse(text, "date", options.from), options.from, options.to),
    "date",
  );
}
