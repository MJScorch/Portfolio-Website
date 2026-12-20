<div align="center">

# Matthew Scorziello · Portfolio

**[mscorziello.me](https://www.mscorziello.me/)**

A personal site built around a 2006 Ferrari F2006 that you can spin in real time,<br>
with F1 start lights, a Monza lap traced as you scroll, and a CFD-style sim view.

[![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![three.js](https://img.shields.io/badge/three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-0F172A?logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com)
[![Netlify](https://img.shields.io/badge/Netlify-00C7B7?logo=netlify&logoColor=white)](https://www.netlify.com)
[![License: MIT](https://img.shields.io/badge/code-MIT-e10600)](LICENSE)

<img src="docs/hero.jpg" alt="The hero: a red Ferrari F2006 under studio lighting, with the name Matthew Scorziello in a signature script" width="100%">

</div>

## Highlights

- **Real-time hero car.** The F2006 is rendered with React Three Fiber under a studio HDRI, with clearcoat paint and soft contact shadows. You can drag to orbit it, and it rotates on its own while idle.
- **F1 start lights instead of a loading bar.** Five lights come on one by one, paced by real download progress. They always finish the full sequence, then go out, and the car appears.
- **Sim view.** One button repaints the car as a pressure plot: blue-to-green contours with a band of "air" sweeping from nose to tail.

  <img src="docs/sim.jpg" alt="The same car in sim view, coloured blue and green with pressure contour lines" width="100%">

- **Monza in the background.** A hand-traced outline of the Autodromo Nazionale di Monza sits behind the page, and a red line traces the lap as you scroll.
- **Clean reflections from every angle.** Reflections on the paint are softly limited depending on the viewing angle. Without that, the low-poly bodywork mirrored the studio lights as flat white panels.
- **Small touches.** The Letterboxd shelf is served through a Netlify function. Ambient music starts muted until your first interaction. Animation respects `prefers-reduced-motion`.

## Tech stack

| Layer | Tools |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS v4 |
| 3D | three.js, React Three Fiber, drei |
| Build | Vite, oxlint |
| Hosting | Netlify (static site + one serverless function) |
| Model pipeline | glTF-Transform, sharp |

## Getting started

You need Node 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server at `localhost:5173` |
| `npm run build` | Type-checks, then builds to `dist/` |
| `npm run lint` | Lints with oxlint |
| `npm run preview` | Serves the production build locally |
| `npm run optimize:model` | Rebuilds `public/models/f2006.glb` from the source model (only needed when the model changes) |

The raw source model isn't in the repo. To rebuild it, download the glTF from [Sketchfab](https://sketchfab.com/3d-models/2006-ferrari-f2006-03caa91b72504f9c975b12c1944ebeb2) and unzip it into `2006-ferrari-f2006/` at the repo root.

The Letterboxd shelf is served by a Netlify function. A small Vite plugin runs that function locally, so `npm run dev` behaves like production.

## Project structure

```
src/
├── components/
│   ├── hero/        car scene, model, controls, start lights, sim view
│   ├── layout/      nav, footer, Monza backdrop
│   ├── projects/    project list
│   ├── writing/     Letterboxd shelf
│   ├── contact/     contact section
│   └── shared/      section frame, links, icons
├── data/            links, projects, Monza track geometry
├── hooks/           audio, visibility, scroll, motion preferences
└── lib/             Letterboxd parsing
netlify/functions/   Letterboxd RSS proxy
scripts/             one-off model optimiser
public/              model, HDRI, audio, résumé
```

## Credits

- **3D model:** [“2006 Ferrari F2006”](https://sketchfab.com/3d-models/2006-ferrari-f2006-03caa91b72504f9c975b12c1944ebeb2) by Dave Love, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The site uses a modified copy: broken placeholder textures are replaced with the model's own loose textures, the model is repackaged as a single `.glb`, and the paint, tyre and rim materials are adjusted at runtime.
- **Music:** *Intermezzo* from Mascagni's *Cavalleria rusticana*, performed by the Harid Conservatory Philharmonia, conducted by Arthur Weisberg. Licensed under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) and used unmodified.
- **Fonts:** [Archivo](https://fonts.google.com/specimen/Archivo), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) and [Mrs Saint Delafield](https://fonts.google.com/specimen/Mrs+Saint+Delafield), all under the SIL Open Font License.
- **Circuit outline:** hand-traced from the Monza layout.
- Ferrari, Formula 1 and the sponsor marks on the car's livery belong to their owners. This is a personal, non-commercial site with no affiliation to any of them.

## License

The source code is released under the [MIT License](LICENSE).

The MIT license covers only the code. The 3D model, the music and the fonts belong to their creators and stay under the licences listed above.
