import { wheelAppearance } from "./appearance.js";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { createApp, h, shallowRef } from "vue";
import { DateWheel as ReactWheel } from "../dist/react.js";
import { DateWheel as VueWheel } from "../dist/vue.js";
import type { Options } from "../dist/picker.js";
import type { Value, CalendarId, SelectionMode } from "../dist/core.js";
const get = (id: string) => document.getElementById(id) as HTMLInputElement;
const react = createRoot(get("react"));
const props = shallowRef<Options & { modelValue: Value }>({
  modelValue: "2025-03-21",
});
createApp({
  setup: () => () =>
    h(VueWheel, {
      ...props.value,
      "onUpdate:modelValue": (v: Value) => show("vue", v),
    }),
}).mount(get("vue"));
function show(id: string, v: Value) {
  get(id + "-out").textContent = Array.isArray(v) ? v.join(" → ") : String(v);
}
function render() {
  const mode = get("mode").value as SelectionMode;
  const opts: Options = {
    mode,
    locale: get("locale").value,
    displayCalendar: get("calendar").value as CalendarId,
    outputCalendar: get("output").value as CalendarId,
    ...wheelAppearance,
  };
  const values = mode.startsWith("datetime")
    ? ["2025-03-21T09:00", "2025-03-23T18:30"]
    : mode.startsWith("time")
      ? ["09:00", "18:30"]
      : ["2025-03-21", "2025-03-23"];
  const value: Value = mode.endsWith("range")
    ? [values[0], values[1]]
    : values[0];
  react.render(
    createElement(ReactWheel, {
      ...opts,
      value,
      onChange: (v: Value) => show("react", v),
    }),
  );
  props.value = { ...opts, modelValue: value };
  for (const id of ["vue", "react"]) get(id + "-out").textContent = "—";
}
get("controls").oninput = render;
render();
