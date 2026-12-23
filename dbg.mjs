import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage();
p.on('console', m => { const t = m.text(); if (t.length < 200) console.log('CONSOLE:', t); });
p.on('requestfailed', r => console.log('FAILED:', r.url(), r.failure()?.errorText));
p.on('response', async r => { if (r.url().includes('/api/')) console.log('RESP:', r.status(), r.url()); });
await p.setViewport({ width: 1280, height: 900 });
await p.goto('http://localhost:3000/admin', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(1500);
const pw = await p.$('input[type="password"]');
if (pw) { await pw.type('zaytoun-2026'); await p.keyboard.press('Enter'); await sleep(4000); }
console.log('cookies:', (await p.cookies()).map(c => c.name).join(','));
const body = await p.evaluate(() => document.body.innerText.slice(0, 200));
console.log('BODY:', body.replace(/\n+/g, ' | '));
await b.close();
