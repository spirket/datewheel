import {
  CalendarDateTime,
  fromDate,
  toZoned,
  toTimeZone,
} from "@internationalized/date";
import { convert, type CalendarId, type Fields } from "./core.js";
export type Disambiguation = "reject" | "earlier" | "later" | "compatible";
export function localNow(zone?: string): Fields {
  const now = fromDate(
    new Date(),
    zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  const { year, month, day, hour, minute } = now;
  return { year, month, day, hour, minute };
}
export function zoned(
  value: Fields,
  calendar: CalendarId,
  zone: string,
  policy: Disambiguation = "reject",
) {
  const { year, month, day, hour, minute } = convert(
    value,
    calendar,
    "gregory",
  );
  return toZoned(
    new CalendarDateTime(year, month, day, hour, minute),
    zone,
    policy,
  );
}
export function shift(
  value: Fields,
  source: CalendarId,
  dest: CalendarId,
  from?: string,
  to?: string,
  policy?: Disambiguation,
): Fields {
  if (!from || !to || from === to) return convert(value, source, dest);
  const { year, month, day, hour, minute } = toTimeZone(
    zoned(value, source, from, policy),
    to,
  );
  return convert({ year, month, day, hour, minute }, "gregory", dest);
}
