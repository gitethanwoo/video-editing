---
name: make-product-video
description: Make a narrated product video from a working app, such as a demo, walkthrough, sizzle reel, launch video or feature announcement. Covers three styles, screen recording, motion graphics, voiceover direction, music, sound effects, mixing and delivery.
---

# Make a product video

This skill helps produce narrated product videos. It leans on two other skills:

- `record-agent-browser-demo` (this repository) for recording real UI with the `agent-browser` CLI.
- `video-editing` (this repository) for contact sheets, the Bloodshot starter (`video_workbench.py init-motion`) and validating the final file (`video_workbench.py validate`).

## Styles

There are three. They differ in where the picture comes from, how long they run, and what drives the timing.

| Style | What the viewer sees | Typical length | Picture source | Timing follows |
| --- | --- | --- | --- | --- |
| **Walkthrough** | Whole real screens, flows played start to finish, a title card per act | 2 to 6 minutes | Screen recordings of the running app | Each recorded segment is sped up or held to fit its narration line |
| **Sizzle reel** | Real screens inside a designed frame, camera moves, a few title lines | 60 to 90 seconds | Screen recordings composited in Bloodshot | Scenes sit on the music's phrases; voice lines are placed in them |
| **Element film** | One thing at a time, centered on a plain background: a line of text or a single UI element lifted out of the product | 20 to 60 seconds | The element redrawn in Bloodshot | Every animation is keyed to a word in the voiceover |

[references/styles.md](references/styles.md) describes how each one is built.

## Tools

Settle the style and what the video needs before looking at tools. Then check only the ones this video uses:

| Tool | Used for | Install |
| --- | --- | --- |
| `agent-browser` | Recording a web app | `brew install agent-browser` or `npm install -g agent-browser`, then `agent-browser install` for its browser |
| Bloodshot | Titles, designed scenes, element films | `./motion setup` in the project `init-motion` creates, about 300 MB, Apple Silicon Mac |
| `elevenlabs` | Voiceover, music, sound effects | [references/voice-music-sfx.md](references/voice-music-sfx.md); the user signs in, and generations use their credits |

- **Everything is there:** start work. Don't report on tools.
- **Something this video needs is missing:** ask once whether to install it, covering everything missing in one question. Say what each one adds to this video, for example "I'd use ElevenLabs for the narration. Want me to install it? You'd sign in to your account." Open with the plan or the script and put this question after it; don't open with what's missing. Once they agree, do the installing.
- **Something is missing that this video doesn't need:** don't mention it.

Keep working on the script and anything else that doesn't depend on the answer. Don't swap in a weaker substitute, such as the system voice, without asking. If the user says no, suggest the best alternative, such as their own screen recording or narration, and carry on.

## Order of work

1. **One sentence.** What the viewer should believe afterwards, and who the viewer is.
2. **Script.** About 150 to 160 spoken words per minute. Share it with the user.
3. **Silent cut.** Picture only: a rough Bloodshot render, or a contact sheet of recorded takes for a walkthrough. A sizzle reel also gets a draft music cue here, since its scenes cut on the music's phrases.
4. **Voice sample.** 15 to 20 seconds of the script in the chosen voice, for the user to hear.
5. **Voiceover.** `scripts/voiceover.py` generates it and checks it against the script by transcription.
6. **Re-time** the picture to the voiceover.
7. **Music** at the final length.
8. **Mix and master** with `scripts/mix.py`.
9. **Deliver** the master and any smaller copies the destination needs.

Agents can't hear the result. The user's ears are the check on voice, music and effects, so send them the voice sample and the first full mix.

## Voice

Voiceover uses `eleven_v4`. v4 has no speed setting and no SSML; pace, pauses and delivery are written into the text as tags. [references/voice-music-sfx.md](references/voice-music-sfx.md) covers tags, music and sound effects.

## Timing

Timings come from the generated audio. `voiceover.py` writes each clip's length to `manifest.json` and its word times to `<id>.words.json`. Keep scene times, clip start times and the total length in one timeline file, and generate both the picture's timing and the mix file from it.

## Scripts

Plain Python 3, in this skill's `scripts/` folder. They use `ffmpeg`; `voiceover.py` also uses the `elevenlabs` CLI. Each docstring describes its input file.

```bash
python3 scripts/voiceover.py vo.json vo/                                  # generate, transcribe, check, write word timings
python3 scripts/mix.py mix mix.json                                       # stems and premix
python3 scripts/mix.py master mix.json picture.mp4 output/film.mp4        # loudness, limiter, mux
python3 scripts/fit_size.py output/film.mp4 output/film-10mb.mp4 --mb 10  # a copy under a size limit
```

[references/mix-and-delivery.md](references/mix-and-delivery.md) has starting levels, validation and file sizes.
