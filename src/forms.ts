import type { Value } from "./core.js";

/**
 * Connect a Controller field without forwarding its ref or DOM event handlers.
 * An empty string is a field without a value.
 */
export function hookFormField<T extends Value>(field: {
  value: T | null | undefined;
  onChange: (value: T) => void;
  onBlur: () => void;
}) {
  return {
    value: field.value || undefined,
    onChange(value: Value) {
      field.onChange(value as T);
      field.onBlur();
    },
    onCancel: field.onBlur,
    onClear() {
      field.onChange(empty(field.value));
      field.onBlur();
    },
  };
}

// A cleared text field is an empty string, and a cleared range is null.
const empty = <T>(value: T) =>
  (Array.isArray(value) ? null : "") as unknown as NonNullable<T>;

/** Call inside render or computed so Vue tracks the latest field value. */
export function veeField<T extends Value>(field: {
  value: { value: T | null | undefined };
  handleChange: (value: T) => void;
  setTouched: (touched: boolean) => void;
}) {
  return {
    modelValue: field.value.value || undefined,
    "onUpdate:modelValue"(value: Value) {
      field.handleChange(value as T);
      field.setTouched(true);
    },
    onCancel: () => field.setTouched(true),
    onClear() {
      field.handleChange(empty(field.value.value));
      field.setTouched(true);
    },
  };
}
