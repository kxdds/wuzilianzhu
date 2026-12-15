async page=>{
const k='yunjing.five-pearls.v1',errors=[],steps=[];
const err=e=>errors.push(e.message);page.on('pageerror',err);
const check=(a,label)=>{if(!a)throw Error(label);steps.push(label)};
const original=await page.evaluate(k=>localStorage.getItem(k),k);
const at=i=>page.locator('#grid [data-pos="'+i+'"]');
const act=a=>page.locator('[data-act="'+a+'"]:visible').first().click();
const stats=()=>page.evaluate(k=>{const b=JSON.parse(localStorage.getItem(k));return b.slots[b.active].state},k);
const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:2500});
try{
  const before=await page.evaluate(k=>{
    const b=JSON.parse(localStorage.getItem(k));b.active='classic';b.lastModern=1;b.options.reduce=true;
    let s=Pearls.create('classic',0,1),history=[];
    for(let i=0;i<25;i++){
      const from=s.cells.findIndex((c,j)=>c&&Pearls.neighbors[j].some(k=>!s.cells[k])),to=Pearls.neighbors[from].find(j=>!s.cells[j]);
      history.push(s);s=Pearls.play(s,{from,to}).state;
    }
    b.slots={1:{state:Pearls.create('modern',1,96347,true),history:[],mark:100,stars:0,best:0},classic:{state:s,history,mark:100,best:0,stars:0}};
    localStorage.setItem(k,JSON.stringify(b));return s;
  },k);
  await page.reload();check((await stats()).moves===25,'resume a late game');
  await at(0).click();await at(1).click();
  await page.locator('#dialog[data-kind=lose]:visible').waitFor({timeout:2200});
  check((await stats()).status==='lost'&&(await stats()).cells.every(Boolean),'filled board');
  await page.screenshot({path:'output/playwright/full.png'});
  await page.reload();
  check(await page.locator('#dialog[data-kind=lose]').isVisible(),'loss preserved');
  await page.locator('#dialog [data-act=undo]').click();
  check(JSON.stringify(await stats())===JSON.stringify(before),'undo from full board');
  await at(0).click();await at(1).click();await act('again');check((await stats()).cells.filter(Boolean).length===3,'new classic game');
  await act('modern');
  const testGL=await page.evaluate(()=>{
    const canvas=document.getElementById('marbles'),gl=canvas.getContext('webgl');
    window.restoreExtension=gl?.getExtension('WEBGL_lose_context');
    if(!window.restoreExtension)return false;
    window.restoreExtension.loseContext();return true;
  });
  if(testGL) {
    await page.waitForFunction(()=>document.getElementById('marbles').hidden,undefined,{timeout:2000});
    await at(13).click();await at(40).click();await idle();
    check((await stats()).score===50,'continues after WebGL loss');await page.screenshot({path:'output/playwright/fallback.png'});
    await page.evaluate(()=>window.restoreExtension.restoreContext());
    await page.waitForFunction(()=>!document.getElementById('marbles').hidden,undefined,{timeout:2000});
    check((await stats()).score===50,'WebGL recovery');
    await act('undo');
  }
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('blocked')};});
  await at(58).click();await at(40).click();await idle();
  check((await page.locator('#score').innerText())==='50','move without storage');
  await act('settings');
  check((await page.locator('#dialogBody').innerText()).includes('无法自动保存'),'export warning');
  await page.keyboard.press('Escape');
  await page.reload();
  await page.evaluate(k=>localStorage.setItem(k,'invalid'),k);await page.reload();
  check((await stats()).moves===0&&(await stats()).level===1,'invalid storage fallback');
  check(!errors.length,'no errors '+JSON.stringify(errors));
}finally{
  await page.reload();await page.evaluate(({k,original})=>localStorage.setItem(k,original),{k,original});await page.reload();page.off('pageerror',err);
}
return steps;
}
