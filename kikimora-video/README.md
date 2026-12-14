# Kikimora at 3 a.m. — 2D cartoon short (9:16)

Remotion project, 1080×1920 @ 30 fps. Rendered files live in `renders/`.

The whole film is the `Story` composition → `renders/story-full.mp4` (~61 s). Shot order:

1. Winter five-story building, snow, one warm window
2. Kid asleep, LED clock 3:07, moonlight — «Три часа ночи.»
3. Dark kitchen doorway, spinning wheel turning by itself, floating threads
4. Kikimora in the dark doorway, only her pale eyes — «Кикимора уже здесь…»
5. Close-up: bony fingers, threads creeping toward the bed
6. Extreme close-up: hair parts, glowing eyes, crooked smile, red light
7. Kikimora character card (dark red)
8. Two amber eyes behind the stove, small silhouette
9. Domovoi character card (blue-green, heroic)
10. Domovoi ties Kikimora up with her own threads, the kid watches — «…но домовой не даст тебя в обиду.»
11. Morning kitchen: empty saucer of milk, crumbs, tiny footprints
12. Morning: the kid sits up, relieved, sweat drop

Each shot is also its own composition under the `Shots` folder in the Studio (`S1-…` to `S12-…`); shot 10 is taken from `Kikimora3AM`.

## Layout
- `src/scene/` — bedroom scene. `BedroomStage.tsx` draws the room with each actor on its own clock so shots can reuse it; `Kid.tsx`, `Kikimora.tsx` (+ threads), `Domovoi.tsx`, `Room.tsx`, `Scene.tsx` (main scene), `theme.ts` (timeline).
- `src/shots/` — `WinterBuilding.tsx`, `KitchenWheel.tsx`, `BedroomShots.tsx` (S2, S4, S5), `KikimoraFace.tsx`, `Portraits.tsx`, `MorningKitchen.tsx`, `Story.tsx` (combined cut), `Snow.tsx`, `Camera.tsx`.
- `scripts/narration.sh` — **placeholder** Russian narration via espeak-ng. Replace `public/vo1..3.wav` with a real voice-over.
- `scripts/sfx.py`, `scripts/sfx_shots.py` — procedurally synthesized sound effects.
- `public/fonts/neucha-cyrillic.woff2` — Neucha (SIL Open Font License), bundled so renders work offline.

```bash
npm i
npx remotion studio                     # preview
npx remotion render Story renders/story-full.mp4
```
