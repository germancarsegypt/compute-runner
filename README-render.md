# GCE 3D rig — render package

Remotion + three.js rig for the «إزاي بيشتغل» series. 9:16 vertical, dark studio look,
Arabic labels on the right with a 64px margin, max 4 labels on screen at a time.

## Compositions (1080x1920, 30 fps)

| id | frames | notes |
| --- | --- | --- |
| `CabinFilter` | 300 (10 s) | cabin filter panel: pleats, airflow, dust build-up |
| `OilFilter` | 300 (10 s) | spin-on oil filter cutaway |
| `SparkPlug` | 360 (12 s) | spark plug |
| `CabinFilterFlat` / `OilFilterFlat` / `SparkPlugFlat` | same | cheaper lighting, no shadows, for backgrounds |

Each also has a `*Preview` variant at 720x1280 for fast checks.

## Render

    npx remotion render build CabinFilter out/cabin.mp4 --props=props.json

Build the bundle first: `npx remotion bundle src/index.ts --out-dir build`

WebGL note: on headless Chrome only the `swangle` GL backend works.
`remotion.config.ts` already sets `setChromiumOpenGlRenderer('swangle')`.

## Props (no content text is stored in the repo)

    {"partTitle": "فِلْتِر الكَابِينَة", "series": "إِزاي بِيشْتَغَل"}

Labels can also be passed in as props (id, text, anchor [x,y,z], appear frame); when
omitted the scene uses its built-in spec. Sources for any claim live in the sidecar
markdown next to the video, never on screen.

## Assets

None. Every model is procedural geometry in `src/rig/parts/`; there are no texture,
model or font files to fetch (the Arabic font is loaded from Google Fonts at render time).
