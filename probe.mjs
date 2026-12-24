import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage();
await p.setViewport({width:1280,height:900});
await p.goto('file:///downloads/ip.html',{waitUntil:'networkidle0',timeout:60000});
const out=await p.evaluate(()=>{
  const card=document.querySelector('[class*=card], .file-card, main > div');
  const h1=document.querySelector('h1');
  const ps=[...document.querySelectorAll('p')].slice(0,4).map(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return {w:Math.round(r.width),x:Math.round(r.x),ta:s.textAlign,dir:s.direction};});
  const c=document.querySelector('div');
  return {card:{w:Math.round(card?card.getBoundingClientRect().width:0)}, h1:{w:Math.round(h1?h1.getBoundingClientRect().width:0), ta:h1?getComputedStyle(h1).textAlign:''}, ps};
});
console.log(JSON.stringify(out,null,1));
await b.close();
