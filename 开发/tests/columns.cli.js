async page=>{
await page.reload();
const errors=[],err=e=>errors.push(e.message);page.on('pageerror',err);
const size=page.viewportSize();
const check=(ok,label)=>{if(!ok)throw Error(label)};
const key='yunjing.five-pearls.v1';
await page.setViewportSize({width:1366,height:768});
const initial=await page.evaluate(key=>localStorage.getItem(key),key);
try{
const plan=await page.evaluate(key=>{
  const b=JSON.parse(localStorage.getItem(key));b.active='classic';b.options.reduce=false;
  let s=Pearls.create('classic',0,16*7654321),history=[],schedule=[];
  for(let i=0;i<40;i++){
    const m=Pearls.hint(s);schedule.push(m);
    if(i===38){b.slots.classic={state:s,history:history.slice(-35),best:s.score,mark:100,stars:0};localStorage.setItem(key,JSON.stringify(b));}
    history.push(s);s=Pearls.play(s,m).state;
  }
  return schedule.slice(-2);
},key);
await page.reload();await page.waitForTimeout(190);
const snapshot=async(label)=>{
  await page.screenshot({path:'output/playwright/pillar-'+label+'.png'});
  return await page.evaluate(()=>{
    const left=document.getElementById('king'),right=document.getElementById('player');
    const book=JSON.parse(localStorage.getItem('yunjing.five-pearls.v1')).slots.classic;
    return {left:+left.dataset.height,right:+right.dataset.height,crown:[left.dataset.crown,right.dataset.crown].join(','),mark:book.mark,score:book.state.score,best:book.best,note:document.getElementById('rNote').innerText};
  });
};
const move=async m=>{
  const src=page.locator('[data-pos="'+m.from+'"]'),dest=page.locator('[data-pos="'+m.to+'"]');
  await src.click();await dest.click();
};
const a=await snapshot('90');check(a.left>a.right&&a.score===90,'initial');
await page.locator('#king').click();check((await page.locator('#dialog').innerText()).includes('再得 10 分'),'classic rules');await page.screenshot({path:'output/playwright/pillar-rule.png'});await page.keyboard.press('Escape');
const sound=page.locator('#retro [data-act=sound]');
const pressed=await sound.getAttribute('aria-pressed');await sound.click();
check(pressed===String(await sound.getAttribute('aria-pressed')!=='true')&&(await sound.locator('use').getAttribute('href'))===(pressed==='true'?'#i-mute':'#i-sound'),'toggle sound');
await sound.click();
await move(plan[0]);await page.waitForFunction(()=>document.getElementById('rScore').getAttribute('aria-label')==='得分 100',null,{timeout:2500});
await page.waitForTimeout(620);
const b=await snapshot('tie');check(b.left===b.right&&b.crown==='true,false'&&b.note.includes('追平'),'tie');
await page.locator('#player').click();check((await page.locator('#dialog').innerText()).includes('两柱齐平'),'classic tied dialog');await page.keyboard.press('Escape');
await move(plan[1]);await page.waitForFunction(()=>!document.getElementById('crowning').hidden,null,{timeout:2800});await page.waitForTimeout(360);
const mid=await snapshot('transfer');
await page.waitForTimeout(1470);
const c=await snapshot('110');check(c.left<c.right&&c.crown==='false,true'&&c.score===110,'new champion');
await page.reload();await page.waitForTimeout(190);
const d=await snapshot('reload');check(d.mark===100&&d.best===110&&d.crown==='false,true','reload');
await page.getByRole('button',{name:'悔棋'}).click();await page.waitForTimeout(650);
const e=await snapshot('undo');check(e.crown==='true,false'&&e.left===e.right&&e.best===110&&e.score===100,'undo');
await page.getByRole('button',{name:'新游戏'}).click();await page.getByRole('button',{name:'重新开始'}).click();
const f=await snapshot('fresh');check(f.mark===110&&f.best===110&&f.score===0&&f.crown==='true,false','fresh mark');
check(!errors.length,JSON.stringify(errors));
return {a,b,mid,c,d,e,f,errors};
} finally {
  await page.evaluate(({key,initial})=>localStorage.setItem(key,initial),{key,initial});
  await page.setViewportSize(size);await page.reload();page.off('pageerror',err);
}
}
