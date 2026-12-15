async page=>{
// No script, image, style, font, sound file or server may be required.
const requests=[],errors=[];
const track=r=>{if(!r.isNavigationRequest()&&!r.url().startsWith('data:'))requests.push(r.url());};
const err=e=>errors.push(e.message);
page.on('request',track);page.on('pageerror',err);
const check=(a,label)=>{if(!a)throw Error(label)};
const k='yunjing.five-pearls.v1',initial=await page.evaluate(key=>localStorage.getItem(key),k);
const size=page.viewportSize(),url=page.url();
try{
  await page.evaluate(key=>localStorage.removeItem(key),k);
  await page.reload();
  const checkArt=async()=>page.evaluate(async()=>{
    const backgrounds=[document.querySelector('.scene'),...document.querySelectorAll('.chapter,.spirits span,.spell')];
    const urls=backgrounds.map(e=>getComputedStyle(e,e.classList.contains('spell')?'::after':null).backgroundImage.match(/url\("?(data:image\/webp;[^"]+)"?\)/)?.[1]).filter(Boolean);
    const assets=new Set([...urls,document.querySelector('.brand img').src]);
    return await Promise.all([...assets].map(async url=>{const i=new Image();i.src=url;await i.decode();return [i.naturalWidth,i.naturalHeight]}));
  });
  const action=a=>page.locator('button[data-act="'+a+'"]:visible').first().click();
  const clickTile=p=>page.locator('#grid [data-pos="'+p+'"]').click();
  const idle=()=>page.locator('#grid[aria-busy=false]').waitFor({timeout:2600});
  const net=await page.evaluate(()=>({offline:!navigator.onLine,protocol:location.protocol,scripts:document.querySelectorAll('script[src]').length,css:document.querySelectorAll('link[rel="stylesheet"]').length,external:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>!n.startsWith('data:'))}));
  check(net.offline&&net.protocol==='file:'&&!net.scripts&&!net.css&&!net.external.length,'not self-contained');
  check((await page.locator('#stageLabel').innerText()).includes('第一关'),'first launch');
  await action('skins');await page.locator('[data-look=cloud]').click();
  await action('map');const map=await checkArt();check(map.length===6,JSON.stringify(map));
  await page.screenshot({path:'output/playwright/isolated-map.png'});
  await page.keyboard.press('Escape');await action('duel');
  const rules=await checkArt();check(rules.length===4,'missing art '+JSON.stringify(rules));
  await page.screenshot({path:'output/playwright/isolated-foxes.png'});
  await page.keyboard.press('Escape');
  await clickTile(13);await clickTile(40);await idle();
  check((await page.locator('#score').innerText())==='50','modern first move');
  await action('classic');await page.reload();
  check((await page.locator('#rScore').getAttribute('aria-label'))==='得分 0','classic mode retained');
  await action('duel');await page.keyboard.press('Escape');
  const next=await page.evaluate(k=>Pearls.hint(JSON.parse(localStorage.getItem(k)).slots.classic.state),k);
  await clickTile(next.from);await clickTile(next.to);await idle();
  await page.reload();
  check((await page.locator('#rCount').innerText()).includes('75'),'classic saved first move');
  await action('modern');check((await page.locator('#score').innerText())==='50','return from classic');
  check(!requests.length&&!errors.length,JSON.stringify({requests,errors}));
  return {net,requests,errors,map,rules};
}finally{
  page.off('request',track);page.off('pageerror',err);
  await page.evaluate(({key,initial})=>initial?localStorage.setItem(key,initial):localStorage.removeItem(key),{key:k,initial});
  await page.setViewportSize(size);await page.evaluate(url=>history.replaceState(null,"",url),url);await page.reload();
}
}
