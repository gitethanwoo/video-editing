---
name: point-emphasis
description: Create kinetic-typography emphasis inserts — brief full-frame motion-graphic cutaways that turn one spoken idea into a designed visual beat over a talking head or podcast video. Use when the user asks to emphasize a phrase, add animated text cards, thesis cards, quote receipts, stat callouts, or staggered word reveals timed to speech, with the original dialogue continuing underneath. Complements find-broll (literal cutaways) and video-editing (compositing and validation).
---

# Point emphasis

Turn a short spoken phrase into a designed full-frame insert: a subordinate background plate, staggered word reveals timed to the speech, an optional annotation stroke, and a slow camera drift — while the original dialogue continues underneath (an L-cut, not a replacement).

Set `SKILL_DIR` to the absolute directory containing this file. Use the adjacent `video-editing` skill for workspace init, source inspection, motion-project scaffolding, review artifacts, rendering, and validation; this skill adds the insert design system and the composite generator.

## When an insert earns its place

Pick two-to-six-word phrases that carry the thesis, a principle, a number, or a quotable line. One insert per idea; a correct empty stretch beats decoration. If the line calls for literal evidence (a product, a person, a receipt from the web), route it through `find-broll` instead — except quotes the speaker owns, which work well as a rendered `chat` receipt.

## Workflow

1. **Observe.** Inspect and transcribe with the video-editing workbench. `--word-timestamps` is not optional for this skill — every reveal, annotation, strike, and SFX hit is timed to a specific spoken word, and segment-level guesses land visibly wrong:

   ```bash
   python3 <video-editing>/scripts/video_workbench.py transcribe src.mp4 work/transcript --word-timestamps
   ```

2. **Plan beats.** For each insert record: the exact phrase, output start/end seconds (start slightly before the phrase is spoken; hold long enough to read), scene kind, and why it merits leaving the speaker.

3. **Get the plan approved.** As with `find-broll`, the beat plan is an editorial proposal, not a render order. Present the beats, every word that will appear on screen (headline text, kickers, labels, quote trimming), and the intended style direction before rendering finals. On-screen text speaks in the user's voice; invented copy the user never approved is a defect even when the motion is good. Cheap stills are fine to accompany the proposal. Drop any beat the user hesitates on — a correct empty stretch beats a wrong card.

4. **Build inserts.** Use the base's container rate (`r_frame_rate`) as authoritative — slightly-VFR camera footage reports a drifted `avg_frame_rate`. Set each insert's canvas fps to the base video's *exact* rate — 29.97 footage means `30000/1001 = 29.97002997`, not 30. A rate mismatch duplicates a frame roughly once a second on the composite and continuous motion (word rises, camera drift) visibly micro-steps; the composite generator rejects mismatched inserts. Scaffold a motion project (`init-motion`), copy in [assets/emphasis-remotion](assets/emphasis-remotion/README.md), register the `EmphasisInsert` composition, and write one props JSON per beat. Scene kinds: `headline`, `stat`, `chat`, `list`. Set word `at` times from the word timestamps (scene-relative seconds). Typecheck, render a still per insert at its final frame, fix, then render each insert to H.264.

5. **Composite.** Describe base + inserts in a manifest and generate the graph and plan:

   ```bash
   python3 "$SKILL_DIR/scripts/make_overlay_plan.py" manifest.json --plan-dir /path/to/edit-project
   python3 <video-editing>/scripts/video_workbench.py render-ffmpeg /path/to/edit-project/render-plan.json
   ```

   The generator probes real insert durations, adds alpha fades at both ends, preserves base dialogue throughout, and pre-measures loudness so `loudnorm` runs in linear two-pass mode (single-pass dynamic mode routinely misses the true-peak target and fails validation).

6. **Review.** Contact sheet for rhythm, a transition strip centered on every insert entrance, and a still of each insert at full build. Check phone-size readability and that reveals land with the spoken words.

## Design principles

- Hierarchy: spoken phrase → word reveal → annotation completion → ambient camera drift. Not every property animates aggressively.
- Keep the background subordinate and *motivated*: a busy plate (code, interface) only when the spoken line is about that content; otherwise pick a neutral plate from `Plates.tsx` (dark: graphite/grain/ember…; light: bone/paper…). A stat over unrelated code reads as decoration. When choosing, render the same card on several plates and tile one picker sheet instead of describing options.
- A gentle Dutch angle (2–3°) plus a slow scale drift (~1.08 → 1.00 or reverse) gives dimension; alternate tilt direction between consecutive inserts.
- Annotation strokes are SVG paths driven by `strokeDashoffset` with `pathLength=1` and `vectorEffect="non-scaling-stroke"`, so one path fits any text box via `preserveAspectRatio="none"`.
- Enter and exit with a short (~0.25 s) alpha fade; the audio continuity carries the cut.
- Vary `backgroundSeed`, scene kind, and camera direction across inserts so they don't read as one template stamped repeatedly.
- Hold the fully assembled card until the viewer can finish reading it: at least ~2.5 s after the last reveal for a single word, and roughly one second per short line for text-heavy cards (a four-line quote card needs ~5 s). A card that exits while the viewer is mid-read is the most common timing defect. Reveals themselves sit on the word's spoken start; holds extend past the phrase into whatever is spoken next — that is the point of an L-cut.
- The manifest's `video_codec` defaults to macOS-only `h264_videotoolbox`; set `"video_codec": "libx264"` on other platforms.
- Skip kickers/eyebrows by default — and never combine a kicker with a `box` annotation; the stroke draws through the kicker line. If the headline is huge, annotated, and spoken aloud, a small caption above it adds nothing — and never lets a component fall back to the browser's default serif; set the font stack everywhere text renders.
- Bridge cuts with blur when the footage suits it (`blur_bridge` in the composite manifest): base ramps to blurred just before the card, resolves from blurred just after. Optionally land a tiny synthesized pop on each word reveal via `sfx` — e.g. `ffmpeg -f lavfi -i "aevalsrc=sin(2*PI*(420+1600*t)*t)*exp(-28*t):d=0.16:s=48000" -af highpass=f=200 pop.wav` — mixed 14-18 dB under dialogue. Study a reference clip's frame strips and spectrogram before inventing timings.
- Do not default to this repo's example styling (orange accent, italic type, code plate). Derive palette and background family from the user's footage and brand.
