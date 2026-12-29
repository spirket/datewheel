"use client";
import { reactAdapter } from "./reactAdapter.js";
import type { Props } from "./reactAdapter.js";
export type WheelProps = Omit<
  Props,
  | "variant"
  | "presentation"
  | "timeZone"
  | "inputTimeZone"
  | "outputTimeZone"
  | keyof import("./custom.js").Customization
  | "weekStartsOn"
  | "disambiguation"
>;
export const DateWheel = reactAdapter() as (
  props: WheelProps,
) => ReturnType<ReturnType<typeof reactAdapter>>;
