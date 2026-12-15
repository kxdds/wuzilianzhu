async page=>{
// Run in a disposable, offline preview context with deviceScaleFactor 1.
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const key='yunjing.five-pearls.v1';
const wardrobe=page.url().includes('?skins');
const start=new Date('2026-12-15T03:00:00Z');
await page.clock.install({time:start});
await page.clock.pauseAt(new Date('2026-12-15T03:00:10Z'));
await page.setViewportSize({width:1440,height:900});
await page.evaluate(({key,wardrobe})=>{
 const b=JSON.parse(localStorage.getItem(key));b.active='classic';b.lastModern=1;
 b.options={skin:'cloud',reduce:false,symbols:false,dots:true,classicDots:false,sound:true,music:false};
 let s=Pearls.create('classic',0,16*7654321),history=[];
 for(let i=0;i<38;i++){history.push(s);s=Pearls.play(s,Pearls.hint(s)).state;}
 if(wardrobe){b.active=1;b.options.skin='wood';}
 b.slots={classic:{state:s,history:history.slice(-35),best:s.score,stars:0,mark:100},1:{state:Pearls.create('modern',1,96347,true),history:[],best:0,stars:0,mark:100}};
 localStorage.setItem(key,JSON.stringify(b));
},{key,wardrobe});
await page.reload();
await page.clock.runFor(100);
await page.evaluate(()=>{
  window.recordFx=[];window.time0=performance.now();window.animStarts=new Map();
  window.__originalFx=PearlSound.prototype.fx;
  PearlSound.prototype.fx=function(kind,arg){window.recordFx.push([this.classic,kind,arg,(performance.now()-window.time0)/1000]);};
});
const plan=wardrobe?[
  [960,13],[1320,'h40'],[1760,40],
  [4080,'skins'],[5480,'look-coast'],
  [6520,60],[6840,'h38'],[7160,38],
  [7880,'flight'],[8120,34],[8360,'h29'],[8600,29],
  [9240,46],[9480,'h47'],[9800,47],
  [12320,'skins'],[13360,'look-ink'],
  [14320,'flight'],[14600,16],[14880,'h65'],[15160,65],
  [15920,'flight'],[16200,33],[16520,'h66'],[16840,66],
  [18000,'skins'],[19040,'look-orbit'],
  [20200,62],[20560,'h67'],[20920,67]
]:[
  [440,13],[800,'h34'],[1120,34],
  [2520,36],[2800,'h17'],[3120,17],
  [6120,'modern'],
  [7320,13],[7560,'h40'],[7880,40],
  [9600,60],[9760,'h38'],[9960,38],
  [10640,'flight'],[10840,34],[11040,'h29'],[11200,29],
  [11720,46],[11920,'h47'],[12120,47],
  [14040,'flight'],[14240,16],[14440,'h65'],[14640,65],
  [15160,'flight'],[15320,33],[15520,'h66'],[15720,66],
  [16200,62],[16480,'h67'],[16760,67]
];
const duration=wardrobe?25520:21000;
for(let t=0;t<duration;t+=40){
  if(t)await page.clock.runFor(40);
  const action=plan.find(pair=>pair[0]===t)?.[1];
  await page.evaluate(({action,t})=>{
    const grid=document.getElementById('grid');
    const target=i=>grid.querySelector('[data-pos="'+i+'"]');
    if(action!==undefined){
      if(grid.getAttribute('aria-busy')==='true')throw Error('too early '+action+' '+t);
      if(action==='skins')document.querySelector('.skin-pick').click();
      else if(typeof action==='string'&&action.startsWith('look-'))document.querySelector('[data-look='+action.slice(5)+']').click();
      else if(action==='modern')document.querySelector('#retro [data-act=modern]').click();
      else if(action==='flight')document.querySelector('[data-power="1"]').click();
      else if(typeof action==='string'){
        const rect=target(action.slice(1)).getBoundingClientRect();
        grid.dispatchEvent(new PointerEvent('pointermove',{isPrimary:true,pointerType:'mouse',clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2}));
      }else target(action).click();
    }
    for(const anim of document.getAnimations()) {
      if(!window.animStarts.has(anim)){anim.pause();window.animStarts.set(anim,t);}
      anim.currentTime=t-window.animStarts.get(anim);
    }
  },{action,t});
  await page.screenshot({path:'output/playwright/preview/f'+String(t/40).padStart(4,'0')+'.jpg',type:'jpeg',quality:94,timeout:3500});
}
const events=await page.evaluate(()=>window.recordFx);
const win=await page.evaluate(()=>({score:document.getElementById('score').innerText,won:document.getElementById('dialog').dataset.kind}));
if(win.score!=='200'||win.won!=='win'||errors.length)throw Error(JSON.stringify({errors,win}));
// Render the game's own sound events in an offline buffer with their frame times.
const download=page.waitForEvent('download',{timeout:12000});
await page.evaluate(async duration=>{
  const sample=44100,length=duration/1000*sample;
  const ac=new OfflineAudioContext(2,length,sample);
  const OriginalAudio=window.AudioContext;
  window.AudioContext=function(){return ac;};
  const synth=new PearlSound();synth.unlock();
  window.AudioContext=OriginalAudio;
  const base=synth.note.bind(synth);
  const fx=window.__originalFx;
  let offset=0;
  synth.note=(freq,dur,v,delay=0,...rest)=>base(freq,dur,v,offset+delay,...rest);
  for(const [classic,kind,arg,t] of window.recordFx){
    synth.classic=classic;offset=t;fx.call(synth,kind,arg||0);
  }
  const pcm=await ac.startRendering(),left=pcm.getChannelData(0),right=pcm.getChannelData(1);
  let max=0;for(let i=0;i<length;i++)max=Math.max(max,Math.abs(left[i]),Math.abs(right[i]));
  if(!isFinite(max)||max<.01)throw Error('bad sound');
  const data=new ArrayBuffer(44+length*4),out=new DataView(data);
  const ascii=(n,str)=>[...str].forEach((ch,i)=>out.setUint8(n+i,ch.charCodeAt(0)));
  const d=(n,num)=>out.setUint32(n,num,true),s=(n,num)=>out.setUint16(n,num,true);
  ascii(0,'RIFF');d(4,36+length*4);ascii(8,'WAVEfmt ');d(16,16);s(20,1);s(22,2);d(24,sample);d(28,sample*4);s(32,4);s(34,16);ascii(36,'data');d(40,length*4);
  for(let i=0;i<length;i++){
    const mult=27800/max*Math.min(1,(length-i)/(sample*.42));
    out.setInt16(44+i*4,left[i]*mult,true);out.setInt16(46+i*4,right[i]*mult,true);
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
  a.download='demo-fx.wav';document.body.appendChild(a);a.click();a.remove();
},duration);
await (await download).saveAs('output/playwright/preview/sound.wav');
return {win,events,errors};
}
