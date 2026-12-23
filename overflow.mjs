import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const pages = ['/', '/menu', '/menu/konafa', '/reserve', '/contact'];
for (const w of [1280, 390, 360]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
  for (const path of pages) {
    await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await new Promise(r => setTimeout(r, 1500));
    const res = await p.evaluate(() => {
      const vw = window.innerWidth;
      const bad = [];
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
          const cls = (el.className && typeof el.className === 'string') ? el.className.slice(0, 90) : '';
          bad.push(`${el.tagName}.${cls} [${Math.round(r.left)},${Math.round(r.right)}]`);
        }
      });
      return { vw, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0, 6) };
    });
    console.log(`w=${w} ${path} scrollW=${res.scrollW}`, JSON.stringify(res.bad));
  }
  await p.close();
}
await b.close();
