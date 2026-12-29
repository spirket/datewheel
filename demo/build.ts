import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const js = (
  await build({
    entryPoints: ["demo/index.ts"],
    bundle: true,
    minify: true,
    write: false,
    define: {
      "process.env.NODE_ENV": '"production"',
      __VUE_OPTIONS_API__: "false",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
  })
).outputFiles[0].text;
const calendars =
  '<option value="gregory">Gregorian</option><option value="persian">Jalali</option><option value="islamic-umalqura">Umm al-Qura</option><option value="buddhist">Buddhist</option>';
writeFileSync(
  "preview.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Spirket Datewheel</title>
<style>${readFileSync("demo/playground.css", "utf8")}
${readFileSync("src/style.css", "utf8").replace(/@import.*?;/, readFileSync("src/lite.css", "utf8"))}</style>
<h1><span>Spirket</span> Datewheel</h1><p>Try the same picker in React and Vue. Confirm a selection to see its output.</p>
<div id="controls">
<label>Mode<select id="mode">${["date", "time", "datetime", "date-range", "time-range", "datetime-range"].map((v) => "<option>" + v + "</option>").join("")}</select></label>
<label>Display<select id="calendar">${calendars}</select></label>
<label>Output<select id="output">${calendars}</select></label>
<label>Locale<select id="locale">${["en", "fa", "ar", "de", "fr", "es", "tr", "zh", "ja", "th"].map((v) => "<option>" + v + "</option>").join("")}</select></label>
</div>
<main>${["React", "Vue"].map((name) => "<article><h2>" + name + '</h2><div id="' + name.toLowerCase() + '"></div><output id="' + name.toLowerCase() + '-out">—</output></article>').join("")}</main>
<script>${js.replaceAll("</script", "<\\/script")}</script></html>`,
);
