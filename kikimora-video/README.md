# Kikimora at 3 a.m. — 2D cartoon short (9:16)

Remotion project. Rendered result: `renders/kikimora-3am.mp4` (1080×1920, 30 fps, 16 s).

- `src/scene/` — SVG scene: `Room.tsx` (bedroom, wall rug, clock, stove, spinning wheel), `Kid.tsx`, `Kikimora.tsx` (incl. threads), `Domovoi.tsx`, `Scene.tsx` (camera push-in, shake, grading, subtitles, sound timeline), `theme.ts` (timeline).
- `scripts/narration.sh` — **placeholder** Russian narration via espeak-ng (pitched down + reverb). Replace `public/vo1..3.wav` with a real voice-over.
- `scripts/sfx.py` — procedurally synthesized ambience, spinning-wheel creak, whispers, door, sting, whoosh, thud, thread zips.

```bash
npm i
npx remotion studio            # preview
npx remotion render Kikimora3AM renders/kikimora-3am.mp4
```
