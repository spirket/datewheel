[![Datewheel for React and Vue](https://spirket.github.io/package-media/datewheel.gif)](https://spirket.github.io/datewheel/#play)

# Datewheel — React and Vue date, time and range pickers

Datewheel is a TypeScript date picker for React and Vue. Choose dates on a calendar or with scrolling wheels. Show Jalali dates in the form, send Gregorian values to your API and set separate time zones for display and output.

[راهنمای فارسی](https://github.com/spirket/datewheel/blob/main/README.fa.md) · [Website](https://spirket.github.io/datewheel/) · [npm](https://www.npmjs.com/package/@spirket/datewheel) · [Playground](https://spirket.github.io/datewheel/#play) · [Documentation](https://spirket.github.io/datewheel/install/) · [Source](https://github.com/spirket/datewheel) · [Changelog](https://github.com/spirket/datewheel/blob/main/CHANGELOG.md) · [Issues](https://github.com/spirket/datewheel/issues)

[![Tests](https://github.com/spirket/datewheel/actions/workflows/ci.yml/badge.svg)](https://github.com/spirket/datewheel/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-14694b)](https://github.com/spirket/datewheel/blob/main/LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-included-2256ad)
[![npm version](https://img.shields.io/npm/v/@spirket/datewheel)](https://www.npmjs.com/package/@spirket/datewheel) [![Monthly downloads](https://img.shields.io/npm/dm/@spirket/datewheel)](https://www.npmjs.com/package/@spirket/datewheel)

![Full adapter size](https://img.shields.io/badge/gzip-under%2016%20KiB-14694b)

[![Light date range calendar and dark date and time wheels](https://spirket.github.io/package-media/datewheel-variants.png)](https://spirket.github.io/datewheel/#play)

## Getting started

Install `@spirket/datewheel` with your preferred package manager.

| Package manager | Command |
| --- | --- |
| npm | `npm install @spirket/datewheel` |
| pnpm | `pnpm add @spirket/datewheel` |
| Yarn | `yarn add @spirket/datewheel` |
| Bun | `bun add @spirket/datewheel` |

The full adapters are under 16 KiB each after minification and gzip, excluding framework peers and CSS. Import only the adapter you use. [See the size checks](https://github.com/spirket/datewheel/blob/main/tests/size.ts).

### React

```tsx
import { useState } from 'react'
import { DateWheel } from '@spirket/datewheel/react'
import '@spirket/datewheel/style.css'

export function Birthday() {
  const [birthday, setBirthday] = useState('2025-03-21')
  return <DateWheel
    value={birthday}
    inputCalendar="gregory"
    displayCalendar="persian"
    outputCalendar="gregory"
    locale="fa-IR"
    displayFormat="yyyy/MM/dd"
    onChange={next => { if (typeof next === 'string') setBirthday(next) }}
  />
}
```

### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DateWheel } from '@spirket/datewheel/vue'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'

const period = ref<Value>(['2025-03-21T09:00', '2025-03-23T18:30'])
</script>

<template>
  <DateWheel v-model="period" mode="datetime-range"
    display-calendar="persian" locale="fa-IR" :minute-step="15" />
</template>
```

## Next.js

Keep the date in a client component. With `name`, the form sends it to a Server Action.

```tsx
// app/booking/form.tsx
'use client'

import { useState } from 'react'
import { DateWheel } from '@spirket/datewheel/react'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'
import { book } from './actions'

export function BookingForm() {
  const [day, setDay] = useState<Value>('2027-03-21')
  return (
    <form action={book}>
      <DateWheel name="day" value={day} onChange={setDay} variant="calendar" />
      <button>Book</button>
    </form>
  )
}
```

`convertDate` and the rest of `@spirket/datewheel/core` also run on the server.

```ts
// app/booking/actions.ts
'use server'

import { convertDate } from '@spirket/datewheel/core'

export async function book(form: FormData) {
  const day = String(form.get('day')) // 2027-03-21
  const jalali = convertDate(day, { from: 'gregory', to: 'persian' }) // 1406-01-01
  // Save the booking here.
}
```

The server sends an empty element, and the picker appears in it when the page has loaded its JavaScript. For an inline picker, give the element around it a `min-height`, so that the page doesn't move at that moment. Options that are functions, such as `disabledDates` and `onChange`, need a client component.

## Nuxt

Add the stylesheet to the Nuxt config, and use the picker in any page. It needs no `<ClientOnly>` and no plugin.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/datewheel/style.css'],
})
```

```vue
<!-- app/pages/booking.vue -->
<script setup lang="ts">
import { DateWheel } from '@spirket/datewheel/vue'
import type { Value } from '@spirket/datewheel'

const day = ref<Value>('2027-03-21')
const book = () => $fetch('/api/bookings', { method: 'POST', body: { day: day.value } })
</script>

<template>
  <form @submit.prevent="book">
    <DateWheel v-model="day" variant="calendar" />
    <button>Book</button>
  </form>
</template>
```

`convertDate` and the rest of `@spirket/datewheel/core` also run in the server routes.

```ts
// server/api/bookings.post.ts
import { convertDate } from '@spirket/datewheel/core'

export default defineEventHandler(async (event) => {
  const { day } = await readBody<{ day: string }>(event)
  return { day, jalali: convertDate(day, { from: 'gregory', to: 'persian' }) }
})
```

The server sends an empty element, and the picker appears in it when the page has loaded its JavaScript. For an inline picker, give the element around it a `min-height`, so that the page doesn't move at that moment.

## Range shortcuts and calendar navigation

```ts
import { calendarControls } from '@spirket/datewheel/controls'
import '@spirket/datewheel/controls.css'

const controls = calendarControls({
  quickJump: true,
  presets: [{ label: 'Last 7 days', days: 7 }, { label: 'Last 30 days', days: 30 }],
})
```

Pass `controls={controls}` in React or `:controls="controls"` in Vue. Set `variant="calendar"` to show one month at a time. Use the previous and next arrows or jump directly to a month and year. Navigation leaves the draft unchanged.

Presets work with date-range and datetime-range on grids and wheels. Each positive integer counts calendar days including today. Both endpoints use the current display time rounded down to the minute step. Supply your own localized labels. Confirmation still checks bounds, disabled days and time zones. The Lite adapter omits controls.

## Form bindings

Install the form library you use. Both helpers are optional. Confirming writes the value and marks the field touched. Cancelling marks it touched without changing the model. Match the field to the mode, using a string for a single value or a readonly pair for a range. Use matching input and output calendars and formats when binding directly.

### React Hook Form

```tsx
import { useForm, useController } from 'react-hook-form'
import { DateWheel } from '@spirket/datewheel/react'
import { hookFormField } from '@spirket/datewheel/forms'
import '@spirket/datewheel/style.css'

export function Booking() {
  const { control } = useForm({ defaultValues: { day: '2026-05-08' } })
  const { field } = useController({ name: 'day', control })
  return <DateWheel {...hookFormField(field)} variant="calendar" />
}
```

### Vue and vee-validate

```vue
<script setup lang="ts">
import { useField } from 'vee-validate'
import { DateWheel } from '@spirket/datewheel/vue'
import { veeField } from '@spirket/datewheel/forms'
import '@spirket/datewheel/style.css'

const day = useField<string>('day', undefined, { initialValue: '2026-05-08' })
</script>
<template>
  <DateWheel v-bind="veeField(day)" variant="calendar" />
</template>
```


## Clear, disable and submit

```tsx
<DateWheel value={day} onChange={setDay} name="birthday" disabled={saving}
  clearable onClear={() => setDay(undefined)} />
```

In Vue write `<DateWheel v-model="day" name="birthday" clearable @clear="day = undefined" />`.

- `clearable` adds a Clear button while there is a value. It calls `onClear` (Vue `clear`) and changes nothing itself, so clear your model there. The form helpers do it for you: a single value becomes an empty string and a range becomes null.
- `disabled` blocks the picker, or its trigger, and closes an open popover.
- `name` submits the value with the HTML form around the picker, as the text you passed in `value`. A range is two entries of the same name, start first. An empty field sends an empty string, and a disabled picker sends nothing.

## Model

| Mode | Value |
|---|---|
| date | 2025-03-21 |
| time | 09:30 |
| datetime | 2025-03-21T09:30 |
| date-range, time-range, datetime-range | Ordered pair of the corresponding strings |

Time values are local wall-clock values at minute precision. By default there is no
timezone conversion, timestamp parsing, DST resolution or overnight wrap.
Date-only values do not pass through the browser's local midnight.
For an overnight interval use datetime-range with the next day's date.

- `inputCalendar` defaults to gregory. `displayCalendar` and `outputCalendar` default to the input calendar.
- `inputFormat` and `displayFormat` default to yyyy-MM-dd. `outputFormat` defaults to the input format.
  Also supported are yyyy/MM/dd, dd/MM/yyyy and MM/dd/yyyy.
  These control numeric date parts in the model, manual field and range summaries. Wheel order follows locale conventions.
  Time always uses HH:mm in strings. Datetimes use a literal T between date and time.
- For v-model or controlled feedback, keep input and output calendars and formats identical.
  If they differ, bind the input separately and consume the emitted value in an event handler.
- Optional inclusive `min` and `max` use the input calendar, format and precision.
  Invalid configuration or malformed model values throw. Invalid typed selections and reversed intervals disable confirmation.
- `minuteStep` must be a positive divisor of 60. Input minutes must match it.
  `hourCycle` supports 12 and 24. Today/Now uses the device clock.
- `locale` defaults to en. The playground sets `locale="fa"` for Jalali in Automatic mode. An explicit language or direction takes priority. Bundled labels cover en, fa, ar, de, fr, es, tr, zh, ja and th.
  Override individual strings with `messages`. RTL defaults for fa and ar. Set `direction` to rtl or ltr to override.
- Changes stay in a draft until confirmation. Escape or × restores the provided value
  and emits onCancel (Vue cancel). The host controls visibility. A missing value starts at the current date/time within bounds.
- Scroll, drag, tap a row, or focus a column and use arrows, Page Up/Down, Home or End.
  The keyboard button switches to strict numeric entry. Persian, Arabic, Thai and ASCII digits are accepted.
  Reduced motion disables release momentum and snapping animations.
- Both adapters render a host on the server and mount the interactive picker on the client.

### Standalone conversion

```ts
import { convertDate } from '@spirket/datewheel/core'
convertDate('2025-03-21', { from: 'gregory', to: 'persian' }) // 1404-01-01
```

The calendar identifiers are gregory, persian, islamic-umalqura and buddhist.
Calculations use @internationalized/date. Month names and digits come from Intl.
Umm al-Qura uses tabulated years 1300–1600 AH and the library's civil fallback beyond those years.
Use min/max to constrain dates when that distinction matters.

### Styling

```ts
import type { Theme } from '@spirket/datewheel/react'
const theme: Theme = {
  mode: 'system', // light, dark or system
  radius: 24,
  fontFamily: 'system-ui, sans-serif',
  colors: { primary: '#1754ba', contrast: '#fff', selection: '#dce9ff', selected: '#142f67' }
}
```

Set the theme in code on either component. The default is light. Legacy hybrid renders a fixed calendar. CSS custom properties work on an ancestor too.
Available keys are --sdw-primary, --sdw-contrast, --sdw-background, --sdw-foreground,
--sdw-muted, --sdw-selection and --sdw-selected. Check custom palettes in both modes.

## Migrating from another picker

You can move from `vue3-persian-datetime-picker` or `react-multi-date-picker` one field at a time. The main difference is the value. In Datewheel it is a plain string such as `2025-03-21`, which you can send to your API as it is. The user still sees Jalali dates.

### From vue3-persian-datetime-picker

```vue
<!-- Before -->
<DatePicker v-model="day" format="YYYY-MM-DD" display-format="jYYYY/jMM/jDD" />

<!-- After -->
<DateWheel v-model="day" variant="calendar" presentation="popover"
  display-calendar="persian" display-format="yyyy/MM/dd" locale="fa-IR" />
```

Without `format`, the old picker gives Jalali text such as `1404/01/01`. If your API or database already has such values, keep them with these options:

```vue
<DateWheel v-model="day" variant="calendar" presentation="popover"
  input-calendar="persian" input-format="yyyy/MM/dd" locale="fa-IR" />
```

Datewheel doesn't use Moment. If nothing else in your application needs them, you can remove `moment` and `moment-jalaali` too.

### From react-multi-date-picker

```tsx
// Before
import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'

const [day, setDay] = useState(new Date())

<DatePicker value={day} onChange={setDay} calendar={persian} locale={persian_fa} />
```

```tsx
// After
import { DateWheel } from '@spirket/datewheel/react'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'

const [day, setDay] = useState<Value>('2025-03-21')

<DateWheel value={day} onChange={setDay} variant="calendar" presentation="popover"
  displayCalendar="persian" displayFormat="yyyy/MM/dd" locale="fa-IR" />
```

The old picker gives a `DateObject`, so remove the code that turns it into text or a `Date`. A `Date` that you already have needs one step: write its day as `yyyy-MM-dd` in the time zone of your users.

### The options with new names

| vue3-persian-datetime-picker | react-multi-date-picker | Datewheel |
| --- | --- | --- |
| `type="datetime"` | The `TimePicker` plugin | `mode="datetime"` |
| `type="time"` | `disableDayPicker` with `TimePicker` | `mode="time"` |
| `range` | `range` | `mode="date-range"`, with a pair of strings |
| `min`, `max` | `minDate`, `maxDate` | `min`, `max`, in the calendar and format of the input |
| `disable` | `mapDays` with `disabled` | `disabledDates` |
| `jump-minute` | None | `minuteStep` |
| `inline` | The `Calendar` component | `presentation="inline"`, which is the default |
| `color` | A CSS class | `theme.colors.primary` |
| `clearable` | None | `clearable`, with `onClear` or `@clear` |

In Vue, write the names of Datewheel in kebab case, such as `minute-step`.

- Datewheel changes the value when the user confirms. The old pickers can change it at each click.
- It has no selection of several separate dates, and no mode for only a month or a year. If a field needs one of these, keep the old picker there.

## Development

All commands run in the project Compose service.

```sh
docker compose run --rm dev npm ci
docker compose run --rm dev npm test
docker compose run --rm dev npm run size
docker compose run --rm dev npm run demo
docker compose run --rm dev sh -c 'apt-get update && apt-get install -y --no-install-recommends chromium-headless-shell fonts-dejavu-core && CHROMIUM_PATH=/usr/bin/chromium-headless-shell npm run browser'
```

The size test bundles each consumer entry with esbuild, excluding only the framework peers,
then measures minified gzip bytes. CSS is measured separately.
The Nowruz reference comes from Spirket's MIT-licensed laravel-jalali testdata.
Day, month and clock columns wrap independently when at least five options are available. Years stop at the bounds.

## Full picker

Run `docker compose run --rm dev npm run site` to build the full offline playground,
API reference and downloadable package in site-dist. Open site-dist/index.html.

- Choose `variant="calendar"` for a month grid, or `wheel` (default).
  Page Up/Down navigate months and arrow keys move the day focus. weekStartsOn accepts 0 (Sunday) to 6 (Saturday).
- Presentation is inline by default. Choose popover, bottom-sheet, or responsive for a modal trigger.
  Responsive opens a bottom sheet below 640px. Escape and backdrop cancel the draft.
  The trigger shows the current value, and its label when there is none.
- Use inputTimeZone, timeZone (display), and outputTimeZone with IANA identifiers for datetime values.
  For example, inputTimeZone="UTC", timeZone="Asia/Tokyo" and outputTimeZone="UTC" display
  2026-01-01T23:15 as 2026-01-02T08:15 and return the original UTC time after confirmation.
  Input and display fall back to one another. Output defaults to input.
  Only datetimes convert zones. For times without a date the zone affects Now only.
  Values do not carry offsets. Use disambiguation="reject" (default), earlier, later or compatible for DST gaps and overlaps.
  Supply UTC models for time-sensitive data and retain the zone separately.
- To use only inline wheels with manual input and calendar conversion, import
  @spirket/datewheel/react/lite or @spirket/datewheel/vue/lite and @spirket/datewheel/lite.css.
  Omit variant, presentation, weekStartsOn and zone options on these entry points.

## Standalone spinner

Use the same spinner as the picker when the host manages drafts, limits and confirmation.

```ts
import { spinner } from '@spirket/datewheel/spinner'
import '@spirket/datewheel/lite.css'

const day = spinner('Day', 1, 31, 12, 1, String, updateDay, false, setMoving)
host.replaceChildren(day)
```

Arguments are the accessible label, minimum, maximum, initial value, step, formatter,
change callback, optional cyclic flag and optional motion callback. Changes are
immediate. The motion callback lets a form defer confirmation until dragging and
easing finish. Give the host a CSS `--row` height if it is outside a panel.

## Custom icons, holidays and availability

The full React and Vue adapters share these options. Use the same settings with
`<DateWheel {...settings} />` in React or `<DateWheel v-bind="settings" />` in Vue.

```ts
import type { Options } from '@spirket/datewheel/react'
// Vue projects can import Options from @spirket/datewheel/vue instead.
const settings = {
  variant: 'calendar',
  icons: { confirm: '✓', cancel: '✕', calendar: '✦' },
  holidays: [{ date: '2026-05-01', title: 'Labour Day', color: '#b44120' }],
  weekendDays: [5, 6],
  disabledDates: ['2026-05-18', '2026-05-19'],
  renderDay: ({ weekend, disabled }) => disabled ? null : weekend ? '$95' : '$70'
} satisfies Options
```

- Supply your region's holidays using Gregorian `yyyy-MM-dd` keys in the display time zone. Switching calendars preserves those dates. A holiday adds a marker, tooltip and accessible label. The last entry per date wins.
- `disabledDates` also takes a function: `disabledDates: ({ weekday }) => weekday === 5` closes every Friday. It gets the Gregorian `date` and the `weekday`, where 0 is Sunday.
- `disabledDates` blocks any selection containing a listed date, including the interior of a range. This applies to wheel, grid, Today and manual entry. Time-only modes ignore it. Customize the error with `messages.invalid`.
- `weekendDays` controls highlighting separately from weekStartsOn. Sunday is 0 and Saturday is 6. Defaults are Friday for Persian and Sunday otherwise. Use [] for none.
- `renderDay` receives DayInfo with date, day, weekday, weekend, holiday, selected, inRange and disabled. Return short text, a fresh non-interactive DOM node, or null below the day number. The day and weekend decorations appear in the grid only.
- Icon keys are calendar, cancel, keyboard, picker, prev, next, today and confirm. Use strings or functions returning fresh trusted DOM nodes, including SVG. Supply RTL-aware arrows when overriding prev and next. Strings are text, never raw HTML. Replace callback references when data changes.
- These options are omitted from Lite. [Try the playground](https://spirket.github.io/datewheel/#play) or see the [SVG example](https://spirket.github.io/datewheel/#customization).
