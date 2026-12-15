/* Preintegrate the lights of a polished translucent sphere in view space.
   The same material map works on a real mesh and with the software renderer. */
const Marbles = (() => {
  'use strict';
  const TAU = Math.PI*2;
  const sin=Math.sin(Math.PI/18),cos=Math.cos(Math.PI/18),scale=.969,dist=3650;
  const start=41,span=102,R=41;
  const light=['#fff','#ff574f','#4694ff','#39f599','#ffd24d','#bc69ff','#32e7ff','#ff73c1','#fff9dc'];
  const classicColors=['#fff','#ff1914','#1b29ff','#00be20','#fff700','#9a13d8','#00ecf1','#ff57ac','#fff'];
  // Body, inner glow, refracted light.
  const colors=[null,[[255,24,31],[140,0,17],[255,112,50]],
    [[30,112,255],[6,26,149],[90,219,255]],
    [[3,221,110],[0,91,49],[132,255,100]],
    [[255,182,4],[191,62,0],[255,244,81]],
    [[171,49,255],[65,9,143],[247,127,255]],
    [[10,220,251],[1,106,159],[130,255,248]],
    [[255,53,162],[170,1,83],[255,191,220]]];
  const clamp = t=>t<0?0:t>1?1:t;
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const mix=(a,b,p)=>a*(1-p)+b*p;
  function surface(size) {
    const c=document.createElement('canvas');c.width=c.height=size;return c;
  }
  function radial(ctx,x,y,r,stops) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    stops.forEach(([a,b])=>g.addColorStop(a,b)); return g;
  }
  const materialCache=new Map(),sphereCache=new Map();
  const sq=x=>x*x, dot=(x,y,a,b)=>Math.exp(-sq(x/a)-sq(y/b));
  function spectrum(t) {
    const h=(t+8)%1;
    return [0,.6667,.3333].map(d=>255*(.08+.92*clamp(Math.abs(((h+d)%1)*6-3)-1)));
  }
  function material(color) {
    const key=Skins.id+color;
    if(materialCache.has(key))return materialCache.get(key);
    if(Skins.custom){
      const map=Skins.material(surface(192),color,spectrum);materialCache.set(key,map);return map;
    }
    const size=192, img=surface(size), ctx=img.getContext('2d'),pixels=ctx.createImageData(size,size);
    let seed=color*34783591;
    for(let j=0;j<size;++j)for(let i=0;i<size;++i) {
      let x=(i+.5)*2/size-1, y=(j+.5)*2/size-1, rr=x*x+y*y;
      if(rr>.999) {
        const s=Math.sqrt(.999/rr);x*=s;y*=s;rr=.999;
      }
      const r=Math.sqrt(rr),z=Math.sqrt(1-rr);
      const rx=2*x*z, ry=2*y*z;
      const fresnel=.037+.963*Math.pow(1-z,3);
      const az=Math.atan2(y,x);
      // Light entering the upper hemisphere is concentrated near the lower rim.
      const entry=clamp(.10+.76*z-.24*x-.49*y);
      const back=dot(x-.24,y-.525,.56,.29);
      const arcY=y+.31*x*x-.12*x;
      const arc=dot(x-.195,arcY-.648,.60,.10);
      const halo=dot(x-.19,arcY-.54,.78,.328);
      const lower=clamp(.72*back+arc*.39+.22*halo);
      const deep=dot(x-.1,y-.19,.88,.29);
      const edge=dot(r-.953,0,.035,1);
      const thin=dot(r-.985,0,.016,1);
      const reflectedSky=smooth((.05-ry+.1*Math.sin(rx*7)+.04*Math.cos(rx*17))/.26);
      // A large curved softbox, two sharp point lights and narrow rim lights.
      const v=(y+.47)+x*.295+.39*x*x, u=x+.348+y*.045;
      const main=Math.pow(clamp(1-sq(u/.221)-sq(v/.145)),.52);
      const soft=dot(u,v,.34,.237);
      const pin=dot(x+.395,y+.434,.094,.079);
      const small=dot(x-.35,y+.644,.052,.048);
      const dash=dot(x+.678,y+.276,.041,.057);
      const caustic=dot(x-.37,arcY-.657,.143,.047)+.22*dot(x+.16,arcY-.679,.087,.029);
      const slit=dot(r-.87,az+1.29,.029,.42)+dot(r-.86,az-.1,.02,.28)+dot(r-.9,az-2.77,.021,.28);
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const powder=Math.pow(seed/4294967296,33);
      const sparkle=powder*(10+67*lower) + dot(x-.61,y-.42,.032,.034)*195 + dot(x-.53,y-.484,.02,.019)*246;
      const spec=(main*.97+soft*.53+pin+small*.97+dash*.94+slit*.8+caustic*.61)*250;
      let [body,shade,trans]=colors[color]||colors[1];
      if(color===8) {
        const phase=(x*.49-y*.55+.068*Math.sin(y*6)+.06*Math.cos(az)+.48);
        body=spectrum(phase);shade=spectrum(phase+.13).map(v=>v*.67);
        trans=spectrum(phase-.08).map(v=>120+v*.54);
      }
      const pos=4*(j*size+i);
      for(let k=0;k<3;++k) {
        let channel=mix(shade[k],body[k],entry);
        channel*=.66+.38*z-.21*deep;
        channel=mix(channel,trans[k],lower*.93);
        channel+=body[k]*.128*(back+arc)+trans[k]*.13*halo;
        channel+=reflectedSky*(6+15*z)*(k===2?1.65:1);
        channel=mix(channel,shade[k]*.44,smooth((r-.8)*6.3)*.94);
        channel+=edge*(.29+Math.max(.0,-.46*x-.42*y))*(body[k]*.55+95);
        channel+=thin*(.38+.28*Math.sin(az*3))*(body[k]*.6+59);
        channel+=fresnel*(35+reflectedSky*80);
        channel+=spec*(k===0?.95:1)+sparkle;
        pixels.data[pos+k]=channel;
      }
      pixels.data[pos+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    materialCache.set(key,img);return img;
  }
  function sprite(color,classic=false) {
    const key=(classic?'classic':Skins.id)+color;
    if(sphereCache.has(key))return sphereCache.get(key);
    const n=192,c=surface(n),ctx=c.getContext('2d'),r=n*.5;
    ctx.beginPath();ctx.arc(r,r,r-.5,0,TAU);ctx.clip();
    if(!classic)ctx.drawImage(material(color),0,0);
    else {
      const v=classicColors[color].slice(1);
      const tint=(a,w=0)=>'rgb('+[0,2,4].map(i=>Math.min(255,Math.floor(parseInt(v.slice(i,i+2),16)*a+w))).join(',')+')';
      ctx.fillStyle=radial(ctx,n*.292,n*.247,n*.79,[[0,'#ffffff'],[.05,'#fff'],[.12,tint(1,101)],[.31,tint(1,10)],[.49,tint(.96)],[.72,tint(.62)],[.9,tint(.30)],[1,tint(.12)]]);
      ctx.fillRect(0,0,n,n);
      ctx.strokeStyle='rgba(0,0,0,.62)';ctx.lineWidth=4;ctx.stroke();
    }
    sphereCache.set(key,c);return c;
  }
  // Common projection for the 3D camera, board, shadows, particles and picking.
  function project(wx,wy,z=0) {
    const dy=wy-500, k=dist/(dist-dy*sin-z*cos);
    return {x:500+(wx-500)*scale*k,y:492+(dy*cos-z*sin)*scale*k,k};
  }
  const coord=n=>start+span*(n+.5);
  const center=i=>({u:coord(i%9),v:coord((i/9)|0)});
  function at(i,z=0) {const p=center(i);return project(p.u,p.v,z);}
  function pick(x,y) {
    const b=(y-492)/scale;
    const dy=b/(cos+b*sin/dist);
    const wx=(x-500)*(1-dy*sin/dist)/scale+500;
    return Pearls.index(Math.floor((wx-start)/span),Math.floor((dy+500-start)/span));
  }
  // Light catching on the surface moves independently of the body material.
  const VS=`
  attribute vec3 aV;
  uniform vec3 center;
  uniform vec3 size;
  varying vec3 normal;
  varying vec3 eye;
  void main(){
    const float co=.984807753;
    const float si=.173648178;
    vec3 p = (center + aV*size) - vec3(500.,500.,0.);
    vec3 v = vec3(p.x,co*p.y-si*p.z,si*p.y+co*p.z);
    vec3 n = aV/size;
    normal = normalize(vec3(n.x,co*n.y-si*n.z,si*n.y+co*n.z));
    eye = normalize(vec3(-v.xy,3650.-v.z));
    float w=1.-v.z/3650.;
    gl_Position=vec4(v.x*.001938, -v.y*.001938+.016*w,-v.z*.00062,w);
  }`;
  const FS=`
  precision mediump float;
  uniform sampler2D mat;
  uniform vec3 anim;
  uniform float gloss;
  varying vec3 normal;
  varying vec3 eye;
  void main() {
    vec3 n=normalize(normal);
    vec2 st=n.xy-eye.xy*n.z*.63;
    vec3 rgb=texture2D(mat,st*.499+.5).rgb;
    vec3 l=normalize(vec3(.28+sin(anim.x)*.37,-.88,.42));
    float spec=pow(max(dot(reflect(-l,n),normalize(eye)),0.),92.);
    float k=(.24+anim.y*.60)*gloss;
    rgb+=vec3(.88,.95,1.)*spec*k;
    rgb+=anim.y*vec3(.22,.2,.12)*(.28+pow(1.-max(0.,n.z),2.));
    gl_FragColor=vec4(mix(rgb,vec3(1.,.97,.83),anim.z),1.);
  }`;
  class Scene {
    constructor(canvas) {
      this.canvas=canvas;
      this.enabled=false;
      try {
        const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,powerPreference:'low-power'});
        if(gl) {
          this.gl=gl;
          this.setup();
          canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.enabled=false;canvas.hidden=true;this.onchange?.();});
          canvas.addEventListener('webglcontextrestored',()=>{try{this.setup();}catch{} this.onchange?.();});
        }
      } catch {this.enabled=false;}
      canvas.hidden=!this.enabled;
    }
    setup() {
      const gl=this.gl;
      const shader=(type,src)=>{
        const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const pr=gl.createProgram();
      gl.attachShader(pr,shader(gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,FS));
      gl.linkProgram(pr);
      if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      const vertices=[],ids=[],rows=24,cols=40;
      for(let j=0;j<=rows;++j)for(let i=0;i<=cols;++i) {
        const a=j*Math.PI/rows,b=i*TAU/cols;
        vertices.push(Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a));
        if(i===cols||j===rows)continue;
        const k=i+j*(cols+1),d=k+cols+1;
        ids.push(k,d,k+1,k+1,d,d+1);
      }
      this.count=ids.length;
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW);
      const a=gl.getAttribLocation(pr,'aV');
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
      this.loc={};for(const k of ['center','size','anim','gloss'])this.loc[k]=gl.getUniformLocation(pr,k);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      gl.clearColor(0,0,0,0);
      this.textures=new Map();this.enabled=true;this.canvas.hidden=false;
    }
    texture(color) {
      const gl=this.gl;
      const key=Skins.id+color;
      if(!this.textures.has(key)){
        const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,material(color));
        this.textures.set(key,tex);
      }
      return this.textures.get(key);
    }
    clear() {
      if(!this.enabled)return;
      const g=this.gl;g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight);
      g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    }
    draw(balls,t,ctx) {
      if(this.enabled) {
        const g=this.gl;this.clear();let last=-1;
        g.uniform1f(this.loc.gloss,Skins.glow?1:Skins.id==='wood'?.27:.09);
        for(const b of balls) {
          if(b.r<.4)continue;
          if(b.color!==last){g.bindTexture(g.TEXTURE_2D,this.texture(b.color));last=b.color;}
          g.uniform3f(this.loc.center,b.u,b.v,b.z);
          g.uniform3f(this.loc.size,b.r*b.stretch,b.r/b.stretch,b.r);
          g.uniform3f(this.loc.anim,t*.0013+b.u*.002+b.v*.003,b.selected?1:0,b.flash||0);
          g.drawElements(g.TRIANGLES,this.count,g.UNSIGNED_SHORT,0);
        }
      } else {
        for(const b of balls) {
          const p=project(b.u,b.v,b.z);
          const r=b.r*scale*p.k,rx=r*b.stretch,ry=r/b.stretch;
          ctx.drawImage(sprite(b.color),p.x-rx,p.y-ry,rx*2,ry*2);
          if(b.flash){ctx.fillStyle='rgba(255,251,224,'+b.flash+')';ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fill();}
        }
      }
    }
  }
  function symbol(ctx,color,x,y,r) {
    if(color===8)return;
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.beginPath();
    if(color===1)ctx.arc(0,0,.33,0,TAU);
    if(color===2)ctx.rect(-.29,-.29,.58,.58);
    if(color===3){ctx.moveTo(0,-.385);ctx.lineTo(.37,.26);ctx.lineTo(-.37,.26);ctx.closePath();}
    if(color===4||color===7) {
      const n=color===4?4:10;
      for(let j=0;j<n;j++) {
        const a=TAU*j/n, d=n===4||j%2===0?.41:.19;
        ctx[j?'lineTo':'moveTo'](d*Math.sin(a),-d*Math.cos(a));
      }
      ctx.closePath();
    }
    if(color===5){ctx.moveTo(-.34,0);ctx.lineTo(.34,0);ctx.moveTo(0,-.34);ctx.lineTo(0,.34);}
    if(color===6){ctx.moveTo(-.29,-.29);ctx.lineTo(.29,.29);ctx.moveTo(-.29,.29);ctx.lineTo(.29,-.29);}
    ctx.lineJoin=ctx.lineCap='round';
    ctx.strokeStyle='rgba(6,14,42,.68)';ctx.lineWidth=.203;ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=.113;ctx.stroke();ctx.restore();
  }
  const glow=new Map(Skins.list.filter(s=>s.balls).map(s=>[s.id,['#fff',...s.balls,'#fff5c6']]));
  return {Scene,get light(){return glow.get(Skins.id)||light;},classicColors,sprite,symbol,surface,radial,project,pick,center,at,coord,R,span,start};
})();
