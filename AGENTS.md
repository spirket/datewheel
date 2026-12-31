# Datewheel

Date, time and range pickers for React and Vue, in one npm package: `@spirket/datewheel`. This file is for changing the package. To use it, read `README.md`.

## Layout

| Path | Has |
| --- | --- |
| `src/core.ts`, `src/zone.ts` | Calendars, formats, time zones and conversion, without a DOM |
| `src/picker.ts`, `src/grid.ts`, `src/spinner.ts`, `src/surface.ts` | The picker, the month grid, the wheels and the popover or bottom sheet |
| `src/controls.ts`, `src/custom.ts`, `src/forms.ts` | Range presets, icons and day rules, and the form helpers |
| `src/react.ts`, `src/vue.ts`, `src/reactLite.ts`, `src/vueLite.ts` | The entry points of the full and the Lite adapters |
| `site/` | The playground in `index.html` and the English guide in `guide.html`. `guide.ts` makes a page from each article there, and a Persian page from each heading with a name in `README.fa.md` |
| `tests/` | The core, the components, the browser, the site and the size |

## Checks

```sh
npm ci
npm test
npm run size
npx playwright install --with-deps chromium
npm run browser
```

## Rules

- React and Vue have the same options and the same behavior.
- A calendar conversion never moves the day. `tests/nowruz.csv` is the reference for Nowruz.
- Lite stays small: no zones, grid, surfaces, controls or day rules.
- Write each change of the guide in `README.md`, `README.fa.md` and `site/guide.html`. Both languages have the same names, which `guide.ts` lists.
- The site is published from `public/datewheel/` of [spirket.github.io](https://github.com/spirket/spirket.github.io). After a change, run `npm run site` and copy `site-dist/` there without the `.tgz`.
- Don't publish, tag, or change a version without the maintainer.
