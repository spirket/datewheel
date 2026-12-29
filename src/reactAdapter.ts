"use client";
import { createElement, useEffect, useRef } from "react";
import { mount, type Props } from "./picker.js";
export type { Props, Options, Theme } from "./picker.js";
export function reactAdapter(extra?: typeof import("./extras.js")) {
  return function DateWheel(props: Props) {
    const root = useRef<HTMLDivElement>(null);
    const update = useRef<ReturnType<typeof mount> | undefined>(undefined);
    useEffect(() => {
      if (update.current) update.current(props);
      else if (root.current) update.current = mount(root.current, props, extra);
    });
    useEffect(
      () => () => {
        update.current?.destroy();
        update.current = undefined;
      },
      [],
    );
    return createElement("div", { ref: root });
  };
}

export type { Customization, DayInfo, Holiday, Weekday } from "./custom.js";
