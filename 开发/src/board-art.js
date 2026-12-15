/* Hand-drawn lacquer, carved cloud ornaments and the desktop's pixel scenery. */
const BoardArt=(()=>{
  'use strict';
  const M=Marbles,TAU=2*Math.PI;
  function rnd(seed) {return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function grad(ctx,x,y,u,v,stops) {
    const g=ctx.createLinearGradient(x,y,u,v);stops.forEach(([n,c])=>g.addColorStop(n,c));return g;
  }
  function box(c,x,y,w,h,r) {
    c.beginPath();r=Math.min(w/2,h/2,r);
    c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  function diamond(c,x,y,w,h,color) {
    c.fillStyle=color;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);
    c.lineTo(x+w,y);c.lineTo(x,y+h);c.closePath();c.fill();
  }
  function disk(c,x,y,r,color) {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  function jewel(c,x,y,r,light,dark) {
    disk(c,x,y,r*1.44,'#06121a');
    disk(c,x,y,r*1.34,grad(c,x,y-r,x,y+r,[[0,'#fffed4'],[.26,'#ffcf78'],[.68,'#754627'],[1,'#ffcb7b']]));
    disk(c,x,y,r*1.08,'#273b45');
    disk(c,x,y,r,M.radial(c,x-.27*r,y-.32*r,1.4*r,[[0,'#fcffff'],[.25,light],[.72,dark],[1,light]]));
    disk(c,x-r*.27,y-r*.36,r*.21,'#fff');
  }
  function relief(c,d,paint,line=2.8){
    const p=new Path2D(d);c.lineWidth=line+1.1;c.strokeStyle='#352518';c.save();c.translate(0,1.15);c.stroke(p);c.restore();
    c.strokeStyle=paint;c.lineWidth=line;c.stroke(p);
  }
  function corner(c,gem) {
    const gold=grad(c,0,0,96,72,[[0,'#a65f29'],[.16,'#fff5bb'],[.38,'#f8c572'],[.65,'#cb8b45'],[1,'#ffdc85']]);
    function tendril() {
      c.fillStyle='#0b323d';c.beginPath();c.moveTo(5,46);c.lineTo(5,27);
      c.quadraticCurveTo(6,7,26,6);c.lineTo(146,6);c.lineTo(118,22);c.lineTo(79,25);
      c.quadraticCurveTo(67,40,36,36);c.lineTo(20,58);c.closePath();c.fill();
      relief(c,'M7 61 V26 Q7 7 28 7 H156 L144 12 H105 Q92 13 86 21 C76 33 63 29 62 22 C61 13 77 12 76 21 C76 25 70 25 70 22',gold,3.3);
      relief(c,'M24 26 H47 C59 26 61 13 51 13 C41 13 43 23 49 20 M37 32 H59 Q76 40 92 22 H118 L130 16 M96 26 H115 L128 21',gold,2.2);
      relief(c,'M27 14 L36 14 L33 20 L28 19 Z M81 14 L86 13 L82 19',gold,1.65);
      diamond(c,146,19,10,3,gold);diamond(c,169,19,5,2,gold);
      c.fillStyle=gold;c.beginPath();c.moveTo(47,5);c.lineTo(70,1);c.lineTo(117,5);c.fill();
    }
    tendril();c.save();c.transform(0,1,1,0,0,0);tendril();c.restore();
    c.fillStyle=gold;c.beginPath();c.moveTo(5,27);c.quadraticCurveTo(5,5,27,5);
    c.lineTo(40,25);c.lineTo(33,33);c.lineTo(26,42);c.closePath();c.fill();
    jewel(c,22.5,22.5,9.4,gem[0],gem[1]);
  }
  function centerTrim(c,gem) {
    const gold=grad(c,0,-1,0,34,[[0,'#9a5529'],[.26,'#fff2b5'],[.72,'#cc8843'],[1,'#ffe498']]);
    c.save();c.translate(500,0);
    for(let i=0;i<2;++i) {
      c.scale(-1,1);relief(c,'M2 5 C34 5 25 17 62 17 L116 17 M10 25 Q37 9 41 22 C44 33 25 35 29 24 Q31 21 35 25 M49 23 Q66 23 78 26',gold,2.3);
      diamond(c,96,25,14,2,gold);diamond(c,127,17,5,3,gold);
      relief(c,'M13 32 L23 28 M40 7 Q55 12 74 11',gold,1.8);
    }
    diamond(c,0,19,29,16,'#153039');diamond(c,0,19,25,15,gold);diamond(c,0,19,21,12,'#1a3b46');
    jewel(c,0,19,9.8,gem[0],gem[1]);c.restore();
  }
  const palettes=[
    ['#163954','#20526c','#183d56','#0c253f','#75ffff','#00687c'],
    ['#442032','#673344','#4a2439','#281630','#ffcb69','#ad3c19'],
    ['#22305c','#3a5783','#30426a','#171934','#d0f9ff','#6673bf'],
    ['#0c3540','#13565b','#0f4145','#0e2934','#86ffcb','#198578']
  ];
  function buildPlate(canvas,theme) {
    if(canvas.dataset.theme===String(theme))return;
    canvas.dataset.theme=theme;
    const n=1600;canvas.width=canvas.height=n;const c=canvas.getContext('2d');
    const palette=palettes[theme],gem=palette.slice(4),rand=rnd(33567);
    c.scale(n/1000,n/1000);c.lineJoin=c.lineCap='round';
    const lacquer=grad(c,0,0,925,950,[[0,'#102836'],[.16,'#295366'],[.3,'#132c43'],[.6,'#0c2436'],[.92,'#25526a'],[1,'#0a1a24']]);
    const gold=grad(c,0,0,940,439,[[0,'#ffda91'],[.09,'#98582f'],[.2,'#ffe9a8'],[.32,'#ffdb95'],[.41,'#90603e'],[.5,'#e7be73'],[.64,'#fff5c2'],[.69,'#d39d51'],[.79,'#996637'],[.91,'#fff5a4'],[1,'#af6e2d']]);
    const vertical=grad(c,0,0,60,1000,[[0,'#ffecb1'],[.18,'#bf8646'],[.54,'#f8cd88'],[.86,'#a16a35'],[1,'#ffe29f']]);
    function inset(i,r,paint) {c.fillStyle=paint;box(c,i,i,1000-2*i,1000-2*i,r);c.fill();}
    inset(1,32,'#030d17');inset(3,30,gold);inset(6.6,28,'#522b1b');inset(8,26,vertical);
    inset(10,26,lacquer);
    for(let i=16;i<999;i+=6){
      c.fillStyle='rgba(170,237,254,.10)';c.fillRect(i,12,1,20);c.fillRect(i,967,1,20);
      c.fillRect(12,i,20,1);c.fillRect(967,i,20,1);
    }
    inset(17,20,'rgba(1,11,26,.5)');inset(19,18,lacquer);
    inset(28,14,'#030f20');inset(30,13,vertical);inset(31,12,'#633819');inset(33,10,gold);inset(36,8,'#30180d');
    inset(38,6,'#020d20');
    const b=M.start,h=M.span;
    c.save();box(c,b-1,b-1,920,920,6);c.clip();
    c.fillStyle=grad(c,0,10,430,1000,[[0,palette[2]],[.55,palette[0]],[1,palette[3]]]);c.fillRect(0,0,1000,1000);
    c.fillStyle=M.radial(c,655,200,814,[[0,palette[1]+'ca'],[.7,palette[1]+'35'],[1,palette[3]+'44']]);c.fillRect(0,0,1000,1000);
    // Semi-transparent mineral grain in the stone.
    const tile=M.surface(380),tc=tile.getContext('2d'),pixels=tc.createImageData(380,380);
    for(let i=0;i<pixels.data.length;i+=4) {
      const v=rand()<.5?0:255;
      pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=rand()*9;
    }
    tc.putImageData(pixels,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,1000,1000);
    const glaze=grad(c,0,0,100,110,[[0,'rgba(182,236,250,.075)'],[.5,'rgba(120,199,236,.018)'],[1,'rgba(0,12,30,.08)']]);
    const lip=grad(c,0,0,24,h,[[0,'rgba(168,232,255,.36)'],[.35,'rgba(117,192,220,.17)'],[1,'rgba(7,27,48,.74)']]);
    for(let j=0;j<9;j++)for(let i=0;i<9;i++) {
      c.save();c.translate(b+i*h,b+j*h);
      box(c,1,1,h-2,h-2,5);c.fillStyle=(i+j)%2?'rgba(188,239,255,.023)':'rgba(6,14,30,.06)';c.fill();
      c.strokeStyle='rgba(1,12,26,.9)';c.lineWidth=2.4;c.stroke();
      box(c,2.1,2.1,h-4.2,h-4.2,4.25);c.strokeStyle=lip;c.lineWidth=1.75;c.stroke();
      c.fillStyle=glaze;c.fill();
      c.restore();
    }
    for(let i=1;i<9;i++)for(let j=1;j<9;j++) {
      const px=b+i*h,py=b+j*h;
      diamond(c,px,py,4.7,4.7,'rgba(3,19,34,.72)');
      diamond(c,px,py,2.6,2.6,'rgba(231,218,163,.59)');
    }
    for(let j=0;j<4;j++){
      c.translate(1000,0);c.rotate(Math.PI/2);
      c.fillStyle=grad(c,0,b,0,b+27,[[0,'rgba(1,8,22,.53)'],[1,'rgba(3,22,44,0)']]);
      c.fillRect(b,b,918,27);
    }
    c.restore();
    for(let i=0;i<4;i++) {
      c.save();centerTrim(c,gem);corner(c,gem);c.restore();
      c.translate(1000,0);c.rotate(Math.PI/2);
    }
  }
  function base(canvas,theme) {
    const c=canvas.getContext('2d');canvas.width=canvas.height=1400;c.scale(1.4,1.4);
    const edge=grad(c,3,0,1000,0,[[0,'#112638'],[.02,'#517283'],[.05,'#102738'],[.43,'#12354e'],[.59,'#152a3c'],[.95,'#14222c'],[.99,'#486276'],[1,'#081524']]);
    const gold=grad(c,0,0,1000,0,[[0,'#9a5c28'],[.03,'#ffe49a'],[.28,'#ad6d33'],[.6,'#ffe7a6'],[.96,'#af6f36'],[1,'#ffeec3']]);
    for(const [y,paint] of [[13,'#071421'],[11,gold],[8,edge],[2,gold],[0,'#0c243b']]) {
      c.beginPath();c.moveTo(42,52+y);c.lineTo(958,52+y);
      c.lineTo(993,937+y);c.quadraticCurveTo(994,978+y,957,979+y);
      c.lineTo(43,979+y);c.quadraticCurveTo(6,978+y,7,938+y);c.closePath();
      c.fillStyle=paint;c.fill();
    }
  }
  function classic(canvas,size) {
    const n=Math.ceil(size/9)*9;
    canvas.width=canvas.height=n;
    const c=canvas.getContext('2d'),d=n/9;
    c.fillStyle='#bdbdbd';c.fillRect(0,0,n,n);
    const p=Math.max(1,Math.round(d/31));
    for(let row=0;row<9;row++)for(let col=0;col<9;col++) {
      const x=col*d,y=row*d;
      c.fillStyle='#efefef';c.fillRect(x,y,d,p);c.fillRect(x,y,p,d);
      c.fillStyle='#777';c.fillRect(x,y+d-p,d,p);c.fillRect(x+d-p,y,p,d);
    }
  }
  // A tiny hand-pixelled desktop vista generated at low resolution.
  function desktop(canvas,w,h) {
    const W=canvas.width=Math.floor(w/Math.max(2,Math.round(h/330))),H=canvas.height=Math.floor(h/Math.max(2,Math.round(h/330)));
    const c=canvas.getContext('2d'),rand=rnd(7198877),water=Math.floor(.7*H);
    c.fillStyle=grad(c,0,0,0,H,[[0,'#14274f'],[.23,'#335b94'],[.44,'#728dcc'],[.56,'#d295b1'],[.665,'#f7be94'],[.7,'#f6bc8f'],[.701,'#ae8da6'],[.81,'#426693'],[1,'#182d58']]);
    c.fillRect(0,0,W,H);
    for(let n=0;n<W*H/1100;n++) {
      const x=Math.floor(rand()*W),y=Math.floor(rand()*.4*H);
      c.fillStyle=rand()>.58?'#96b8e3':'#dae4db';c.fillRect(x,y,1,1);
      if(n%23===0){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3);}
    }
    const moonX=W*.873,moonY=H*.194,r=H*.048;
    c.fillStyle='#ffe8b2';
    for(let j=-Math.floor(r);j<=r;j++) {
      const dx=Math.round(Math.sqrt(r*r-j*j));
      c.fillRect(Math.round(moonX)-dx,Math.round(moonY)+j,dx*2+1,1);
    }
    for(let n=0;n<W/5;n++) {
      const x=Math.floor(rand()*W),y=Math.floor((.24+.38*rand())*H),k=rand()*H*.08+2;
      c.fillStyle=y<.42*H?'#91a1d24f':'#fdb1b46d';
      for(let j=0;j<4;j++)c.fillRect(Math.floor(x+k*rand()),y+j,Math.round(k*(rand()+.62)),1);
    }
    function hill(layer,color) {
      let offset=0;
      const heights=[];
      for(let x=0;x<W;x++) {
        offset=offset*.895+(rand()-.5)*.013;
        const wave=Math.sin(x*.032+layer)+.45*Math.cos(x*.061+layer*1.42)+.26*Math.sin(x*.122+layer*.78);
        const y=Math.floor(H*(.475+.079*layer+.083*wave+offset)+Math.sin(x*.65));
        heights.push(y);c.fillStyle=color;c.fillRect(x,y,1,Math.max(0,water-y));
        const z=(2*water-y)|0;c.fillStyle=color+'7d';c.fillRect(x,water,1,Math.max(0,z-water));
      }
      return heights;
    }
    hill(0,'#7377a0');hill(1,'#495480');const tops=hill(2,'#2b416c');
    function pine(x,y,h,col) {
      c.fillStyle=col;c.fillRect(x-1,y-h,2,h);
      for(let i=1;i<h*.87;i++){
        const ext=Math.floor(i*.23*(.6+.21*Math.sin(i*.33)+.3*rand()));
        c.fillRect(x-ext,y-h+i,ext*2+1,1);
      }
    }
    for(let x=0;x<W;x++) {
      if(rand()<.45&&tops[x]<water)pine(x,tops[x]+1,Math.floor(3+rand()*8),'#2b416c');
      if(rand()<.13&&tops[x]<water-3) {
        const h=Math.floor(rand()*7);
        c.fillStyle='#ffcb86';c.fillRect(x,water-h-1,1,1);c.fillStyle='#f4a77585';c.fillRect(x,water+h,1,2);
      }
    }
    for(let i=0;i<W*H/120;i++){
      const x=Math.floor(rand()*W),y=water+Math.floor(rand()*H*.3);
      c.fillStyle=Math.abs(x-moonX)<(y-water)*.38+3&&rand()>.36?'#ffcfa799':rand()>.55?'#bcbdde4a':'#10245366';
      c.fillRect(x,y,Math.floor(1+rand()*8),1);
    }
    for(let d=0;d<2;d++) {
      for(let i=0;i<W*.34;i++) {
        const x=d?W-i-1:i,y=Math.round(H*(.82+.22*i/(W*.34)+.016*Math.sin(i*.12)));
        c.fillStyle='#111f3b';c.fillRect(x,y,1,H-y);
        if(rand()<.17)pine(x,y+2,Math.round(H*(.08+rand()*.325)*Math.max(.03,1-i/(W*.24))),'#111f3b');
      }
    }
  }
  return {buildPlate,base,classic,desktop,box,diamond,disk,rnd,grad};
})();
