# Neuroverse (React source)

This folder is the React source of the Neuroverse page. It uses React Three Fiber (React for three.js) with a few drei helpers.

- `src/main.jsx`: starts the app
- `src/App.jsx`: the page: header, Back button, notes sheet, edit access, room labels
- `src/scenes.jsx`: the 3D scenes: the forest and hut outside, and every room inside
- `src/notes.js`: the rooms, side rooms and their objects, and saving notes (notes.json in this repo on GitHub Pages, or the Claude page's database)
- `src/shapes.jsx`: the shelf objects that are still drawn in code
- `src/textures.js`: wood, stone, grass and bark textures drawn in code
- `src/style.css`: the page styles

## Realistic look

- Real 3D models (glTF) and HDRI sky lighting live in `/assets` at the top of this repo. `src/scenes.jsx` lists them at the top with their authors and licences.
- Lighting: HDRI environment light, soft shadows, ACES tone mapping, gentle bloom and vignette.

Models: Book Shelf by local.yany, Cauldron: The Witch's House by ReinoFeanor, Glass Hurricane Candle Holder and Pot of Coals by Eric Chadwick (all CC BY 4.0); Lantern by Microsoft and the HDRIs from Poly Haven (CC0).

## Change and rebuild

```
cd react-app
npm install
npm run build
```

The build writes `dist/index.html` with all the React code inside it. Copy it over the `index.html` at the top of this repo to update the site. For `npm run dev`, copy the top-level `assets` folder into `react-app/public/` first so the models load.
