import type { Theme } from "../dist/react.js";

export const theme = {
  mode: "light",
  colors: { primary: "#075d34" },
} as const satisfies Theme;

export const calendarAppearance = { variant: "calendar", theme } as const;
export const wheelAppearance = { variant: "wheel", theme } as const;
