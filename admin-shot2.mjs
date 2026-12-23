import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
await p.goto('http://localhost:3000/admin', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2000);
const pw = await p.$('input[type="password"]');
if (pw) { await pw.type('zaytoun-2026'); await p.keyboard.press('Enter'); }
for (let i = 0; i < 20; i++) {
  await sleep(700);
  const txt = await p.evaluate(() => document.body.innerText);
  if (/\d+\s*حجز|الحجوزات/.test(txt) && !txt.includes('مفيش حجوزات')) break;
}
await sleep(1200);
const stats = await p.evaluate(() => document.body.innerText.slice(0, 400).replace(/\n+/g, ' | '));
console.log('STATS:', stats);
await p.screenshot({ path: '/downloads/bold2/docs-admin.png' });
await b.close();
