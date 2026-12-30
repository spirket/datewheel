import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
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
const html = readFileSync("site/index.html", "utf8")
  .replaceAll("{{version}}", version)
  .replace("{{gzip}}", (Math.max(...sizes) / 1024).toFixed(1))
  .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script"))
  .replace("/*CSS*/", () => css);
mkdirSync("site-dist", { recursive: true });
writeFileSync("site-dist/index.html", html);
const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
if (!canonical) throw new Error("Missing Datewheel canonical URL");
writeFileSync(
  "site-dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${canonical}</loc></url>
</urlset>
`,
);
const file = "spirket-datewheel-" + version + ".tgz";
copyFileSync(file, "site-dist/" + file);

// The Persian guide is README.fa.md as one page.
const { guide } = await import("./guide.ts");
mkdirSync("site-dist/fa", { recursive: true });
writeFileSync("site-dist/fa/index.html", guide(readFileSync("README.fa.md", "utf8"), css));
const pages = ["", "fa/"].map((path) => "<url><loc>https://spirket.github.io/datewheel/" + path + "</loc></url>");
writeFileSync(
  "site-dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.join("") + "</urlset>",
);
