import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 90000, args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 45000 });
await Promise.race([p.evaluate(() => document.fonts.ready), sleep(5000)]);
await p.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important} .animate-slow-zoom{animation:none!important}' });
await p.evaluate(async () => {
  const step = Math.round(window.innerHeight * 0.6);
  for (let y = 0; y <= document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 140)); }
  window.scrollTo(0, 0);
  await Promise.all(Array.from(document.images).map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = r; i.onerror = r; }))));
});
await sleep(900);
await p.screenshot({ path: '/downloads/bold/home.png', fullPage: true });
console.log('home ok');
await b.close();
