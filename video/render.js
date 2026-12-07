// Renders scene.html frame-by-frame and pipes JPEG frames into ffmpeg.
// Usage: node render.js [out.mp4] [--scene file.html] [--size WxH] [--preview t1,t2,...]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const args = process.argv.slice(2);
  const out = args.find(a => a.endsWith('.mp4')) || 'dog_and_goats.mp4';
  const prevIdx = args.indexOf('--preview');
  const fps = 30;
  const sceneArg = args.indexOf('--scene'), sizeArg = args.indexOf('--size');
  const scene = sceneArg >= 0 ? args[sceneArg + 1] : 'scene.html';
  const [vw, vh] = (sizeArg >= 0 ? args[sizeArg + 1] : '1280x720').split('x').map(Number);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: vw, height: vh } });
  await page.goto('file://' + path.join(__dirname, scene));
  await page.evaluate(() => window.ready);
  const dur = await page.evaluate(() => window.DUR);

  if (prevIdx >= 0) {
    for (const t of args[prevIdx + 1].split(',').map(Number)) {
      await page.evaluate(([f, fps]) => window.drawFrame(f, fps), [Math.round(t * fps), fps]);
      const data = await page.evaluate(() => window.grab());
      require('fs').writeFileSync(`preview_${t}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
    }
    await browser.close();
    return;
  }

  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-f', 'lavfi', '-t', String(dur), '-i', 'anoisesrc=color=brown:amplitude=0.05:seed=3',
    '-af', 'lowpass=f=600,afade=t=in:d=1,afade=t=out:st=' + (dur - 1.2) + ':d=1.2',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
    '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(dur * fps);
  for (let f = 0; f < total; f++) {
    await page.evaluate(([f, fps]) => window.drawFrame(f, fps), [f, fps]);
    const data = await page.evaluate(() => window.grab());
    if (!ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stderr.write(`frame ${f}/${total}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
