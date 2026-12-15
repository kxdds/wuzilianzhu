/* Animation director. Rule transitions are immutable. Only their presentation
   takes time, so switching tabs, undo and interrupted effects remain safe. */
const TableView = (() => {
  'use strict';
  const P=Pearls,M=Marbles,B=BoardArt, $=id=>document.getElementById(id);
  const TAU=Math.PI*2,cap=t=>Math.max(0,Math.min(1,t)), lerp=(a,b,k)=>a+(b-a)*k;
  const circle=(c,x,y,r,colour,width=2)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=colour;c.lineWidth=width;c.stroke();};
  const ease=p=>1-(1-p)**3;
  function glow(c,x,y,r,hue,strength=1) {
    if(r<=0||strength<=0)return;
    c.save();c.globalAlpha*=cap(strength);
    B.disk(c,x,y,r,M.radial(c,x,y,r,[[0,hue],[.29,hue+'8c'],[1,hue+'00']]));c.restore();
  }
  function star(c,x,y,r,hue) {
    c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.09,y-r*.15,x+r*.78,y);
    c.quadraticCurveTo(x+r*.09,y+r*.15,x,y+r);c.quadraticCurveTo(x-r*.09,y+r*.15,x-r*.78,y);
    c.quadraticCurveTo(x-r*.09,y-r*.15,x,y-r);c.fillStyle=hue;c.fill();
  }
  function petal(c,x,y,r,turn,colour) {
    c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r);
    c.beginPath();c.moveTo(-1,-.2);c.quadraticCurveTo(-.18,-1.23,1,.1);c.quadraticCurveTo(.23,.73,-.83,.46);
    c.lineTo(-.7,.21);c.closePath();c.fillStyle=colour;c.fill();
    c.beginPath();c.moveTo(-.64,.18);c.quadraticCurveTo(-.3,-.16,.83,.09);
    c.strokeStyle='#fff9ed8f';c.lineWidth=.106;c.stroke();c.restore();
  }
  function digits(id,number,label) {
    const canvas=$(id),c=canvas.getContext('2d');
    canvas.setAttribute('aria-label',label+' '+number);
    const nums=String(number).padStart(6,'0');
    const active=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    c.fillStyle='#160804';c.fillRect(0,0,330,90);
    c.save();c.translate(6,5);c.scale(6/nums.length,1);
    const segment=(key,x,y,vertical,on)=>{
      c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI/2);
      c.beginPath();c.moveTo(-15,0);c.lineTo(-11,-4);c.lineTo(11,-4);c.lineTo(15,0);c.lineTo(11,4);c.lineTo(-11,4);c.closePath();
      c.fillStyle=on.includes(key)?'#ff3115':'#411009';
      if(on.includes(key)){c.shadowBlur=6;c.shadowColor='#ff1c08bc';}c.fill();c.restore();
    };
    for(const n of nums) {
      const a=active[+n];segment('a',26,6,false,a);segment('b',43,23,true,a);segment('c',43,57,true,a);
      segment('d',26,74,false,a);segment('e',9,57,true,a);segment('f',9,23,true,a);segment('g',26,40,false,a);c.translate(53,0);
    }
    c.restore();
  }
  function preview(s,options) {
    const retro=s.mode==='classic', canvas=$(retro?'rNext':'next'), c=canvas.getContext('2d');
    c.clearRect(0,0,360,112);canvas.setAttribute('aria-label','下一批 '+s.next.map(t=>P.colors[t.color]+'珠').join('、'));
    for(let j=0;j<3;j++) {
      const x=60+120*j,r=retro?43:44, y=55;
      if(!retro&&Skins.custom){
        if(Skins.id==='wood')B.disk(c,x,y+4,49,M.radial(c,x,y+4,49,[[0,'#4b261973'],[1,'#4b261900']]));
        if(Skins.id==='orbit')circle(c,x,y,50,'#abcbe449',2.3);
      }else if(!retro) {
        glow(c,x,y,58,'#000e16',.86);
        circle(c,x,y,51,'#b2cfd848',2.7);
        circle(c,x,y,48,'#06192b',2);
      }
      if(!s.next[j])continue;
      const color=s.next[j].color;
      c.drawImage(M.sprite(color,retro),x-r,y-r,2*r,2*r);
      if(options.symbols)M.symbol(c,color,x,y,r);
    }
  }
  function prepare(canvas,n) {
    if(canvas.width!==n||canvas.height!==n)canvas.width=canvas.height=n;
    const c=canvas.getContext('2d');c.setTransform(n/1000,0,0,n/1000,0,0);
    c.lineCap=c.lineJoin='round';return c;
  }
  function atClassic(i){return {x:(P.x(i)+.5)*1000/9,y:(P.y(i)+.5)*1000/9,k:1};}
  class View {
    constructor() {
      this.particles=[];this.ui={selected:-1,hover:-1,power:0};
      this.viewState=null;this.options={};this.frameId=0;this.lastAir=0;
      this.invalidPos=-1;this.invalidUntil=0;this.introUntil=0;
      this.air=$('atmosphere');this.board=$('board');
      this.clouds=[];const random=B.rnd(132907);
      for(let j=0;j<70;j++)this.clouds.push({x:random(),y:random(),s:random(),f:random(),a:random()*TAU});
      this.tick=this.tick.bind(this);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.wake();});
    }
    get retro(){return this.viewState.mode==='classic';}
    get animating(){return !!this.seq;}
    at(i){return this.retro?atClassic(i):M.at(i);}
    get busy(){return !!this.seq;}
    set(s,options,intro=false) {
      $('grid').setAttribute('aria-busy','false');
      this.seq=null;this.viewState=s;this.options=options;this.particles=[];this.invalidUntil=0;
      this.introUntil=intro&&!this.retro&&!this.options.reduce?performance.now()+640:0;
      $('gain').className='';
      this.ui={selected:-1,hover:-1,power:0,path:null};
      document.body.dataset.mode=s.mode;document.body.dataset.scene=P.theme(s);
      Skins.use(options.skin,this.retro);
      document.body.classList.toggle('reduce',options.reduce);
      const target=$(this.retro?'retroBoard':'modernBoard');
      if(this.board.parentNode!==target)target.appendChild(this.board);
      if(!this.retro && !this.gl) {
        this.gl=new M.Scene($('marbles'));this.gl.onchange=()=>this.wake();
      }
      this.layout();
    }
    layout() {
      const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
      const root=document.documentElement.style;
      const compact=w/h<1.12,short=!compact&&h<=560;
      const retro=this.retro;
      document.body.classList.toggle('compact',compact);
      document.body.classList.toggle('short',short);
      let u,b,head,cy,tower=0,post=0;
      if(compact) {
        u=Math.min(w/24.4,h/46.6,19.8);
        if(retro) {
          u=Math.min(w/24.4,h/39,22);
          tower=Math.floor(Math.min(w*.091,u*5.2));
          b=Math.min(w-u*1.1-tower*2-22,h-16.46*u-24);
        } else {
          b=Math.min(w*.819,h-22.94*u);
          post=Math.min(w*.0905,b*.153);
        }
        const pad=(h-b-22.94*u)*.5;
        head=1.75*u+pad;cy=12.82*u+pad+b*.5;
      } else if(short) {
        u=Math.min(h/(retro?37.5:34.6),w/(retro?50:63.9),15);
        tower=Math.floor(5.8*u);
        b=retro?Math.min(w-u*14.8-26,h-u*11.2-23):Math.min(w-u*38,h-u*7.6);
        if(!retro)post=Math.min(b*.149,5.15*u);
        head=(h-b)*.255;
      } else {
        u=Math.min(h/(retro?52:52.4),w/(retro?56:86.5),30);
        tower=Math.floor(6.21*u);
        if(retro)b=Math.min(w-u*15.2-26,h-12.3*u-28,u*39.8);
        else {b=Math.min(h-u*9.18,w-u*44.2,u*48);post=Math.min(b*.151,u*6.34);}
        head=(h-b)*.255;
      }
      if(!retro&&Skins.custom&&!compact)post=Math.min(b*.142,(short?4.95:5.82)*u);
      b=Math.max(80,Math.floor(b));
      root.fontSize=u+'px';root.setProperty('--tower',tower+'px');root.setProperty('--b',b+'px');root.setProperty('--focal',b*3.65+'px');
      root.setProperty('--head',head+'px');root.setProperty('--cy',cy+'px');
      root.setProperty('--post',post+'px');
      root.setProperty('--wing',Math.max((w-b-post*2)*.248,w*.5-b*.5-post-10.65*u)+'px');
      const dpr=Math.min(2.5,Math.max(retro?1:1.55,devicePixelRatio||1));
      const n=Math.min(2048,Math.round(b*dpr));
      this.lo=prepare($('under'),n);this.hi=prepare($('over'),n);
      const mesh=$('marbles');
      if(mesh.width!==n || mesh.height!==n)mesh.width=mesh.height=n;
      if(retro) {
        B.desktop($('desktop'),w,h);B.classic($('plate'),n);delete $('plate').dataset.theme;
      } else {
        Tables.paint($('plate'),$('boardBase'),P.theme(this.viewState));
        this.air.width=Math.min(2048,w);this.air.height=Math.round(this.air.width*h/w);
        this.ctxAir=this.air.getContext('2d');this.lastAir=0;
      }
      this.size=b;this.wake();if(!retro)Guardians.resize();
    }
    update(ui) {this.ui=ui;this.wake();}
    invalid(pos) {this.invalidPos=pos;this.invalidUntil=performance.now()+510;this.wake();}
    hit(e) {
      const rect=this.board.getBoundingClientRect();
      const x=(e.clientX-rect.left)*1000/rect.width, y=(e.clientY-rect.top)*1000/rect.height;
      return this.retro?P.index(Math.floor(x*.009),Math.floor(y*.009)):M.pick(x,y);
    }
    wake() {
      this.dirty=true;
      if(!this.frameId)this.frameId=requestAnimationFrame(this.tick);
    }
    tick(t) {
      this.frameId=0;
      if(document.hidden)return;
      const active=this.seq||this.invalidUntil>t||this.introUntil>t||this.wasActive||this.particles.length||
        ((this.ui.selected>=0||this.ui.path?.length || this.ui.power===3)&&!this.options.reduce);
      if(active||this.dirty) {
        this.dirty=false;
        if(this.seq)this.advance(t);
        this.draw(t);
      }
      const air=!this.retro&&!this.options.reduce&&Skins.id!=='wood';
      if(air && t-this.lastAir>42) {this.drawAir(t*.001);this.lastAir=t;}
      this.wasActive=this.invalidUntil>t||this.introUntil>t;
      if((active||this.dirty||air)&&!this.frameId)this.frameId=requestAnimationFrame(this.tick);
    }
    drawAir(t) {
      const c=this.ctxAir,w=this.air.width,h=this.air.height,theme=P.theme(this.viewState);
      c.clearRect(0,0,w,h);
      const k=Math.max(.48,Math.min(1.55,h/880));
      if(Skins.custom){
        if(Skins.id==='coast'){
          for(const a of this.clouds.slice(0,34)){
            const x=(a.x+.025*Math.sin(a.a+t*.42))*w,y=h*(.717+a.y*.264);
            c.globalAlpha=.29*(.5+.5*Math.sin(t*1.2+a.a));c.fillStyle='#fffad1';
            c.fillRect(x,y,w*(.001+a.s*.022),1.8*k);
          }
        }else if(Skins.id==='ink'){
          for(const a of this.clouds.slice(0,5)){
            const x=w*(.13+.85*a.x+.08*Math.sin(a.a+t*.19)),y=h*(.55+.26*a.y);
            c.save();c.translate(x,y);c.scale(1,.14);
            glow(c,0,0,.26*w,'#fbf8ed',.21);c.restore();
          }
        }else if(Skins.id==='orbit'){
          for(const a of this.clouds){
            const x=a.x*w,y=a.y*h;
            c.globalAlpha=.33+.27*Math.cos(t*(.64+a.s)+a.a);
            B.disk(c,x,y,k*(.53+1.16*a.f),'#dcefff');
          }
          const p=(t%17)/1.7;
          if(p<1){c.globalAlpha=Math.sin(p*Math.PI);
            const x=w*(.25-p*.2),y=h*(.1+p*.14);
            const g=B.grad(c,x,y,x+80*k,y-32*k,[[0,'#dae9f9cc'],[1,'#a5d5ff00']]);
            c.beginPath();c.moveTo(x,y);c.lineTo(x+80*k,y-32*k);c.strokeStyle=g;c.lineWidth=1.44*k;c.stroke();
          }
        }
        c.globalAlpha=1;return;
      }
      this.clouds.forEach((a,i)=>{
        const snow=theme===2;
        const blink=.5+.5*Math.sin(1.06*t+a.a*7);
        if(i<(snow?50:18)) {
          const x=((a.x+t*(.014+.005*a.s))%1.14-.07)*w+Math.sin(t*.51+a.a)*52*k;
          const y=((a.y+t*(.036+.047*a.s))%1.1-.05)*h;
          if(snow) {
            glow(c,x,y,5*k*(.42+a.f),'#f1fbff',.58);
            B.disk(c,x,y,(.74+1.75*a.f)*k,'#fff9');
          } else {
            c.save();c.globalAlpha=.35+.47*a.f;c.translate(x,y);c.scale(1,.48+.24*Math.cos(t*1.4+a.a));
            petal(c,0,0,k*(5+7*a.s),t*(.67+a.s)+a.a,theme===1?'#fca356':theme===3?'#d4f892':'#ffc4d8');c.restore();
          }
        } else {
          const x=w*a.x+Math.sin(t*.38+a.a)*20*k, y=h*a.y+Math.sin(t*.53+a.a*6)*19*k;
          const shade=a.y<.4?'#c5f1ff':'#ffe28e';
          c.save();c.globalAlpha=.85*blink;
          glow(c,x,y,(5+11*a.f)*k,shade,.55);
          B.disk(c,x,y,(1+1.2*a.s)*k,'#fff4c4');
          if(blink>.91)star(c,x,y,(blink-.91)*67*k,shade);
          c.restore();
        }
      });
    }
    animate(result,signal,done) {
      $('grid').setAttribute('aria-busy','true');
      this.ui={selected:-1,hover:-1,power:0,path:null};
      this.introUntil=0;this.invalidUntil=0;
      const s=this.viewState;
      this.viewState={...s,cells:s.cells.slice(),frozen:s.frozen.slice(),buds:s.buds.slice(),next:s.next.slice()};
      this.seq={result,signal,done,index:-1,event:null,start:performance.now()};
      this.wake();
    }
    finish() {
      if(!this.seq)return;
      const {result,done}=this.seq;
      const changed=P.theme(this.viewState)!==P.theme(result.state);
      $('grid').setAttribute('aria-busy','false');
      this.seq=null;this.viewState=result.state;
      if(changed&&!this.retro) {document.body.dataset.scene=P.theme(this.viewState);Tables.paint($('plate'),$('boardBase'),P.theme(this.viewState));}
      done();this.wake();
    }
    advance(t) {
      const seq=this.seq,s=this.viewState;
      if(seq.event && t<seq.start+seq.duration) {
        if(seq.event.type==='clear'&&t-seq.start>seq.duration*.24&&!seq.burst)this.burst(seq.event,t);
        return;
      }
      const e=seq.event;
      if(e) {
        if(e.type==='move')s.cells[e.to]=e.color;
        if(e.type==='prism')s.cells[e.to]=P.WILD;
        if(e.type==='spawn')for(const it of e.items)s.cells[it.pos]=it.color;
        if(e.type==='clear') {
          if(!seq.burst)this.burst(e,t);
          for(const it of e.removed)s.cells[it.pos]=0;
          s.frozen=s.frozen.filter(p=>!e.thawed.includes(p));s.buds=s.buds.filter(p=>!e.bloomed.includes(p));
        }
      }
      seq.event=seq.result.events[++seq.index];seq.start=t;seq.burst=false;
      const next=seq.event;
      if(!next){this.finish();return;}
      seq.duration=this.options.reduce?36:({clear:this.retro?235:395,spawn:this.retro?146:239,prism:296,lotus:263})[next.type];
      if(next.type==='move') {
        s.cells[next.from]=0;
        seq.duration=this.options.reduce?36:next.flight?364:Math.min(520,93+(next.path.length-1)*(this.retro?43:38));
        if(s.next.some(a=>a.pos===next.to))s.next=s.next.filter(a=>a.pos!==next.to);
      }
      if(next.type==='spawn')s.next=[];
      seq.signal(next);
    }
    burst(e,t) {
      this.seq.burst=true;
      if(this.options.reduce||this.retro)return;
      const points=e.removed.map(it=>this.at(it.pos));
      Guardians.collect(points,e.chain);
      const x=points.reduce((sum,p)=>sum+p.x,0)/points.length,y=points.reduce((sum,p)=>sum+p.y,0)/points.length;
      const gain=$('gain');
      gain.style.left=(Math.max(220,Math.min(780,x))/10)+'%';
      gain.style.top=(Math.max(211,y-67)/10)+'%';
      const title=e.source==='lotus'?'绽莲':e.chain>1?e.chain+' 连消':e.runs.length>1?'交叉连珠':e.removed.length>5?e.removed.length+' 连珠':'';
      gain.innerHTML=title+' <b>+'+e.gain+'</b>';
      gain.className='';void gain.offsetWidth;gain.className='pop';
      const rand=B.rnd(t|1);
      e.removed.forEach((it,k)=>{
        const p=points[k],col=M.light[it.color];
        const count=Skins.custom?9:18;
        for(let i=0;i<count;i++) {
          const a=TAU*(i+rand())/count, speed=65+rand()*(Skins.custom?202:272);
          this.particles.push({start:t+rand()*45,x:p.x,y:p.y-8,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-78,
            time:345+rand()*565,r:3+rand()*9,col:i%3?col:'#fff2a5',spin:a,shape:i%5});
        }
      });
      for(const i of e.bloomed.concat(e.thawed)) {
        const p=this.at(i);
        for(let k=0;k<16;k++)this.particles.push({start:t+rand()*75,x:p.x,y:p.y,vx:rand()*398-199,vy:-76-rand()*211,
          time:610+rand()*385,r:14+rand()*13,col:e.bloomed.includes(i)?'#ffbadf':'#bbfaff',spin:rand()*TAU,shape:5});
      }
    }

    draw(t) {
      const s=this.viewState,ui=this.ui,opt=this.options,c=this.lo,f=this.hi,retro=this.retro;
      const seq=this.seq,event=seq?.event,p=event?cap((t-seq.start)/seq.duration):0;
      const tm=opt.reduce?0:t, wave=.5+.5*Math.cos(tm*.006);
      c.clearRect(0,0,1000,1000);f.clearRect(0,0,1000,1000);
      const frozen=s.frozen,hover=ui.hover;
      const area=hover>=0&&ui.power===3?P.area[hover]:[];
      if(ui.selected>=0)this.mark(ui.selected,'selected',wave);
      for(const i of area)this.mark(i,'lotus',wave);
      if(hover>=0&&!area.length&&(ui.selected!==hover || s.cells[hover])) {
        if(ui.selected>=0&&!s.cells[hover]&&ui.power!==1 && ui.prev?.[hover]===-1)this.mark(hover,'blocked',wave);
        else if(ui.selected>=0||s.cells[hover]||ui.power)this.mark(hover,'hover',wave);
      }
      if(ui.path?.length>1) this.drawRoute(ui.path,t,ui.hint);
      if(t<this.invalidUntil&&this.invalidPos>=0)this.mark(this.invalidPos,'blocked',wave);
      if(!retro)for(const i of s.buds)this.flower(i,tm,!!s.cells[i]);
      if(retro?opt.classicDots:opt.dots) {
        for(const item of s.next) {
          if(s.cells[item.pos]||ui.path?.at(-1)===item.pos)continue;
          const o=this.at(item.pos),r=retro?11:13*o.k;
          if(!retro&&Skins.custom){
            circle(c,o.x,o.y,r+1.8,Skins.id==='wood'?'#ffeaccaa':Skins.id==='orbit'?'#9bb9ce83':'#fff9ebda',2.6);
          }else if(!retro) {
            glow(c,o.x,o.y,r*2.25,M.light[item.color],.33);
            circle(c,o.x,o.y,r+3.3,'#e8faff88',1.8);
          }
          c.drawImage(M.sprite(item.color,retro),o.x-r,o.y-r,r*2,r*2);
          if(opt.symbols)M.symbol(c,item.color,o.x,o.y,r);
        }
      }
      const balls=[];
      const add=(pos,color,size=1,lift=0,squash=1,flash=0,where=null)=>{
        if(size<.008)return;
        const selected=pos===ui.selected;
        if(retro) {
          const a=where||atClassic(pos), r=45.4*size,rx=r*squash,ry=r/squash;
          if(lift>0 && !opt.reduce) {
            c.beginPath();c.ellipse(a.x+3,a.y+37,31,6,0,0,TAU);c.fillStyle='#2224';c.fill();
          }
          c.drawImage(M.sprite(color,true),a.x-rx,a.y-ry-lift,rx*2,ry*2);
          if(opt.symbols)M.symbol(c,color,a.x,a.y-lift,r);
        } else {
          const a=where||M.center(pos);
          const r=Skins.active.radius*size;
          balls.push({pos,color,u:a.u,v:a.v+4,z:r+lift,r,stretch:squash,flash,selected});
        }
      };
      for(const i of P.positions) {
        if(!s.cells[i])continue;
        let size=1,lift=0,squash=1,flash=0;
        if(ui.selected===i) {
          const w=Math.abs(Math.sin(tm*.0057));
          lift=opt.reduce?0:retro?16*w:30+59*w;
          squash=1+(opt.reduce?0:.042*Math.cos(tm*.0114));size=retro?.94:1.045;
        }
        if(this.introUntil>t) {
          const phase=cap(1-(this.introUntil-t-220+(P.y(i)+P.x(i))*.013*1000)/420);
          size=this.grow(phase);
          lift=96*(1-phase)**2;
        }
        if(event?.type==='clear' && event.removed.some(it=>it.pos===i)){
          flash=.8*Math.sin(Math.PI*cap(p*1.6));size=p<.22?1+p*.76:1.167*Math.pow(1-cap((p-.22)/.62),2);
          if(retro)size=1-p*p;
          if(opt.reduce)size=1;
        }
        if(event?.type==='prism'&&i===event.to) {
          flash=Math.sin(Math.PI*p);size=1+.14*flash;
        }
        add(i,s.cells[i],size,lift,squash,flash);
      }
      if(event?.type==='move') {
        const path=event.path;
        const time=opt.reduce?1:(p*p*(3-2*p)*.59+.41*p);
        const progress=(path.length-1)*time, n=Math.min(path.length-2,Math.floor(progress)),phase=progress-n;
        const point=retro?atClassic:M.center,a=point(path[n]),b=point(path[n+1]);
        const xy=retro?{x:lerp(a.x,b.x,phase),y:lerp(a.y,b.y,phase)}:{u:lerp(a.u,b.u,phase),v:lerp(a.v,b.v,phase)};
        const lift=retro?0:(event.flight?420:33)*Math.sin(p*Math.PI);
        if(!retro&&!opt.reduce&&Skins.glow) {
          const o=M.project(xy.u,xy.v,41+lift);
          glow(c,o.x,o.y,83,event.flight?'#7efaff':M.light[event.color],.48);
          for(let j=1;j<=7;j++) {
            const k=Math.max(0,progress-j*.095),idx=Math.min(path.length-2,Math.floor(k));
            const start=point(path[idx]),end=point(path[idx+1]);
            const q=M.project(lerp(start.u,end.u,k-idx),lerp(start.v,end.v,k-idx),41+lift);
            glow(c,q.x,q.y,(8-j)*5.5,M.light[event.color],.27);
          }
        }
        add(-1,event.color,1,lift,1,0,xy);
      } else if(event?.type==='spawn') {
        event.items.forEach((item,i)=>{
          const u=cap(p*1.36-i*.16),z=retro?0:136*(1-u)**2;
          add(item.pos,item.color,opt.reduce?1:this.grow(u),z,1+.084*Math.sin(u*TAU),0);
        });
      }
      if(!retro) {
        balls.forEach(b=>this.shadow(b,c));
        this.gl.draw(balls,tm,c);
        for(const b of balls) {
          const a=M.project(b.u,b.v,b.z),r=b.r*a.k*.97;
          if(frozen.includes(b.pos))this.ice(f,a.x,a.y,r);
          if(opt.symbols)M.symbol(f,b.color,a.x,a.y,r);
          if(b.color===8) {
            glow(f,a.x+r*.56,a.y-r*.57,r*.42,'#ffe5a6',.7);
            star(f,a.x+r*.56,a.y-r*.57,r*(.24+wave*.14),'#fffce3');
          }
        }
        if(!opt.reduce) {
          if(event?.type==='clear')this.clearEffects(event,p);
          if(event?.type==='prism'||event?.type==='lotus')this.spellEffect(event,p);
          if(this.particles.length)this.sparkles(t);
        }
      }
    }
    grow(t) {
      const u=t-1;return 1+2.4*u*u*u+1.4*u*u;
    }
    shadow(b,c) {
      const p=M.project(b.u,b.v,0),z=b.z-b.r;
      const r=b.r*p.k, alpha=cap(1-z/435);
      if(r<1)return;
      if(Skins.custom){
        c.save();c.translate(p.x+4+z*.13,p.y+4+z*.18);c.scale(1,.94);
        const col=Skins.id==='coast'?'#23404a':Skins.id==='wood'?'#2d1105':Skins.id==='ink'?'#14130b':'#030710';
        const r0=r*(1.38+z*.0026);
        c.globalAlpha=alpha*(Skins.id==='wood'?.86:Skins.id==='orbit'?.94:.56);
        B.disk(c,0,0,r0,M.radial(c,0,0,r0,[[0,col+'ff'],[.56,col+'d7'],[.74,col+'69'],[.87,col+'1f'],[1,col+'00']]));
        if(Skins.id==='orbit')glow(c,0,7,r*1.41,M.light[b.color],.33);
        c.restore();return;
      }
      c.save();
      c.translate(p.x+4+z*.10,p.y+9+z*.13);c.scale(1,.89);
      glow(c,0,0,r*(1.43+z*.003),'#000418',.94*alpha);
      const shade=M.radial(c,0,0,r*1.15,[[0,'#000619ee'],[.59,'#010815d0'],[.82,'#020b1c82'],[1,'#040c1e00']]);
      c.globalAlpha=alpha;B.disk(c,0,0,r*1.15,shade);
      c.globalCompositeOperation='lighter';c.scale(1,.54);
      glow(c,4,r*1.14,r*.76,M.light[b.color],.28);
      c.restore();
    }
    mark(i,type,wave) {
      const c=this.lo,o=this.at(i);
      const blocked=type==='blocked',sel=type==='selected',lotus=type==='lotus';
      const colour=Skins.custom&&!this.retro?(blocked?Skins.active.error:lotus?'#c94f87':Skins.active.route):
        blocked?'#ff6f5c':lotus?'#ffc0de':sel?'#ffe69d':'#c4fcff';
      const r=o.k*(this.retro?53:46);
      c.save();
      if(this.retro) {
        c.fillStyle=blocked?'#efa89d':sel?'#939393':'#d1d1d1';c.fillRect(o.x-r,o.y-r,2*r,2*r);
        if(blocked||sel) {c.strokeStyle=blocked?'#c22':'#525252';c.lineWidth=3.6;c.strokeRect(o.x-r,o.y-r,2*r,2*r);}
      } else if(Skins.custom){
        const rr=r*(sel||blocked?1:.965);
        if(Skins.id==='wood'){c.beginPath();c.arc(o.x,o.y,rr,0,TAU);}
        else B.box(c,o.x-rr,o.y-rr,2*rr,2*rr,Skins.id==='ink'?1:12);
        c.fillStyle=colour+(sel?'38':lotus?'30':'17');c.fill();
        c.lineWidth=sel?5:3.3;c.strokeStyle=colour+(sel||blocked?'ff':'bc');c.stroke();
        if(sel)circle(c,o.x,o.y,rr*.88+wave*3,colour+'b2',2.1);
      } else {
        B.box(c,o.x-r,o.y-r,2*r,2*r,8);c.fillStyle=colour+(sel?'3b':'28');c.fill();
        c.strokeStyle=colour+(sel||blocked?'ee':'a1');c.lineWidth=sel?3:2.3;c.stroke();
        if(sel) {
          glow(c,o.x,o.y,79,'#ffd76a',.45+.22*wave);
          circle(c,o.x,o.y,r*.98,'#ffec9d',2.7);
          for(let j=0;j<4;j++)star(this.hi,o.x+r*(j%2?1:-1),o.y+r*(j<2?1:-1),8+wave*6,'#fff7c9');
        }
      }
      if(blocked) {
        const r=14;c.strokeStyle=this.retro?'#b62320':colour;c.lineWidth=5;
        c.beginPath();c.moveTo(o.x-r,o.y-r);c.lineTo(o.x+r,o.y+r);c.moveTo(o.x+r,o.y-r);c.lineTo(o.x-r,o.y+r);c.stroke();
      }
      c.restore();
    }
    drawRoute(path,t,hint) {
      const c=this.lo,retro=this.retro,colour=retro?'#13389c':Skins.custom?Skins.active.route:hint?'#ffe9a0':'#91fffa';
      const pts=path.map(i=>this.at(i)),a=pts[0],b=pts.at(-1),pen=pts.at(-2);
      c.save();c.beginPath();c.moveTo(a.x,a.y);
      for(const p of pts.slice(1))c.lineTo(p.x,p.y);
      c.lineWidth=hint?6.3:5.4;c.lineCap='round';c.strokeStyle=colour;c.setLineDash([1.6,18]);
      c.lineDashOffset=this.options.reduce?0:-(t*.036)%19.6;
      if(!retro&&Skins.glow){c.shadowColor=colour;c.shadowBlur=6;}c.stroke();c.setLineDash([]);
      c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-pen.y,b.x-pen.x));
      c.beginPath();c.moveTo(-17,-10);c.lineTo(-5,0);c.lineTo(-17,10);c.stroke();
      c.restore();
      const wave=this.options.reduce?0:Math.sin(t*.008);
      circle(c,b.x,b.y,31+wave*4,colour,3.8);
      if(hint) {
        if(!retro&&Skins.glow)glow(c,b.x,b.y,52,colour,.52);
        circle(this.hi,a.x,a.y,49+wave*3,colour,4);
      }
    }
    flower(i,t,occupied) {
      const c=occupied?this.hi:this.lo,p=this.at(i);
      const x=p.x+(occupied?31:0),y=p.y+(occupied?28:0);
      c.save();c.translate(x,y);c.rotate(Math.sin(t*.002+i)*.14);c.scale(occupied?.72:1,occupied?.72:1);
      glow(c,0,0,51,'#ff76b7',.4);
      for(let n=0;n<5;n++){
        c.rotate(TAU/5);c.beginPath();c.ellipse(0,-15,10,15,0,0,TAU);c.fillStyle='#f59acf';c.fill();
        c.strokeStyle='#fff1dc';c.lineWidth=2.3;c.stroke();
      }
      B.disk(c,0,0,8,'#ffcc60');c.restore();
    }
    ice(c,x,y,r) {
      c.save();c.translate(x,y);c.scale(r/40,r/40);
      for(let j=0;j<6;j++) {
        c.rotate(TAU/6);
        c.beginPath();c.moveTo(0,-49);c.lineTo(42,-25);c.lineTo(0,0);c.closePath();
        c.fillStyle=j%2?'#67ddfe55':'#efffff30';c.fill();
        c.beginPath();c.moveTo(0,-48);c.lineTo(41,-24);c.strokeStyle='#b0fbff';c.lineWidth=3.5;c.stroke();
      }
      c.translate(29,26);B.disk(c,0,0,17,'#3164a4');circle(c,0,0,17,'#cffbff',2);
      c.strokeStyle='#f4ffff';c.lineWidth=2.3;
      for(let i=0;i<6;i++){c.rotate(TAU/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-13);c.moveTo(-3,-10);c.lineTo(0,-7);c.lineTo(3,-10);c.stroke();}
      c.restore();
    }
    clearEffects(e,p) {
      if(Skins.custom){
        const f=this.hi,id=Skins.id;
        f.save();f.globalAlpha=Math.sin(Math.PI*p);
        for(const run of e.runs){
          const a=this.at(run.ids[0]),b=this.at(run.ids.at(-1));
          const col=M.light[run.color];f.strokeStyle=col;
          f.beginPath();f.moveTo(a.x,a.y);f.lineTo(b.x,b.y);
          f.lineWidth=(1-p)*(id==='ink'?28:14)+1;
          if(id==='orbit'){f.shadowColor=col;f.shadowBlur=18;}
          f.stroke();
          if(id!=='ink'){f.strokeStyle='#fffae8';f.lineWidth=6*(1-p)+1;f.stroke();}
        }
        const w=cap((p-.1)*1.12);
        for(const {pos,color} of e.removed) {
          const o=this.at(pos),hue=M.light[color];
          const col=id==='wood'||id==='coast'?'#fffae5':hue;
          circle(f,o.x,o.y,22+ease(w)*46,hue,5*(1-w));
          if(id==='orbit'){glow(f,o.x,o.y,96,hue,.55);star(f,o.x,o.y,41*(1-w),'#eefcff');}
          else if(id!=='ink')circle(f,o.x,o.y,10+ease(w)*34,col,4.3*(1-w));
          else B.disk(f,o.x,o.y,25*Math.sin(Math.PI*p),hue+'75');
        }
        f.restore();return;
      }
      const f=this.hi;f.save();f.globalCompositeOperation='lighter';
      for(const run of e.runs) {
        const a=this.at(run.ids[0]),b=this.at(run.ids.at(-1));
        f.save();f.globalAlpha=cap(Math.sin(Math.PI*p)*1.45);
        f.strokeStyle=M.light[run.color]+'88';f.shadowColor=M.light[run.color];f.shadowBlur=20;
        f.beginPath();f.moveTo(a.x,a.y);f.lineTo(b.x,b.y);f.lineWidth=26*(1-p)+2;f.stroke();
        f.strokeStyle='#fffbc4';f.lineWidth=10*(1-p)+1;f.stroke();f.restore();
      }
      e.removed.forEach(({pos,color},j)=>{
        const a=this.at(pos),hue=M.light[color];
        const w=cap((p-.17)*1.1);
        f.save();f.globalAlpha=1-w;
        if(w>0)circle(f,a.x,a.y,37+ease(w)*65,hue+'bf',5*(1-w));
        glow(f,a.x,a.y,105,hue,.64*Math.sin(Math.PI*p));star(f,a.x,a.y,67*Math.sin(Math.PI*p),'#ffffc8');
        f.restore();
      });
      f.restore();
    }
    spellEffect(e,p) {
      const f=this.hi,o=this.at(e.to);
      f.save();if(Skins.glow)f.globalCompositeOperation='lighter';f.translate(o.x,o.y);
      f.globalAlpha=Math.sin(Math.PI*p)*.85;
      if(e.type==='lotus') {
        const r=ease(p)*154;
        for(let j=0;j<10;j++){
          f.rotate(TAU/10);f.beginPath();f.moveTo(0,0);f.bezierCurveTo(-r*.37,-r*.32,-r*.21,-r*.8,0,-r);
          f.bezierCurveTo(r*.2,-r*.8,r*.36,-r*.32,0,0);
          f.fillStyle='#ec64e466';f.strokeStyle=Skins.glow?'#ffd6cc':'#be4179';f.lineWidth=3;f.fill();f.stroke();
        }
      }else {
        for(let i=1;i<8;i++){f.rotate(TAU/7);star(f,0,-94*(1-p),26,M.light[i]);}
      }
      glow(f,0,0,120,'#fff0c2',1);f.restore();
    }
    sparkles(t) {
      const c=this.hi;c.save();if(Skins.glow)c.globalCompositeOperation='lighter';
      this.particles=this.particles.filter(a=>{
        const k=(t-a.start)/a.time;if(k<0)return true;if(k>=1)return false;
        const dt=(t-a.start)*.001,drag=(1-Math.exp(-2.6*dt))*.385;
        const x=a.x+a.vx*drag,y=a.y+a.vy*drag+163*dt*dt, r=a.r*(1-.63*k);
        c.globalAlpha=cap((1-k)*1.6);
        if(Skins.custom&&a.shape!==5){
          c.save();c.translate(x,y);c.rotate(k*5+a.spin);
          if(Skins.id==='ink'){c.beginPath();c.ellipse(0,0,r*.5,r*.94,0,0,TAU);c.fillStyle=a.col;c.fill();}
          else if(Skins.id==='wood'){c.fillStyle=a.col;B.box(c,-.4*r,-.81*r,.8*r,1.62*r,2);c.fill();}
          else if(Skins.id==='coast'){circle(c,0,0,.68*r,a.shape%2?a.col:'#297888',2.4);B.disk(c,-r*.25,-r*.25,r*.25,'#ffffdc');}
          else{c.rotate(Math.atan2(a.vy,a.vx)-a.spin-k*5);c.fillStyle=a.col;c.fillRect(-r*1.7,-1,r*3.3,2.5);}
          c.restore();
        }else if(a.shape===5)petal(c,x,y,r,k*7+a.spin,a.col);
        else if(a.shape===0){glow(c,x,y,r*2.5,a.col,.51);star(c,x,y,r*1.5,'#fff9da');}
        else if(a.shape===1){
          c.beginPath();c.lineWidth=r*.34;c.strokeStyle=a.col;c.moveTo(x,y);
          c.lineTo(x-a.vx*.052*(1-k),y-a.vy*.052*(1-k));c.stroke();
        } else B.disk(c,x,y,r*.43,a.col);
        return true;
      });
      c.restore();
    }
  }
  View.lesson=(canvas,classic,reduce)=>{
    const c=canvas.getContext('2d'),img=M.sprite(1,classic),begin=performance.now();
    const skin=!classic&&Skins.custom;
    const colour=classic?'#122a97':skin?Skins.active.route:'#ffdd91';
    const style={
      wood:['#a56741','#aa7049','#754329'],orbit:['#080f19','#172534','#42596d'],
      coast:['#0a6475','#fff3d9','#efdcb2'],ink:['#565847','#f2edde','#dfd9c8']
    }[Skins.id];
    function show(t) {
      if(!canvas.isConnected || canvas.closest('[hidden]'))return;
      const k=reduce?1080:(t-begin)%4200,travel=cap((k-1620)/630),burst=cap((k-2690)/680);
      c.fillStyle=classic?'#777':skin?style[0]:'#04162b';c.fillRect(0,0,780,312);
      for(let j=0;j<2;j++)for(let i=0;i<5;i++) {
        const x=156*i+4,y=156*j+4;
        c.fillStyle=classic?'#bdbdbd':skin?style[1]:'#1c405d';
        if(skin&&Skins.id==='wood'){
          const mx=x+74,my=y+74;
          B.disk(c,mx,my,69,B.grad(c,mx-10,my-69,mx+14,my+69,[[0,'#351c0e'],[.54,'#945d38'],[1,'#e6b77c']]));
        }else{
          B.box(c,x,y,148,148,classic?0:skin&&Skins.id==='coast'?22:8);c.fill();
          c.strokeStyle=classic?'#eee':skin?style[2]:'#366585';c.lineWidth=3;c.stroke();
        }
      }
      if(k<1620) {
        const w=k<400?0:.6+.4*Math.sin(k*.009);
        circle(c,390,234,65,colour,7);
        c.save();c.globalAlpha=w;
        circle(c,390,78,50,colour,6);c.strokeStyle=colour;c.lineWidth=10;c.lineJoin=c.lineCap='round';
        c.beginPath();c.moveTo(390,162);c.lineTo(390,64);c.moveTo(366,88);c.lineTo(390,64);c.lineTo(414,88);c.stroke();c.restore();
      }
      const r=57*(1-burst);
      if(r>0)for(let i=0;i<5;i++) {
        const x=i*156+78,y=i===2?234-156*travel*travel*(3-2*travel):78;
        c.drawImage(img,x-r,y-r,2*r,2*r);
      }
      if(k>2250&&k<3370) {
        const f=Math.sin((k-2250)/1120*Math.PI);
        c.save();c.globalAlpha=f;
        for(let i=0;i<5;i++){circle(c,78+156*i,78,64+burst*49,colour,6);star(c,78+156*i,78,f*59,classic?'#fff':'#fff5bf');}
        c.restore();
      }
      if(!reduce)requestAnimationFrame(show);
    }
    show(begin);
  };
  View.digits=digits;View.preview=preview;
  return View;
})();
