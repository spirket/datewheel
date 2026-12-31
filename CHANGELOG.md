# Changelog

## 1.0.1

- The guide has a page for Next.js and one for Nuxt. The code is the same as in 1.0.0.

## 1.0.0

- The first stable version. The API is the same as in 0.5.0, and only a new major version can break it.

## 0.5.0

- `clearable` adds a Clear button. It runs `onClear`, or the `clear` event in Vue. The form helpers empty the field.
- `disabled` blocks the picker or its trigger.
- `name` submits the value with an HTML form.
- `disabledDates` also takes a function, such as `({ weekday }) => weekday === 5` for every Friday.
- The full adapters grow by about 0.4 KiB and stay under 16 KiB.

## 0.4.1

- `min` and `max` can be between two minute steps, such as 23:59 with `minuteStep={15}`. They no longer throw.
- Escape in a picker no longer closes the application's own dialog around it.
- A drag that ends outside a popover, such as selecting text, no longer closes it and discards the draft.
- The arrow keys stop at the last selectable day instead of losing the focus.
- The year field keeps the focus after Enter, and the keyboard button no longer moves it there.
- A popover opens on the month of its value again after you confirm the same value.
- In a right-to-left page a popover opens next to its button, lined up with its right edge, and no longer at the edge of the window.
- The form helpers accept an empty string as a field without a value.
- A range that ends in the first column has no stray edge, a selected day with a price stays round, and the Persian AM/PM label has its dot on the right side.

## 0.4.0

- The trigger of a popover or bottom sheet shows the current value. Without a value it keeps its label.
- Popovers and bottom sheets animate when they open and close, and a month slides in from its own side. Reduced motion turns this off.
- The calendar keeps the height of six weeks, so a popover no longer jumps while you go through the months.
- One day takes the Tab key and the arrow keys reach the others, so Tab no longer stops at every day.
- Persian months read "فروردین ۱۴۰۴" instead of "۱۴۰۴ فروردین", and have no era in other languages.

## 0.3.1

- Show a single month with previous and next arrows. Keep optional month and year controls and range presets. Remove the two-month option.

## 0.3.0

- Add optional two-month calendars, month/year navigation, inclusive presets, React Hook Form and vee-validate bindings.

## 0.2.3

- Add a visual guide to variants and themes, with direct links to npm and the playground.
- Match Jalali previews to Persian by default while respecting language and direction overrides.

## 0.2.2

- Link directly to the npm package and show installation commands for npm, pnpm, Yarn and Bun.
- Publish tested archives through GitHub Actions with npm provenance.

## 0.2.1

- Customize calendar icons and annotate days with prices or availability.
- Supply holidays, weekend days and blocked dates for your region.
- Validate blocked dates across the entire range, including keyboard and wheel input.
- Preserve the same civil dates across Gregorian and Jalali views.

## 0.2.0

- Added calendar and wheel views, single and range modes, time zones and responsive surfaces for React and Vue.
