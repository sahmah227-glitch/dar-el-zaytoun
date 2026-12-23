import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG','--force-device-scale-factor=1'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);

const total = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
const DURATION_MS = 14000;
const FPS = 10;
const frames = Math.round((DURATION_MS / 1000) * FPS);
const step = total / frames;

for (let i = 0; i < frames; i += 1) {
  await p.evaluate((y) => window.scrollTo(0, y), Math.round(i * step));
  await sleep(1000 / FPS - 20);
  await p.screenshot({ path: `/tmp/frames/f-${String(i).padStart(4, '0')}.png` });
}
console.log('frames', frames, 'height', total);
await b.close();
