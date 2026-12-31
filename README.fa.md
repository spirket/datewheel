<div dir="rtl">

# Datewheel

با این پکیج، کاربر تاریخ، ساعت یا بازه را از تقویم یا چرخ‌های اسکرولی انتخاب می‌کند. تاریخ را شمسی نمایش می‌دهید و مقدار میلادی را به API می‌فرستید. منطقه‌ی زمانی نمایش هم می‌تواند با منطقه‌ی زمانی خروجی فرق داشته باشد. Datewheel در React و Vue کار می‌کند. [English](README.md)

[سایت](https://spirket.github.io/datewheel/fa/) · [npm](https://www.npmjs.com/package/@spirket/datewheel) · [آزمایشگاه](https://spirket.github.io/datewheel/fa/#play) · [مستندات](https://spirket.github.io/datewheel/fa/install/) · [تغییرات](https://github.com/spirket/datewheel/blob/main/CHANGELOG.md) · [ثبت issue](https://github.com/spirket/datewheel/issues) · [همه‌ی پکیج‌ها](https://spirket.github.io/fa/packages/)

<a name="install"></a>

## نصب

پکیج را با ابزار دلخواه خود نصب کنید:

| ابزار | دستور |
| --- | --- |
| npm | `npm install @spirket/datewheel` |
| pnpm | `pnpm add @spirket/datewheel` |
| Yarn | `yarn add @spirket/datewheel` |
| Bun | `bun add @spirket/datewheel` |

حجم هر آداپتور کامل، بعد از minify و gzip و بدون فریم‌ورک و CSS، کمتر از 16 KiB است. فقط آداپتوری را وارد کنید که لازم دارید. [تست‌های حجم](https://github.com/spirket/datewheel/blob/main/tests/size.ts) این مقدار را کنترل می‌کنند.

### React

</div>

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

<div dir="rtl">

### Vue

</div>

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

<div dir="rtl">

<a name="nextjs"></a>

## Next.js

تاریخ را در یک client component نگه دارید. با `name`، فرم آن را به Server Action می‌فرستد.

</div>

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
      <DateWheel name="day" value={day} onChange={setDay} variant="calendar" displayCalendar="persian" locale="fa-IR" />
      <button>رزرو</button>
    </form>
  )
}
```

<div dir="rtl">

تابع `convertDate` و بقیه‌ی `@spirket/datewheel/core` در سرور هم کار می‌کنند.

</div>

```ts
// app/booking/actions.ts
'use server'

import { convertDate } from '@spirket/datewheel/core'

export async function book(form: FormData) {
  const day = String(form.get('day')) // 2027-03-21
  const jalali = convertDate(day, { from: 'gregory', to: 'persian' }) // 1406-01-01
  // رزرو را اینجا ذخیره کنید.
}
```

<div dir="rtl">

سرور یک المان خالی می‌فرستد و انتخابگر بعد از بارگذاری جاوااسکریپت صفحه در آن ظاهر می‌شود. اگر انتخابگر داخل خود صفحه است، برای المان دور آن `min-height` بگذارید تا صفحه در آن لحظه جابه‌جا نشود. گزینه‌هایی که تابع هستند، مانند `disabledDates` و `onChange`، به client component نیاز دارند.

<a name="nuxt"></a>

## Nuxt

فایل استایل را به تنظیمات Nuxt اضافه کنید و انتخابگر را در هر صفحه‌ای به کار ببرید. به `<ClientOnly>` یا پلاگین نیازی نیست.

</div>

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
    <DateWheel v-model="day" variant="calendar" display-calendar="persian" locale="fa-IR" />
    <button>رزرو</button>
  </form>
</template>
```

<div dir="rtl">

تابع `convertDate` و بقیه‌ی `@spirket/datewheel/core` در مسیرهای سرور هم کار می‌کنند.

</div>

