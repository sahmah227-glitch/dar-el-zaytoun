import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [mode, name, path] = process.argv.slice(2);
const OUT = '/downloads/bold2';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 120000, args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const p = await b.newPage();
if (mode === 'mobile') {
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
} else {
  await p.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
}
await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 40000 });
await Promise.race([p.evaluate(() => document.fonts.ready), sleep(4000)]);
await p.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important} .animate-slow-zoom{animation:none!important}' }).catch(() => {});
await p.evaluate(async () => {
  const step = Math.round(window.innerHeight * 0.7);
  for (let y = 0; y <= document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 110)); }
  window.scrollTo(0, 0);
  await Promise.all(Array.from(document.images).map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = r; i.onerror = r; }))));
});
const h = await p.evaluate(() => document.documentElement.scrollHeight);
await p.setViewport({ width: mode === 'mobile' ? 390 : 1280, height: Math.min(h, 12000), deviceScaleFactor: 1 });
await sleep(1200);
await p.screenshot({ path: `${OUT}/${mode}-${name}.png` });
console.log(mode, name, 'ok', h);
await b.close();
