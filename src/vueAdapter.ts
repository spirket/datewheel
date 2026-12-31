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
        onClear: () => emit("clear"),
      });
      onMounted(() => {
        const update = mount(root.value!, read(), extra);
        onBeforeUnmount(update.destroy);
        watch(read, update, { deep: true });
      });
      return () => h("div", { ref: root });
    },
    {
      name: "DateWheel",
      props: Object.assign(
        Object.fromEntries(
          ("modelValue mode inputCalendar inputFormat displayFormat outputFormat hourCycle displayCalendar outputCalendar direction locale theme minuteStep min max name messages" +
            (extra?.fullProps ?? "")
          )
            .split(" ")
            .map((key) => [key, null]),
        ),
        // Only these take an attribute without a value.
        { clearable: Boolean, disabled: Boolean },
      ) as unknown as (keyof VueProps)[],
      emits: { "update:modelValue": (_v: Value) => true, cancel: () => true, clear: () => true },
    },
  );
}

export type { Customization, DayInfo, Holiday, Weekday } from "./custom.js";
