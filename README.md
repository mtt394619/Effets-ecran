# Effets d'écran — PWA

Application web installable sur téléphone (Android / iPhone) qui affiche des animations visuelles plein écran.

## Effets disponibles

Particules • Neige • Pluie • Étoiles (avec étoiles filantes) • Néon (taches lumineuses) • Bulles • Matrix • Confettis • Vagues • **Texte flottant personnalisé** (halo néon, emojis acceptés) • **Logo flottant** (votre image, style économiseur DVD) • **Compte à rebours** (anneau progressif, alerte « Terminé ! »)

6 palettes de couleurs, réglages de quantité et de vitesse, mode **Auto** (change d'effet toutes les 15 s, garde l'écran allumé), capture photo PNG, plein écran.

## Installation sur le téléphone

1. Mettez le dossier en ligne (GitHub Pages, Netlify, Vercel...).
2. Ouvrez l'URL dans le navigateur du téléphone.
3. **Android (Chrome)** : menu ⋮ → « Installer l'application » ou « Ajouter à l'écran d'accueil ».
4. **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».

L'application fonctionne ensuite hors ligne (service worker inclus).

## Utilisation en local

```bash
cd screen-effects
python3 -m http.server 8000
# puis http://localhost:8000
```

## Structure

```
index.html      Page principale
css/style.css   Interface
js/effects.js   Moteur d'effets (canvas)
js/app.js       Interface, réglages, sauvegarde
sw.js           Cache hors ligne
manifest.json   Manifest PWA + icônes
icons/          Icônes PNG (192/512 + maskable)
```
