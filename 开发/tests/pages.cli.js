async page=>{
// Use output/pages/index.html in a fresh profile. Confirm that the game
// remains playable even while every full-size image is unavailable.
const root=page.url().split('#')[0],key='yunjing.five-pearls.v1';
const errors=[],requests=[],err=e=>errors.push(e.message);
const offline=route=>{requests.push(route.request().url().split('/').pop());return route.abort();};
const original=await page.evaluate(k=>localStorage.getItem(k),key);
const check=(ok,label)=>{if(!ok)throw Error(label);};
const link=async id=>{
  await page.goto(root+'#modern/'+id);
  await page.waitForFunction(n=>document.body.dataset.skin===n,id,{timeout:2500});
};
page.on('pageerror',err);
try{
  await page.route('**/assets/*.webp',offline);
  await link('wood');
  await page.evaluate(k=>localStorage.removeItem(k),key);await page.reload();
  for(const id of ['wood','orbit','coast','ink','cloud']){
    await link(id);await page.waitForTimeout(720);
    const css=await page.evaluate(()=>getComputedStyle(document.querySelector('.scene')).backgroundImage);
    check(css.includes('data:image/webp'),'missing quick art for '+id);
    await page.screenshot({path:'output/playwright/first-'+id+'.png'});
  }
  await page.locator('button.skin-pick').click();await page.waitForTimeout(250);
  const thumbs=await page.locator('.skin-thumb').evaluateAll(v=>v.map(e=>getComputedStyle(e).backgroundImage));
  check(thumbs.length===5&&thumbs.every(v=>v.includes('data:image/webp')),'missing previews');
  await page.locator('#dialog').screenshot({path:'output/playwright/first-pick.png'});
  await page.locator('[data-look=wood]').click();
  for(const pos of [13,40])await page.locator('#grid [data-pos="'+pos+'"]').click();
  await page.locator('#grid[aria-busy=false]').waitFor({timeout:2500});
  check(await page.locator('#score').innerText()==='50','blocked move');
  await page.unroute('**/assets/*.webp',offline);
  await page.reload();await page.waitForTimeout(850);
  check(await page.locator('#score').innerText()==='50','resume from previews');
  await page.screenshot({path:'output/playwright/full-wood.png'});
  await link('cloud');await page.locator('.brand img.ready').waitFor({timeout:3500});
  await page.waitForTimeout(680);
  await page.screenshot({path:'output/playwright/full-cloud.png'});
  check(requests.length>=15&&!errors.length,JSON.stringify(errors));
  return {blocked:requests.length,resume:50,errors};
}finally{
  await page.unroute('**/assets/*.webp',offline);
  page.off('pageerror',err);
  await page.evaluate(({root,key,original})=>{
    history.replaceState(null,'',root);
    if(original)localStorage.setItem(key,original);else localStorage.removeItem(key);
  },{root,key,original});
  await page.reload();
}
}