```ts
// server/api/bookings.post.ts
import { convertDate } from '@spirket/datewheel/core'

export default defineEventHandler(async (event) => {
  const { day } = await readBody<{ day: string }>(event)
  return { day, jalali: convertDate(day, { from: 'gregory', to: 'persian' }) }
})
```

<div dir="rtl">

سرور یک المان خالی می‌فرستد و انتخابگر بعد از بارگذاری جاوااسکریپت صفحه در آن ظاهر می‌شود. اگر انتخابگر داخل خود صفحه است، برای المان دور آن `min-height` بگذارید تا صفحه در آن لحظه جابه‌جا نشود.

<a name="shortcuts"></a>

## بازه‌های آماده و جابه‌جایی در تقویم

</div>

```ts
import { calendarControls } from '@spirket/datewheel/controls'
import '@spirket/datewheel/controls.css'

const controls = calendarControls({
  quickJump: true,
  presets: [{ label: 'Last 7 days', days: 7 }, { label: 'Last 30 days', days: 30 }],
})
```

<div dir="rtl">

کنترل‌ها را در React با `controls={controls}` و در Vue با `:controls="controls"` به کامپوننت بدهید. برای نمایش یک ماه در هر صفحه، `variant="calendar"` بگذارید. کاربر با فلش‌های قبلی و بعدی جابه‌جا می‌شود یا مستقیم ماه و سال را انتخاب می‌کند. این جابه‌جایی انتخاب فعلی را عوض نمی‌کند.

بازه‌های آماده در حالت‌های `date-range` و `datetime-range` کار می‌کنند، هم در تقویم و هم در چرخ‌ها. عدد `days` تعداد روزها را با احتساب امروز نشان می‌دهد. دو سر بازه ساعت فعلی را می‌گیرند که به پایین و تا گام دقیقه گرد شده است. متن هر بازه را خودتان بنویسید. هنگام تایید، محدوده‌ی مجاز، روزهای بسته و منطقه‌ی زمانی باز هم بررسی می‌شوند. نسخه‌ی Lite این کنترل‌ها را ندارد.

<a name="forms"></a>

## اتصال به فرم

کتابخانه‌ی فرم خود را نصب کنید. هر دو تابع کمکی اختیاری هستند. تایید، مقدار را در فرم می‌نویسد و فیلد را touched می‌کند. انصراف فقط فیلد را touched می‌کند و مقدار را تغییر نمی‌دهد. نوع فیلد باید با حالت انتخاب یکی باشد: رشته برای یک مقدار و زوج readonly برای بازه. در اتصال مستقیم، تقویم و قالب ورودی و خروجی را یکسان بگذارید.

### React Hook Form

</div>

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

<div dir="rtl">

### Vue و vee-validate

</div>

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

<div dir="rtl">

### پاک کردن، غیرفعال کردن و ارسال با فرم

</div>

```tsx
<DateWheel value={day} onChange={setDay} name="birthday" disabled={saving}
  clearable onClear={() => setDay(undefined)} />
```

<div dir="rtl">

همین مثال در Vue: `<DateWheel v-model="day" name="birthday" clearable @clear="day = undefined" />`

- **`clearable`:** تا وقتی مقداری هست، دکمه‌ی «پاک کردن» را نشان می‌دهد. این دکمه فقط `onClear` (در Vue ایونت `clear`) را اجرا می‌کند، پس مقدار را همان‌جا خالی کنید. توابع کمکی فرم این کار را خودشان انجام می‌دهند: مقدار تکی رشته‌ی خالی می‌شود و بازه null.
- **`disabled`:** انتخابگر یا دکمه‌ی آن را غیرفعال می‌کند و پاپ‌اور باز را می‌بندد.
- **`name`:** مقدار را با فرم HTML ارسال می‌کند، به همان شکلی که در `value` داده‌اید. بازه دو مقدار با یک نام است، اول شروع و بعد پایان. فیلد خالی رشته‌ی خالی می‌فرستد و انتخابگر غیرفعال چیزی نمی‌فرستد.

<a name="modes"></a>

## مقدار

