import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [mode, name, path, count] = process.argv.slice(2);
const OUT = '/downloads/bold2';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 90000, args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const p = await b.newPage();
await p.setViewport(mode === 'mobile' ? { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { width: 1280, height: 900, deviceScaleFactor: 1 });
await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 40000 });
await Promise.race([p.evaluate(() => document.fonts.ready), sleep(4000)]);
await p.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important} .animate-slow-zoom{animation:none!important}' }).catch(() => {});
await sleep(1200);
const n = Number(count || 4);
for (let i = 0; i < n; i += 1) {
  await p.evaluate((y) => window.scrollTo(0, y), i * (mode === 'mobile' ? 820 : 880));
  await sleep(900);
  await p.screenshot({ path: `${OUT}/${mode}-${name}-${i + 1}.png` });
  console.log('part', i + 1);
}
await b.close();
