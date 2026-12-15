async page=>{
const k='yunjing.five-pearls.v1',errors=[],steps=[];
const err=e=>errors.push(e.message);page.on('pageerror',err);
const check=(a,label)=>{if(!a)throw Error(label);steps.push(label)};
const original=await page.evaluate(k=>localStorage.getItem(k),k);
const at=i=>page.locator('#grid [data-pos="'+i+'"]');
const act=a=>page.locator('[data-act="'+a+'"]:visible').first().click();
const opt=a=>page.locator('[data-opt="'+a+'"]').click();
const stats=()=>page.evaluate(k=>{const b=JSON.parse(localStorage.getItem(k));return b.slots[b.active].state},k);
const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:2500});
const press=async(...keys)=>{for(const key of keys)await page.keyboard.press(key)};
const apply=p=>page.locator('[data-power="'+p+'"]').click();
const advanced=async n=>{await page.waitForFunction(({k,n})=>JSON.parse(localStorage.getItem(k)).slots[1].state.moves===n,{k,n},{timeout:2500});await idle()};
try{
  await page.evaluate(k=>{
    const b=JSON.parse(localStorage.getItem(k));b.active=b.lastModern=1;b.options.reduce=false;b.options.symbols=false;b.options.sound=true;b.options.music=false;
    b.slots={1:{state:Pearls.create('modern',1,96347,true),history:[],mark:100,stars:0,best:0}};
    localStorage.setItem(k,JSON.stringify(b));
  },k);
  await page.reload();await page.waitForTimeout(730);
  check(await page.evaluate(()=>!document.getElementById('marbles').hidden&&!navigator.onLine),'offline + 3D');
  await press('ArrowUp','ArrowUp','ArrowUp','Enter','ArrowDown','ArrowDown','ArrowDown','Enter');await advanced(1);
  check((await stats()).score===50,'keyboard movement');
  await press('Control+z');await advanced(0);check((await stats()).score===0,'undo shortcut');
  await at(13).dragTo(at(40));await advanced(1);check((await stats()).score===50,'drag');
  await press('Meta+z');await advanced(0);
  const start=await stats();
  await apply(1);await at(1).click();await at(0).click();await advanced(1);
  const a=await stats();check(a.energy===2&&a.cells[0]===2&&!a.cells[1]&&a.cells.filter(Boolean).length===start.cells.filter(Boolean).length,'flight');
  await act('undo');await apply(2);await at(1).click();await advanced(1);
  const b=await stats();check(b.energy===1&&b.cells[1]===8,'prism');
  await act('undo');await apply(3);await at(40).click();await advanced(1);
  const c=await stats();check(c.energy===0&&c.cleared===2&&c.score===10,'lotus');
  await apply(1);check((await page.locator('#note').innerText()).includes('灵力不足'),'cost enforced');
  await act('undo');check(JSON.stringify(await stats())===JSON.stringify(start),'undo restores forecasts and energy');
  await press('F1');await act('magicHelp');check((await page.locator('#dialog').innerText()).includes('绽莲'),'help');await press('Escape');
  await act('settings');await opt('symbols');await opt('reduce');await opt('music');
  await page.locator('#dialog .primary').click();
  await press('h');await at(40).click();await advanced(1);
  const saved=await stats();check(saved.score===50,'hint shortcut');
  await act('settings');
  const dlPromise=page.waitForEvent('download',{timeout:5000});
  await act('backup');const dl=await dlPromise;
  const path='output/playwright/test-backup.json';
  await dl.saveAs(path);
  check(dl.suggestedFilename().startsWith('五子连珠存档'),'save file');
  await press('Escape','F2');await act('again');check((await stats()).score===0,'restart confirmed');
  await act('settings');await page.locator('#restore').setInputFiles('output/playwright/offline.json');
  await page.locator('#dialog[data-kind=badFile]').waitFor({timeout:2000});
  check((await stats()).score===0,'bad file rejected');
  await page.locator('#dialog .primary').click();await page.locator('#restore').setInputFiles(path);
  await page.locator('#dialog[data-kind=import]').waitFor({timeout:2000});await press('Escape');
  check((await stats()).score===0,'cancel import');
  await act('settings');await page.locator('#restore').setInputFiles(path);await act('apply');
  check(JSON.stringify(await stats())===JSON.stringify(saved),'round trip');
  await act('classic');await page.reload();check((await stats()).mode==='classic','classic remembered');
  await act('modern');check(JSON.stringify(await stats())===JSON.stringify(saved),'modern stored separately');
  await act('undo');check(JSON.stringify(await stats())===JSON.stringify(start),'restore undo stack');
  check(!errors.length,'no errors '+JSON.stringify(errors));
}finally{
  await page.evaluate(({k,original})=>localStorage.setItem(k,original),{k,original});await page.reload();page.off('pageerror',err);
}
return steps;
}
