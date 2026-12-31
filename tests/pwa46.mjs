// Run from the LAB checkout with Playwright and Chromium. All requests use a local test server.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
let update=false,down=false;
const types={html:'text/html; charset=utf-8',js:'application/javascript',woff2:'font/woff2',png:'image/png',webp:'image/webp',webmanifest:'application/manifest+json'};
const server=createServer((req,res)=>{
 if(down)return req.socket.destroy();
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 res.setHeader('Cache-Control','no-store');
 if(path.startsWith('/api/')){
  res.setHeader('Content-Type','application/json');
  if(path==='/api/public-team')return res.end(JSON.stringify({name:'5 A.M Pickleball Team',entries:[],standings:[]}));
  if(path==='/api/private')return res.end('{"test":true}');
  res.statusCode=401;return res.end('{}')
 }
 const file=path==='/'?'/index.html':path;
 if(!/^\/(fonts\/)?[-.a-z0-9]+$/.test(file)||!types[file.split('.').pop()]){res.statusCode=404;return res.end()}
 try{
  let body=readFileSync(new URL('../public'+file,import.meta.url));
  if(update&&file==='/sw.js')body=body.toString().replace('2.47.0','2.47.1');
  res.setHeader('Content-Type',types[file.split('.').pop()]);res.end(body)
 }catch{res.statusCode=404;res.end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--disable-dev-shm-usage','--disable-background-networking']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(12500);
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.goto(origin);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.waitForSelector('.config46');
 const manifest=await page.evaluate(async()=> (await fetch(document.querySelector('link[rel=manifest]').href)).json());
 assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'/');
 for(const size of [192,512])assert.ok(manifest.icons.some(i=>i.sizes===size+'x'+size));
 assert.ok(manifest.icons.some(i=>i.purpose==='maskable'));
 const bg=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.public38')).backgroundColor);
 const light=await bg();
 await page.click('.config46');await page.waitForSelector('#check46');
 assert.match(await page.innerText('#edition46'),/v2\.47/);
 await page.emulateMedia({colorScheme:'dark'});
 await page.waitForFunction(()=>document.documentElement.dataset.mode46==='dark');
 assert.notEqual(await bg(),light);assert.match(await page.innerText('#mode46'),/Tối/);
 await page.emulateMedia({colorScheme:'light'});
 await page.waitForFunction(()=>document.documentElement.dataset.mode46==='light');
 assert.equal(await bg(),light);
 await page.click('#close46');
 await page.click('.edge46:last-child');await page.waitForFunction(()=>document.querySelector('.rail46 nav').scrollLeft>5);
 await page.click('.edge46:first-child');await page.waitForFunction(()=>document.querySelector('.rail46 nav').scrollLeft<2);
 assert.equal(await page.evaluate(async()=> (await (await fetch('/api/private?demo')).json()).test),true);
 const paths=await page.evaluate(async()=> (await(await caches.open('5am-shell-2.47.0')).keys()).map(r=>new URL(r.url).pathname));
 assert.ok(paths.includes('/offline.html')&&paths.includes('/icon-512.png'));
 assert.ok(paths.every(x=>/^\/(offline\.html|manifest\.webmanifest|[-a-z0-9]+\.png|fonts\/[-a-z0-9]+\.woff2)$/.test(x)));
 console.log('Install, manifest, nav, theme change and cache isolation passed',paths.length);
 update=true;
 await page.click('.config46');await page.click('#check46');await page.waitForSelector('#reload46');
 await page.evaluate(()=>{dirty=1});await page.click('#reload46');
 assert.match(await page.innerText('#result46'),/lưu xong/);
 await page.evaluate(()=>{dirty=0});
 page.once('dialog',d=>d.accept());
 await Promise.all([page.waitForEvent('load'),page.click('#reload46')]);
 await page.waitForSelector('.config46');
 assert.deepEqual(await page.evaluate(()=>caches.keys()),['5am-shell-2.47.1']);
 console.log('Explicit update and draft guard passed');
 await ctx.setOffline(true);await page.waitForSelector('body.lost46');
 down=true;
 assert.equal(await page.evaluate(async()=>{try{await fetch('/api/private?demo');return false}catch{return true}}),true);
 await page.reload({waitUntil:'domcontentloaded'});
 assert.match(await page.innerText('h1'),/Chưa kết nối/);
 down=false;await ctx.setOffline(false);await page.waitForSelector('.config46');
 assert.deepEqual(errors,[]);
 console.log('Offline notice, offline fallback and recovery passed');
}finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
