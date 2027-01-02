# Bloodshot motion graphics

[Bloodshot](https://github.com/anomalyco/bloodshot) is a code-first film engine. A film is one source file in the Blood language that turns a time into a frame. Use the bundled starter for full-frame graphics or transparent overlays:

```bash
python3 "$SKILL_DIR/scripts/video_workbench.py" init-motion ./motion-project
cd motion-project
./motion setup     # once per machine: engine source and compiler, about 300 MB
./motion check     # compile, then check every frame on the CPU
./motion still 45  # output/still.png
```

The engine needs macOS 15 or newer on Apple Silicon with the Xcode Command Line Tools. Linux x86_64 also works after installing the packages in the engine's `docs/setup.md`; this starter is tested on macOS only. The `bloodshot` command from Homebrew is a viewer and cannot compile films, so `./motion setup` fetches the source.

`setup` installs one shared copy under `~/.cache/video-editing/`, pinned to the commit in `motion`. Set `BLOODSHOT_HOME` to use another checkout. Bloodshot promises no backward compatibility before 1.0: move the pin on purpose, then rerun `check` and compare stills.

## Model

- `project.example.json` holds the canvas, media paths, copy and colours. Each key is a control bound in `controls` in `film.blood`; add a control there before adding a key. Try one value without editing the file: `./motion run --params-json project.example.json --set title="New line" --still output/try.png --at f45`.
- `film.blood` holds the drawing. `Painter.draw` receives `sample.t_ns` and must draw the same frame for the same time, in any order.
- Layout is in points at 2x: a 1920x1080 canvas is 960x540 points.
- Media paths are relative to the project folder, such as `media/clip.mp4`. Footage fills the canvas and crops. A still is stretched, so export it at the canvas aspect ratio.
- Footage sound is not used. `audio` takes a finished mix, and the render stops if it is outside -24 to -12 LUFS. For anything more, render silent and mix in FFmpeg.

Drive all motion from `sample.t_ns` with `ramp`, `ease_at`, `Seq` or springs. Do not use wall-clock time, network calls, or unseeded randomness.

## Write Blood without guessing

Blood is new, so do not write it from memory. In the engine checkout (`ENGINE` in `motion`):

- `skills/bloodshot/SKILL.md` is the engine's own guide. For graphics work read `references/graphics.md`, `references/direction.md` and `references/type-effects.md` beside it; for footage, `references/footage.md`.
- `./scripts/bloodshot catalog "Stage.video" --limit 3 --json` finds a function or type, with its signature and source line.
- `.toolchain/*/bin/blood guide` covers the language, and `blood guide std` the standard library.

| Need | Start with |
|---|---|
| Titles, captions, lower thirds | `draw_text`, `Stage.text` with `TextReveal`, `exact_advance` to measure |
| Panels, pills, cards | `draw_panel`, `draw_pill`, `Stage.surface` |
| Lines, arrows, drawn paths | `Sketch` with `paint_sketch`, `ShapePath` |
| Logos and icons | `parse_svg` with `draw_svg`, or `Stage.image` for a PNG |
| Charts, cursors, menus | the helpers in `src/stage/kit/` |
| Moving or fading a group | `Stage.layer_begin` and `layer_end` |
| Footage in a frame | `VideoSource` with `Stage.video_clipped` |

**It does not render HTML, CSS or React.** A web component has to be redrawn with the calls above, or captured with `record-agent-browser-demo` and placed as footage or a still. `parse_svg` handles paths and plain fills and strokes; convert text to outlines, and export artwork with gradients or filters as PNG.

## Match a browser layout

Learned from rebuilding a two-minute React film frame for frame:

- **Fonts:** load static TTF files, one slot from 16 up for each weight, with `register_font_file` and `Scene.fonts`. Convert a variable WOFF2 with `uvx --from 'fonttools[woff]' fonttools varLib.instancer`. `FaceTable.measure` gives exact widths for wrapping and tracking.
- **Text weight:** type under about 40 px renders lighter than in a browser. Compare at full size. Use a heavier instance if it matters.
- **Opacity:** layers blend in linear light and CSS blends in sRGB. Over a dark background use `a^2.2`; over a light one use `1 - (1 - a)^2.2`. Shadows need the same correction.
- **Cards:** draw the image in a layer, then add `LayerEffect.mask` (rounded box) and `LayerEffect.drop_shadow`, whose `radius_px` equals the CSS blur. `draw_panel` corners are squircles; use `ui.CornerShape.Rounded` for CSS corners.
- **Layers** do not nest and always sit above unlayered content. Give each moving group its own layer and multiply the scene's fade into its opacity.
- **Dashes** need `caps: ui.CAP_DASH`. Without it the stroke is silently solid.
- **Audio** used by the film must be WAV. To keep a finished AAC track unchanged, render with `--audio-copy track.m4a`.
- **Motion blur** is on by default.

## Output modes

`./motion video` renders an opaque H.264 master. `./motion draft` renders it at half size. Extra flags pass through, such as `./motion video --from f100 --to f160` for a range.

`./motion overlay` uses `project.overlay.example.json` to create a silent transparent ProRes 4444 `.mov`. Composite it over footage in FFmpeg or another editor. Keep `"transparent": true` there; a filled root flattens the alpha channel.

`PROJECT=other.json ./motion video` renders another project file.

### 29.97 and 23.976 fps footage

Bloodshot takes whole frame rates only. For 30000/1001 footage, render the overlay at 30 and count cues in frames of the footage. Then give each overlay frame the footage's timing instead of converting the rate, which would repeat or drop frames:

```text
[1:v]settb=1001/30000,setpts=N[ov];
[0:v][ov]overlay=format=auto:eof_action=pass[vout]
```

For 24000/1001, render at 24 and use `settb=1001/24000`.

## Verification

`check` reports clipping, overlapping or overflowing text, low contrast and sudden jumps without rendering. Fix the cause instead of passing `--no-verify`. Then look at key stills, inspect transparency against light and dark footage, and render transition ranges before the master.

Probe the overlay and require ProRes 4444 plus an alpha-capable pixel format. The file may decode as `yuva444p10le` or `yuva444p12le`, so validate an explicit allowlist:

```bash
python3 "$SKILL_DIR/scripts/video_workbench.py" validate output/overlay.mov \
  --audio-streams 0 --codec prores --profile 4444 \
  --pixel-format yuva444p10le --pixel-format yuva444p12le
```
