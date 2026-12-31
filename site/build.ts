import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { describe, directory, english, groups, guide, persian, sections } from "./guide.ts";
const js = (
  await build({
    entryPoints: ["site/main.ts"],
    bundle: true,
    write: false,
    minify: true,
    define: {
      "process.env.NODE_ENV": '"production"',
      __VUE_OPTIONS_API__: "false",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
  })
).outputFiles[0].text;
const css = (
  await build({
    stdin: {
      contents: '@import "./site/site.css"; @import "./src/style.css"; @import "./src/controls.css";',
      loader: "css",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    minify: true,
  })
).outputFiles[0].text;
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const { gzipSync } = await import("node:zlib");
const sizes = await Promise.all(["react", "vue"].map(async framework => {
  const bundle = await build({
    entryPoints: ["dist/" + framework + ".js"], bundle: true, minify: true,
    external: ["vue", "react"], format: "esm", write: false,
  });
  return gzipSync(bundle.outputFiles[0].contents).length;
}));
const en = english(readFileSync("site/guide.html", "utf8"));
const fa = persian(readFileSync("README.fa.md", "utf8"));
mkdirSync("site-dist/fa", { recursive: true });
for (const [from, to, lang, pages] of [["index", "", "en", en], ["fa", "fa/", "fa", fa]] as const)
  writeFileSync(
    "site-dist/" + to + "index.html",
    readFileSync("site/" + from + ".html", "utf8")
      .replaceAll("{{version}}", version)
      .replace("{{gzip}}", (Math.max(...sizes) / 1024).toFixed(1))
      .replace("{{sections}}", JSON.stringify(sections))
      .replace("<!--DOCS-->", () => directory(lang, pages))
      .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script"))
      .replace("/*CSS*/", () => css),
  );
const file = "spirket-datewheel-" + version + ".tgz";
copyFileSync(file, "site-dist/" + file);

// The pages of the guide have the style of the site without the picker's.
const style = await build({ entryPoints: ["site/site.css"], write: false, minify: true });
writeFileSync("site-dist/page.css", style.outputFiles[0].text);
copyFileSync("site/mark.svg", "site-dist/mark.svg");
const paths = [...guide("en", en), ...guide("fa", fa)];
for (const [path, page] of paths) {
  mkdirSync("site-dist/" + path, { recursive: true });
  writeFileSync("site-dist/" + path + "index.html", page);
}
const pages = ["", "fa/", ...paths.map(([path]) => path)].map((path) => "<url><loc>https://spirket.github.io/datewheel/" + path + "</loc></url>");
writeFileSync(
  "site-dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.join("") + "</urlset>",
);

// llms.txt lists the pages for language models, as https://llmstxt.org describes.
const site = "https://spirket.github.io/datewheel/";
const text = (html: string) => html.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const list = (pages: typeof en, folder: string, lang: "en" | "fa") =>
  groups
    .map(
      (group) =>
        `### ${group[lang]}\n\n` +
        group.names.map((name) => `- [${text(pages.get(name)!.title)}](${site}${folder}${name}/): ${text(describe(pages.get(name)!.html))}\n`).join(""),
    )
    .join("\n");
writeFileSync(
  "site-dist/llms.txt",
  `# Datewheel

> Date, time and range picker for React and Vue, with a calendar or scrolling wheels. It shows Jalali (Persian), Gregorian, Umm al-Qura and Buddhist dates, and returns plain strings such as 2025-03-21. MIT license.

Install it with \`npm install @spirket/datewheel\`. React uses \`@spirket/datewheel/react\`, Vue uses \`@spirket/datewheel/vue\`, and both need \`@spirket/datewheel/style.css\`.

## The guide

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/datewheel/main/README.md)

${list(en, "", "en")}
## The guide in Persian

${list(fa, "fa/", "fa")}
## Source

- [Repository](https://github.com/spirket/datewheel)
- [npm](https://www.npmjs.com/package/@spirket/datewheel)
`,
);
