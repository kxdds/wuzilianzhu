/* Sun and Moon. An animated glass column with helical light ribbons, gold
   settings, two guardian figures and a shared layer for score/crown flights. */
const Guardians=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),B=BoardArt,M=Marbles;
  const left=$('sun'),right=$('moon'),overlay=$('ritual');
  const foxes=new Image(),regalia=new Image();
  const TAU=2*Math.PI,cap=t=>Math.max(0,Math.min(1,t)),mix=(a,b,p)=>a+(b-a)*p;
  const cubic=p=>p*p*(3-2*p);
  const colors=[
    {body:['#60291f','#a5451f','#fd9939','#8f2919','#f4771a','#ffc05b','#e96924','#912b22','#562320'],ray:'#ffe991',spark:'#ff8d29',dark:'#592108'},
    {body:['#102e54','#074980','#3ae0f2','#0c4c91','#0e9bcc','#9afdfa','#1799bd','#073878','#15365c'],ray:'#9cfaff',spark:'#43e8ff',dark:'#07366a'}
  ];
  const motes=[],random=B.rnd(617964);
  for(let i=0;i<46;i++)motes.push({x:random(),y:random(),speed:random(),turn:random()*TAU});
  let model=null,frame=0,last=0,streams=[],dims=null;
  function ready(img){return img.complete&&img.naturalWidth>0;}
  function spark(c,x,y,r,col) {
    if(r<.02)return;
    c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x+.1*r,y-.1*r,x+.67*r,y);
    c.quadraticCurveTo(x+.1*r,y+.1*r,x,y+r);
    c.quadraticCurveTo(x-.1*r,y+.1*r,x-.67*r,y);
    c.quadraticCurveTo(x-.1*r,y-.1*r,x,y-r);c.fill();
  }
  function halo(c,x,y,r,col,opacity=1) {
    if(r<=0||opacity<=0)return;
    c.save();c.globalAlpha*=cap(opacity);
    B.disk(c,x,y,r,M.radial(c,x,y,r,[[0,col],[.4,col+'80'],[1,col+'00']]));c.restore();
  }
  function gradient(c,x,y,endX,endY,palette){
    return B.grad(c,x,y,endX,endY,palette.map((s,i)=>[i/(palette.length-1),s]));
  }
  function plate(c,x,y,width,isMoon) {
    if(!ready(regalia))return;
    c.drawImage(regalia,isMoon?730:0,144,356,135,x-width*.5,y-width*.097,width,width*135/356);
  }
  function crown(c,x,y,w) {
    if(Skins.custom)return Towers.crown(c,x,y,w);
    if(!ready(regalia))return;
    c.drawImage(regalia,359,6,368,312,x-w*.5,y-w*.824,w,w*312/368);
  }
  function golden(c) {
    return gradient(c,25,0,95,0,['#955226','#e69432','#ffed97','#fff7c2','#e6a249','#ad6025','#73300d','#ffda77','#985525']);
  }
  function collar(c,y,width,h) {
    c.save();
    c.translate(60,y);c.scale(width/60,1);
    const shape=new Path2D('M-30 0 Q0 7 30 0 V'+h+' Q0 '+(h+7)+' -30 '+h+' Z');
    c.fillStyle=gradient(c,-30,0,30,0,['#9d5523','#ffda75','#fff9ce','#e9a956','#85401f','#e2a351']);c.fill(shape);c.strokeStyle='#6d300d';c.lineWidth=1.1;c.stroke(shape);
    c.strokeStyle='#ffec9d';c.lineWidth=1.6;
    c.beginPath();c.moveTo(-30,0);c.quadraticCurveTo(0,7,30,0);c.stroke();
    c.restore();
  }
  function helix(c,top,bottom,t,theme,front) {
    // Project two spirals onto a cylinder. Hidden arcs are drawn first so the
    // glowing strands wrap behind the refracting glass and its gilded rims.
    const height=bottom-top,steps=Math.ceil(height/3),radius=34;
    c.save();c.lineJoin=c.lineCap='round';
    const angle=t*.00117;
    for(let strand=0;strand<2;strand++) {
      c.beginPath();let drawing=false;
      for(let i=0;i<=steps;i++) {
        const v=i/steps;
        const theta=v*height*.031+angle+strand*Math.PI;
        const depth=Math.cos(theta),a=Math.min(1,v*7,(1-v)*7);
        if((depth>=0)!==front) {drawing=false;continue;}
        const x=60+Math.sin(theta)*(radius*a+11*(1-a)),y=top+v*height+depth*4;
        if(!drawing){c.moveTo(x,y);drawing=true;}else c.lineTo(x,y);
      }
      c.strokeStyle=theme.ray;c.globalAlpha=front?.25:.17;c.lineWidth=5;c.stroke();
      c.globalAlpha=front?.95:.56;c.strokeStyle=strand?'#fff7c4':theme.ray;
      c.lineWidth=strand?1.65:1.25;c.stroke();
      for(let j=0;j<3;j++) {
        const v=(.11+strand*.24+j*.31-t*.000155+5000)%1;
        const theta=v*height*.031+angle+strand*Math.PI;
        if((Math.cos(theta)>=0)!==front)continue;
        const x=60+radius*Math.sin(theta),y=top+v*height+Math.cos(theta)*4;
        if(v<.12||v>.9)continue;
        halo(c,x,y,11,theme.ray,.7);spark(c,x,y,7,'#fff8db');
      }
    }
    c.restore();
  }
  function column(c,top,bottom,t,theme,pulse) {
    const height=bottom-top;
    c.save();
    c.fillStyle=gradient(c,4,0,116,0,['#070c1b00','#0416336d','#02081395','#0619346b','#06193400']);
    c.fillRect(3,top,114,height);
    c.fillStyle=gradient(c,13,0,107,0,[theme.spark+'00',theme.spark+'4f',theme.spark+'6a',theme.spark+'4f',theme.spark+'00']);
    c.fillRect(13,top,94,height);
    helix(c,top,bottom,t,theme,false);
    const material=gradient(c,33,0,87,0,theme.body);
    B.box(c,33,top,54,height,4);c.fillStyle=material;c.fill();
    c.lineWidth=2.3;c.strokeStyle=theme.dark;c.stroke();
    c.save();c.clip();
    c.globalAlpha=.83;
    for(let i=0;i<15;i++) {
      const z=i*.71+t*.001;
      const x=60+Math.sin(z)*19;
      const y=top+height*((i*.1553-t*.00014+5000)%1);
      c.save();c.translate(x,y);c.scale(.39,1.5);halo(c,0,0,31,theme.ray,.43);c.restore();
    }
    c.fillStyle=gradient(c,60,top,60,bottom,['#09082f88','#16112611','#ffffff12','#00011611','#02092177']);
    c.fillRect(32,top,56,height);
    // Facets, bright vertical internal reflections and flecks suspended in glass.
    for(const [x,w,alpha] of [[36,1.2,.56],[42,3.1,.47],[46,1,.3],[54,1,.41],[62,2,.21],[73,1.5,.36],[82,1.4,.74]]) {
      c.fillStyle='#fff';c.globalAlpha=alpha;c.fillRect(x,top,w,height);
    }
    for(let i=0;i<motes.length;i++) {
      const m=motes[i];
      const k=(m.y-t*(.00007+m.speed*.0002)+5000)%1;
      const x=39+m.x*41+Math.sin(k*8)*3,y=top+height*k;
      c.globalAlpha=.36+.51*Math.sin(k*3.14);
      B.diamond(c,x,y,1.6*m.speed,3*m.speed,'#ffffd7');
    }
    if(pulse>0) {
      c.globalAlpha=pulse*.7;c.fillStyle=theme.ray;c.fillRect(31,top,58,height);
    }
    c.restore();
    const gold=golden(c);
    for(const x of [31.5,88.5]) {
      c.fillStyle='#592902';c.fillRect(x-1.4,top,2.8,height);
      c.fillStyle=gold;c.fillRect(x-.9,top,1.8,height);
      c.fillStyle='#ffe599';c.fillRect(x-.52,top,.82,height);
    }
    helix(c,top,bottom,t,theme,true);
    for(const y of [top+10,bottom-13]) {
      collar(c,y,62,6);collar(c,y+8,59,2.5);
    }
    if(height>156) {
      for(const d of [1,-1]) {
        c.save();c.translate(60,d===1?top+21:bottom-10);c.scale(1,d);
        for(let i=0;i<3;i++) {
          const x=(i-1)*17;
          c.strokeStyle='#fff2b6';c.lineWidth=1.5;c.beginPath();
          c.moveTo(x-8,0);c.lineTo(x,i===1?29:17);c.lineTo(x+8,0);c.stroke();
          B.diamond(c,x,i===1?18:8,3,8,gold);
        }
        B.diamond(c,0,29,4,6,theme.ray);c.restore();
      }
    }
    c.restore();
  }
  function plaque(c,y,points,moon,holder,narrow) {
    const gold=golden(c);
    c.save();c.translate(0,y);
    const path=new Path2D('M16 0 H104 Q109 8 116 10 V26 Q108 29 104 36 H16 Q12 28 4 26 V10 Q12 8 16 0 Z');
    c.fillStyle=gradient(c,0,0,0,36,moon?['#175479','#081d39','#0f3964']:['#723921','#311735','#5b2524']);
    c.fill(path);c.lineWidth=2.6;c.strokeStyle=gold;c.stroke(path);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=holder?'#ffe9ae':'#fffcec';
    const size=String(points).length>=5?20:narrow?29:24;
    c.font='bold '+size+'px "Times New Roman",serif';
    c.fillText(String(points),60,19.8,85);
    c.restore();
  }
  function guardian(canvas,k,moon,holder,t,surge,points) {
    if(Skins.custom)return Towers.paint(canvas,dims,k,moon,holder,t,surge,points);
    const {w,h,small}=dims,ctx=canvas.getContext('2d'),u=120/w,H=h*u;
    const theme=colors[+moon];
    ctx.setTransform(canvas.width/120,0,0,canvas.width/120,0,0);
    ctx.clearRect(0,0,120,H+1);
    const bottom=H*.947-(small?31:51);
    const max=H*.038+136,min=bottom-Math.max(89,H*.127)-38;
    const level=mix(min,max,k);
    const light=holder?theme.ray:theme.spark;
    const top=level+16;
    plate(ctx,60,bottom+3,113,moon);
    column(ctx,top,bottom+6,t,theme,surge);
    // Footing and luminous score cartouche.
    collar(ctx,bottom-11,67,9);collar(ctx,bottom-3,82,8);
    if(!small)plaque(ctx,bottom+27,points,moon,holder,w<79);
    const x=moon?65:55;
    const base=level;
    ctx.save();
    ctx.translate(x,base-43);
    halo(ctx,0,0,66,light,.56+surge*.4);
    if(holder) {
      ctx.rotate(t*.00013);
      ctx.lineWidth=1.1;ctx.strokeStyle='#fffab680';
      ctx.beginPath();ctx.arc(0,0,52,0,TAU);ctx.stroke();
      for(let i=0;i<24;i++) {
        ctx.rotate(TAU/24);
        B.diamond(ctx,0,-52,i%3?.9:2,i%3?2.6:7,'#ffeba6d6');
      }
    }
    ctx.restore();
    plate(ctx,60,base+3,115,moon);
    if(ready(foxes)) {
      ctx.save();
      ctx.shadowColor='#00142d70';ctx.shadowOffsetY=2;ctx.shadowBlur=4;
      ctx.drawImage(foxes,moon?392:0,0,388,380,x-53,base-99,106,104);
      ctx.restore();
    }
    const headX=moon?48:72,headY=base-91+Math.sin(t*.0031)*1.7;
    if(holder) {
      halo(ctx,headX,headY-19,42,'#ffc73c',.66);
      crown(ctx,headX,headY,49);
      spark(ctx,headX+15,headY-21,6+3*Math.sin(t*.004),'#ffffe3');
    }
    for(let i=0;i<14;i++){
      const a=motes[i],p=(a.y-t*(.00014+a.speed*.00021)+5000)%1,boost=Math.sin(p*Math.PI);
      const mx=60+(i%2?1:-1)*(34+20*a.x),my=level-100+p*(bottom-level+100);
      const phase=cap(.57+Math.sin(t*.003+a.turn)*.46);
      halo(ctx,mx,my,10,theme.ray,.59*phase*boost);spark(ctx,mx,my,(i%4?4.3:8.2)*phase*boost,'#fff5ca');
    }
    if(surge>.05)halo(ctx,60,level+15,62,light,surge*.77);
    canvas.dataset.height=Math.round(bottom-level);
    canvas.dataset.crown=holder?'true':'false';
    return {x:(moon?dims.W-w:0)+headX/u,y:(dims.H-h)*.5+headY/u,baseY:(dims.H-h)*.5+(base+14)/u};
  }

  function arc(a,b,k,curve) {
    const p=cubic(cap(k));
    return {x:mix(a.x,b.x,p),y:mix(a.y,b.y,p)+4*curve*p*(1-p)};
  }
  function lightTrail(c,a,b,p,curve,color,size) {
    if(Skins.custom)return Towers.trail(c,a,b,p,curve,size,arc);
    const at=arc(a,b,p,curve);
    c.save();c.lineCap=c.lineJoin='round';c.globalCompositeOperation='lighter';
    for(let i=0;i<12;i++) {
      const q=p-i*.014,r=arc(a,b,q,curve),s=arc(a,b,q-.016,curve),k=(12-i)/12;
      c.beginPath();c.moveTo(r.x,r.y);c.lineTo(s.x,s.y);
      c.globalAlpha=.27*k;c.strokeStyle=color;c.lineWidth=(size*1.1)*k;c.stroke();
      c.globalAlpha=.86*k;c.lineWidth=size*.18*k;c.strokeStyle='#fff6ca';c.stroke();
      if(i%3===0)spark(c,r.x,r.y+Math.sin(i+q*50)*size*.9,size*k*.56,color);
    }
    c.globalAlpha=1;halo(c,at.x,at.y,2.4*size,color,.72);spark(c,at.x,at.y,size*1.35,'#ffffec');c.restore();
    return at;
  }
  function fireworks(c,x,y,r,p,color,count) {
    if(p<=0||p>=1)return;
    if(Skins.custom)return Towers.flourish(c,x,y,r,p);
    c.save();
    c.globalCompositeOperation='lighter';
    const move=1-(1-p)**2;
    halo(c,x,y,r*.8,color,Math.pow(1-p,4));
    for(let i=0;i<count;i++) {
      const a=TAU*i/count;
      const d=r*(.36+.64*motes[i%motes.length].speed);
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d;
      const xx=x+dx*move,yy=y+dy*move+r*.42*p*p;
      c.globalAlpha=cap((1-p)*1.44);c.fillStyle=i%2?color:'#fff6c2';
      if(i%3===0)spark(c,xx,yy,r*(1-p)*.09,c.fillStyle);
      else {
        c.lineWidth=1+r*.009*(1-p);c.strokeStyle=c.fillStyle;
        c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-dx*(1-p)*.12,yy-(dy+r*p*.34)*(1-p)*.12);c.stroke();
      }
    }
    c.restore();
  }
  function ceremony(t,a,b,flight,pulse,ms) {
    const {W,H,w,dpr}=dims;
    const tie=model.score===model.mark&&model.from<model.mark;
    const tieTime=cap((ms-380)/1220);
    const celebrate=flight>0&&(flight<1||ms<2350)&&model.from<=model.mark&&model.score>model.mark;
    streams=streams.filter(s=>t-s.t<940);
    if(!(celebrate||streams.length||(tie&&tieTime>0&&tieTime<1))) {overlay.hidden=true;return;}
    if(overlay.hidden) {
      overlay.hidden=false;
      overlay.width=Math.round(W*dpr);overlay.height=Math.round(H*dpr);
    }
    const c=overlay.getContext('2d');
    c.setTransform(overlay.width/W,0,0,overlay.height/H,0,0);c.clearRect(0,0,W,H);
    for(const s of streams) {
      const p=cap((t-s.t)/722);
      if(p<=0)continue;
      const dest={x:W-w*.5,y:b.baseY};
      if(p<1)lightTrail(c,s,dest,p,-H*(.1+.09*Math.sin(s.i*1.576)),s.i%2?'#ffda77':'#6bf8ff',w*(.065+.025*Math.min(2,s.chain)));
      else if(Skins.glow)halo(c,dest.x,dest.y,w*.66,'#80f8ff',.48*(1-cap((t-s.t-722)/218)));
    }
    if(tie && tieTime>0&&tieTime<1){
      const left={x:a.x,y:a.y},right={x:b.x,y:b.y},center={x:W*.5,y:H*.065};
      if(tieTime<.62) {
        lightTrail(c,left,center,tieTime/.62,-.022*H,'#ffd47c',w*.095);
        lightTrail(c,right,center,tieTime/.62,-.022*H,'#59f9ff',w*.095);
      }
      fireworks(c,W*.5,H*.065,w*.97,(tieTime-.54)/.46,'#ffdb83',36);
    }
    if(celebrate){
      if(flight<1) {
        const at=lightTrail(c,a,b,flight,H*.224,'#ffda69',w*.208);
        const s=Math.sin(flight*Math.PI),width=w*(.405+.72*s);
        c.save();c.translate(at.x,at.y);
        c.rotate(-.28*Math.sin(flight*2*TAU));
        if(Skins.glow)halo(c,0,-width*.33,width,'#ffd873',.84);
        crown(c,0,0,width);c.restore();
        if(Skins.custom)return;
        for(let i=0;i<12;i++){
          const u=i*TAU/12+t*.004;
          spark(c,at.x+width*.57*Math.cos(u),at.y-width*.35+width*.45*Math.sin(u),
            width*.081*(.5+.43*Math.cos(t*.01+i)),'#fff8c3');
        }
      }
      fireworks(c,b.x,b.y,w*1.71,cap((ms-1490)/820),'#ffe18f',63);
      fireworks(c,b.x-.44*w,b.baseY,w*1.21,cap((ms-1580)/740),'#a1eeff',38);
    }
  }
  function draw(t) {
    frame=0;
    if(!model || !dims || document.hidden)return;
    const {from,score,mark,reduce,start}=model;
    const ms=t-start,active=from!==score && ms<2350;
    if(!reduce && t-last<(active||streams.length?14:41)){frame=requestAnimationFrame(draw);return;}
    last=t;
    const p=reduce?1:cap(ms/745);
    const val=mix(from,score,cubic(p));
    const passed=score>mark,transfer=!reduce&&passed&&from<=mark;
    const flight=transfer?cap((ms-554)/980):1;
    const pulse=score>from&&p<1?Math.sin(p*Math.PI):0;
    const tk=reduce?0:t;
    const a=guardian(left,Math.min(1,mark/Math.max(1,val)),false,!passed||transfer&&flight===0,tk,pulse*.42,mark);
    const b=guardian(right,Math.min(1,val/mark),true,passed&&flight===1,tk,pulse,Math.round(val));
    if(!reduce) {
      ceremony(t,a,b,flight,pulse,ms);
      if(Skins.id!=='wood'||active||streams.length||!overlay.hidden)frame=requestAnimationFrame(draw);
    } else overlay.hidden=true;
  }
  function request() {
    if(model&&!frame)frame=requestAnimationFrame(draw);
  }
  function resize(){
    const bounds=right.getBoundingClientRect(),region=$('sanctuary').getBoundingClientRect();
    if(!bounds.width || !region.width)return;
    const dpr=Math.max(1.5,Math.min(devicePixelRatio||1,2.5));
    const {width:w,height:h}=bounds;
    dims={w,h,dpr,W:region.width,H:region.height*1.06,small:w<48};
    for(const canvas of [left,right]) {
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    overlay.hidden=true;last=0;request();
  }
  function update(s,mark,opt) {
    // Delay image requests until their first use, including on a direct link.
    if(Skins.custom)Towers.prepare();
    else if(!foxes.hasAttribute('src')){
      foxes.onload=request;regalia.onload=request;
      foxes.src='assets/foxes.webp';regalia.src='assets/regalia.webp';
      $('dialog').style.setProperty('--spirits','url("'+foxes.src+'")');
    }
    if(!dims)resize();
    const same=model && model.level===s.level && model.mark===mark && model.skin===Skins.id;
    if(!same||s.score!==model.score||model.reduce!==opt.reduce) {
      const from=same&&s.score>model.score?model.score:s.score;
      if(!same||model.score>s.score||opt.reduce)streams=[];
      model={level:s.level,score:s.score,mark,from,start:performance.now(),reduce:opt.reduce,skin:Skins.id};
      const [one,two]=Skins.active.pair;
      left.setAttribute('aria-label',one+'纪录柱，'+mark+' 分');
      right.setAttribute('aria-label',two+'得分柱，'+s.score+' 分');
      $('sunPillar').title=one+' · 守擂纪录';
      $('moonPillar').title=two+' · 本局得分';
      $('sunPillar').setAttribute('aria-label',one+'守擂 '+mark+' 分，查看争冠规则');
      $('moonPillar').setAttribute('aria-label',two+'得分 '+s.score+' 分，查看争冠规则');
      request();
    }
  }
  function collect(pts,chain) {
    if(!model||model.reduce||!dims)return;
    const {W,H}=dims,board=H/1.06;
    pts.forEach(({x,y},i)=>streams.push({x:(W-board)/2+x*.001*board,y:(H-board)/2+y*.001*board,
      t:performance.now()+Math.min(i*49,286),i,chain}));
    request();
  }
  function stop() {
    cancelAnimationFrame(frame);frame=0;model=null;streams=[];last=0;overlay.hidden=true;
  }
  document.addEventListener('visibilitychange',request);
  return {stop,update,resize,collect,refresh:request};
})();
