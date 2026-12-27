#!/usr/bin/env node
// Build : assemblage de src/ → index.html / styles.css / app.js,
// versioning par hash de contenu + régénération de sw.js + nettoyage.
// Usage : éditer src/*, puis `node build.mjs`.
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";

const hash = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const R = (p) => readFileSync(p, "utf8").replace(/\s+$/, "") + "\n";

// Ordre fixe d'assemblage (déterministe, pas de readdir)
const SECTIONS = ["s1-itineraire", "s2-recharge", "s3-parkings", "s4-logement", "sres", "s5-repas", "s6-activites", "s7-asavoir"];
const CSS_FILES = ["tokens", "base", "components", "accordions", "map", "gate", "meteo"];
const JS_FILES = ["version", "gate", "tabs", "cityfilter", "filters", "map", "meteo"];

// 1) styles.css / app.js = concaténation ordonnée des modules
const stylesCss = CSS_FILES.map((n) => R(`src/styles/${n}.css`)).join("");
const appJs = JS_FILES.map((n) => R(`src/scripts/${n}.js`)).join("");

// 2) index.html : assemblage (refs normalisées : styles.<hash>.css → styles.css, idempotent)
const head = R("src/head.html")
  .replace(/styles\.[a-f0-9]{8}\.css/g, "styles.css")
  .replace(/app\.[a-f0-9]{8}\.js/g, "app.js");
const indexHtml = [
  "<!DOCTYPE html>",
  '<html lang="fr">',
  "<head>",
  head.trimEnd(),
  "</head>",
  "<body>",
  R("src/gate.html").trimEnd(),
  "",
  '<div class="wrap">',
  R("src/header.html").trimEnd(),
  "",
  R("src/tabs.html").trimEnd(),
  "",
  SECTIONS.map((n) => R(`src/sections/${n}.html`).trimEnd()).join("\n\n"),
  "",
  R("src/footer.html").trimEnd(),
  "</div>",
  '<script src="app.js" defer></script>',
  "</body>",
  "</html>",
].join("\n");

writeFileSync("index.html", indexHtml);
writeFileSync("styles.css", stylesCss);
writeFileSync("app.js", appJs);

// 3) assets → fichiers versionnés (hash du contenu)
const assets = {};
for (const [src, content] of [["styles.css", stylesCss], ["app.js", appJs]]) {
  const out = src.replace(/\.(css|js)$/, `.${hash(content)}.$1`);
  assets[src] = out;
  writeFileSync(out, content);
}

// 4) index.html : pointage vers les versions hashées
let h = readFileSync("index.html", "utf8");
h = h.split('href="styles.css"').join(`href="${assets["styles.css"]}"`);
h = h.split('src="app.js"').join(`src="${assets["app.js"]}"`);
writeFileSync("index.html", h);

// 5) sw.js depuis le template (le contenu change à chaque build →
//    nouveau service worker installé, anciens caches purgés sur activate)
const swT = readFileSync("sw.template.js", "utf8");
const precache = ["./", "index.html", assets["styles.css"], assets["app.js"], "manifest.json", "icon-192.png", "icon-512.png", "assets/odense-guest.pdf"];
const swVer = hash(JSON.stringify(precache));
writeFileSync("sw.js", swT.split("__PRECACHE__").join(JSON.stringify(precache)).split("__VERSION__").join(swVer));

// 6) nettoyer les anciens fichiers hashés
for (const f of readdirSync(".")) {
  if (/^(styles|app)\.[a-f0-9]{8}\.(css|js)$/.test(f) && !Object.values(assets).includes(f)) {
    unlinkSync(f);
    console.log("  supprimé", f);
  }
}

console.log("build OK");
for (const [s, o] of Object.entries(assets)) console.log("  " + s + " → " + o);
console.log("  sw.js → v" + swVer);
