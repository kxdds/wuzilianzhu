async page=>{
// End-to-end play: no direct changes to boards, rewards or unlocked stages.
const errors=[], k='yunjing.five-pearls.v1', logs=[];
const logErr=e=>errors.push(e.message);page.on('pageerror',logErr);
const check=(a,label)=>{if(!a)throw Error(label)};
const original=await page.evaluate(k=>localStorage.getItem(k),k);
const size=page.viewportSize();
try{
  await page.setViewportSize({width:1280,height:720});
  await page.evaluate(k=>{
    const b=JSON.parse(localStorage.getItem(k));b.active=b.lastModern=1;b.options.reduce=true;b.options.sound=false;
    b.slots={1:{state:Pearls.create('modern',1,96347,true),history:[],mark:100,stars:0,best:0}};localStorage.setItem(k,JSON.stringify(b));
  },k);
  await page.reload();
  await page.evaluate(()=>{crypto.getRandomValues=arr=>{arr[0]=869335847;return arr}});
  const action=a=>page.locator('button[data-act="'+a+'"]:visible').first().click();
  await action('map');
  check(await page.locator('button[data-level]:disabled').count()===11,'initial locked stages');
  await page.keyboard.press('Escape');
  for(let level=1;level<=12;level++){
    await page.mouse.move(1,1);await page.waitForTimeout(220);
    await page.screenshot({path:'output/playwright/stage-'+level+'.png'});
    const result=await page.evaluate(async({k,level})=>{
      const book=()=>JSON.parse(localStorage.getItem(k));
      const grid=document.getElementById('grid');
      const next=()=>new Promise(requestAnimationFrame);
      const slot=()=>book().slots[level],s=()=>slot()?.state;
      if(book().active!==level || !s() || s().moves)throw Error('wrong stage '+level);
      while(s().status==='play'&&s().moves<100){
        const before=s(),h=Pearls.hint(before);
        if(!h)throw Error('no legal moves');
        document.querySelector('#modern [data-act=hint]').click();
        const at=i=>grid.querySelector('[data-pos="'+i+'"]');
        if(at(h.from).getAttribute('aria-selected')!=='true')throw Error('hint '+level+' '+before.moves);
        at(h.to).click();
        const limit=performance.now()+3000;
        while(grid.getAttribute('aria-busy')==='true'&&performance.now()<limit)await next();
        if(!Pearls.valid(s())||s().moves!==before.moves+1)throw Error('save move '+level+' '+before.moves);
      }
      return [s().level,s().status,s().moves,s().score,slot().stars];
    },{k,level});
    logs.push(result);
    check(result[1]==='won'&&result[4]>=1,'win expected '+JSON.stringify(result));
    await page.locator('#dialog[data-kind=win]:visible').waitFor({timeout:3000});
    if(level===12){
      check((await page.locator('#dialogTitle').innerText()).includes('十二关圆满通关'),'final win dialog');
      await page.screenshot({path:'output/playwright/journey-complete.png'});
    }
    await action(level===12?'free':'advance');
  }
  await page.reload();
  check((await page.locator('#stageLabel').innerText()).includes('无尽棋局'),'unlimited mode');
  await action('classic');await action('modern');await action('map');
  check(await page.locator('button[data-level]:disabled').count()===0,'remaining locks');
  await page.screenshot({path:'output/playwright/journey-map.png'});
  await page.locator('[data-level="12"]').click();
  check(await page.evaluate(k=>{const b=JSON.parse(localStorage.getItem(k));return b.active===12&&b.slots[12].stars>0&&b.slots[12].state.moves===0&&b.slots[12].mark===b.slots[12].best;},k),'replaying level');
  check(!errors.length,JSON.stringify(errors));
} finally {
  await page.evaluate(({k,original})=>localStorage.setItem(k,original),{k,original});
  await page.setViewportSize(size);await page.reload();page.off('pageerror',logErr);
}
return {logs,errors};
}
