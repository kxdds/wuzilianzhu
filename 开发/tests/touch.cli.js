async page=>{
const k='yunjing.five-pearls.v1',errors=[],steps=[];
const err=e=>errors.push(e.message);
page.on('pageerror',err);
const check=(a,label)=>{if(!a)throw Error(label);steps.push(label)};
const original=await page.evaluate(k=>localStorage.getItem(k),k);
const at=i=>page.locator('#grid [data-pos="'+i+'"]');
const act=a=>page.locator('[data-act="'+a+'"]:visible').first().tap();
const snap=async n=>{await page.waitForTimeout(150);await page.screenshot({path:'output/playwright/touch-'+n+'.png'});};
const stats=()=>page.evaluate(k=>{const b=JSON.parse(localStorage.getItem(k));return b.slots[b.active].state},k);
const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:2500});
try{
await page.setViewportSize({width:390,height:844});
await page.evaluate(k=>{
  const b=JSON.parse(localStorage.getItem(k));b.active=b.lastModern=1;b.options.reduce=false;
  b.slots={1:{state:Pearls.create('modern',1,96347,true),history:[],mark:100,stars:0,best:0}};
  localStorage.setItem(k,JSON.stringify(b));
},k);
await page.reload();await page.waitForTimeout(750);
const support=await page.evaluate(()=>[document.getElementById('marbles').hidden,navigator.maxTouchPoints,navigator.onLine,window.innerWidth]);
check(support[0]&&support[1]>0&&!support[2]&&support[3]===390,'touch + canvas fallback + offline '+JSON.stringify(support));await snap('open');
await at(13).tap();check(await at(13).getAttribute('aria-selected')==='true','pick');
await at(40).tap();await idle();check((await stats()).score===50,'first clear');await page.waitForTimeout(920);await snap('50');
await page.locator('#moonPillar').tap();
check((await page.locator('#dialog').innerText()).includes('再得 50 分'),'duel rules');await snap('duel');await page.locator('#dialog .primary').tap();
await act('undo');check((await stats()).score===0,'undo');
await act('settings');await page.locator('[data-opt=symbols]').tap();await page.locator('#dialog .primary').tap();
await snap('symbols');
await act('classic');check((await stats()).mode==='classic','classic');
await snap('retro');const advice=await page.evaluate(k=>Pearls.hint(JSON.parse(localStorage.getItem(k)).slots.classic.state),k);
await act('hint');await at(advice.to).tap();await idle();check((await stats()).moves===1,'classic hint + tap');
await page.setViewportSize({width:844,height:390});await snap('wide-classic');await act('modern');await snap('wide-modern');
await page.locator('#sunPillar').tap();await snap('wide-duel');await page.locator('#dialog .primary').tap();
await at(58).tap();await at(40).tap();await idle();check((await stats()).score===50,'landscape');
await page.setViewportSize({width:320,height:568});await snap('tiny');
await act('map');await snap('map');await page.locator('[data-level="0"]').tap();await snap('endless');
check((await stats()).level===0,'free');
check(!errors.length,'no errors '+JSON.stringify(errors));
}finally{
  await page.evaluate(({k,original})=>localStorage.setItem(k,original),{k,original});await page.setViewportSize({width:390,height:844});await page.reload();page.off('pageerror',err);
}
return steps;
}
