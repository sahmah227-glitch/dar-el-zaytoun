import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 1000 });
await p.goto('http://localhost:3000/menu', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(1500);
const btns = await p.$$('button[aria-label^="أضف"]');
if (btns[0]) await btns[0].click();
await sleep(400);
if (btns[1]) await btns[1].click();
await sleep(500);
// client-side navigation through the header cart link
await p.click('a[aria-label^="اختياراتك"]');
await sleep(2500);
const picked = await p.evaluate(() => {
  const h = Array.from(document.querySelectorAll('h2')).find(el => el.textContent.includes('اختياراتك'));
  return h ? h.closest('div').parentElement.innerText.replace(/\s+/g,' ').slice(0, 140) : 'NOT FOUND';
});
console.log('PANEL:', JSON.stringify(picked));
const nameInput = await p.$('input[name="name"]');
if (nameInput) { await nameInput.type('سحر'); await sleep(600); }
// navigate away and back with client-side links
await p.evaluate(() => { const a = Array.from(document.querySelectorAll('nav a')).find(x => x.getAttribute('href') === '/menu'); a?.click(); });
await sleep(2000);
await p.evaluate(() => { const a = Array.from(document.querySelectorAll('nav a')).find(x => x.getAttribute('href') === '/reserve'); a?.click(); });
await sleep(2500);
const kept = await p.evaluate(() => document.querySelector('input[name="name"]')?.value ?? 'no input');
console.log('NAME AFTER NAVIGATION:', JSON.stringify(kept));
await p.screenshot({ path: '/downloads/bold2/desktop-reserve-picks.png' });
await b.close();
