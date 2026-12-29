import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { mount, type Options } from "./picker.js";
import type { Value } from "./core.js";
export type { Options, Theme } from "./picker.js";
export interface VueProps extends Options {
  modelValue?: Value;
}
export function vueAdapter(extra?: typeof import("./extras.js")) {
  return defineComponent(
    (props: VueProps, { emit }) => {
      const root = ref<HTMLDivElement>();
      const read = () => ({
        ...props,
        value: props.modelValue,
        onChange: (v: Value) => emit("update:modelValue", v),
        onCancel: () => emit("cancel"),
      });
      let cleanup: (() => void) | undefined;
      onBeforeUnmount(() => cleanup?.());
      onMounted(() => {
        const update = mount(root.value!, read(), extra);
        cleanup = update.destroy;
        watch(read, update, { deep: true });
      });
      return () => h("div", { ref: root });
    },
    {
      name: "DateWheel",
      props: [
        "modelValue",
        ...(extra?.fullProps ?? []),
        "mode",
        "inputCalendar",
        "inputFormat",
        "displayFormat",
        "outputFormat",
        "hourCycle",
        "displayCalendar",
        "outputCalendar",
        "direction",
        "locale",
        "theme",
        "minuteStep",
        "min",
        "max",
        "messages",
      ],
      emits: { "update:modelValue": (_v: Value) => true, cancel: () => true },
    },
  );
}

export type { Customization, DayInfo, Holiday, Weekday } from "./custom.js";