| حالت | مقدار |
| --- | --- |
| date | `2025-03-21` |
| time | `09:30` |
| datetime | `2025-03-21T09:30` |
| date-range، time-range و datetime-range | زوج مرتب از همان رشته‌ها |

ساعت، زمان محلی با دقت دقیقه است. در حالت پیش‌فرض، پکیج منطقه‌ی زمانی را تبدیل نمی‌کند، timestamp نمی‌خواند و تغییر ساعت تابستانی را حساب نمی‌کند. تاریخ بدون ساعت هم از نیمه‌شب مرورگر عبور نمی‌کند، پس روز جابه‌جا نمی‌شود. برای بازه‌ای که از نیمه‌شب می‌گذرد، از `datetime-range` با تاریخ روز بعد استفاده کنید.

<a name="api"></a>

### مرجع API

- پیش‌فرض `inputCalendar` مقدار `gregory` است. `displayCalendar` و `outputCalendar` در نبود مقدار، تقویم ورودی را می‌گیرند.
- پیش‌فرض `inputFormat` و `displayFormat` مقدار `yyyy-MM-dd` است و `outputFormat` از ورودی پیروی می‌کند. قالب‌های `yyyy/MM/dd`، `dd/MM/yyyy` و `MM/dd/yyyy` هم پشتیبانی می‌شوند. ترتیب چرخ‌ها به زبان بستگی دارد. ساعت همیشه `HH:mm` است و در datetime بین تاریخ و ساعت حرف T می‌آید.
- در `v-model` یا کامپوننت کنترل‌شده، تقویم و قالب ورودی و خروجی را یکسان بگذارید. اگر فرق دارند، ورودی را جدا بدهید و خروجی را در ایونت دریافت کنید.
- محدوده‌ی `min` و `max` اختیاری است، خود دو سر را هم شامل می‌شود و با تقویم و قالب ورودی نوشته می‌شود. تنظیم یا مقدار نامعتبر خطا می‌دهد. تاریخ نامعتبری که کاربر تایپ کند، دکمه‌ی تایید را غیرفعال می‌کند.
- مقدار `minuteStep` باید ۶۰ را بدون باقی‌مانده تقسیم کند و دقیقه‌ی ورودی باید با آن بخواند. `hourCycle` مقدار ۱۲ یا ۲۴ می‌گیرد. دکمه‌ی امروز یا اکنون از ساعت دستگاه استفاده می‌کند.
- پیش‌فرض `locale` مقدار `en` است. متن‌های آماده برای en، fa، ar، de، fr، es، tr، zh، ja و th وجود دارند و هر متن را با `messages` عوض می‌کنید. برای fa و ar جهت صفحه راست‌به‌چپ است و با `direction` تغییر می‌کند.
- انتخاب کاربر تا زمان تایید ثبت نمی‌شود. Escape یا دکمه‌ی بستن، مقدار قبلی را برمی‌گرداند و `onCancel` (در Vue ایونت cancel) را اجرا می‌کند. بدون مقدار اولیه، انتخاب از تاریخ و ساعت فعلی و در محدوده‌ی مجاز شروع می‌شود.
- کاربر چرخ را اسکرول می‌کند، می‌کشد یا روی یک ردیف می‌زند. با صفحه‌کلید هم فلش‌ها، Page Up، Page Down، Home و End کار می‌کنند. دکمه‌ی صفحه‌کلید، ورود عددی را باز می‌کند که رقم فارسی، عربی، تایلندی و لاتین می‌پذیرد.
- هر دو آداپتور در سرور یک المان میزبان می‌سازند و انتخابگر را در مرورگر روی آن سوار می‌کنند.

<a name="conversion"></a>

### تبدیل تاریخ بدون کامپوننت

</div>

```ts
import { convertDate } from '@spirket/datewheel/core'
convertDate('2025-03-21', { from: 'gregory', to: 'persian' }) // 1404-01-01
```

<div dir="rtl">

