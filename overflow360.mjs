import puppeteer from 'puppeteer-core';
const pages = ['/', '/menu', '/menu/konafa', '/reserve', '/contact'];
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
for (const w of [360, 390]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 800, isMobile: true, hasTouch: true });
  for (const path of pages) {
    await p.goto('http://localhost:3000' + path, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(r => setTimeout(r, 900));
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const bad = [];
      document.querySelectorAll('body *').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') return;
        if (rect.right > vw + 1.5 || rect.left < -1.5) {
          const decorative = el.closest('.pointer-events-none') || cs.pointerEvents === 'none';
          bad.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 70), left: Math.round(rect.left), right: Math.round(rect.right), decorative: !!decorative });
        }
      });
      return { vw, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0, 12) };
    });
    console.log(`\n=== ${w}px ${path} scrollW=${r.scrollW} vw=${r.vw} overflowing=${r.bad.length}`);
    r.bad.forEach(x => console.log('  ', JSON.stringify(x)));
  }
  await p.close();
}
await b.close();
