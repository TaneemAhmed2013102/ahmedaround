# ahmedaround

Personal portfolio of **Taneem Ahmed**: iOS engineering, deep learning research and competitive programming.

Hand-coded static site (HTML, CSS and vanilla JS, no build step or dependencies).

## Features
- Preloader, custom arrow cursor with hover labels, magnetic buttons
- Cursive hero name with a hand-written wipe-in, paint-stroke portrait, text-scramble role switcher
- CV dropdown in the navbar: Data Analyst and iOS CVs, each in English and German
- Spotlight and 3D-tilt cards, project filters, animated counters
- **Colour-vision lab**: drag-to-compare simulation of protanopia, deuteranopia and tritanopia on an autumn photo, with the daltonization formula from the research applied in the browser and a toggle to view both sides as a colour-blind viewer
- Scroll-drawn timeline, pinned horizontal photo gallery, live Dortmund clock
- Respects `prefers-reduced-motion`; responsive down to small phones

## Structure
```
index.html        page content
css/style.css     styles, colours and fonts
js/main.js        interactions and animations
assets/img/       photos (web-optimised)
assets/cv/        CV PDFs (Data / iOS, EN / DE)
```

## Run locally
```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy (GitHub Pages)
Repo **Settings → Pages → Deploy from a branch → `main` / root**.
