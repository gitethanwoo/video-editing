# Emphasis insert components

Drop this folder into a motion project created by the `video-editing` skill:

```bash
python3 <video-editing>/scripts/video_workbench.py init-motion ./motion
cp -R <point-emphasis>/assets/emphasis-remotion ./motion/src/emphasis
cp -R <point-emphasis>/assets/emphasis-remotion/props ./motion/props
```

Register the composition in `src/Root.tsx`:

```tsx
import {Emphasis} from './emphasis/Emphasis';
import type {EmphasisProps} from './emphasis/types';
// inside <RemotionRoot>, mirroring the existing calculateMetadata pattern:
<Composition id="EmphasisInsert" component={Emphasis} ... />
```

Render one insert per props file, then composite with
`scripts/make_overlay_plan.py`:

```bash
npx remotion still src/index.ts EmphasisInsert output/still.png \
  --props=props/headline.example.json --frame=90        # review first
npx remotion render src/index.ts EmphasisInsert output/insert-1.mp4 \
  --props=props/headline.example.json --codec=h264 --pixel-format=yuv420p --crf=17
```

Scene kinds: `headline` (staggered word reveal + drawn box/underline),
`stat` (struck-through old value, big new value), `chat` (quoted prompt or
message receipt), `list` (staggered bullet reveal). All share a slow
scale/rotate camera drift. Word `at` times are seconds from scene start —
derive them from a word-timestamp transcript so reveals land on speech.

Backgrounds are selected per insert via `"background": {"kind": ...}`:
`code` (default; `backgroundSeed` varies its crop) plus the neutral plates in
`Plates.tsx` — dark (`graphite`, `draft`, `grain`, `ember`, `conic`,
`ledger`, `aurora`) and light (`bone`, `gallery`, `paper`). Light plates flip
the type to dark ink automatically via the `--ink` CSS variables, so scenes
need no changes. Pick a plate motivated by the content — e.g. `paper`
(graph-paper notebook) for a stat, `code` only when the line is about code.
See `props/stat-paper.json` for a worked example. To audition, render the
same scene still across several kinds and tile them into one picker sheet.

Restyle per project: the plates, italic headline weight, and accent color are
a starting point, not a house style. Any `AbsoluteFill` (image plate,
gradient, diagram) can be added as a new plate without touching the scenes.
