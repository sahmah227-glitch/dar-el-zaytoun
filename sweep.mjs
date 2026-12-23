import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const pages = ['/', '/menu', '/menu/konafa', '/reserve', '/contact'];
const widths = [1280, 390, 360];
let problems = 0;
for (const w of widths) {
  for (const path of pages) {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(String(e).slice(0, 120)));
    p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 120)); });
    await p.setViewport(w === 1280 ? { width: 1280, height: 900 } : { width: w, height: 800, isMobile: true, hasTouch: true });
    await p.goto('http://localhost:3000' + path, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(1200);
    const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth, text: document.body.innerText.length }));
    const overflow = r.sw > r.vw + 1;
    if (overflow || errors.length) problems++;
    console.log(`${w} ${path} sw=${r.sw} vw=${r.vw} text=${r.text} ${overflow ? 'OVERFLOW' : 'ok'} ${errors.length ? 'ERR:' + errors.slice(0,2).join(' | ') : ''}`);
    await p.close();
  }
}
console.log('problems:', problems);
await b.close();
