/* Score pillars share a single time line in Guardians. Each pair is drawn
   against its own ground plane, with a moving edge for the crown to follow. */
const Towers=(()=>{
  'use strict';
  const B=BoardArt,M=Marbles,TAU=2*Math.PI;
  const assets=new Image();
  const grad=(c,x,y,a,b,col)=>B.grad(c,x,y,a,b,col.map((p,i)=>[i/(col.length-1),p]));
  const band=(c,x,r,col)=>grad(c,x-r,0,x+r,0,col);
  const path=(c,d,col,stroke,size=1)=>{
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke(p);}
  };
  const rect=(c,x,y,w,h,r,paint)=>{
    B.box(c,x,y,w,h,r);c.fillStyle=paint;c.fill();
  };
  function ellipse(c,x,y,w,h,col,stroke,size=1) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
    if(col){c.fillStyle=col;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke();}
  }
  const tint=(isRight)=>{
    return ({wood:['#b75829','#316a5d'],orbit:['#ffb477','#9cdaff'],coast:['#e84d2e','#097386'],ink:['#b63b2e','#304f49']})[Skins.id][+isRight];
  };
  function crown(c,x,y,width){
    const id=Skins.id;
    c.save();c.translate(x,y);c.scale(width/52,width/52);
    c.lineCap=c.lineJoin='round';
    const fill=id==='ink'?'#bb3520':id==='coast'?'#ffb62e':id==='orbit'?'#ffe4a7':
      grad(c,-21,-25,22,-2,['#b26526','#ffc354','#fff0ae','#eea542','#a14d12']);
    const stroke={wood:'#733914',ink:'#ffebcb',orbit:'#533918',coast:'#123f53'}[id];
    if(id==='wood'){c.shadowColor='#4d260962';c.shadowBlur=4;c.shadowOffsetY=1.5;}
    if(id==='orbit'){c.shadowColor='#ffbf7b';c.shadowBlur=9;}
    path(c,'M-24 -28 L-11 -17 L0 -33 L11 -17 L24 -28 L19 -6 L-19 -6 Z M-18 -1 H18',fill,stroke,3.5);
    path(c,'M-18 -1 H18',null,fill,3);
    for(const [u,v] of [[-24,-28],[0,-33],[24,-28]])B.disk(c,u,v,2.7,fill);
    c.restore();
  }
  const walnut=['#5e2e16','#ba7645','#dd9d63','#bb7847','#844524','#5d331e'];
  const light=['#8c4b25','#d99a63','#ffe0a9','#dc9f62','#a76232','#73401e'];
  function spool(c,y,r,h,base=walnut,top='#e7ad76') {
    const ry=Math.min(9,r*.21);
    const colour=band(c,60,r,base);
    ellipse(c,60,y+h,r,ry,colour);
    c.fillStyle=colour;c.fillRect(60-r,y,r*2,h);
    ellipse(c,60,y,r,ry,top,'#5c321b70',1.4);
    ellipse(c,60,y-.6,r-1.7,ry-1,null,'#ffdf9b96',1.2);
  }
  function wood(c,y,b,right,t,pulse) {
    const h=b-y,rand=B.rnd(241000+right);
    const palette=right?light:walnut;
    const colour=right?['#16352e','#4a8372','#82a790','#487461','#254438']:['#642b15','#b24d29','#f39854','#aa4a23','#733314'];
    ellipse(c,63,b+13,53,14,'#59341938');
    spool(c,b-5,41,14);spool(c,b-10,35,6,light);
    // Stacked lathe-turned rings with continuous grain on the stem.
    rect(c,38,y+4,44,h-13,3,band(c,60,22,palette));
    c.save();B.box(c,38,y+6,44,h-13,4);c.clip();
    for(let i=0;i<104;i++){
      const x=38+rand()*44,off=rand()*24;
      c.strokeStyle=rand()>.34?'#4018081e':'#ffebbf33';c.lineWidth=rand()*1.3+.26;
      c.beginPath();c.moveTo(x,y+off);
      c.bezierCurveTo(x+rand()*6-3,y+h*.33,x+rand()*6-3,y+h*.72,x,b-off);c.stroke();
    }
    for(let i=b-59;i>y+29;i-=69){
      ellipse(c,60,i,23,4.7,null,'#6d351788',3);
      ellipse(c,60,i+2.7,23,4.7,null,'#ffc7907f',1.9);
      if(i>y+38)rect(c,57.8,i-9,4.4,5,2.2,'#5d3119a1');
    }
    c.fillStyle=grad(c,0,y,0,y+47,['#36130699','#44150a2a','#5a291000']);c.fillRect(37,y,46,48);
    c.restore();
    spool(c,b-26,26.5,12,colour);spool(c,b-33,25,6,light);
    spool(c,y+18,26,11,colour);spool(c,y+9,31,10,palette);
    spool(c,y-2,42,11,light);
    ellipse(c,60,y-2,31,6,'#5d361f52');
    const bounce=7*pulse;
    c.save();c.translate(0,-bounce);
    if(assets.naturalWidth) {
      const w=assets.naturalWidth/2,h=assets.naturalHeight;
      const at=right?1:0;
      const frame=woodFrames[at],target=frame.ratio*96;
      c.drawImage(assets,w*(at+frame.x),frame.y*h,w*frame.w,frame.h*h,60-target/2,y-96,target,96);
    }else{
      const paint=right?'#edc187':'#b96830';
      for(let i=0;i<2;i++)B.disk(c,39+i*42,y-62,12,paint);
      ellipse(c,60,y-25,28,26,paint);ellipse(c,60,y-50,33,29,paint);
      ellipse(c,60,y-41,14,11,'#ffdfb1');
      B.disk(c,60,y-43,4,'#312218');
      for(const x of [45,75])B.disk(c,x,y-52,3.3,'#312218');
    }
    c.restore();return y-95-bounce;
  }
  let woodFrames=[{x:0,y:0,w:1,h:1,ratio:1},{x:0,y:0,w:1,h:1,ratio:1}];
  // Read the nontransparent bounds once, so both toys sit on the same plane.
  function fitToys(){
    const w=Math.floor(assets.naturalWidth*.5),h=assets.naturalHeight;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    try{
      woodFrames=[0,1].map(n=>{
        c.clearRect(0,0,w,h);c.drawImage(assets,-n*w,0);
        const rgba=c.getImageData(0,0,w,h).data;
        let x0=w,x1=0,y0=h,y1=0;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rgba[(y*w+x)*4+3]>80){
          x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
        }
        return {x:(x0-1)/w,y:(y0-1)/h,w:(x1-x0+3)/w,h:(y1-y0+3)/h,ratio:Math.min(1.16,(x1-x0)/(y1-y0))};
      });
    }catch{} // Unbundled file URLs can disallow reading local pixels.
    Guardians.refresh();
  }
  function orbit(c,y,b,right,t,pulse) {
    const hue=tint(right),metal=['#14191f','#63778a','#98a7b4','#303b49','#121821','#50606c'];
    c.save();c.translate(60,0);
    // A pair of illuminated launch rails. Radial illumination is clipped to
    // the dark ceramic chamber so the score remains readable over the stars.
    rect(c,-17,y+12,34,b-y-28,7,band(c,0,17,['#060a10','#233443','#0a1019','#131d2b','#05090d']));
    for(const side of [-1,1]){
      rect(c,side*18-2,y+10,4,b-y-15,1.7,band(c,side*18,2,metal));
      rect(c,side*13.5-1.1,y+25,2.2,b-y-44,1.1,hue+'a0');
      for(let j=0,v=b-36;v>y+24;v-=16,j++){
        const wide=j%4===0;
        rect(c,side<0?-26-(wide?6:0):23,v,wide?9:3,wide?2:1.4,.45,wide?hue+'c9':'#95adb3a0');
      }
    }
    const count=Math.max(1,Math.floor((b-y-23)/20));
    for(let j=0;j<count;j++){
      const v=j/count,glow=.73+.19*Math.cos(v*14+t*.0026);
      c.globalAlpha=glow;rect(c,-7,b-30-v*(b-y-60),14,11,1.65,hue);c.globalAlpha=1;
    }
    c.save();c.globalAlpha=.34+.22*pulse;c.shadowColor=hue;c.shadowBlur=23;rect(c,-8,y+21,16,b-y-35,6,hue);c.restore();
    for(const [v,w] of [[b-16,29],[b-6,40],[y+14,27],[y+3,38]]){
      rect(c,-w,v,w*2,10,3.4,band(c,0,w,metal));rect(c,-w*.83,v+1,w*1.66,1.6,.8,'#d3dce2a6');
    }
    ellipse(c,0,y+2,38,6,'#101925','#aec7d18c',1.4);
    ellipse(c,0,y+1,26,3.5,hue+'75',hue,1.4);
    c.translate(0,y-49+3.5*Math.sin(t*.00143+3*right)-pulse*7);
    const globe=right?['#fffdf1','#9eddf0','#337aa3','#112c46','#091921']:['#fffceb','#ffc286','#ca7443','#552d25','#2b191b'];
    c.rotate(right?.31:-.35);
    ellipse(c,0,0,54,12,null,hue+'c8',1.55);
    B.disk(c,0,0,49,M.radial(c,0,0,49,[[0,hue+'a0'],[.73,hue+'47'],[1,hue+'00']]));
    B.disk(c,0,0,32,M.radial(c,-14,-17,54,globe.map((a,i)=>[i/4,a])));
    c.save();c.beginPath();c.arc(0,0,32,0,TAU);c.clip();
    for(let j=-9;j<=10;j++){
      const a=j*3.52+1.44*Math.sin(j*349.1);
      c.strokeStyle=j%3?'#ffdeb73b':'#221c372f';c.lineWidth=j%3?1.7:2.8;
      c.beginPath();c.moveTo(-37,a);c.quadraticCurveTo(-7,a+8,38,a+1.6);c.stroke();
    }
    c.restore();
    c.beginPath();c.ellipse(0,0,54,12,0,0,Math.PI);c.lineWidth=2;c.strokeStyle=right?'#dbfbff':'#ffdbb3';c.stroke();
    const a=t*.00133+1.13;
    if(Math.sin(a)>0||Math.abs(Math.cos(a))>.7)B.disk(c,54*Math.cos(a),12*Math.sin(a),3,'#f4f8ff');
    c.restore();return y-91-pulse*7;
  }
  function coast(c,y,b,right,t,pulse) {
    const hue=tint(right),dark='#123e52',cream='#fff0d2',h=b-y;
    c.save();c.translate(60,y);
    path(c,'M-30 '+h+' L-17 0 H17 L30 '+h+'Z',cream,dark,3);
    c.save();c.clip(new Path2D('M-30 '+h+' L-17 0 H17 L30 '+h+'Z'));
    const stripes=Math.max(1,Math.round(h/107)),seg=h/stripes;
    for(let i=0;i<stripes;++i){
      c.fillStyle=hue;c.fillRect(-36,seg*(i+.025),72,seg*.46);
      if(seg>62)rect(c,-4,seg*(i+.64),8,Math.min(17,seg*.22),4,dark);
    }
    path(c,'M3 0 L10 '+h+' H36 V0 Z','#0648602e');
    c.restore();
    rect(c,-36,h-15,72,15,3,dark);rect(c,-43,h-4,86,9,3,dark);
    c.translate(0,-5);
    rect(c,-32,1,64,9,2,dark);rect(c,-14,-47,28,49,0,dark);
    rect(c,-10,-43,20,38,1,'#ffe7ac');
    rect(c,-1,-44,2,40,0,dark);
    for(const dx of [-30,-21,21,30])rect(c,dx-1.1,-14,2.2,18,.5,dark);
    rect(c,-31,-16,62,2.6,1.3,dark);
    path(c,'M-21 -46 Q-20 -60 0 -67Q20 -60 21 -46Z',hue,dark,2);
    rect(c,-21,-48,42,4,1.5,dark);
    rect(c,-1.2,-76,2.4,11,1,dark);B.disk(c,0,-76,3.2,dark);
    const beam=Math.sin(t*.00185+(right?4:1));
    c.globalAlpha=.38*Math.abs(beam)+pulse*.25;
    path(c,'M0 -30 L'+beam*60+' -45 V-15 L0 -19Z','#fff9bc');c.globalAlpha=1;
    B.disk(c,0,-26,5+pulse*3,'#ffcf54');
    for(let j=0;j<2;j++){
      c.translate(-44,h+13+j*3);
      c.beginPath();c.moveTo(0,0);
      for(let n=0;n<5;n++)c.quadraticCurveTo(n*17+8.5,9,n*17+17,0);
      c.strokeStyle=j?'#fff2d1':'#0a697e';c.lineWidth=3;c.stroke();
      c.translate(44,-h-13-j*3);
    }
    c.restore();return y-83;
  }
  function ink(c,y,b,right,t,pulse) {
    c.save();c.translate(60,y);
    const dark=right?'#29423d':'#3c3d37',red='#a63425';
    const h=b-y,n=Math.max(1,Math.floor(h/65)),unit=h/n;
    function roof(v,w,tall=false){
      c.save();c.translate(0,v);c.scale(w/50,tall?1:.62);
      path(c,'M-50 -20 Q-29 -4 -8 -32 H8 Q29 -4 50 -20 L42 -10 Q29 -5 23 2 H-23 Q-29 -5 -42 -10Z',dark);
      path(c,'M-45 -16Q-30 -9 -9 -32M-30 -7Q-16 -14 -5 -33M30 -7Q16 -14 5 -33M45 -16Q30 -9 9 -32',null,'#ece2cb93',1.45);
      path(c,'M-47 -14Q-39 -9 -24 -6L24 -6Q39 -9 47 -14',null,'#f5f0dc87',1);
      rect(c,-25,-2,50,6,1,dark);c.restore();
    }
    rect(c,-37,h-6,74,10,2,dark);rect(c,-46,h+2,92,5,1,dark);
    for(let i=n-1;i>=0;--i) {
      const v=unit*i,w=17+10*i/n;
      rect(c,-w,v-2,w*2,unit,1,grad(c,-w,0,w,0,['#b6ac96','#f5ecd4','#e2d6c0','#9e9886']));
      for(const side of [-1,1]){
        rect(c,side*(w-2.1)-2,v,4,unit,0,dark);
        rect(c,side*(w-8)-1.2,v,2.4,unit,0,dark+'ac');
      }
      rect(c,-6,v+unit*.18,12,unit*.52,6,i===0?red:dark);
      rect(c,-w,v+unit*.76,2*w,unit*.25,0,dark+'93');
      roof(v,34+14*i/n);
    }
    rect(c,-14,-57,28,32,1,'#e0d4b9');
    for(let j=-1;j<2;j++)rect(c,j*11-2,-58,4,38,2,dark);
    roof(-49,45,true);
    path(c,'M-6 -80 L0 -99 L6 -80Z',dark);
    B.disk(c,0,-89,4.9,dark);
    for(const dx of [-34,34]){
      c.save();c.translate(dx,-56);c.rotate(.08*Math.sin(t*.0017+dx)+pulse*.09);
      rect(c,-.85,0,1.7,32,1,red);ellipse(c,0,17,5.5,8,'#c84326');c.restore();
    }
    c.restore();return y-101;
  }
  function paint(canvas,dims,k,right,holder,t,pulse,points){
    const {w,h,small}=dims,H=h*120/w,c=canvas.getContext('2d');
    c.setTransform(canvas.width/120,0,0,canvas.width/120,0,0);
    c.clearRect(0,0,121,H+2);c.lineJoin=c.lineCap='round';
    const bottom=H*.937-(small?20:49),highest=H*.056+146,lowest=bottom-Math.max(92,.086*H);
    const y=lowest+(highest-lowest)*k;
    const head=({wood,orbit,ink,coast})[Skins.id](c,y,bottom,right,t,pulse);
    if(holder)crown(c,60,head-2,43);
    if(!small){
      const id=Skins.id;
      const fill=id==='orbit'?'#07101fe6':id==='coast'?'#123e52':id==='ink'?'#f7f2e9dd':'#fff4dcaa';
      const ink=id==='orbit'?tint(right):id==='coast'?'#ffefd7':id==='ink'?'#25231e':'#4d2c18';
      const size=String(points).length>4?20:w<79?27:23;
      const width=String(points).length<4?76:95;
      rect(c,60-width/2,bottom+27,width,36,id==='ink'?3:id==='orbit'?7:18,fill);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
      c.font='600 '+size+'px '+(id==='orbit'?'monospace':id==='ink'?'Georgia,serif':'Arial,sans-serif');
      c.fillText(points,60,bottom+46,width-9);
    }
    canvas.dataset.height=Math.round(bottom-y);canvas.dataset.crown=String(holder);
    return {x:right?dims.W-w*.5:w*.5,y:(dims.H-h)*.5+(head-2)*w/120,baseY:(dims.H-h)*.5+(y+9)*w/120};
  }
  // Trace with pigment, a comet, paper flecks or warm wooden beads.
  function trail(c,a,b,p,curve,size,arc) {
    const at=arc(a,b,p,curve),id=Skins.id,hue=tint(b.x>a.x);
    c.save();c.lineCap=c.lineJoin='round';
    for(let j=0;j<12;j++){
      const k=1-j/12,r=arc(a,b,p-j*.012,curve),previous=arc(a,b,p-j*.012-.014,curve);
      c.globalAlpha=.76*k;
      if(id==='wood'){
        if(j%3===0)B.disk(c,r.x,r.y,size*(.21+.17*k),j%2?'#fff0b8':'#9f451e');
      }else {
        c.lineWidth=Math.max(1,size*(id==='ink'?.58:.3)*k);
        c.beginPath();c.moveTo(r.x,r.y);c.lineTo(previous.x,previous.y);
        c.strokeStyle=id==='coast'?'#fff8da':id==='ink'?'#37342a':hue;c.stroke();
        if(id==='coast')ellipse(c,r.x+Math.sin(p*18+j)*size*.59,r.y,size*.25*k,size*.25*k,null,'#fff9ea',1.1);
      }
    }
    c.globalAlpha=1;
    B.disk(c,at.x,at.y,size*.55,id==='ink'?'#b43120':id==='coast'?'#f6784f':id==='orbit'?'#fff9d9':'#fedb8c');
    c.restore();return at;
  }
  function flourish(c,x,y,r,p){
    if(p<=0||p>=1)return;
    const id=Skins.id;
    c.save();c.translate(x,y);
    c.globalAlpha=Math.pow(1-p,.8);
    const rand=B.rnd(74621);
    for(let j=0;j<21;j++) {
      const a=TAU*j/21+rand()*.15,d=r*(.38+.59*rand())*(1-(1-p)**3);
      const u=Math.cos(a)*d,v=Math.sin(a)*d+r*p*p*.3;
      const col=j%4===0?tint(true):j%3===0?tint(false):id==='ink'?'#4e4131':id==='coast'?'#fff1c5':'#efb555';
      c.save();c.translate(u,v);c.rotate(a+p*4);const s=r*.028*(1-.45*p);
      if(id==='coast')ellipse(c,0,0,s,s,null,col,1.6);
      else if(id==='ink')ellipse(c,0,0,s*.53,s*1.45,col);
      else rect(c,-s*.6,-s*1.2,s*1.2,s*2.7,.6,col);
      c.restore();
    }
    c.restore();
  }
  function prepare(){
    if(Skins.id!=='wood'||assets.hasAttribute('src'))return;
    assets.onload=fitToys;
    assets.src='assets/toys.webp';
  }
  return {prepare,paint,crown,trail,flourish};
})();
