# Changelog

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
