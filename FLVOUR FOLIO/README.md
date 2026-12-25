# FlavorFolio

A responsive, 100% pure-vegetarian contemporary dining website built with HTML5, CSS3, Bootstrap 5, and vanilla JavaScript.

## Pages

- **`index.html`** — Landing hero, featured pure-vegetarian dishes, FAQ accordion, and Order Tray integration.
- **`components.html`** — Menu structure, searchable/filterable menu catalog (Starters, Main Course, Meals, Desserts, ₹100–₹800), opening hours table, ambiance media (dining hall photo, interactive audio spectrum player, promo video), 3D isometric dining space floor plan, location map, and quick inquiry form.
- **`reservation.html`** — Table reservation form with dynamic date/hours validation, Sunday closure enforcement, phone auto-formatting, cancellation policy modal, returning-guest autofill, attached pre-order summary, and saved reservation management via `localStorage`.

## Features

- **100% Pure-Veg Menu & Order Tray:** Searchable and category-filterable dish catalog with `localStorage`-persisted cart drawer across all pages.
- **3D Dining Space & Floor Plan:** Interactive drag-to-tilt 3D restaurant map switching between *Main Hall (48 Seats)*, *Window (18 Seats)*, *Jazz Lounge (16 Seats)*, and *Outdoor Patio (24 Seats)*, linked directly to pre-filled reservations.
- **Custom Media Showcase:** Interactive 3D-tilt emblem with Web Audio radial spectrum bars synced to `audio/background.mp3` and an MP4 promo player with custom thumbnail.
- **Image Loading Placeholders:** Smooth `FlaFlo` shimmer loading state on dish and space previews until assets load.

## Folder Structure

```text
flavorfolio/
├── index.html
├── components.html
├── reservation.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── images/
│   ├── flavorfolio-emblem.webp
│   ├── hero-dining.jpg
│   ├── menu-item.jpg
│   ├── promo-poster.jpg
│   ├── space-main-hall.jpg
│   ├── space-window.jpg
│   ├── space-lounge.jpg
│   ├── space-patio.jpg
│   └── ... (menu dish images)
├── audio/
│   └── background.mp3
├── video/
│   └── promo.mp4
├── .gitattributes
├── .gitignore
├── .nojekyll
├── vercel.json
└── README.md
```

## Local Preview

Serve the root folder over HTTP (recommended so Web Audio spectrum analysis and local media behave identically to hosting):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Pushing to GitHub (`origin main`)

This repository is initialized on the `main` branch. Connect your GitHub repository and push:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploying to Vercel

`vercel.json` is configured for zero-build static hosting from the repository root with clean URLs enabled:

1. Import your GitHub repository in the [Vercel Dashboard](https://vercel.com/new) and select the `main` branch (or deploy directly via `npx vercel --prod`).
2. Leave **Framework Preset** as **Other**, **Root Directory** as `./`, and **Build Command** empty (`vercel.json` sets `"framework": null` and `"outputDirectory": "."`).
3. Click **Deploy**. Future pushes to `origin main` will deploy automatically.

## Deploying to GitHub Pages

1. Push this repository to GitHub (`main` branch).
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, then click **Save**.
