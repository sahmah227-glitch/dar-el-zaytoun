import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
for (const [w, path] of [[1280,'/menu'],[390,'/']]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 900 });
  await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  const res = await p.evaluate(() => {
    const vw = window.innerWidth, bad = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) bad.push(el.tagName + '.' + String(el.className).slice(0,70) + ` [${Math.round(r.left)},${Math.round(r.right)}]`);
    });
    return { scrollW: document.documentElement.scrollWidth, vw, bad: bad.slice(0,5) };
  });
  console.log(w, path, JSON.stringify(res));
  await p.close();
}
await b.close();
