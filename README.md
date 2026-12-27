# 🇩🇰 Danemark 2026-2027 — site GSM

Plan du voyage en **1 page installable** (PWA), lisible hors-ligne sur smartphone.
29/12/2026 → mi-janvier 2027 : Flémalle → Brême → Odense → Copenhague → Ribe → Flémalle.

## Hébergement

GitHub Pages → **https://julienmiecret.github.io/danemark-2027/**
Chaque push sur `main` met le site à jour en ~1 min.

## Installer sur le téléphone

1. Ouvrir le lien dans le navigateur (Chrome/Safari)
2. Menu → **« Ajouter à l'écran d'accueil »** / « Installer l'application »
3. L'icône 🇩🇰 apparaît, l'app s'ouvre plein écran, fonctionne sans réseau

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Markup seul (6 onglets, ~91 Ko) |
| `styles.css` | Thème clair/sombre, composants |
| `app.js` | Onglets, filtres, checklists (localStorage), boutons copier |
| `sw.js` | Service worker : précache + hors-ligne (versionné) |
| `manifest.json` | PWA : nom, icônes, standalone |
| `.github/workflows/ci.yml` | Vérifie l'intégrité HTML/JS à chaque push |

## Mettre à jour le contenu

Éditer `index.html` (les onglets `<section data-tab="…">`) puis `git push`.
Source de vérité : `.contexte/Danemark2026-2027.md` (dossier projet, pas poussé ici).
