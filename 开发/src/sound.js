/* The score and every sound are synthesized locally after the first gesture. */
class PearlSound {
  constructor() {
    this.ctx=null;this.clock=0;this.nextBeat=0;this.beat=0;this.sound=true;
    this.music=false;this.classic=false;this.theme=0;this.enabled=true;
    document.addEventListener('visibilitychange',()=>{
      if(!this.ctx)return;
      if(document.hidden){this.ctx.suspend().catch(()=>{});this.stopMusic();}
      else if(this.sound)this.unlock();
    });
  }
  unlock() {
    if(!this.sound||!this.enabled)return;
    try {
      if(!this.ctx) {
        const Audio=window.AudioContext || window.webkitAudioContext;
        if(!Audio){this.enabled=false;return;}
        this.ctx=new Audio();
        const c=this.ctx;
        this.master=c.createGain();this.master.gain.value=.49;this.master.connect(c.destination);
        this.ambient=c.createGain();this.ambient.gain.value=.32;this.ambient.connect(this.master);
        const delay=c.createDelay(.5),feedback=c.createGain(),filter=c.createBiquadFilter();
        filter.type='lowpass';filter.frequency.value=2800;delay.delayTime.value=.267;feedback.gain.value=.205;
        this.reverb=c.createGain();this.reverb.gain.value=.33;this.reverb.connect(delay);
        delay.connect(filter);filter.connect(this.master);filter.connect(feedback);feedback.connect(delay);
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      if(this.music&&!this.classic&&!this.clock)this.startMusic();
    } catch {this.enabled=false;}
  }
  configure(options,state) {
    const theme=Pearls.theme(state),old=this.theme;
    this.classic=state.mode==='classic';this.theme=theme;
    this.sound=options.sound;this.music=options.music;
    if(!this.ctx)return;
    this.master.gain.setTargetAtTime(this.sound?.49:0,this.ctx.currentTime,.02);
    if(this.classic||!this.sound||!this.music||theme!==old)this.stopMusic();
    if(this.sound)this.unlock();
  }
  note(freq,duration,level,delay=0,shape='sine',decay=.009,ambient=false,pan=0) {
    if(!this.enabled||!this.sound||!this.ctx||document.hidden)return;
    const c=this.ctx, t=c.currentTime+delay;
    const osc=c.createOscillator(), gain=c.createGain();
    osc.type=shape;osc.frequency.setValueAtTime(freq,t);
    if(shape==='triangle')osc.frequency.exponentialRampToValueAtTime(freq*.995,t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(level,t+decay);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);
    let out=gain;
    if(pan&&c.createStereoPanner) {const p=c.createStereoPanner();p.pan.value=pan;gain.connect(p);out=p;}
    out.connect(ambient?this.ambient:this.master);
    if(!ambient&&!this.classic && duration>.35)out.connect(this.reverb);
    osc.start(t);osc.stop(t+duration+.03);
  }
  pluck(f,v=.15,d=0,ambient=false,pan=0) {
    const time=ambient?3.6:1.1;
    this.note(f,time,v,d,'sine',.008,ambient,pan);
    this.note(f*2.002,time*.57,v*.39,d,'sine',.003,ambient,pan);
    this.note(f*3.008,time*.31,v*.12,d,'sine',.004,ambient,pan);
    this.note(f*4.021,time*.18,v*.062,d,'sine',.002,ambient,pan);
  }
  fx(kind,arg=0) {
    if(!this.sound||!this.ctx)return;
    const c=this.classic;
    if(c) {
      if(kind==='crown'){
        [392,523,659,784,659,784,1047].forEach((f,i)=>this.note(f,.36,.158,.38+i*.138,'triangle'));return;
      }
      const tones={select:[588],move:[330,440],clear:[523,659,784,1047],spawn:[278],invalid:[147],tie:[784,784,1047],undo:[440,294],win:[523,659,784,1047],lose:[392,330,262],hint:[784,988],click:[700],energy:[659]};
      (tones[kind]||[]).forEach((f,i)=>this.note(f,kind==='clear'?.23:.128,.135,i*.075,'triangle'));
      return;
    }
    switch(kind) {
      case 'click': this.note(741,.174,.072);this.note(1481,.098,.045);break;
      case 'select': this.pluck([523,587,659,784,880,988,1047,1175][(arg+7)%8],.099);break;
      case 'move': this.note(311,.22,.078);this.note(622,.147,.067,.03);break;
      case 'spawn': [392,523,587].forEach((f,i)=>this.note(f,.29,.06,i*.054));break;
      case 'clear': {
        const gain=[1,1,1.125,1.25,1.5,2][Math.min(5,arg)];
        [392,523,659,784,1047].forEach((f,i)=>this.pluck(f*gain,.129-i*.009,.065*i,false,.13*i-.26));
        this.note(196*gain,1.87,.19,0,'sine',.017);break;
      }
      case 'win': [392,523,659,784,1047,1175,1318,1568].forEach((f,i)=>this.pluck(f,.165-i*.008,.108*i));
        [196,262,330].forEach(f=>this.note(f,2.3,.12,.35,'sine',.19));break;
      case 'lose': [392,330,294,262].forEach((f,i)=>this.pluck(f,.118,i*.17));break;
      case 'tie': this.pluck(784,.096,.28,false,-.6);this.pluck(1047,.104,.48,false,.6);break;
      case 'crown': [523,659,784,988,1047,1318,1568].forEach((f,i)=>this.pluck(f,.144,.48+i*.166,false,-.54+i*.18));break;
      case 'energy': [659,988,1318].forEach((f,i)=>this.pluck(f,.098,i*.055));break;
      case 'undo': this.pluck(523,.098);this.pluck(392,.102,.09);break;
      case 'hint':this.pluck(784,.115);this.pluck(1047,.096,.123);break;
      case 'invalid':this.note(174,.287,.138,0,'triangle');this.note(140,.25,.119,.074,'triangle');break;
    }
  }
  startMusic() {
    if(this.clock||!this.ctx||document.hidden)return;
    this.ambient.gain.setTargetAtTime(.32,this.ctx.currentTime,.37);
    this.nextBeat=this.ctx.currentTime+.07;
    this.clock=setInterval(()=>{
      const time=this.ctx.currentTime;
      if(this.nextBeat<time-.1)this.nextBeat=time+.05;
      while(this.nextBeat<time+.19) {
        this.musicNote(this.beat,Math.max(.01,this.nextBeat-time));
        this.beat=(this.beat+1)%256;
        this.nextBeat+=[.397,.372,.421,.356][this.theme];
      }
    },120);
  }
  stopMusic() {
    if(this.clock)clearInterval(this.clock);this.clock=0;this.beat=0;
    if(this.ctx)this.ambient.gain.setTargetAtTime(0,this.ctx.currentTime,.085);
  }
  musicNote(k,delay) {
    const motif=[
      [7,-1,9,12,-1,-1,14,-1,16,-1,-1,14,12,-1,9,-1],
      [4,-1,7,-1,9,-1,-1,7,4,-1,2,4,0,-1,-1,-1],
      [14,-1,12,9,7,-1,4,-1,7,-1,9,-1,12,-1,-1,-1],
      [9,-1,-1,-1,12,-1,14,-1,16,19,16,-1,14,-1,-1,-1],
      [7,-1,4,2,0,-1,-1,-1,2,-1,4,7,4,-1,2,-1],
      [4,-1,7,-1,12,-1,14,16,12,-1,-1,9,7,-1,-1,-1],
      [9,-1,12,9,7,-1,4,7,9,-1,7,-1,4,-1,2,-1],
      [0,-1,-1,-1,-1,-1,7,-1,4,-1,-1,2,0,-1,-1,-1]
    ];
    const bar=Math.floor(k/16), beat=k%16, section=[0,1,2,3,5,6,4,7,3,2,6,1,5,2,4,7][bar];
    const tone=motif[section][beat],root=[261.6256,293.665,246.94,329.628][this.theme];
    const freq=n=>root*2**(n/12);
    if(tone>=0 && (bar<8 || beat%2===0 || section%2))
      this.pluck(freq(tone),beat===0?.233:.163,delay,true,.16);
    const bass=[0,-5,-3,-8,0,-5,-8,0][bar%8];
    if(beat%8===0) {
      this.note(freq(bass-12),4.8,.16,delay,'sine',.12,true,-.2);
      this.note(freq(bass-5),3.9,.079,delay+.035,'sine',.15,true,.26);
    } else if(beat%4===2 && bar%3!==1)this.pluck(freq(bass+(beat===6?7:0)),.108,delay,true,-.38);
  }
}
