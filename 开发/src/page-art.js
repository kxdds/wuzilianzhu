/* Included only by --pages. Keep small, immediately available sprites visible
   until the corresponding full-size images have arrived and decoded. */
const SiteArt=(()=>{
  'use strict';
  const pending=new WeakSet();
  function image(target,url,small,w,h){
    if(pending.has(target))return;
    pending.add(target);
    const large=new Image();
    const apply=src=>{
      target.src=src;
      if(url.includes('/foxes-'))document.getElementById('dialog').style.setProperty('--spirits','url("'+src+'")');
    };
    if(!w)apply(small);
    else{
      // The original Cloud sprite atlases have fixed crop coordinates.
      const thumb=new Image();
      thumb.onload=()=>{
        if(large.naturalWidth)return;
        const c=document.createElement('canvas');
        c.width=w;c.height=h;c.getContext('2d').drawImage(thumb,0,0,w,h);
        apply(c.toDataURL());
      };
      thumb.src=small;
    }
    large.onload=()=>apply(url);
    large.src=url;
  }
  const logo=document.querySelector('.brand img');
  const reveal=()=>{if(logo.naturalWidth)logo.classList.add('ready');};
  logo.addEventListener('load',reveal);reveal();
  return {image};
})();
