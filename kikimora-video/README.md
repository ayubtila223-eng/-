# Kikimora at 3 a.m. — 2D cartoon short (9:16)

Remotion project, 1080×1920 @ 30 fps. Rendered files live in `renders/`.

| Composition | File | Length | What it shows |
|---|---|---|---|
| `Story` | `story-full.mp4` | ~38 s | All shots below, cross-dissolved, ending in the Domovoi climax |
| `S1-WinterBuilding` | `s1-winterbuilding.mp4` | 8 s | Old five-story building, winter night, snow, one warm window |
| `S2-SleepingKid` | `s2-sleepingkid.mp4` | 6 s | Kid asleep, rug on the wall, LED clock at 3:07, moonlight — «Три часа ночи.» |
| `S3-KitchenWheel` | `s3-kitchenwheel.mp4` | 7 s | Dark kitchen doorway, spinning wheel turning by itself, threads floating |
| `S4-KikimoraDoorway` | `s4-kikimoradoorway.mp4` | 5 s | Kikimora in the dark doorway, only her pale eyes visible — «Кикимора уже здесь…» |
| `S5-KikimoraFingers` | `s5-kikimorafingers.mp4` | 6 s | Close-up: bony fingers, grey threads creeping toward the bed |
| `Kikimora3AM` | `kikimora-3am.mp4` | 16 s | The full original scene (Kikimora → Domovoi ties her up) |

## Layout
- `src/scene/` — bedroom scene. `BedroomStage.tsx` draws the room with each actor on its own clock so shots can reuse it; `Kid.tsx`, `Kikimora.tsx` (+ threads), `Domovoi.tsx`, `Room.tsx`, `Scene.tsx` (main scene), `theme.ts` (timeline).
- `src/shots/` — `WinterBuilding.tsx`, `KitchenWheel.tsx`, `BedroomShots.tsx` (S2, S4, S5), `Story.tsx` (combined cut), `Snow.tsx`, `Camera.tsx`.
- `scripts/narration.sh` — **placeholder** Russian narration via espeak-ng. Replace `public/vo1..3.wav` with a real voice-over.
- `scripts/sfx.py`, `scripts/sfx_shots.py` — procedurally synthesized sound effects.
- `public/fonts/neucha-cyrillic.woff2` — Neucha (SIL Open Font License), bundled so renders work offline.

```bash
npm i
npx remotion studio                     # preview
npx remotion render Story renders/story-full.mp4
```
