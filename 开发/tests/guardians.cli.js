async page=>{
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const check=(ok,label)=>{if(!ok)throw Error(label)};
const k='yunjing.five-pearls.v1';
await page.setViewportSize({width:1440,height:900});
const initial=await page.evaluate(key=>localStorage.getItem(key),k);
const start=await page.evaluate(key=>{
  const b=JSON.parse(localStorage.getItem(key));b.active=1;b.lastModern=1;b.options.reduce=false;
  b.slots[1]={state:Pearls.create('modern',1,96347,true),history:[],stars:0,best:0,mark:100};localStorage.setItem(key,JSON.stringify(b));
},k);
const data=[];
const snapshot=async(label)=>{
  await page.screenshot({path:'output/playwright/moon-'+label+'.png'});
  const r=await page.evaluate(()=>{
    const l=document.getElementById('sun'),r=document.getElementById('moon'),s=document.getElementById('score').textContent;
    return {l:+l.dataset.height,r:+r.dataset.height,crown:l.dataset.crown+','+r.dataset.crown,score:+s,ritual:!document.getElementById('ritual').hidden};
  });
  data.push([label,r]);return r;
};
try{
await page.reload();await page.waitForTimeout(750);
const a=await snapshot('start');check(a.l>a.r&&a.crown==='true,false','start');
await page.locator('#sunPillar').click();check(await page.getByRole('dialog').innerText().then(t=>t.includes('再得 100 分')),'duel');await page.keyboard.press('Escape');
for(let i=1;i<=7;i++) {
  const h=await page.evaluate(key=>Pearls.hint(JSON.parse(localStorage.getItem(key)).slots[1].state),k);
  await page.getByRole('button',{name:'提示'}).click();
  check(await page.locator('[data-pos="'+h.from+'"]').getAttribute('aria-selected')==='true','hint source '+i);
  await page.locator('[data-pos="'+h.to+'"]').click();
  await page.waitForFunction(n=>JSON.parse(localStorage.getItem('yunjing.five-pearls.v1')).slots[1].state.moves===n&&document.getElementById('grid').getAttribute('aria-busy')==='false',i,{timeout:2000});
  if(i===1){await page.waitForTimeout(875);const b=await snapshot('50');check(b.l>b.r&&b.r>a.r&&b.score===50,'halfway');}
  if(i===4){await page.waitForTimeout(953);const c=await snapshot('tie');check(c.l===c.r&&c.score===100&&c.crown==='true,false','tie');}
}
await page.waitForTimeout(965);const d=await snapshot('crown');check(d.ritual&&d.crown==='false,false','crown flight');
await page.waitForTimeout(600);const e=await snapshot('after');check(e.l<e.r&&e.crown==='false,true','over');
await page.getByRole('button',{name:'下一关'}).waitFor();await snapshot('completed');
await page.getByRole('button',{name:'下一关'}).click();
await page.waitForTimeout(850);check(await page.locator('#stageLabel').innerText().then(t=>t.includes('第二关')),'stage 2');
await snapshot('2');await page.reload();
check(await page.locator('#stageLabel').innerText().then(t=>t.includes('第二关')),'resume stage');
}finally{
await page.evaluate(({key,initial})=>localStorage.setItem(key,initial),{key:k,initial});
await page.reload();
}
return {data,errors};
}
