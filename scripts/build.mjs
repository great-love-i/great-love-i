// Build dist/js (bundled+minified entries, shared chunks hashed) and
// dist/css (one minified stylesheet per page) from the plain sources.
// Three.js stays external: it loads lazy from jsDelivr via the import map
// in index.html. Committed dist/ is what GitHub Pages serves; CI fails
// when dist/ is stale relative to sources.
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const jsOut = path.join(root, "dist", "js");
const cssOut = path.join(root, "dist", "css");
fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
fs.mkdirSync(jsOut, { recursive: true });
fs.mkdirSync(cssOut, { recursive: true });

await esbuild.build({
  entryPoints: [
    path.join(root, "js/entries/home.js"),
    path.join(root, "js/entries/contact.js"),
    path.join(root, "js/entries/not-found.js"),
  ],
  bundle: true,
  format: "esm",
  // Splitting keeps the dynamic Three.js imports (displacement sphere,
  // MacBook) as lazy chunks and shares common code between entries.
  splitting: true,
  minify: true,
  target: "es2020",
  external: ["three", "three/addons/*"],
  outdir: jsOut,
  entryNames: "[name]",
  chunkNames: "chunk-[hash]",
});

// core.css is a concatenation of marker-delimited sections
// (/* ===== css/... ===== */). The input/textarea component CSS is only
// used by the contact page, so home/error bundles drop those sections.
const INPUT_SECTIONS = ["css/components/input.css", "css/components/text-area.css"];

function withoutSections(css, names) {
  return css
    .split(/(?=\/\* ===== )/)
    .filter((part) => !names.some((name) => part.startsWith(`/* ===== ${name} ===== */`)))
    .join("");
}

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const core = read("css/core.css");
const coreNoInput = withoutSections(core, INPUT_SECTIONS);

const pages = [
  ["home.css", coreNoInput + "\n" + read("css/home-page.css")],
  ["contact.css", core + "\n" + read("css/contact-page.css")],
  ["error.css", coreNoInput + "\n" + read("css/error-page.css")],
];

for (const [name, css] of pages) {
  // Sources live in css/ and reference ../assets/; output lives in
  // dist/css/, one level deeper, so asset URLs need one more ../
  const rebased = css.replaceAll("../assets/", "../../assets/");
  const { code } = await esbuild.transform(rebased, { loader: "css", minify: true });
  fs.writeFileSync(path.join(cssOut, name), code);
  console.log(name.padEnd(14), code.length, "bytes");
}

for (const dir of [jsOut, cssOut]) {
  for (const file of fs.readdirSync(dir).sort()) {
    console.log(path.relative(root, path.join(dir, file)).padEnd(28), fs.statSync(path.join(dir, file)).size, "bytes");
  }
}
