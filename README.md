# Bestie Birthday Website 🎂

A cinematic, animated birthday wish website built with **GSAP** + **Three.js** (3D scroll gallery).

## What's inside
- **Hero intro** with animated text, floating particles, and a polaroid photo
- **Memory lane** with 3D-tilt photo cards revealed on scroll (GSAP ScrollTrigger)
- **3D scroll gallery** — a real Three.js photo ring that rotates as you scroll
- **Wishes section** with animated message cards + word-by-word reveal
- **Finale** with confetti burst and a "Celebrate again" button
- **Optional background music** (add `public/music.mp3`)

## 1) Add photos
Drop your bestie's photos into:

`public/photos/`

Default expected names:
- `1.jpg` (also used as the hero photo)
- `2.jpg`
- `3.jpg`
- `4.jpg`
- `5.jpg`
- `6.jpg`

You can use `.jpg/.jpeg/.png/.webp`. If you use different names or a different number of photos, update the `PHOTOS` list in `src/main.js`.

## 2) Personalize the text
Open `src/main.js` and edit the `CONFIG` block at the top:

- `name` — her name/nickname
- `heroSubtitle` — line under the main heading
- `finaleMessage` — final birthday message
- `photos` — captions/notes for each photo
- `bigMessage` — the big quote in Chapter 3

## 3) Run locally
```bash
npm install
npm run dev
```
Then open the URL shown in the terminal (usually http://localhost:5173).

## 4) Build / share
```bash
npm run build
npm run preview
```
The `dist/` folder can be deployed to Netlify, Vercel, or GitHub Pages.

## Notes
- If a photo is missing, the site shows a pretty placeholder automatically.
- To enable music, add a file at `public/music.mp3` and click the ♪ button.
