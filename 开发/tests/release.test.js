const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const P=require('../src/rules.js');

test('the release includes each local image once, all scripts and styles, and zero external references',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../../五子连珠.html'),'utf8');
  assert.ok(html.includes(fs.readFileSync(path.join(__dirname,'../../LICENSE'),'utf8').trim()));
  const data=Array.from(html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g),m=>m[1]);
  const assets=fs.readdirSync(path.join(__dirname,'../assets')).filter(n=>n.endsWith('.webp'));
  assert.equal(data.length,assets.length);
  assert.equal(new Set(data).size,assets.length);
  for(const name of assets) {
    assert.ok(data.includes(fs.readFileSync(path.join(__dirname,'../assets',name),'base64')),name);
  }
  assert.doesNotMatch(html,/\bassets\/|<script[^>]+src=|<link[^>]+stylesheet|(?:href|src)=["']https?:|url\(["']?https?:|\bfetch\(/i);
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
  const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  assert.equal(scripts.length,index.match(/<script src=/g).length);
  assert.equal(html.match(/<style>/g).length,index.match(/<link rel="stylesheet"/g).length);
  for(const script of scripts)new vm.Script(script);
});

test('the demonstration uses only playable moves and two real score progressions',()=>{
  let s=P.create('classic',0,16*7654321);
  for(let n=0;n<38;n++)s=P.play(s,P.hint(s)).state;
  assert.equal(s.score,90);
  for(const [from,to,score] of [[13,34,100],[36,17,110]]){
    s=P.play(s,{from,to}).state;
    assert.ok(P.valid(s));assert.equal(s.score,score);assert.equal(s.status,'play');
  }
  s=P.create('modern',1,96347,true);
  for(const [from,to,power,score] of [
    [13,40,0,50],[60,38,0,50],[34,29,1,50],[46,47,0,100],
    [16,65,1,100],[33,66,1,100],[62,67,0,200]
  ]){
    s=P.play(s,{from,to,power}).state;
    assert.ok(P.valid(s));assert.equal(s.score,score);
  }
  assert.equal(s.maxChain,2);assert.equal(s.status,'won');assert.equal(P.stars(s),3);
});

test('Pages serves the same code in a small HTML file with cache-safe, local artwork',()=>{
  const child=require('node:child_process'),crypto=require('node:crypto');
  const dir=path.join(__dirname,'..');
  child.execFileSync(process.execPath,['build.mjs','--pages'],{cwd:dir});
  const web=path.join(dir,'output/pages');
  const html=fs.readFileSync(path.join(web,'index.html'),'utf8');
  assert.ok(Buffer.byteLength(html)<320*1024);
  assert.doesNotMatch(html,/(?:src|href)=["']https?:|url\(["']?https?:/i);
  const quick=html.match(/<style id="quick-art">[\s\S]*?<\/style>/)?.[0];
  assert.ok(quick&&quick.length<56*1024);
  for(const f of fs.readdirSync(path.join(dir,'art/quick')).filter(n=>n.endsWith('.webp')))
    assert.ok(html.includes(fs.readFileSync(path.join(dir,'art/quick',f),'base64')),f);
  assert.equal(html.match(/SiteArt\.image\(/g).length,3);
  const game=html.replace(quick,'').replace(/<script id="page-art">[\s\S]*?<\/script>/,'')
    .replace(/SiteArt\.image\((\w+),('[^']+'),'data:image\/webp;base64,[^']+'(?:,\d+,\d+)?\)/g,"$1.src=$2");
  const files=new Set();
  const rebuilt=game.replace(/assets\/([\w-]+)-([0-9a-f]{12})\.webp/g,(file,base,key)=>{
    const buf=fs.readFileSync(path.join(web,file));
    assert.equal(crypto.createHash('sha256').update(buf).digest('hex').slice(0,12),key);
    files.add(base);
    return 'data:image/webp;base64,'+buf.toString('base64');
  });
  assert.equal(files.size,fs.readdirSync(path.join(dir,'assets')).filter(n=>n.endsWith('.webp')).length);
  assert.equal(rebuilt,fs.readFileSync(path.join(dir,'../五子连珠.html'),'utf8'),'online and offline game differ');
});
