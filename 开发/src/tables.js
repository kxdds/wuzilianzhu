/* Real play surfaces in the common camera space. The circular sockets and
   intersection marks use exactly the same pitch and origin as the hit test. */
const Tables=(()=>{
  'use strict';
  const M=Marbles,B=BoardArt,TAU=Math.PI*2;
  const colour=(c,x,y,u,v,...col)=>B.grad(c,x,y,u,v,col.map((v,i)=>[i/(col.length-1),v]));
  function rim(c,n,r,paint,width=0){
    B.box(c,n,n,1000-2*n,1000-2*n,r);
    if(width){c.lineWidth=width;c.strokeStyle=paint;c.stroke();}
    else{c.fillStyle=paint;c.fill();}
  }
  function line(c,x,y,u,v,col,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function noise(c,weight,rand) {
    const tile=M.surface(317),src=tile.getContext('2d'),pixels=src.createImageData(317,317);
    for(let i=0;i<pixels.data.length;i+=4) {
      const v=rand()<.5?0:255;
      pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=rand()*weight;
    }
    src.putImageData(pixels,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,1000,1000);
  }
  function cells(c,draw){
    for(let y=0;y<9;y++)for(let x=0;x<9;x++){
      c.save();c.translate(M.coord(x),M.coord(y));draw(x,y);c.restore();
    }
  }
  function socket(c,x,y,r) {
    // Routed edge, recessed inner wall, occlusion and a soft pool of light.
    c.save();c.translate(x,y);
    B.disk(c,0,.8,r+2.6,colour(c,-r*.5,-r,r*.28,r,'#33190bbb','#4b231676','#f9cd95a9'));
    B.disk(c,0,0,r+1.1,colour(c,-25,-r*.83,32,r,'#46210ea6','#7f491d57','#ffe4b972'));
    B.disk(c,0,0,r,colour(c,-17,-r,12,r,'#1c0c069b','#3e1c0e5c','#b66f3231','#ffdb953e'));
    B.disk(c,0,0,r,M.radial(c,r*.24,r*.38,r*1.47,[[0,'#febf7722'],[.45,'#eab17612'],[.7,'#3e160f2c'],[.885,'#2912075c'],[1,'#19080068']]));
    c.restore();
  }
  function wood(c,random,scene){
    const hues=[
      ['#c68e5d','#ae7446','#b57a4f','#915b35'],
      ['#cd8552','#ae643e','#9f5734','#854923'],
      ['#ac7958','#996346','#945f45','#734b33'],
      ['#c59060','#a66c44','#ad764a','#865530']
    ][scene];
    rim(c,1,46,'#512a18');
    rim(c,2.2,44,colour(c,117,0,796,1000,'#eed0a3','#af744a','#72432b','#8f5738'));
    rim(c,5,42,colour(c,380,0,465,1000,...hues));
    c.save();B.box(c,4,4,992,992,43);c.clip();
    // Fine undulating fibres, alternating earlywood and latewood.
    for(let i=-40;i<2360;++i){
      const row=i*.46,frac=Math.sin(row*.039+Math.sin(row*.017)*3);
      const change=random(),freq=.013*random(),dark=random()>.36;
      const x=random()*450-445,span=540+random()*1060;
      c.beginPath();c.lineWidth=.36+random()**4*1.92;
      c.strokeStyle=dark?'#431b0d':'#ffcd96';
      c.globalAlpha=(.012+change*.12+frac*.032)*(i%6?.75:1);
      for(let j=0;j<=40;j++){
        const u=x+j*span/40;
        const v=row+6*Math.sin(row*.009+u*.0065)+2.64*Math.sin(u*.013+row*.016)
          +.96*Math.cos(freq*u+row)+.41*random()+4.3*Math.sin(u*.008+row*.04);
        c[j?'lineTo':'moveTo'](u,v);
      }
      c.stroke();
    }
    c.globalAlpha=1;
    for(let i=0;i<4400;i++){
      const x=random()*1000,y=random()*1000;
      line(c,x,y,x+random()**2*19,y-.17,'#39150728',random()*.97+.26);
    }
    noise(c,14,random);c.restore();
    rim(c,6.7,40,colour(c,0,3,700,1000,'#f5c89dbe','#d4996e5a','#5428117e'),3.8);
    rim(c,12,34,'#68391c54',1.4);
    rim(c,13.7,33,'#f8c38958',1.6);
    cells(c,()=>socket(c,0,0,44.5));
    // Four flush pins of dark hardwood, with grain running across the end face.
    for(const x of [33,967])for(const y of [33,967]){
      B.disk(c,x,y+1,5.8,'#ffc28077');B.disk(c,x,y,5.8,'#532e19');
      B.disk(c,x-.3,y-.3,4.6,colour(c,x-1,y-4,x+1,y+4,'#916541','#59301c'));
    }
    c.save();B.box(c,6,6,988,988,41);c.clip();
    c.fillStyle=B.grad(c,0,0,929,493,[[0,'#fff0c428'],[.29,'#ffdeb916'],[.46,'#ffbd7912'],[.72,'#4d21071c'],[.89,'#57280a15'],[1,'#ffe4bb08']]);
    c.fillRect(0,0,1000,1000);c.restore();
  }
  function orbit(c,random,scene) {
    const accent=['#a1cfec','#ffbf9c','#bbb4f8','#87e8ce'][scene];
    rim(c,1,33,'#04070c');
    rim(c,3,31,colour(c,0,0,730,950,'#d9e1e7','#3c454f','#86939c','#334053','#94a2b2','#28343f'));
    rim(c,5,30,colour(c,0,0,150,970,'#213040','#101a23','#0b111a'));
    rim(c,10,26,'#adbcc72b',1.35);rim(c,36.5,10,'#01070c');
    rim(c,39,7,colour(c,125,0,780,1000,'#172330','#0b111d','#101824'));
    c.save();B.box(c,40,40,920,920,6);c.clip();
    c.fillStyle=M.radial(c,686,141,977,[[0,accent+'12'],[1,'#00000000']]);c.fillRect(0,0,1000,1000);
    for(let i=0;i<240;i++){
      const x=40+random()*920,y=40+random()*920;
      B.disk(c,x,y,.4+random()*.9,'#c4e0fa50');
    }
    noise(c,5,random);
    for(let n=1;n<=4;n++){
      c.beginPath();c.arc(500,500,n*102,0,TAU);c.lineWidth=1.1;c.strokeStyle=accent+'11';c.stroke();
    }
    cells(c,(x,y)=>{
      B.box(c,-48.5,-48.5,97,97,8);c.fillStyle='#d6eaff05';c.fill();c.strokeStyle=accent+'32';c.lineWidth=1.6;c.stroke();
      B.disk(c,0,0,2.2,accent+'55');
      if(x&&y){line(c,-55,-51,-47,-51,accent+'89',1.6);line(c,-51,-55,-51,-47,accent+'89',1.6);}
    });c.restore();
    for(let i=0;i<4;i++){
      for(let j=0;j<=90;j++){
        const x=41+j*10.2;
        line(c,x,28,x,j%10===0?15:j%5===0?20:24,accent+(j%10===0?'a4':'42'),j%10===0?2.2:1.28);
      }
      c.save();c.translate(500,20);
      B.box(c,-29,-4.5,58,9,4.5);c.fillStyle='#080c13';c.fill();
      B.box(c,-21,-1.8,42,3.6,1.8);c.fillStyle=accent;c.shadowColor=accent;c.shadowBlur=12;c.fill();c.restore();
      B.disk(c,23,23,4.8,'#05090d');B.disk(c,23,23,2.9,'#43505c');
      line(c,21,21,25,25,'#131b29',1.2);
      c.translate(1000,0);c.rotate(Math.PI/2);
    }
  }
  function coast(c,random,scene){
    const ocean=['#087b88','#185e7b','#285a84','#198675'][scene];
    rim(c,1.5,51,'#123d51');rim(c,5,49,'#fff9e2');rim(c,12,44,'#eb5e3d');
    rim(c,17,40,'#ffefd1');rim(c,29,30,'#1c5060');rim(c,32,27,ocean);
    cells(c,(x,y)=>{
      B.box(c,-47,-46,94,95,16);c.fillStyle='#114358';c.fill();
      B.box(c,-47,-48,94,93,16);c.fillStyle=(x+y)%2?'#ede7cb':'#f8eed5';c.fill();
      c.lineWidth=2;c.strokeStyle='#fff5d8';c.stroke();
      c.beginPath();c.arc(0,-2,3.25,0,TAU);c.fillStyle='#5f716829';c.fill();
    });
    c.save();B.box(c,6,6,988,988,47);c.clip();noise(c,14,random);c.restore();
    for(let i=0;i<4;i++){
      for(let j=0;j<3;j++)line(c,476+j*18,15,485+j*18,22,'#ffefcf',9.5);
      c.translate(1000,0);c.rotate(Math.PI/2);
    }
  }
  function ink(c,random,scene) {
    const stone=['#303632','#49332c','#2a343e','#2d3a32'][scene];
    rim(c,2,17,'#141a18');rim(c,4,15,colour(c,0,0,690,1000,'#464842',stone,'#454a43','#252726'));
    rim(c,10,10,'#a9a495',1.8);
    rim(c,16,5,'#e4decc');rim(c,21,3,colour(c,0,0,1000,164,'#f2ecdd','#eae7db','#f5efde','#efe9d8'));
    c.save();B.box(c,4,4,992,992,13);c.clip();
    for(let i=0;i<1200;i++){
      const x=random()*1000,y=random()*1000;
      line(c,x,y,x+random()*28-14,y+random()*19-9,random()>.6?'#88816e29':'#fffdf640',.4+random()*.84);
    }
    noise(c,15,random);c.restore();
    function stroke(x,outer){
      const width=outer?1.93:1.29;
      let prev=x;
      for(let j=1;j<=54;j++){
        const next=x+random()*.44-.22;
        line(c,prev,41+(j-1)*17,next,41+j*17,outer?'#3b3a33de':'#524e47a9',width*(.81+random()*.39));prev=next;
      }
    }
    for(let i=0;i<2;i++){
      for(let j=0;j<=9;j++)stroke(41+j*102,!j||j===9);
      c.translate(1000,0);c.rotate(Math.PI/2);
    }
    for(const i of [3,6])for(const j of [3,6])B.disk(c,41+i*102,41+j*102,4.6,'#45443e');
    for(let i=0;i<4;i++){
      B.disk(c,28,28,3.7,'#b34230');c.translate(1000,0);c.rotate(Math.PI/2);
    }
  }
  function paint(plate,base,scene){
    if(!Skins.custom){B.buildPlate(plate,scene);B.base(base,scene);return;}
    const id=Skins.id,key=id+'-'+scene;
    if(plate.dataset.theme===key)return;
    plate.dataset.theme=key;
    const size=1500;plate.width=plate.height=size;
    const c=plate.getContext('2d');c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round';
    ({wood,coast,ink,orbit})[id](c,B.rnd(804194),scene);
    const edge={wood:['#321708','#683a1f','#9d6242','#6d3619','#613015','#40210e'],coast:['#123746','#195369','#26697b','#103d54'],ink:['#21201b','#393b34','#252725','#171918'],orbit:['#0e151f','#2d3a49','#172431','#060a0e']}[id];
    base.width=base.height=1200;const b=base.getContext('2d');b.scale(1.2,1.2);
    const r={wood:46,coast:50,orbit:33,ink:19}[id];
    rim(b,2,r,colour(b,0,0,996,0,...edge));
    rim(b,3,r,'#05050160',2);
    if(id==='wood')for(let n=0;n<6;n++)line(b,50,988+1.45*n,950,988+1.45*n,n%2?'#eaa16016':'#260f0530',1);
  }
  return {paint,socket};
})();
