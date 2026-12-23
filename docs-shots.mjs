import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = '/downloads/bold2';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });

async function shot(name, path, { mobile = false, login = false, scroll = 0 } = {}) {
  const p = await b.newPage();
  await p.setViewport(mobile ? { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { width: 1280, height: 900, deviceScaleFactor: 1 });
  await p.goto('http://localhost:3000' + path, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(1800);
  if (login) {
    const pw = await p.$('input[type="password"]');
    if (pw) { await pw.type('zaytoun-2026'); await p.keyboard.press('Enter'); await sleep(3500); }
  }
  if (scroll) { await p.evaluate((y) => window.scrollTo(0, y), scroll); await sleep(1200); }
  await p.screenshot({ path: `${OUT}/docs-${name}.png` });
  console.log('shot', name);
  await p.close();
}

await shot('home', '/');
await shot('menu', '/menu');
await shot('dish', '/menu/konafa');
await shot('reserve', '/reserve');
await shot('contact', '/contact');
await shot('admin', '/admin', { login: true });
await shot('home-mobile', '/', { mobile: true });
await b.close();
