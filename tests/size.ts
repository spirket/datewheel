import { build } from "esbuild";
import { gzipSync } from "node:zlib";
const budgets = {
  core: 6200,
  forms: 400,
  "controls.css": 600,
  reactLite: 12288,
  vueLite: 12288,
  react: 15360,
  vue: 15360,
  "lite.css": 1600,
  "style.css": 3200,
};
for (const [name, budget] of Object.entries(budgets)) {
  const { outputFiles } = await build({
    entryPoints: [
      name.endsWith(".css") ? "src/" + name : "dist/" + name + ".js",
    ],
    bundle: true,
    minify: true,
    external: ["vue", "react"],
    format: "esm",
    write: false,
  });
  const size = gzipSync(outputFiles[0].contents).length;
  console.log(name, size, "gzip bytes");
  if (size > budget) process.exitCode = 1;
}

// Bundle together so calendar math and translations are counted once.
for (const framework of ["react", "vue"]) {
  const { outputFiles } = await build({
    stdin: {
      contents: `export * from "./dist/${framework}.js"; export * from "./dist/controls.js"; export * from "./dist/forms.js";`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    external: ["vue", "react"],
    format: "esm",
    write: false,
  });
  const size = gzipSync(outputFiles[0].contents).length;
  console.log(framework, "with controls and form helpers", size, "gzip bytes");
  if (size > 17 * 1024) process.exitCode = 1;
}
