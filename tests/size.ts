import { build } from "esbuild";
import { gzipSync } from "node:zlib";
const budgets = {
  core: 6200,
  reactLite: 12288,
  vueLite: 12288,
  react: 15360,
  vue: 15360,
  "lite.css": 1600,
  "style.css": 3100,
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
