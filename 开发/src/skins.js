/* The wardrobe owns only presentation. Boards, RNG and history live in Pearls. */
const Skins=(()=>{
  'use strict';
  const list=[
    {id:'wood',name:'原木午后',hint:'胡桃木棋盘 · 木雕伙伴',mark:'木雕争冠',pair:['小狐狸','小熊'],
      colour:'#64422c',accent:'#2d7257',paper:'#f3e6cf',route:'#fff5d7',error:'#a0161a',radius:39.2,
      balls:['#d94c37','#3478ca','#379369','#f3b631','#925aba','#22bfd4','#ee7ea3']},
    {id:'orbit',name:'深空轨道',hint:'星图棋盘 · 轨道升降塔',mark:'星轨争冠',pair:['日星','月星'],
      colour:'#d9e6f5',accent:'#a7dbf1',paper:'#101822',route:'#f4dc9d',error:'#ff8b7d',radius:39.7,
      balls:['#ff5447','#527eff','#42d388','#ffb533','#bb7aff','#34d9f6','#ff77ba']},
    {id:'coast',name:'海风假日',hint:'珐琅棋盘 · 海边灯塔',mark:'灯塔争冠',pair:['红灯塔','蓝灯塔'],
      colour:'#153f58',accent:'#ce4635',paper:'#fff5da',route:'#174a64',error:'#c13c24',radius:39.8,
      balls:['#f14e38','#1d68c3','#22986a','#ffb327','#8a53bd','#12bfda','#ef6596']},
    {id:'ink',name:'水墨远山',hint:'宣纸棋盘 · 山间石塔',mark:'双塔争冠',pair:['松塔','云塔'],
      colour:'#2c3330',accent:'#ac3929',paper:'#f3efe3',route:'#292b29',error:'#ad3124',radius:38.7,
      balls:['#c64234','#3265a3','#378362','#dc9123','#805298','#2ba7b2','#de7894']},
    {id:'cloud',name:'云境',hint:'原版皮肤 · 四季流转',mark:'日月争冠',pair:['日灵','月灵'],
      colour:'#ffebc7',accent:'#dcb773',paper:'#102b44',route:'#ffe9a0',error:'#ff6f5c',radius:41}
  ];
  const items=new Map(list.map(o=>[o.id,o]));
  let skin=list[0];
  const primary='wood', has=id=>items.has(id);
  function use(id,retro=false){
    skin=items.get(id)||list[0];
    const body=document.body;
    body.dataset.skin=skin.id;
    body.classList.toggle('studio',!retro&&skin.id!=='cloud');
    const meta=document.querySelector('meta[name=theme-color]');
    meta.content=retro?'#1b345f':skin.paper;
  }
  const clamp=v=>Math.max(0,Math.min(1,v)),sq=x=>x*x;
  const soft=(x,y,a,b)=>Math.exp(-sq(x/a)-sq(y/b));
  const parse=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  // Pre-integrate the material under a soft window, a starlight rim, direct
  // seaside sun or a diffuse sky. The mesh supplies normals during gameplay.
  function material(canvas,color,spectrum) {
    const n=canvas.width,ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n);
    const id=skin.id,base=parse(skin.balls[color-1]||'#fffefa');
    let seed=149771+color;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      let x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,d=x*x+y*y;
      if(d>.99999){const a=.99999/Math.sqrt(d);x*=a;y*=a;d=x*x+y*y;}
      const z=Math.sqrt(1-d),r=Math.sqrt(d);
      const light=(.82*z-.46*x-.55*y),bounce=(.3*x+.76*y+.4*z);
      const nx=x+.37,ny=y+.48+.28*x*x+.13*x;
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const noise=seed/4294967296-.5;
      const pigment=color===8?spectrum(.62+x*.39-y*.39+.12*Math.sin(x*3+y*4)).map(c=>c*.82+36):base;
      let diffuse,shine,ambient=0,warmth=0,transmit=0;
      if(id==='wood'){
        // Satin painted beech. Slightly soft, broken window reflection.
        diffuse=.58+.48*clamp(.18+.82*light)+.12*z+.059*bounce;
        const window=Math.exp(-Math.pow(nx/.21,4)-Math.pow(ny/.14,4));
        const spec=soft(nx,ny,.38,.31);
        const reflected=soft(x-.25,y-.74+.36*x*x,.58,.19);
        shine=.36*window*(.67+.33*clamp(18*Math.abs(nx-.03)))+.26*spec+.07*clamp(light)+.08*reflected;
        ambient=1.8*noise+1.6*Math.sin(x*123+Math.cos(6*y)*3+Math.cos(x*31)*1.3)+2;
        warmth=11*reflected+3-2*y;
        diffuse*=1-.16*clamp((r-.91)*11);
      }else if(id==='orbit'){
        // Two cool strips behind the crystal and light refracted below it.
        const angle=Math.atan2(y,x);
        const arc=y-.60+.42*x*x-.05*x;
        diffuse=.25+.47*z+.14*light-.19*soft(x,y-.14,.68,.24);
        const internal=soft(x-.12,arc,.68,.18)+.47*soft(x-.26,arc-.14,.37,.06);
        diffuse+=.66*internal+.34*soft(r-.919,0,.057,1);
        shine=.56*soft(nx,ny,.21,.118)+.48*soft(nx+.018,ny+.018,.118,.063)+.16*soft(nx,ny,.6,.45)
          +.45*soft(r-.917,angle+2.3,.021,.52)+.73*soft(r-.938,angle-.46,.023,.51)
          +.65*soft(r-.973,0,.017,1)*(.38+.36*Math.sin(angle*2+.6))+.5*soft(x-.25,arc-.042,.23,.04);
        transmit=internal*31+9*z+1.8*noise;
      }else if(id==='coast'){
        // Enamel, with a crisp two-part reflection and a screen-printed rim.
        diffuse=.83+.16*light+.10*z+.055*Math.tanh(19*(light+.16));
        diffuse*=1-.37*clamp((r-.932)*24);
        const spot=soft(nx+.025,ny,.22,.125);
        shine=.62*clamp((spot-.33)*12)+.21*spot+.63*soft(nx-.315,ny+.052,.069,.064)+.06*light;
        ambient=6*noise;
        warmth=6.5*clamp(bounce);
      }else{
        // Tumbled mineral. Clouds of pigment live inside the stone.
        const curl=Math.sin(y*14+4*x+1.21*Math.sin(x*9)+Math.sin(13*y));
        const cloud=Math.sin(x*13-y*13+2*curl+Math.sin(9*x-8*y))*.52+.39*curl;
        diffuse=.59+.39*z+.19*light+.063*cloud+.047*noise;
        diffuse*=1-.31*clamp((r-.86)*7);
        shine=.29*soft(nx,ny,.34,.25)+.11*soft(nx+.08,ny-.01,.13,.095)
          +.085*soft(x-.12,y-.53+.32*x*x,.56,.28)+.058*clamp(light);
        ambient=noise*8+cloud*4+4;
      }
      const offset=4*(j*n+i);
      for(let k=0;k<3;k++){
        const shade=pigment[k]*diffuse+ambient+warmth*(1-k*.8)+transmit*(.8+.16*k);
        img.data[offset+k]=shade+(255-shade)*clamp(shine);
      }
      img.data[offset+3]=255;
    }
    ctx.putImageData(img,0,0);return canvas;
  }
  return {list,has,primary,use,material,get active(){return skin;},get id(){return skin.id;},
    get custom(){return skin.id!=='cloud';}, get glow(){return skin.id==='orbit'||skin.id==='cloud';}};
})();
