# Neuroverse (React source)

This folder is the React source of the Neuroverse page. It uses React Three Fiber (React for three.js) with drei helpers and bloom post-processing.

- `src/App.jsx`: the page: header, Back button, notes sheet, edit access, room labels
- `src/scenes.jsx`: the 3D scenes: the forest, willow and hut outside, and every room inside
- `src/shapes.jsx`: the shelf objects (books, crystals, potions, orbs, the cauldron) and lanterns
- `src/data.js`: the rooms, side rooms and the objects in each
- `src/store.js`: saving notes (notes.json in this repo on GitHub Pages, or the Claude page's database)
- `src/textures.js`: wood, stone, grass, bark, leaf and flame textures drawn in code

## Change and rebuild

```
cd react-app
npm install
npm run build
```

The build writes one file, `dist/index.html`, with all the React code inside it. Copy it over the `index.html` at the top of this repo to update the site. `npm run dev` runs it locally while you edit.
