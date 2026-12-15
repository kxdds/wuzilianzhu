/* Browser controls, save slots, local records, keyboard and touch input. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q));
  const P=Pearls, key='yunjing.five-pearls.v1', view=new TableView(), audio=new PearlSound();
  const icon=(name,cls='')=>'<svg aria-hidden="true" class="icon '+cls+'"><use href="#i-'+name+'"></use></svg>';
  $$('[data-ico]').forEach(b=>{b.innerHTML=icon(b.dataset.ico);});
  const numeral=['零','一','二','三','四','五','六','七','八','九','十','十一','十二'];
  const levelName=n=>n?'第'+numeral[n]+'关':'无尽棋局';
  const introState=()=>P.create('modern',1,seed(),true);
  function seed() {
    try{return crypto.getRandomValues(new Uint32Array(1))[0];}
    catch{return (Math.random()*4294967296)>>>0;}
  }
  const initialMark=s=>s.mode==='classic'?100:[300,100,100,150,300,60,200,150,100,200,200,250,800][s.level];
  const newSlot=state=>({state,history:[],best:0,stars:0,mark:initialMark(state)});
  const defaults={skin:Skins.primary,sound:true,music:false,dots:true,classicDots:false,symbols:false,
    reduce:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
  const emptyBook=()=>({version:1,active:1,lastModern:1,options:{...defaults},slots:{'1':newSlot(introState())}});
  let stored=true;
  function loadBook(data) {
    if(!data||data.version!==1||typeof data.options!=='object' || !data.slots || typeof data.slots!=='object')throw Error('未知的存档格式');
    const level=n=>Number.isInteger(n)&&n>=0&&n<P.levels.length;
    if((data.active!=='classic'&&!level(data.active)) || !level(data.lastModern))throw Error('存档模式不完整');
    const saved={version:1,options:{...defaults},active:data.active,lastModern:data.lastModern,slots:{}};
    for(const k of Object.keys(defaults))if(typeof defaults[k]==='boolean'&&typeof data.options[k]==='boolean')saved.options[k]=data.options[k];
    if(Skins.has(data.options.skin))saved.options.skin=data.options.skin;
    for(const id of ['classic',...P.levels.keys()]) {
      const slot=data.slots[id];
      if(!slot)continue;
      const good=s=>P.valid(s) && (id==='classic'?s.mode==='classic':s.mode==='modern' && s.level===id);
      if(!good(slot.state) || !Number.isSafeInteger(slot.best)|| slot.best<0 ||
         !Number.isInteger(slot.stars)||slot.stars<0||slot.stars>3 || !Array.isArray(slot.history))
        throw Error('存档中的棋局无效');
      saved.slots[id]={state:slot.state,best:slot.best,stars:slot.stars,
        history:slot.history.slice(-35).filter(x=>good(x)&&x.status==='play')};
      const floor=initialMark(slot.state);
      saved.slots[id].mark=Number.isSafeInteger(slot.mark)&&slot.mark>=floor&&slot.mark<=Math.max(slot.best,floor)
        ?slot.mark:Math.max(slot.best,floor);
    }
    if(!saved.slots[saved.active]||!saved.slots[saved.lastModern])throw Error('没有找到当前棋局');
    return saved;
  }
  function restoreBook() {
    let raw=null;
    try{raw=localStorage.getItem(key);}catch{stored=false;}
    if(raw)try{return loadBook(JSON.parse(raw));}catch{}
    return emptyBook();
  }
  let book=restoreBook();
  const slot=()=>book.slots[book.active],state=()=>slot().state,classic=()=>book.active==='classic';
  function save() {
    try{localStorage.setItem(key,JSON.stringify(book));stored=true;}
    catch{stored=false;}
  }
  const tiles=[];
  const grid=$('grid');
  for(let r=0;r<9;r++) {
    const row=document.createElement('div');row.setAttribute('role','row');row.style.display='contents';
    grid.appendChild(row);
    for(let col=0;col<9;col++) {
      const el=document.createElement('button'),i=r*9+col;
      el.type='button';el.tabIndex=i===40?0:-1;el.setAttribute('role','gridcell');
      el.dataset.pos=i;el.setAttribute('aria-colindex',col+1);el.setAttribute('aria-rowindex',r+1);
      row.appendChild(el);tiles.push(el);
    }
  }
  let selected=-1,prev=null,hover=-1,power=0,hintPath=null,focus=40,drag=null;
  let noteTimer=0,modal='',lastFocus=null,afterClose=null,advanceTimer=0;
  let pendingFile=null;
  const errorTexts={energy:'灵力不足，连成五颗同色珠就能恢复',blocked:'路被挡住了，换个空格试试',frozen:'冰珠暂时不能动，在旁边消除就能解冻',emptyArea:'这九格里没有彩珠',ordinary:'请点一颗普通彩珠',invalid:'请选一个空格',done:'这一局已经结束'};
  function tileLabels() {
    const s=state(),dots=classic()?book.options.classicDots:book.options.dots;
    tiles.forEach((el,i)=>{
      const ball=s.cells[i],preview=s.next.find(v=>v.pos===i);
      const label=(P.y(i)+1)+'行'+(P.x(i)+1)+'列，'+(ball?P.colors[ball]+'珠':'空格')+
        (s.buds.includes(i)?'，花苞':'')+(s.frozen.includes(i)?'，冰封':'')+
        (preview&&dots?'，预计落下'+P.colors[preview.color]+'珠':'');
      el.setAttribute('aria-label',label);el.setAttribute('aria-selected',String(i===selected));
      el.tabIndex=i===focus?0:-1;
      const p=view.at(i),d=classic()?1000/9:97*p.k;
      el.style.cssText='left:'+(p.x-d*.5)*.1+'%;top:'+(p.y-d*.5)*.1+'%;width:'+d*.1+'%;height:'+d*.1+'%';
    });
  }
  const soundLabel=()=>book.options.sound?'关闭声音':'开启声音';
  function tools() {
    const o=book.options;
    $$('[data-act=sound]').forEach(b=>{
      const span=b.querySelector('span')||b;
      span.innerHTML=icon(o.sound?'sound':'mute');b.title=soundLabel();b.setAttribute('aria-label',soundLabel());
      b.setAttribute('aria-pressed',String(o.sound));
    });
    const fullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
    $$('[data-act=full]').forEach(b=>{
      b.hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
      b.innerHTML=icon(fullscreen?'exit':'full');b.title=fullscreen?'退出全屏':'全屏显示';b.setAttribute('aria-label',b.title);
    });
  }
  function hud() {
    const s=state(),g=slot(),n=s.level,d=P.stage(s);
    $$('[data-act=undo]').forEach(b=>b.disabled=!g.history.length);
    $$('[data-act=hint]').forEach(b=>b.disabled=s.status!=='play');
    if(classic()) {
      Guardians.stop();
      document.title='五子连珠 · 经典模式';
      TableView.digits('rScore',s.score,'得分');TableView.digits('rBest',g.mark,'纪录');
      $('recordLabel').textContent=s.score>g.mark?'原纪录':'纪录';
      $('rPersonal').textContent='个人最高 '+g.best;
      Pillars.update(s.score,g.mark,book.options,s.status==='lost');
      $('rCount').textContent='空格 '+P.empty(s).length;
      $('rNote').textContent=defaultStatus();
    } else {
      Pillars.stop();
      Guardians.update(s,g.mark,book.options);
      document.title='五子连珠 · '+Skins.active.name;
      $('skinMark').innerHTML=Skins.custom?icon(Skins.id):'';
      document.querySelector('.skin-pick').title='更换皮肤 · '+Skins.active.name;
      $('stageLabel').textContent=n?levelName(n)+' · '+d.name:d.name;
      $('goalName').textContent=P.objective(n);
      $('goalCount').innerHTML=n?Math.min(d.target,P.progress(s))+' <small>/ '+d.target+'</small>':s.cleared+' <small>颗</small>';
      $('goalFill').style.width=(n?Math.min(100,100*P.progress(s)/d.target):100*(s.cleared%45)/45)+'%';
      $('score').textContent=s.score;$('best').textContent=g.best;
      $('score').style.fontSize=s.score>=100000?'1.57em':'';
      $('energy').setAttribute('aria-label','灵力 '+s.energy+' / 5');
      $$('#energy i').forEach((el,i)=>el.classList.toggle('lit',i<s.energy));
    }
    TableView.preview(s,book.options);tileLabels();tools();updateInput();
  }
  function defaultStatus() {
    if(state().status==='lost')return '棋盘已满，本局结束。';
    if(selected>=0)return '已选中'+P.colors[state().cells[selected]]+'球，请点空格移动。';
    return '先点彩球，再点空格。五颗同色连线消除。';
  }
  function clearNote() {
    clearTimeout(noteTimer);noteTimer=0;
    $('note').hidden=true;document.body.classList.remove('has-note');
    $('rNote').textContent=defaultStatus();
  }
  function note(text,ms=2200) {
    clearNote();$('live').textContent=text;
    if(classic())$('rNote').textContent=text;
    else {
      $('note').textContent=text;$('note').hidden=false;
      document.body.classList.add('has-note');
    }
    if(ms)noteTimer=setTimeout(clearNote,ms);
  }
  function updateInput() {
    const s=state(),canHover=hover>=0&&s.status==='play';
    let path=hintPath;
    if(canHover&&!hintPath && selected>=0 && !s.cells[hover])path=power===1?[selected,hover]:P.pathTo(prev,hover);
    grid.style.cursor=canHover && (power || s.cells[hover] || selected>=0)?'pointer':'default';
    view.update({selected,hover,prev,path,hint:!!hintPath,power});
    $$('[data-power]').forEach(b=>{
      const n=+b.dataset.power;b.setAttribute('aria-pressed',String(n===power));
      b.classList.toggle('depleted',n>s.energy);
    });
    for(const [i,el] of tiles.entries())if(el.getAttribute('aria-selected')!==String(i===selected))el.setAttribute('aria-selected',String(i===selected));
    if(classic()&&!noteTimer)$('rNote').textContent=hintPath?'试试沿虚线移动选中的彩球。':defaultStatus();
  }
  function deselect() {selected=-1;prev=null;power=0;hover=-1;hintPath=null;drag=null;$('spellTip').hidden=true;clearNote();updateInput();}
  // Direct links open a mode, never a new game. Keep both saves intact.
  function linkedMode() {
    if(location.hash==='#classic')return 'classic';
    if(location.hash==='#modern'||linkedSkin())return book.lastModern;
    return null;
  }
  function linkedSkin() {
    const id=location.hash.match(/^#modern\/([a-z]+)$/)?.[1];
    return Skins.has(id)?id:null;
  }
  function syncLink(chosen=false) {
    const id=linkedSkin();
    const hash=classic()?'#classic':chosen||id?'#modern/'+book.options.skin:'#modern';
    if((chosen||linkedMode()!==null)&&location.hash!==hash){
      try{history.replaceState(history.state,'',hash);}catch{}
    }
  }
  function followLink() {
    const id=linkedMode(),skin=linkedSkin();
    if(id===null||id===book.active&&(!skin||skin===book.options.skin))return false;
    if(view.busy)view.finish();
    if(skin)book.options.skin=skin;
    close(false);change(id);return true;
  }
  function setup(intro=false) {
    syncLink();
    clearTimeout(advanceTimer);advanceTimer=0;
    selected=-1;hover=-1;prev=null;power=0;hintPath=null;drag=null;
    $('spellTip').hidden=true;clearNote();
    const s=state();
    view.set(s,book.options,intro);audio.configure(book.options,s);hud();save();
    if(s.status!=='play')endDialog();
    else if(intro&&!s.moves&&!classic()&&s.level!==1) {
      const text=document.body.classList.contains('compact')?P.goal(s.level):P.stage(s).hint;
      note(text,4900);
    }
  }
  function select(i) {
    if(state().frozen.includes(i)){invalid(i,'frozen');return;}
    selected=i;hintPath=null;prev=P.reachable(state(),i);
    audio.fx('select',state().cells[i]);clearNote();updateInput();
    if(power===1)note('穿云 · 点任意空格，越过阻挡',2300);
    else if(!prev.some((p,j)=>j!==i&&p>=0))note('这颗珠子被围住了，请换一颗');
    else if(!classic()&&state().moves===0)note('再点一个空格移动彩珠',1800);
  }
  function invalid(i,code) {
    audio.fx('invalid');if(i>=0)view.invalid(i);note(errorTexts[code]||code);
  }
  function choose(i) {
    if(i<0||view.busy||modal)return;
    const s=state();if(s.status!=='play'){endDialog();return;}
    if(power===3||power===2){move(i);return;}
    if(s.cells[i]) {
      if(selected===i){deselect();return;}
      select(i);
    } else if(selected>=0)move(i);
    else note(classic()?'请先点一个彩球，再点空格。':'先点一颗彩珠，再点空格移动');
  }
  function move(i) {
    const g=slot(),before=state();
    const r=P.play(before,{from:selected,to:i,power});
    if(r.error){invalid(i,r.error);return;}
    const oldTheme=P.theme(before);
    g.history.push(before);if(g.history.length>35)g.history.shift();
    g.state=r.state;g.best=Math.max(g.best,r.state.score);g.stars=Math.max(g.stars,P.stars(r.state));
    deselect();save();
    view.animate(r,e=>{
      if(e.type==='clear')audio.fx('clear',e.chain);
      else audio.fx(e.type==='spawn'?'spawn':e.type==='move'&&!e.flight?'move':'energy');
    },()=>{
      hud();audio.configure(book.options,state());
      const s=state(),clears=r.events.filter(e=>e.type==='clear');
      if(clears.length) {
        const gain=clears.reduce((n,e)=>n+e.gain,0);
        $('live').textContent='消除 '+(s.cleared-before.cleared)+' 颗，获得 '+gain+' 分';
        if(before.score<g.mark&&s.score===g.mark) {
          note('追平 '+g.mark+' 分！再得分就能摘下皇冠。',3000);
          audio.fx('tie');
        } else if(classic()&&before.score<=g.mark&&s.score>g.mark) {
          note('超过 '+g.mark+' 分！你赢得了皇冠，可以继续玩。',4200);
          audio.fx('crown');
        } else if(classic())note('消除 '+(s.cleared-before.cleared)+' 颗彩球，加 '+gain+' 分。');
        else if(before.score<=g.mark&&s.score>g.mark) {audio.fx('crown');note('超过 '+g.mark+' 分，'+Skins.active.pair[1]+'夺冠！',2500);}
        else if(book.options.reduce)note('消除 '+(s.cleared-before.cleared)+' 颗，获得 '+gain+' 分');
        else if(P.theme(s)!==oldTheme)note(Skins.custom?'已消除 '+s.cleared+' 颗，棋盘换色了':'新景色 · '+P.chapters[P.theme(s)]);
        else if(clears.some(e=>e.bloomed.length||e.thawed.length)){
          const e=clears[0];note([e.bloomed.length?'唤醒 '+e.bloomed.length+' 朵花':'',e.thawed.length?'融化 '+e.thawed.length+' 颗冰珠':''].filter(Boolean).join(' · '));
        }
      } else if(P.empty(s).length<=8&&s.status==='play'&&!classic())note('还剩 '+P.empty(s).length+' 个空格，试试法术或悔棋');
      if(s.status!=='play') {
        clearNote();audio.fx(s.status==='won'?'win':'lose');
        const pause=before.score<=g.mark&&s.score>g.mark?2240:s.score===g.mark&&before.score<g.mark?1510:750;
        advanceTimer=setTimeout(()=>{advanceTimer=0;if(!modal&&state()===s)endDialog();},book.options.reduce?0:pause);
      }
    });
  }
  function hint() {
    const s=state();if(s.status!=='play')return;
    const pick=P.hint(s);
    if(!pick)return invalid(-1,'没有通路了');
    power=0;selected=pick.from;prev=P.reachable(s,pick.from);hintPath=P.pathTo(prev,pick.to);hover=-1;
    audio.fx('hint');note(classic()?'沿虚线点击圆圈中的空格。':'已替你选好彩珠，点圆圈里的空格',2700);updateInput();
  }
  function cast(n) {
    if(state().status!=='play')return endDialog();
    if(n===power){deselect();return;}
    if(n>state().energy){invalid(-1,'energy');return;}
    if(n!==1){selected=-1;prev=null;}
    power=n;hintPath=null;hover=-1;audio.fx('energy');
    const d=P.powers[n];$('spellTip').hidden=true;
    note(d.name+' · '+(n===1&&selected>=0?'点任意空格，越过阻挡':d.instruction),3200);updateInput();
  }
  function change(id) {
    if(id!=='classic')book.lastModern=id;
    book.active=id;
    if(!slot())book.slots[id]=newSlot(P.create(classic()?'classic':'modern',classic()?0:id,seed(),id===1));
    setup(true);
  }
  function enterLevel(id) {
    const next=book.slots[id];
    if(next && next.state.status==='won') {
      next.history=[];next.mark=Math.max(initialMark(next.state),next.best);next.state=P.create('modern',id,seed());
    }
    change(id);
  }
  function fresh() {
    const g=slot();g.history=[];g.mark=Math.max(initialMark(g.state),g.best);g.state=P.create(g.state.mode,g.state.level,seed());setup(true);
  }
  function undo() {
    const g=slot();if(!g.history.length)return;
    g.state=g.history.pop();audio.fx('undo');setup();note('已悔一步',1100);
  }

  function stars(count,large=false) {
    return '<span class="stars'+(large?' large':'')+'" aria-label="'+count+' 星">'+[1,2,3].map(i=>icon('star',i<=count?'on':'')).join('')+'</span>';
  }
  function dialog(kind,title,body,buttons=[],onClose=null) {
    clearNote();$('spellTip').hidden=true;
    if(!modal)lastFocus=document.activeElement;
    modal=kind;afterClose=onClose;
    $('dialog').dataset.kind=kind;$('dialogTitle').textContent=title;$('dialogBody').innerHTML=body;
    $('dialogButtons').innerHTML=buttons.map(([label,action,primary])=>'<button data-act="'+action+'"'+(primary?' class="primary"':'')+'>'+label+'</button>').join('');
    $('overlay').hidden=false;$('dialogBody').scrollTop=0;
    $('dialog').focus({preventScroll:true});
  }
  function close(follow=true) {
    if(!modal)return;
    modal='';$('overlay').hidden=true;
    const fn=afterClose;afterClose=null;
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;
    if(follow)fn?.();
  }
  function endDialog() {
    const s=state(),d=P.stage(s),won=s.status==='won';
    const summary='<div class="summary"><span>得分<b>'+s.score+'</b></span><span>已消除<b>'+s.cleared+'</b></span><span>步数<b>'+s.moves+'</b></span></div>';
    if(won) {
      const entire=s.level===12 && P.levels.slice(1).every((_,i)=>book.slots[i+1]?.stars);
      dialog('win',entire?'十二关圆满通关':levelName(s.level)+' · 过关',
        stars(P.stars(s),true)+'<p class="center"><strong>'+P.goal(s.level)+'</strong>　已完成</p>'+summary+
        '<p class="subtle center">'+(entire?(Skins.custom?'十二关都完成了。试试无尽棋局，挑战新纪录。':'四时美景已集齐。试试无尽棋局，挑战新纪录。'):P.stars(s)===3?'三颗星都到手了！':d.par+' 步内完成可以获得三星。')+'</p>',
        [['选关','map'],['再玩一次','again'],s.level===12?['无尽棋局','free',true]:['下一关','advance',true]]);
    } else {
      const choice=slot().history.length?[['悔一步','undo']]:[];
      const reason=P.empty(s).length===0?'棋盘已经填满。':'剩下的珠子都被堵住了。';
      dialog('lose','本局结束','<p class="center">'+reason+'</p><div class="result">'+s.score+' 分</div>'+summary+
        '<p class="center">最高分　'+slot().best+'</p>',[...choice,...(classic()?[]:[['选关','map']]),['再来一局','again',true]]);
    }
  }
  function askRestart() {
    if(!state().moves)return fresh();
    if(state().status!=='play')return endDialog();
    dialog('restart',classic()?'开始新游戏':'重新开始',
      '<p class="center">'+(classic()?'放弃现在的棋局，开始新游戏吗？':'要重新开始'+(state().level?'这一关':'无尽棋局')+'吗？')+'</p><p class="subtle center">'+(classic()?'只保留最高分。':'只重开当前棋局，保留最高分和星星。')+'</p>',
      [['继续玩','close'],['重新开始','again',true]]);
  }
  function duelDialog() {
    const g=slot(),s=state(),d=g.mark-s.score;
    if(classic()) {
      const status=d>0?'再得 '+d+' 分就追平左柱了。':d===0?'两柱齐平！再得分就能摘下皇冠。':'已超过左柱 '+(-d)+' 分，皇冠归你了！';
      dialog('duel','双柱争冠',
        '<div class="summary"><span>左柱纪录<b>'+g.mark+'</b></span><span>右柱得分<b>'+s.score+'</b></span><span>个人最高<b>'+g.best+'</b></span></div>'+
        '<p class="center"><strong>'+status+'</strong></p>'+
        '<p>左边的红猫守着纪录，右边的蓝猫跟着得分上升。超过左柱，皇冠就会飞到蓝猫头上，棋局继续。</p>'+
        '<p class="subtle">第一次挑战 100 分。下次开局时，左柱会守住你创下的新纪录。</p>',[['继续玩','close',true]]);
      return;
    }
    const [a,b]=Skins.active.pair;
    const art=Skins.custom?'<div class="mini-duel"><canvas id="duelLeft" width="192" height="544"></canvas><canvas id="duelRight" width="192" height="544"></canvas></div>':
      '<div class="spirits"><span class="sun-art"></span><span class="moon-art"></span></div>';
    dialog('duel',Skins.active.mark,art+
      '<div class="summary"><span>'+a+'守擂<b>'+g.mark+'</b></span><span>'+b+'得分<b>'+s.score+'</b></span></div>'+
      '<p class="center"><strong>'+(d<0?'已超越'+a+' '+(-d)+' 分，皇冠归你了！':d===0?'两柱已齐平，再得分就能赢下皇冠。':'再得 '+d+' 分，就能追平'+a+'。')+'</strong></p>'+
      '<p>每次得分，右柱就会上升。超越左柱，皇冠就会飞到'+b+'头上。</p>'+
      '<p class="subtle">守擂分取本关初始分和个人最高分中的较高值，开局后保持不变。争冠不影响过关。</p>',[['继续玩','close',true]]);
    if(Skins.custom){
      // A shorter copy preserves the full base, even during a crown flight.
      const mini={w:120,h:340,W:120,H:340,small:true},top=Math.max(g.mark,s.score);
      Towers.paint($('duelLeft'),mini,g.mark/top,false,d>=0,0,0,g.mark);
      Towers.paint($('duelRight'),mini,s.score/top,true,d<0,0,0,s.score);
    }
  }
  function goalDialog() {
    const s=state(),d=P.stage(s);
    dialog('goal',s.level?levelName(s.level)+' · '+d.name:d.name,
      '<p class="center"><strong>'+P.goal(s.level)+'</strong></p><p>'+d.hint+'</p>'+
      '<div class="summary"><span>步数<b>'+s.moves+'</b></span><span>消除<b>'+s.cleared+'</b></span><span>最高连消<b>'+s.maxChain+'</b></span></div>'+
      (s.level?'<p class="subtle center">不限时间和步数。'+d.par+' 步内得三星，'+(d.par*2)+' 步内得两星，完成即可过关。</p>':'<p class="subtle">每消除 45 颗彩珠，'+(Skins.custom?'棋盘的色调会改变。':'棋盘会换一道风景。')+'</p>'),
      [['选择关卡','map'],['继续玩','close',true]]);
  }
  function mapDialog() {
    let html='';
    P.chapters.forEach((title,j)=>{
      html+='<div class="chapter"'+(Skins.custom?'':' style="background-image:var(--bg'+(j+1)+')"')+'><h3>'+(Skins.custom?'第'+numeral[j+1]+'章':title)+'</h3><div>';
      for(let n=j*3+1;n<=j*3+3;n++) {
        const g=book.slots[n],unlocked=n===1||book.slots[n-1]?.stars||g;
        html+='<button data-level="'+n+'"'+(n===book.active?' class="current"':'')+(unlocked?'':' disabled')+'><span>'+n+' · '+P.levels[n].name+'</span>'+
          (unlocked?g?.state.moves && g.state.status==='play'?'<small>继续</small>':stars(g?.stars||0):'<span class="stars" aria-label="未解锁">'+icon('lock')+'</span>')+'</button>';
      }
      html+='</div></div>';
    });
    html+='<button data-level="0" class="infinite '+(book.active===0?'current':'')+'">无尽棋局<small>最高分 '+(book.slots[0]?.best||0)+'</small></button>';
    dialog('map','选择关卡',html,[['返回棋局','close',true]]);
    const current=$('dialogBody').querySelector('.current');
    if(current && current.offsetTop>$('dialogBody').clientHeight)current.scrollIntoView({block:'nearest'});
  }
  function help() {
    const c=classic(),what=c?'球':'珠';
    const text='<canvas id="lesson" width="780" height="312" role="img" aria-label="将下排的红'+what+'移到正上方的缺口，连成五颗即可消除"></canvas>'+
      '<p><strong>先点一颗彩'+what+'，再点空格。</strong>只能上下左右走，可以拐弯，不能穿过别的'+what+'。再点一次原处就能取消。</p>'+
      '<p>横、竖或斜着连成<strong>至少五颗同色'+what+'</strong>就能消除。没消除会落下三颗新'+what+'。棋盘填满就结束。</p>'+
      (c?'<p>左柱是开局时的纪录，初始为 100 分。右柱随本局得分上升。<strong>超过左柱就能赢得皇冠</strong>，还可以继续得分。</p><p>每颗 2 分，交叉点只计一次。设置里可以打开落点预告。</p>':
         '<p>格里的小光点是下一批落点，占了它的位置，新珠会另找空格。点关名可以选关，点进度条能看目标。</p>')+
      '<p class="subtle">走错了可以悔棋，卡住了可以点「提示」。也能用方向键选格，回车确认，Esc 取消。</p>';
    dialog('help','怎么玩',text,[...(c?[]:[['法术与连消','magicHelp']]),['知道了','close',true]]);
    TableView.lesson($('lesson'),c,book.options.reduce);
  }
  function magicHelp() {
    let html='';
    for(let i=1;i<=3;i++)html+='<div class="help-power"><i class="spell s'+i+'"><b>'+icon(['','wind','spectrum','petal'][i])+'</b><em>'+i+'</em></i><span><strong>'+P.powers[i].name+'</strong>　'+P.powers[i].hint+'</span></div>';
    html+='<p>图标上的数字是消耗的灵力。<strong>消除一条线恢复一点</strong>，最多存五点。法术不添新珠，也不会打断连消。</p>'+
      '<p>连成六颗以上、同时消除多条线或连续消除，能额外恢复一点灵力，还会让下一批出现彩虹珠。</p>'+
      '<p class="subtle">每颗得 10 分，长线和交叉另有加分。连续消除依次得 2、3、4、5 倍分数。绽莲每颗 5 分。</p>';
    dialog('help','法术与连消',html,[['基础玩法','help'],['知道了','close',true]]);
  }
  function wardrobe(){
    const cards=Skins.list.map(s=>{
      const active=s.id===book.options.skin;
      return '<button class="skin-option" data-look="'+s.id+'" aria-label="'+s.name+'" aria-pressed="'+active+'">'+
        '<span class="skin-thumb">'+(active?'<i>'+icon('tick')+'</i>':'')+'</span>'+
        '<span class="skin-caption"><strong>'+s.name+'</strong><small>'+s.hint+'</small></span></button>';
    }).join('');
    dialog('wardrobe','更换皮肤','<div id="skinDeck">'+cards+'</div><p class="center subtle">随时换肤，保留当前棋局</p>');
  }
  function dress(id) {
    if(classic()||!Skins.has(id))return;
    close(false);
    if(book.options.skin===id){syncLink(true);return;}
    book.options.skin=id;hover=-1;drag=null;
    syncLink(true);view.set(state(),book.options);audio.configure(book.options,state());
    hud();save();audio.fx('click');$('live').textContent='已切换到'+Skins.active.name;
  }
  function settings() {
    const c=classic();
    const list=[['sound','游戏声音'],...(c?[]:[['music','背景配乐']]), [c?'classicDots':'dots','显示下一批落点'],['symbols','珠面加上辨色符号'],['reduce','减少动态效果']];
    const html=(c?'':'<button class="open-skins" data-act="skins"><span>更换皮肤</span><span>'+Skins.active.name+icon('next')+'</span></button>')+list.map(([k,name])=>'<button class="option" role="switch" aria-checked="'+book.options[k]+'" data-opt="'+k+'">'+name+'<i class="toggle"></i></button>').join('')+
      '<div class="storage"><button class="minor" data-act="backup">导出存档</button><button class="minor" data-act="restore">导入存档</button></div>'+
      '<p class="subtle">'+(stored?'游戏会自动保存在当前浏览器里。换电脑或移动游戏文件前，可以先导出存档。':'当前浏览器无法自动保存。关闭前请先导出存档，下次打开时导入。')+'</p>';
    dialog('settings','游戏设置',html,[['完成','close',true]]);
  }
  function toggle(opt) {
    const o=book.options;
    o[opt]=!o[opt];
    if(opt==='music'&&o.music)o.sound=true;
    audio.configure(o,state());
    if(o.sound)audio.unlock();
    $$('[data-opt]').forEach(el=>el.setAttribute('aria-checked',String(o[el.dataset.opt])));
    view.set(state(),o);hud();save();audio.fx('click');
  }
  async function full() {
    const d=document.documentElement;
    try {
      if(document.fullscreenElement||document.webkitFullscreenElement)
        await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (d.requestFullscreen||d.webkitRequestFullscreen).call(d);
    } catch {note('当前浏览器暂时无法全屏');}
  }
  function backup() {
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
    a.download='五子连珠存档-'+new Date().toISOString().slice(0,10)+'.json';
    a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('restore').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;e.target.value='';
    try {
      if(file.size>3000000)throw Error();
      pendingFile=loadBook(JSON.parse(await file.text()));
      dialog('import','导入存档','<p>导入后，会用文件中的棋局和纪录替换这里的进度。确定导入吗？</p>',[['取消','close'],['导入','apply',true]]);
    } catch {
      pendingFile=null;dialog('badFile','无法读取存档','<p>请使用游戏里「导出存档」保存的 JSON 文件。现有进度未变。</p>',[['返回设置','settings',true]]);
    }
  });
  function act(action) {
    if(view.busy)view.finish();
    if(action!=='close'&&action!=='backup'&&action!=='restore')close(false);
    if(!['sound','undo','hint','close'].includes(action))audio.fx('click');
    switch(action) {
      case 'close':close();break;
      case 'modern':if(classic())change(book.lastModern);else deselect();break;
      case 'classic':if(!classic())change('classic');else deselect();break;
      case 'restart':askRestart();break;
      case 'again':fresh();break;
      case 'hint':hint();break;
      case 'undo':undo();break;
      case 'map':mapDialog();break;
      case 'goal':goalDialog();break;
      case 'duel':duelDialog();break;
      case 'advance':enterLevel(state().level+1);break;
      case 'free':change(0);break;
      case 'sound':toggle('sound');break;
      case 'help':help();break;
      case 'magicHelp':magicHelp();break;
      case 'settings':settings();break;
      case 'skins':wardrobe();break;
      case 'full':full();break;
      case 'backup':backup();break;
      case 'restore':$('restore').click();break;
      case 'apply':
        if(pendingFile){book=pendingFile;pendingFile=null;setup();if(!modal)note('进度已恢复');}
        break;
    }
  }
  function focusTile(i,focusDOM=false) {
    tiles[focus].tabIndex=-1;focus=i;tiles[i].tabIndex=0;
    if(focusDOM)tiles[focus].focus({preventScroll:true});
  }
  function initAudio(){audio.unlock();}
  document.addEventListener('pointerdown',initAudio,true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(modal&&!$('overlay').contains(b))return;
    if(b.dataset.act)act(b.dataset.act);
    else if(b.dataset.level!==undefined) {
      const level=+b.dataset.level;close(false);
      if(level===book.active&&state().status==='play')return;
      enterLevel(level);
    } else if(b.dataset.look)dress(b.dataset.look);
    else if(b.dataset.opt)toggle(b.dataset.opt);
    else if(b.dataset.power)cast(+b.dataset.power);
    else if(b.dataset.pos!==undefined && e.detail===0)choose(+b.dataset.pos);
  });
  $('overlay').addEventListener('click',e=>{if(e.target===$('overlay'))close();});
  $$('[data-power]').forEach(b=>{
    b.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||modal)return;
      const n=+b.dataset.power,d=P.powers[n],tip=$('spellTip');
      tip.innerHTML='<b>'+d.name+' · '+n+' 点灵力</b>'+d.hint;tip.hidden=false;
    });
    b.addEventListener('pointerleave',()=>{$('spellTip').hidden=true;});
  });
  grid.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||modal||view.busy)return;
    const i=view.hit(e);if(i<0)return;
    e.preventDefault();focusTile(i);
    if(document.activeElement?.matches('#grid button'))document.activeElement.blur();
    drag={id:e.pointerId,from:i,x:e.clientX,y:e.clientY,moving:false};
    grid.setPointerCapture?.(e.pointerId);
  });
  grid.addEventListener('pointermove',e=>{
    if(view.busy||modal||!e.isPrimary)return;
    const i=view.hit(e);
    if(drag&&drag.id===e.pointerId&&!drag.moving && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>Math.max(6,view.size*.021)) {
      const origin=drag.from;
      drag.moving=true;
      if(power<2&&state().cells[origin]&&!state().frozen.includes(origin)&&origin!==selected)select(origin);
    }
    if(hover!==i){hover=i;updateInput();}
  });
  grid.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const i=view.hit(e),start=drag;drag=null;
    if(i>=0&&(!start.moving||start.from!==i || power>=2))choose(i);
    if(e.pointerType!=='mouse'){hover=-1;updateInput();}
  });
  grid.addEventListener('pointerleave',()=>{if(!drag&&hover!==-1){hover=-1;updateInput();}});
  grid.addEventListener('pointercancel',()=>{drag=null;hover=-1;updateInput();});
  grid.addEventListener('contextmenu',e=>{e.preventDefault();deselect();});
  document.addEventListener('keydown',e=>{
    audio.unlock();
    if(modal) {
      if(e.key==='Escape'){e.preventDefault();close();return;}
      if(e.key==='Tab') {
        const list=$$('#dialog button:enabled:not([hidden])');
        const i=list.indexOf(document.activeElement);
        if(i<0 || (!e.shiftKey&&i===list.length-1) || (e.shiftKey&&i===0)){
          e.preventDefault();list[e.shiftKey?list.length-1:0]?.focus();
        }
      }
      return;
    }
    if(e.key==='Escape'){deselect();return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z') {e.preventDefault();act('undo');return;}
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='F2'){e.preventDefault();act('restart');return;}
    if(e.key==='F1'||e.key==='?'){e.preventDefault();act('help');return;}
    if(e.key.toLowerCase()==='h'){e.preventDefault();act('hint');return;}
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const delta=directions[e.key];
    if(delta) {
      e.preventDefault();
      const i=P.index(P.x(focus)+delta[0],P.y(focus)+delta[1]);
      if(i>=0){focusTile(i,true);hover=i;updateInput();}
    } else if((e.key==='Enter'||e.key===' ')&&(!document.activeElement?.closest('button')||grid.contains(document.activeElement))) {
      e.preventDefault();if(!e.repeat){focusTile(focus,true);choose(focus);}
    }
  });
  let resizeFrame=0;
  function resize() {
    if(resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;view.layout();if(classic())Pillars.render();tools();});
  }
  window.addEventListener('resize',resize);
  // A completed action is saved synchronously. Closing an older tab must not
  // overwrite newer progress from another tab with a stale copy of the game.
  document.addEventListener('fullscreenchange',resize);
  document.addEventListener('webkitfullscreenchange',resize);
  window.addEventListener('hashchange',followLink);
  if(!followLink())setup(true);
  if(!stored&&!modal)note('浏览器未允许自动保存，可在设置中导出存档',4200);
})();