شناسه‌ی تقویم‌ها `gregory`، `persian`، `islamic-umalqura` و `buddhist` است. محاسبه با `@internationalized/date` انجام می‌شود و نام ماه‌ها و رقم‌ها از Intl می‌آیند. تقویم ام‌القری برای سال‌های ۱۳۰۰ تا ۱۶۰۰ قمری جدول دارد و بیرون از آن تقریبی است. اگر این تفاوت مهم است، تاریخ را با `min` و `max` محدود کنید.

<a name="style"></a>

### ظاهر

</div>

```ts
import type { Theme } from '@spirket/datewheel/react'
const theme: Theme = {
  mode: 'system', // light, dark or system
  radius: 24,
  fontFamily: 'system-ui, sans-serif',
  colors: { primary: '#1754ba', contrast: '#fff', selection: '#dce9ff', selected: '#142f67' }
}
```

<div dir="rtl">

تم را در کد به هر یک از کامپوننت‌ها بدهید. پیش‌فرض روشن است. همین رنگ‌ها را می‌توانید با متغیر CSS روی یکی از المان‌های بالاتر هم تنظیم کنید: `--sdw-primary`، `--sdw-contrast`، `--sdw-background`، `--sdw-foreground`، `--sdw-muted`، `--sdw-selection` و `--sdw-selected`. رنگ‌های خود را در هر دو حالت روشن و تیره بررسی کنید.

<a name="views"></a>

## حالت‌های نمایش

- برای جدول ماه `variant="calendar"` و برای چرخ‌ها `wheel` (پیش‌فرض) را بگذارید. در تقویم، Page Up و Page Down ماه را عوض می‌کنند و فلش‌ها روز را. `weekStartsOn` از ۰ (یکشنبه) تا ۶ (شنبه) است.
- انتخابگر در حالت پیش‌فرض داخل صفحه نمایش داده می‌شود. برای باز شدن با دکمه، `presentation` را `popover`، `bottom-sheet` یا `responsive` بگذارید. حالت `responsive` در عرض کمتر از ۶۴۰ پیکسل از پایین صفحه باز می‌شود. Escape و کلیک روی پس‌زمینه انتخاب را لغو می‌کنند. دکمه مقدار فعلی را نشان می‌دهد، و اگر مقداری نباشد برچسب خود را.

<a name="zones"></a>

### منطقه‌ی زمانی

- برای datetime، منطقه‌ی زمانی را با `inputTimeZone`، `timeZone` (نمایش) و `outputTimeZone` و نام IANA بنویسید. مثلاً با ورودی و خروجی `UTC` و نمایش `Asia/Tehran`، مقدار `2026-01-01T23:15` در صفحه `2026-01-02T02:45` نمایش داده می‌شود و بعد از تایید، همان زمان UTC برمی‌گردد.
- فقط datetime بین منطقه‌ها تبدیل می‌شود. در حالت time، منطقه فقط روی «اکنون» اثر دارد. مقدار خروجی offset ندارد، پس منطقه را جدا نگه دارید.
- اگر ساعت محلی به خاطر تغییر ساعت تابستانی وجود نداشته باشد یا دو بار تکرار شود، `disambiguation` تصمیم می‌گیرد: `reject` (پیش‌فرض)، `earlier`، `later` یا `compatible`.

<a name="lite"></a>

### نسخه‌ی Lite

برای چرخ‌های ساده‌ی داخل صفحه، نسخه‌ی Lite را از `@spirket/datewheel/react/lite` یا `@spirket/datewheel/vue/lite` همراه با `@spirket/datewheel/lite.css` وارد کنید. این نسخه گزینه‌های `variant`، `presentation`، `weekStartsOn` و منطقه‌ی زمانی را ندارد.

<a name="spinner"></a>

## چرخ مستقل

اگر برنامه‌ی شما خودش پیش‌نویس، محدوده و تایید را مدیریت می‌کند، همین چرخ را جداگانه به کار ببرید:

</div>

