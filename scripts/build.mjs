// Build dist/js (bundled+minified entries, shared chunks hashed) and
// dist/css (one minified stylesheet per page) from the plain sources.
// Three.js stays external: it loads lazy from jsDelivr via the import map
// in index.html. Committed dist/ is what GitHub Pages serves; CI fails
// when dist/ is stale relative to sources.
import * as esbuild from "esbuild";
import subsetFont from "subset-font";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../js/config.js";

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

// Unlayered and last in bundle: wins over page opacity:0 reveal rules in
// print. Layered core print rule loses to unlayered page rules.
const printRule = '\n@media print{[data-visible="false"]{opacity:1!important}}\n';
const pages = [
  ["home.css", coreNoInput + "\n" + read("css/home-page.css") + printRule],
  ["contact.css", core + "\n" + read("css/contact-page.css") + printRule],
  ["error.css", coreNoInput + "\n" + read("css/error-page.css") + printRule],
];

// Space Grotesk is only used for the hero name (config.name plus the
// hidden "_" probe). Subset the full variable font to just those glyphs:
// 22KB -> ~2KB, variable weight axis preserved.
const fontsOut = path.join(root, "dist", "fonts");
fs.mkdirSync(fontsOut, { recursive: true });
const sgSource = fs.readFileSync(path.join(root, "assets/fonts/space-grotesk.woff2"));
const sgSubset = await subsetFont(sgSource, `${config.name}_ `, { targetFormat: "woff2" });
fs.writeFileSync(path.join(fontsOut, "space-grotesk.woff2"), sgSubset);
console.log("dist/fonts/space-grotesk.woff2".padEnd(28), sgSubset.length, "bytes (subset of", sgSource.length, ")");

for (const [name, css] of pages) {
  // Sources live in css/ and reference ../assets/; output lives in
  // dist/css/, one level deeper, so asset URLs need one more ../
  // Space Grotesk comes from the subset generated above instead.
  const rebased = css
    .replaceAll("../assets/", "../../assets/")
    .replaceAll("../../assets/fonts/space-grotesk.woff2", "../fonts/space-grotesk.woff2");
  const { code } = await esbuild.transform(rebased, { loader: "css", minify: true });
  fs.writeFileSync(path.join(cssOut, name), code);
  console.log(name.padEnd(14), code.length, "bytes");
}

for (const dir of [jsOut, cssOut]) {
  for (const file of fs.readdirSync(dir).sort()) {
    console.log(path.relative(root, path.join(dir, file)).padEnd(28), fs.statSync(path.join(dir, file)).size, "bytes");
  }
}
