async page=>{
// Run in a disposable browser profile. The same test covers mouse + WebGL
// and touch + Canvas, including previously saved games without a skin.
const key='yunjing.five-pearls.v1',errors=[],url=page.url(),base=url.split('#')[0];
const initial=await page.evaluate(k=>localStorage.getItem(k),key);
const err=e=>errors.push(e.message);page.on('pageerror',err);
const assert=(ok,label)=>{if(!ok)throw Error(label);};
const touch=await page.evaluate(()=>navigator.maxTouchPoints>0);
const click=selector=>page.locator(selector).first()[touch?'tap':'click']({timeout:3600});
const act=name=>click('button[data-act="'+name+'"]:visible');
const tile=n=>click('#grid [data-pos="'+n+'"]');
// Loading a save reconstructs each slot. Compare its fields, not insertion order.
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
  ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const write=book=>page.evaluate(({key,book,base})=>{
  history.replaceState(null,'',base);
  if(book)localStorage.setItem(key,JSON.stringify(book));
  else localStorage.removeItem(key);
},{key,book,base});
const skin=()=>page.locator('body').getAttribute('data-skin');
const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:3000});
const ids=['wood','orbit','coast','ink','cloud'];
const open=async()=>{
  await act('skins');
  const deck=await page.evaluate(async()=>{
    const cards=[...document.querySelectorAll('#skinDeck button')];
    return await Promise.all(cards.map(async b=>{
      const url=getComputedStyle(b.querySelector('.skin-thumb')).backgroundImage;
      const img=new Image();img.src=url.slice(5,-2);await img.decode();
      return [b.dataset.look,b.getAttribute('aria-pressed')==='true',img.naturalWidth,img.naturalHeight];
    }));
  });
  assert(deck.length===ids.length&&deck.every(([id,_,w,h],i)=>id===ids[i]&&w>=440&&h>250),'missing thumbnail');
  const active=deck.filter(d=>d[1]);
  assert(active.length===1&&active[0][0]===await skin(),'active preview');
};
const choose=async id=>{
  await click('#skinDeck [data-look="'+id+'"]');
  assert(!await page.locator('#dialog').isVisible(),'close picker');
  assert(await skin()===id&&(await read()).options.skin===id,'saved '+id);
  assert(page.url().endsWith('#modern/'+id),'link '+id);
  await page.waitForFunction(()=>document.getElementById('sun').dataset.crown==='true',null,{timeout:2000});
};
const link=async id=>{
  await page.goto(base+'#modern/'+id);
  await page.locator('body[data-mode=modern][data-skin='+id+']').waitFor({timeout:3000});
};
try{
  await write(null);await page.reload();await idle();
  const start=await read();
  assert(await skin()==='wood'&&start.options.skin==='wood','new player default');
  await tile(13);await open();await choose('orbit');
  assert(await page.locator('#grid [data-pos="13"]').getAttribute('aria-selected')==='true','selected ball lost');
  await tile(40);await idle();
  const after=await read(),slot=after.slots[1];
  assert(slot.state.score===50&&slot.history.length===1,'score and history');
  const same=async msg=>assert(stable((await read()).slots)===stable(after.slots),msg);
  await click('button[data-power="1"]');
  await act('settings');await click('.open-skins');await choose('coast');
  assert(await page.locator('button[data-power="1"]').getAttribute('aria-pressed')==='true','power selection lost');
  await same('power changed during swap');
  await tile(1);await tile(0);await idle();
  assert((await read()).slots[1].state.energy===slot.state.energy-1,'power cost');
  await open();await choose('ink');await act('undo');await idle();await same('undo after dressing');
  await page.reload();await idle();await same('resume after reload');
  assert(await skin()==='ink','reload skin');
  const plates=[],colours=[];
  for(const id of ids){
    await open();await choose(id);await same('altered slot '+id);
    await page.waitForTimeout(150);
    const sample=await page.evaluate(()=>{
      const plate=document.getElementById('plate'),layer=document.getElementById('next');
      const src=document.querySelector('.scene');
      return [plate.dataset.theme,layer.getContext('2d').getImageData(60,55,1,1).data.join(','),
        getComputedStyle(src).backgroundImage.includes('data:image/webp;'),document.title];
    });
    assert(sample[2]&&sample[3].includes('五子连珠'),'scene or title '+id);
    plates.push(sample[0]);colours.push(sample[1]);
    await act('duel');
    if(id!=='cloud'){
      const pixelCounts=await page.evaluate(()=>Array.from(document.querySelectorAll('.mini-duel canvas'),c=>
        c.getContext('2d').getImageData(0,0,c.width,c.height).data.filter((n,i)=>i%4===3&&n>64).length));
      assert(pixelCounts.length===2&&pixelCounts.every(n=>n>5000),'blank column in rules '+id);
    }
    await click('#dialog .primary');
  }
  assert(new Set(plates).size===5&&new Set(colours).size===5,'plate or bead cache reused');
  await act('classic');assert(!await page.locator('.skin-pick').isVisible(),'classic controls');
  await act('modern');assert(await skin()==='cloud','mode switch');
  assert(stable((await read()).slots[1])===stable(slot),'mode switch save');
  for(const id of ids)await link(id);
  assert(stable((await read()).slots[1])===stable(slot),'deep link save');
  const old=await read();delete old.options.skin;old.options.reduce=true;
  await write(old);await page.reload();await idle();
  assert(await skin()==='wood'&&(await read()).options.reduce,'old save preferences');
  assert(stable((await read()).slots[1])===stable(slot),'old save state');
  old.options.skin='__proto__';await write(old);await page.reload();await idle();
  assert(await skin()==='wood','reject unknown skin');
  await act('undo');await idle();
  assert(stable((await read()).slots[1].state)===stable(start.slots[1].state),'original board');
  assert(!errors.length,JSON.stringify(errors));
  return {touch,ids,plates,materials:new Set(colours).size,compatibility:true,errors};
}finally{
  page.off('pageerror',err);
  await page.evaluate(({url,key,initial})=>{
    history.replaceState(null,'',url);
    if(initial)localStorage.setItem(key,initial);else localStorage.removeItem(key);
  },{url,key,initial});
  await page.reload();
}
}
