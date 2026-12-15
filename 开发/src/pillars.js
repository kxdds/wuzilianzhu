/* Two original marble kittens on rising, fluted score columns. The left
   challenge is fixed at the start of each game, even after the record falls. */
const Pillars=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),B=BoardArt,M=Marbles;
  const cap=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
  const left=$('king'),right=$('player'),overlay=$('crowning');
  let current=null,frame=0,timer=0;
  function band(c,x1,y1,x2,y2,shades) {
    return B.grad(c,x1,y1,x2,y2,shades.map((s,i)=>[i/(shades.length-1),s]));
  }
  function stone(c,x,w,gold=false) {
    return band(c,x,0,x+w,0,gold?
      ['#67330d','#ed9833','#fff59e','#fff4b6','#f4b236','#b66016','#794017','#e79a2d','#86551e']:
      ['#474d5b','#9ba2ab','#f8f8f4','#e2e2df','#b9c1c7','#9096a3','#777d8a','#535b6c','#9699a2']);
  }
  function block(c,y,width,height,gold=false) {
    const x=50-width/2;
    c.fillStyle='#141c2c';c.fillRect(x-1,y-1,width+2,height+2);
    c.fillStyle=stone(c,x,width,gold);c.fillRect(x,y,width,height);
    c.fillStyle=gold?'#fff291':'#f1efdd';c.fillRect(x+1,y,width-2,1.5);
    c.fillStyle=gold?'#6e330c':'#434654';c.fillRect(x,y+height-1.5,width,1.5);
    c.fillStyle='#fff9';c.fillRect(x,y,1.5,height);
  }
  function shaft(c,y,h) {
    const x=20,w=60,bottom=h-20;
    c.save();c.fillStyle='#0c133a75';c.fillRect(x+10,y+5,w+1,h-y);
    c.fillStyle=stone(c,x,w);c.fillRect(x,y+7,w,bottom-y+1);
    for(let i=0;i<6;i++) {
      const u=23+i*9;
      c.fillStyle=band(c,u,0,u+8,0,['#161e388c','#22273780','#3c415443','#ecf2f650','#ffffffce']);
      B.box(c,u,y+18,8,bottom-y-23,4);c.fill();
    }
    c.fillStyle='#14213991';c.fillRect(19,y+8,2,bottom-y);
    c.fillStyle=band(c,50,y+12,50,y+36,['#11182e99','#121f3900']);c.fillRect(x,y+12,w,24);
    c.fillStyle=band(c,50,h-45,50,h-22,['#11182e00','#14122255']);c.fillRect(x,h-45,w,23);
    block(c,h-25,65,6);block(c,h-20,70,5,true);block(c,h-15,80,6);block(c,h-9,91,9);
    block(c,y+15,65,5,true);block(c,y+9,73,7);block(c,y+5,79,5,true);block(c,y,88,7);
    B.diamond(c,50,y+8,9,8,'#592812');B.diamond(c,50,y+7,8,7,'#ffca54');
    B.diamond(c,50,y+7,5,5,'#96482a');B.diamond(c,50,y+6.4,3,3,'#fff2b2');c.restore();
  }
  function crown(c) {
    c.save();
    c.lineWidth=2.4;c.lineJoin='round';c.strokeStyle='#552512';
    c.fillStyle=band(c,-15,-6,16,-4,['#cf7300','#fff9b0','#ffcf16','#ff9815','#fff17b']);
    c.beginPath();c.moveTo(-15,0);c.lineTo(-20,-19);c.lineTo(-9,-11);
    c.lineTo(0,-25);c.lineTo(9,-11);c.lineTo(20,-19);c.lineTo(15,0);c.closePath();c.fill();c.stroke();
    for(const x of [-20,0,20]) {
      const y=x===0?-25:-19;
      B.disk(c,x,y,4,'#5a2513');B.disk(c,x,y,2.8,'#ffe745');B.disk(c,x-1,y-1,1.3,'#fff');
    }
    c.fillStyle='#c16b07';c.fillRect(-15,-5,30,2);c.fillStyle='#ffef75';c.fillRect(-15,-3,30,2);
    B.diamond(c,0,-8,5,6,'#b54a0a');B.diamond(c,0,-8,4,4.8,'#e72517');B.disk(c,-1,-10,1.4,'#fff');
    c.restore();
  }
  function kitten(c,y,rightSide,champ,blink,jump,wink,happy,down) {
    const fur=rightSide?['#b6f1ff','#6b9cff','#3448df','#2c1781']:['#ffd6ae','#ff8054','#ee3229','#941123'];
    const ink=rightSide?'#140f46':'#411219';
    c.save();c.translate(50,y-1);
    c.save();c.scale(1,.21);B.disk(c,0,-2,32,'#000538bb');c.restore();
    c.translate(0,-jump);
    if(rightSide)c.scale(-1,1);
    c.lineWidth=2.3;c.lineJoin=c.lineCap='round';c.strokeStyle=ink;
    function shape(path,fill,stroke=ink,lw=2) {
      const d=new Path2D(path);
      if(fill){c.fillStyle=fill;c.fill(d);}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(d);}
    }
    function oval(x,y,rx,ry,fill,stroke,lw=2) {
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.28319);
      c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
    }
    shape('M-21 -11 Q-43 -6 -39 -30',null,ink,10);
    shape('M-21 -11 Q-43 -6 -39 -30',null,fur[2],6);B.disk(c,-39,-29,3.5,fur[0]);
    for(const mirror of [1,-1]) {
      c.save();c.scale(mirror,1);
      shape('M10 -53 Q23 -66 29 -64 L32 -35 Z',fur[2]);
      shape('M17 -53 L26 -60 L29 -45 Z','#ffe4c0',null);
      c.restore();
    }
    const glaze=M.radial(c,-13,-45,56,[[0,fur[0]],[.27,fur[1]],[.6,fur[2]],[.96,fur[3]],[1,ink]]);
    oval(0,-31,34,30,glaze,ink,2.5);
    oval(-14,-49,6.5,3.5,'#fff8');
    oval(-5,-54,2.2,1.4,'#fffc');
    for(const dir of [1,-1]) {
      c.save();c.scale(dir,1);
      shape('M23 -24 L38 -27 M24 -21 L38 -18',null,ink,1.7);
      c.restore();
    }
    oval(3,-19,17,11,'#fff0cf');
    for(const i of [0,1]) {
      const x=i?15:-8;
      if(blink||down||happy||wink&&i) {
        c.save();c.translate(x,-34);
        shape(down?'M-6 -2 Q0 4 6 -3':'M-6 1 Q0 -7 6 1',null,'#24122a',3);c.restore();
      } else {
        oval(x,-34,7.5,10.1,'#fff',ink,1.6);
        oval(x+1.8,-33,4.6,7,ink);
        B.disk(c,x+.6,-36,1.94,'#fff');
      }
    }
    c.strokeStyle=ink;
    shape('M0 -25 L8 -25 L4 -21 Z',ink,ink);
    if(down) shape('M-3 -15 Q4 -21 11 -15',null,ink,2);
    else if(happy) {
      shape('M-5 -20 Q4 -17 13 -20 Q5 -1 -5 -20','#8c1c3d');
      oval(4,-15,3,1.4,'#ff929d');
    } else shape('M-4 -20 Q-1 -15 4 -20 Q8 -15 12 -20',null,ink,1.9);
    for(const sign of [-1,1]) {
      const x=sign*15+2;oval(x,-4,9,5.1,'#fff1d0',ink,2.1);
      shape('M'+(x-3)+' -1 v-3 M'+(x+2)+' -1 v-3',null,'#bf8c76',1.4);
    }
    if(champ){c.save();c.translate(-2,-58);c.rotate(-.086);crown(c);c.restore();}
    c.restore();
  }
  function sky(c,h) {
    c.fillStyle=band(c,0,0,0,h,['#101740','#203170','#465c9a','#839bc2','#c8b7c6']);
    c.fillRect(0,0,100,h);
    const random=B.rnd(8004386);
    for(let i=0;i<h*.13;i++) {
      const x=Math.round(random()*96)+2,y=Math.round(random()*h*.8);
      c.fillStyle=i%4?'#eaf7ff7a':'#fff8bd';c.fillRect(x,y,1.8,1.8);
      if(! (i%8)){c.fillRect(x-2.4,y+.3,6.6,1);c.fillRect(x+.3,y-2.4,1,6.6);}
    }
    for(let j=0;j<3;j++) {
      c.fillStyle=['#54678f','#303f6a','#1d2d56'][j];
      for(let i=0;i<100;i+=1.7) {
        const k=h*(.138-j*.032)+Math.sin(i*.063+j*2)*12+Math.sin(i*.138+j*3)*4+random()*3;
        c.fillRect(i,h-k,2,k);
      }
    }
    c.fillStyle=band(c,0,0,100,0,['#00052c75','#00051700','#00000000','#00091e00','#080e3b69']);
    c.fillRect(0,0,100,h);
  }
  function draw(canvas,amount,isRight,champ,t,e) {
    const rect=canvas.getBoundingClientRect();
    if(rect.width<=0)return;
    const ratio=Math.min(3,Math.max(2,devicePixelRatio||1));
    const w=Math.round(ratio*rect.width),h=Math.round(ratio*rect.height);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const c=canvas.getContext('2d'),H=100*h/w;
    c.setTransform(w/100,0,0,w/100,0,0);
    const min=Math.max(.135*H,74),max=H-106;
    const top=H-lerp(min,max,cap(amount));
    sky(c,H);shaft(c,top,H);
    const jump=e.jump*(isRight?1:0);
    const blink=!e.reduce&&((t+(isRight?1791:31))%4400<144);
    kitten(c,top,isRight,champ,blink,jump,false,jump>1,(!champ&&!isRight)||e.lost&&isRight);
    canvas.dataset.height=String(Math.round(H-top));
    canvas.dataset.crown=champ?'true':'false';
    return {x:rect.x+rect.width*.5,y:rect.y+rect.width*(top-59-jump)*.01,w:rect.width};
  }
  function travel(a,b,step) {
    overlay.hidden=false;
    const o=overlay.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1);
    if(overlay.width!==Math.round(o.width*d)||overlay.height!==Math.round(o.height*d)) {
      overlay.width=Math.round(o.width*d);overlay.height=Math.round(o.height*d);
    }
    const c=overlay.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,o.width,o.height);
    const u=cap(step),p=u*u*(3-2*u);
    const x=lerp(a.x,b.x,p)-o.x,y=lerp(a.y,b.y,p)-o.y+Math.sin(u*Math.PI)*o.height*.228;
    const size=a.w*.01*(1+Math.sin(u*Math.PI)*1.57);
    c.save();c.translate(x,y);c.scale(size,size);
    c.rotate(-.1*Math.cos(u*Math.PI)+Math.sin(u*4*Math.PI)*.18);
    B.disk(c,0,-9,51,M.radial(c,0,-9,51,[[0,'#ffeb80dd'],[.48,'#ffeb8077'],[1,'#ffdf5c00']]));
    crown(c);
    for(let i=0;i<8;i++) {
      const angle=i*2.399+step*5;
      const xx=Math.cos(angle)*31,yy=-12+Math.sin(angle)*25;
      B.diamond(c,xx,yy,2,5,'#fffbbe');
    }
    c.restore();
  }
  function stop() {
    clearTimeout(timer);cancelAnimationFrame(frame);overlay.hidden=true;current=null;
  }
  function render(t=performance.now()) {
    if(!current||document.body.dataset.mode!=='classic')return;
    clearTimeout(timer);cancelAnimationFrame(frame);
    const {from,score,mark,reduce,lost,start}=current;
    const ms=t-start,advance=reduce||from===score?1:cap(ms/525);
    const val=lerp(from,score,1-(1-advance)**3);
    const passed=score>mark,transfer=!reduce&&passed&&from<=mark;
    const flight=transfer?cap((ms-315)/920):1;
    const flying=transfer&&flight>0&&flight<1;
    const happy=score>from&&!reduce;
    const bounce=happy?(transfer?cap((ms-1170)/720):cap((ms-12)/610)):1;
    const jump=Math.abs(Math.sin(bounce*Math.PI*(transfer?3:1)))*(passed?14:12);
    const e={reduce,lost,jump};
    const r1=Math.min(1,mark/Math.max(1,val)),r2=Math.min(1,val/mark);
    const a=draw(left,r1,false,(!passed||transfer&&flight===0),t,e);
    const b=draw(right,r2,true,passed&&flight===1,t,e);
    if(flying&&a&&b)travel(a,b,flight);else overlay.hidden=true;
    if(!reduce) {
      if(advance<1||flight<1||bounce<1)frame=requestAnimationFrame(render);
      else timer=setTimeout(()=>{frame=requestAnimationFrame(render);},140);
    }
  }
  function update(score,mark,options,lost=false) {
    const last=current;
    if(last && last.score===score && last.mark===mark && last.reduce===options.reduce && last.lost===lost){render();return;}
    const from=last && last.mark===mark ? last.score : score;
    current={score,from,mark,reduce:options.reduce,lost,start:performance.now()};
    left.setAttribute('aria-label','左侧纪录柱，'+mark+' 分'+(score<=mark?'，持有皇冠':''));
    right.setAttribute('aria-label','右侧得分柱，'+score+' 分'+(score>mark?'，持有皇冠':''));
    for(const side of [left,right]) side.parentElement.setAttribute('aria-label',side.getAttribute('aria-label')+'，查看争冠规则');
    render();
  }
  return {update,stop,render};
})();
