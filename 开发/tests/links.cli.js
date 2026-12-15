async page=>{
// Run in a disposable test profile. Exercise first launch and both save slots.
const key='yunjing.five-pearls.v1',url=page.url().split('#')[0],errors=[];
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const err=e=>errors.push(e.message);page.on('pageerror',err);
const initial=await page.evaluate(key=>localStorage.getItem(key),key);
const click=i=>page.locator('#grid [data-pos="'+i+'"]').click();
const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:3000});
const link=async mode=>{
  await page.goto(url+'#'+mode);
  await page.locator('body[data-mode="'+mode+'"]').waitFor({timeout:3500});
};
try {
  await page.evaluate(k=>localStorage.removeItem(k),key);
  await page.goto(url+'#classic');await page.reload();await link('classic');
  check(await page.locator('#king').isVisible()&&await page.locator('#player').isVisible(),'classic columns');
  const move=await page.evaluate(k=>Pearls.hint(JSON.parse(localStorage.getItem(k)).slots.classic.state),key);
  await click(move.from);await click(move.to);await idle();
  await link('modern');
  check(await page.locator('#sun').isVisible()&&await page.locator('#moon').isVisible(),'modern columns');
  await click(13);await click(40);await idle();
  check(await page.locator('#score').innerText()==='50','modern score');
  await page.locator('#modern [data-act=classic]').click();
  check(page.url().endsWith('#classic'),'link follows mode button');
  await page.reload();await idle();
  check((await page.locator('#rCount').innerText()).includes('75'),'classic progress');
  await link('modern');
  check(await page.locator('#score').innerText()==='50','modern progress');
  await page.reload();await idle();
  check(await page.locator('#score').innerText()==='50','modern reload');
  check(!errors.length,JSON.stringify(errors));
  return {bothLinks:true,classicMoves:1,modernScore:50,errors};
} finally {
  page.off('pageerror',err);
  await page.evaluate(({key,initial})=>initial?localStorage.setItem(key,initial):localStorage.removeItem(key),{key,initial});
  await page.goto(url);await page.reload();
}
}
