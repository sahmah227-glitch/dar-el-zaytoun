import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
await p.goto('http://localhost:3000/admin', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(1500);
const pw = await p.$('input[type="password"]');
if (pw) { await pw.type('zaytoun-2026'); await p.keyboard.press('Enter'); await sleep(3500); }
await p.screenshot({ path: '/downloads/bold2/docs-admin.png' });
console.log('admin shot ok');
await b.close();
