// Netlify output is separate from the directly openable HTML and never contains server code.
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,readdirSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)),src=join(root,'public'),out=join(root,'dist'),folder=join(out,'assets69');
const hash=(bytes,encoding='base64')=>createHash('sha256').update(bytes).digest(encoding);
if(existsSync(out)&&readdirSync(out).length&&!existsSync(join(out,'assets69')))throw Error('Use an empty dist directory.');
mkdirSync(folder,{recursive:true});
for(const name of readdirSync(folder))if(/^[a-z0-9]+-[a-f0-9]{20}\.(?:js|css|jpg)$/.test(name))unlinkSync(join(folder,name));
for(const f of ['offline.html','fonts','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png','sw.js','team-cover.webp'])cpSync(join(src,f),join(out,f),{recursive:true});
function emit(label,bytes,ext){
 const file=label+'-'+hash(bytes,'hex').slice(0,20)+'.'+ext;
 writeFileSync(join(folder,file),bytes);
 return {url:'/assets69/'+file,integrity:'sha256-'+hash(bytes)}
}
let html=readFileSync(join(src,'index.html'),'utf8'),css='',js=0;
const label=['engine','team','pwa','ui'];
html=html.replace(/<style>([\s\S]*?)<\/style>/g,(_,content)=>{css+=content+'\n';return ''});
assert.ok(css.includes('@font-face'));
const theme=emit('theme',css.replace(/url\((['"]?)\.\//g,'url($1../'),'css');
html=html.replace('</head>',`<link rel="stylesheet" href="${theme.url}" integrity="${theme.integrity}"></head>`);
html=html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g,(_,attrs,body)=>{
 const script=body.replace(/const LOGO="data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/,(_,b64)=>{
  const logo=emit('logo',Buffer.from(b64,'base64'),'jpg');
  return 'const LOGO="'+logo.url+'"'
 });
 const {url,integrity}=emit(label[js++],script,'js');
 return `<script${attrs} defer src="${url}" integrity="${integrity}"></script>`
});
assert.equal(js,4);
html=html.replace('<div id="app"></div>','<div id="app"><main style="padding:28px 20px"><h1>5 A.M Pickleball Team</h1><p role="status">Đang tải ứng dụng…</p><a class="b" href="">Thử tải lại</a></main></div>');
assert.ok(!html.includes('base64,')&&!/\son\w+=/.test(html));
const offline=readFileSync(join(out,'offline.html'),'utf8').match(/<script>([^]+?)<\/script>/)[1];
const policy=`default-src 'self'; script-src 'self' 'sha256-${hash(offline)}'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; frame-src https://www.youtube-nocookie.com; worker-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`;
writeFileSync(join(out,'_headers'),`/*
  Content-Security-Policy: ${policy}
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/assets69/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=86400
/team-cover.webp
  Cache-Control: public, max-age=86400
/offline.html
  Cache-Control: no-cache
`);
writeFileSync(join(out,'index.html'),html);
console.log('5AM LAB · dist/index.html',Buffer.byteLength(html),'bytes ·',js,'scripts');