```ts
import { spinner } from '@spirket/datewheel/spinner'
import '@spirket/datewheel/lite.css'

const day = spinner('Day', 1, 31, 12, 1, String, updateDay, false, setMoving)
host.replaceChildren(day)
```

<div dir="rtl">

ورودی‌ها به ترتیب عبارت‌اند از نام برای صفحه‌خوان، کمترین مقدار، بیشترین مقدار، مقدار اولیه، گام، تابع نمایش، تابع تغییر، چرخشی بودن (اختیاری) و تابع حرکت (اختیاری). تغییر بلافاصله اعلام می‌شود. با تابع حرکت، تایید فرم را تا پایان حرکت چرخ عقب بیندازید. اگر چرخ بیرون از پنل است، ارتفاع `--row` را در CSS تعیین کنید.

<a name="customization"></a>

## آیکون، تعطیلات و روزهای بسته

هر دو آداپتور کامل این گزینه‌ها را دارند. همین تنظیمات را در React با `<DateWheel {...settings} />` و در Vue با `<DateWheel v-bind="settings" />` به کار ببرید.

</div>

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

<div dir="rtl">

- **تعطیلات:** تاریخ‌ها را میلادی و با قالب `yyyy-MM-dd` بنویسید. با عوض شدن تقویم، روزها همان می‌مانند. هر تعطیلی یک نشانه، یک توضیح و یک نام برای صفحه‌خوان اضافه می‌کند. اگر یک تاریخ دو بار بیاید، آخرین مورد به کار می‌رود. پکیج هیچ فهرست تعطیلاتی ندارد.
- **بستن روزها با تابع:** به `disabledDates` می‌توانید تابع هم بدهید. مثلاً `disabledDates: ({ weekday }) => weekday === 5` همه‌ی جمعه‌ها را می‌بندد. تابع، تاریخ میلادی (`date`) و روز هفته (`weekday`) را می‌گیرد که در آن یکشنبه ۰ است.
- **`disabledDates`:** هر انتخابی را که یکی از این روزها در آن باشد می‌بندد، حتی اگر روز وسط بازه باشد. این قاعده در چرخ، تقویم، دکمه‌ی امروز و ورود دستی یکسان است. متن خطا را با `messages.invalid` عوض کنید.
- **`weekendDays`:** روزهای آخر هفته را پررنگ می‌کند و به `weekStartsOn` ربطی ندارد. یکشنبه ۰ و شنبه ۶ است. پیش‌فرض در تقویم شمسی جمعه و در بقیه یکشنبه است. با `[]` هیچ روزی پررنگ نمی‌شود.
- **`renderDay`:** اطلاعات روز را می‌گیرد و متن کوتاه، یک المان DOM تازه یا null برمی‌گرداند که زیر عدد روز می‌آید. این مورد و رنگ آخر هفته فقط در تقویم دیده می‌شوند.
- **آیکون‌ها:** کلیدها calendar، cancel، keyboard، picker، prev، next، today و confirm هستند. رشته یا تابعی بدهید که یک المان DOM تازه برمی‌گرداند. رشته همیشه متن است و HTML نمی‌پذیرد. اگر prev و next را عوض می‌کنید، جهت فلش را برای راست‌به‌چپ هم درست کنید.
- نسخه‌ی Lite این گزینه‌ها را ندارد.

<a name="migrate"></a>

## مهاجرت از انتخابگر دیگر

می‌توانید فیلدها را یکی‌یکی از `vue3-persian-datetime-picker` یا `react-multi-date-picker` منتقل کنید. تفاوت اصلی در مقدار است. مقدار در Datewheel یک رشته‌ی ساده مانند `2025-03-21` است که می‌توانید همان را به API بفرستید. کاربر همچنان تاریخ شمسی می‌بیند.

### از vue3-persian-datetime-picker

</div>

```vue
<!-- قبل -->
<DatePicker v-model="day" format="YYYY-MM-DD" display-format="jYYYY/jMM/jDD" />

<!-- بعد -->
<DateWheel v-model="day" variant="calendar" presentation="popover"
  display-calendar="persian" display-format="yyyy/MM/dd" locale="fa-IR" />
```

