#!/usr/bin/env node
// Build : versioning par hash de contenu + régénération de sw.js + nettoyage.
// Usage : éditer index.html / styles.css / app.js, puis `node build.mjs` et push.
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";

const hash = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);

// 1) assets source → fichiers versionnés
const assets = {};
for (const src of ["styles.css", "app.js"]) {
  const b = readFileSync(src);
  const out = src.replace(/\.(css|js)$/, `.${hash(b)}.$1`);
  assets[src] = out;
  writeFileSync(out, b);
}

// 2) index.html : pointage vers les versions hashées (idempotent)
let h = readFileSync("index.html", "utf8");
h = h.replace(/styles\.[a-f0-9]{8}\.css/g, "styles.css");
h = h.replace(/app\.[a-f0-9]{8}\.js/g, "app.js");
h = h.split('href="styles.css"').join(`href="${assets["styles.css"]}"`);
h = h.split('src="app.js"').join(`src="${assets["app.js"]}"`);
writeFileSync("index.html", h);

// 3) sw.js depuis le template (le contenu change à chaque build →
//    nouveau service worker installé, anciens caches purgés sur activate)
const swT = readFileSync("sw.template.js", "utf8");
const precache = ["./", "index.html", assets["styles.css"], assets["app.js"], "manifest.json", "icon-192.png", "icon-512.png"];
const swVer = hash(JSON.stringify(precache));
writeFileSync("sw.js", swT.split("__PRECACHE__").join(JSON.stringify(precache)).split("__VERSION__").join(swVer));

// 4) nettoyer les anciens fichiers hashés
for (const f of readdirSync(".")) {
  if (/^(styles|app)\.[a-f0-9]{8}\.(css|js)$/.test(f) && !Object.values(assets).includes(f)) {
    unlinkSync(f);
    console.log("  supprimé", f);
  }
}

console.log("build OK");
for (const [s, o] of Object.entries(assets)) console.log("  " + s + " → " + o);
console.log("  sw.js → v" + swVer);
