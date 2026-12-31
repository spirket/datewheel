import { vueAdapter } from "./vueAdapter.js";
import type { VueProps as Props } from "./vueAdapter.js";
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
export const DateWheel = vueAdapter() as import("vue").DefineComponent<
  WheelProps & {
    "onUpdate:modelValue"?: (v: import("./core.js").Value) => void;
    onCancel?: () => void;
    onClear?: () => void;
  }
>;