<div dir="rtl">

انتخابگر قبلی بدون `format` متن شمسی مانند `1404/01/01` می‌دهد. اگر API یا دیتابیس شما چنین مقدارهایی دارد، با این گزینه‌ها آن‌ها را نگه دارید:

</div>

```vue
<DateWheel v-model="day" variant="calendar" presentation="popover"
  input-calendar="persian" input-format="yyyy/MM/dd" locale="fa-IR" />
```

<div dir="rtl">

پکیج Datewheel از Moment استفاده نمی‌کند. اگر جای دیگری از برنامه به آن‌ها نیاز ندارد، `moment` و `moment-jalaali` را هم حذف کنید.

### از react-multi-date-picker

</div>

```tsx
// قبل
import DatePicker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persian_fa from 'react-date-object/locales/persian_fa'

const [day, setDay] = useState(new Date())

<DatePicker value={day} onChange={setDay} calendar={persian} locale={persian_fa} />
```

```tsx
// بعد
import { DateWheel } from '@spirket/datewheel/react'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'

const [day, setDay] = useState<Value>('2025-03-21')

<DateWheel value={day} onChange={setDay} variant="calendar" presentation="popover"
  displayCalendar="persian" displayFormat="yyyy/MM/dd" locale="fa-IR" />
```

<div dir="rtl">

انتخابگر قبلی یک `DateObject` می‌دهد، پس کدی را که آن را به متن یا `Date` تبدیل می‌کند حذف کنید. اگر از قبل یک `Date` دارید، روز آن را در منطقه‌ی زمانی کاربران خود با قالب `yyyy-MM-dd` بنویسید.

### نام جدید گزینه‌ها

| vue3-persian-datetime-picker | react-multi-date-picker | Datewheel |
| --- | --- | --- |
| `type="datetime"` | پلاگین `TimePicker` | `mode="datetime"` |
| `type="time"` | `disableDayPicker` با `TimePicker` | `mode="time"` |
| `range` | `range` | `mode="date-range"` با یک زوج رشته |
| `min`، `max` | `minDate`، `maxDate` | `min`، `max` با تقویم و قالب ورودی |
| `disable` | `mapDays` با `disabled` | `disabledDates` |
| `jump-minute` | ندارد | `minuteStep` |
| `inline` | کامپوننت `Calendar` | `presentation="inline"` که پیش‌فرض است |
| `color` | یک کلاس CSS | `theme.colors.primary` |
| `clearable` | ندارد | `clearable` همراه با `onClear` یا `@clear` |

در Vue نام گزینه‌های Datewheel را با خط تیره بنویسید، مانند `minute-step`.

- مقدار در Datewheel وقتی تغییر می‌کند که کاربر آن را تایید کند. انتخابگرهای قبلی می‌توانند با هر کلیک آن را تغییر دهند.
- انتخاب چند تاریخ جدا از هم و حالت فقط ماه یا فقط سال وجود ندارد. اگر فیلدی به یکی از این‌ها نیاز دارد، همان انتخابگر قبلی را در آن نگه دارید.

<a name="development"></a>

## توسعه‌ی پکیج

همه‌ی دستورها در سرویس Compose پروژه اجرا می‌شوند:

</div>

```sh
docker compose run --rm dev npm ci
docker compose run --rm dev npm test
docker compose run --rm dev npm run size
docker compose run --rm dev npm run demo
docker compose run --rm dev sh -c 'apt-get update && apt-get install -y --no-install-recommends chromium-headless-shell fonts-dejavu-core && CHROMIUM_PATH=/usr/bin/chromium-headless-shell npm run browser'
```

<div dir="rtl">

صفحه‌های فارسی سایت از همین فایل ساخته می‌شوند، پس هر تغییر مستندات را در `README.md`، `README.fa.md` و `site/guide.html` بنویسید.

</div>
