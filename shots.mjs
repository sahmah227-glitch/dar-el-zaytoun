import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = '/downloads/bold2';
fs.mkdirSync(OUT, { recursive: true });
const ALL = { home:'/', menu:'/menu', reserve:'/reserve', contact:'/contact', admin:'/admin' };
const only = (process.argv[3] || 'home,menu,reserve,contact,admin').split(',');
const PAGES = only.map((n) => [n, ALL[n]]);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 120000, args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG','--font-render-hinting=none'] });

async function shoot(mode) {
  const p = await b.newPage();
  if (mode === 'mobile') {
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  } else {
    await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  }
  p.setDefaultTimeout(30000);
  for (const [name, path] of PAGES) {
    try {
      await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 40000 });
      await p.waitForSelector('h1, form', { timeout: 15000 }).catch(() => {});
      await Promise.race([p.evaluate(() => document.fonts.ready), sleep(4000)]);
      await p.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important} .animate-slow-zoom{animation:none!important}' }).catch(() => {});
      await p.evaluate(async () => {
        const step = Math.round(window.innerHeight * 0.7);
        for (let y = 0; y <= document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
        window.scrollTo(0, 0);
        await Promise.all(Array.from(document.images).map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = r; i.onerror = r; }))));
      });
      if (name === 'admin') {
        await p.waitForSelector('#password', { visible: true, timeout: 15000 }).catch(() => {});
        await p.type('#password', 'zaytoun-2026').catch(() => {});
        await p.click('button[type="submit"]').catch(() => {});
        await sleep(2500);
      }
      await sleep(600);
      await p.screenshot({ path: `${OUT}/${mode}-${name}.png`, fullPage: true });
      console.log(mode, name, 'ok');
    } catch (e) {
      console.log(mode, name, 'FAIL', e.message.slice(0, 80));
    }
  }
  await p.close();
}

await shoot(process.argv[2] || 'desktop');
await b.close();
