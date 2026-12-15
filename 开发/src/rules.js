/* Five Pearls — deterministic 9×9 puzzle rules. No DOM, timers or storage here. */
const Pearls = (() => {
  'use strict';
  const N = 9, SIZE = N*N, WILD = 8, MAX_ENERGY = 5;
  const colors = ['空', '红', '蓝', '绿', '黄', '紫', '青', '粉', '彩虹'];
  const chapters = ['桃源月夜','霜枫夕照','雪中灯市','莲池晓雾'];
  const levels = [
    {name:'无尽棋局', type:'endless', target:0, colors:6, count:18, hint:'棋盘还有空位，就能继续挑战最高分。'},
    {name:'初见', type:'total', target:15, colors:5, count:23, par:10,
      hint:'同色珠横、竖或斜着连成五颗就能消除。'},
    {name:'采霞', type:'color', target:10, color:1, colors:5, count:22, par:14,
      hint:'消除红珠。用彩虹珠补齐红线，也算红珠。'},
    {name:'花信', type:'buds', buds:[12,25,47,60], target:4, colors:5, count:22, par:20,
      hint:'消除花苞所在格或周围八格的珠子，就能让花绽放。'},
    {name:'流金', type:'score', target:350, colors:6, count:23, par:23, wild:1,
      hint:'连续几步消除，得分会翻倍。彩虹珠可以代替任意颜色。'},
    {name:'归雁', type:'long', target:6, colors:5, count:20, par:12, wild:1,
      hint:'试着先摆两端，再补上中间的缺口，连成六颗或更多。'},
    {name:'丹枫', type:'buds', buds:[10,15,30,35,55,69], target:6, colors:6, count:24, par:29, wild:1,
      hint:'在花苞周围一格内消除。长线可以一次点亮好几朵。'},
    {name:'初雪', type:'ice', ice:[12,24,38,61,67], target:5, colors:5, count:24, par:19,
      hint:'冰珠暂时不能移动。在它周围一格内消除，或带它一起连线，即可融冰。'},
    {name:'双灯', type:'chain', target:2, colors:6, count:25, par:14, wild:1,
      hint:'连续两步消除。先布好两条线，再依次补齐。使用法术不会打断连消。'},
    {name:'凝霜', type:'ice', ice:[10,14,25,37,40,43,55,68,70], target:9, colors:6, count:27, par:33, wild:1,
      hint:'让九颗冰珠解冻。绽莲也能震碎附近的冰层。'},
    {name:'碧影', type:'color', color:3, target:16, colors:6, count:26, par:30, wild:1, ice:[21,41,63],
      hint:'收集绿珠。彩虹珠连入绿色的线也算绿珠。'},
    {name:'并蒂', type:'buds', buds:[9,14,25,29,48,61,65,70], target:8, colors:6, count:26, par:36, ice:[12,23,44,55,67],
      hint:'让八朵花绽放。冰珠也可以加入同色连线。'},
    {name:'满庭芳', type:'score', target:888, colors:7, count:28, par:42, ice:[14,24,46,65], wild:2,
      hint:'七色齐聚。六连、交叉消除和连续消除都能带来更多分数。'}
  ];
  const powers = [
    null,
    {name:'穿云', hint:'任选一颗珠子，移到任意空格。能跨过阻挡，也不会落新珠。', instruction:'选一颗珠子，再点任意空格'},
    {name:'幻彩', hint:'把一颗普通珠变成彩虹珠，能与任何颜色连线。', instruction:'点一颗珠子，把它变成彩虹珠'},
    {name:'绽莲', hint:'消除选中位置周围 3 × 3 格的所有珠子。', instruction:'点选中心，消除周围九格内的珠子'}
  ];
  const x = i => i % N, y = i => Math.floor(i / N);
  const index = (c,r) => c>=0 && c<N && r>=0 && r<N ? r*N+c : -1;
  const positions = Array.from({length:SIZE}, (_,i) => i);
  const axes = [[1,0],[0,1],[1,1],[1,-1]];
  const neighbors = positions.map(i => [[1,0],[0,1],[-1,0],[0,-1]].map(([a,b]) => index(x(i)+a, y(i)+b)).filter(p => p>=0));
  const area = positions.map(i => positions.filter(p => Math.max(Math.abs(x(i)-x(p)),Math.abs(y(i)-y(p))) <= 1));
  const rays = positions.map(i => axes.map(([a,b]) => [-1,1].map(sign => {
    const list=[];
    for (let k=1, p; (p=index(x(i)+a*k*sign, y(i)+b*k*sign))>=0; ++k) list.push(p);
    return list;
  })));
  const tracks = positions.flatMap(i => rays[i].filter(pair=>!pair[0].length && pair[1].length>=4).map(pair=>[i,...pair[1]]));
  const windows = size=>tracks.flatMap(row=>row.slice(0,Math.max(0,row.length-size+1)).map((_,i)=>row.slice(i,i+size)));
  const five=windows(5),six=windows(6);
  const lanes=positions.map(i=>five.filter(line=>line.includes(i)));
  const longLanes=positions.map(i=>six.filter(line=>line.includes(i)));
  const isInt = (v,min=0,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v>=min && v<=max;
  const validPos = v => isInt(v,0,SIZE-1);
  const modern = s => s.mode==='modern';
  const stage = s => levels[s.level];
  const nColors = s => modern(s) ? stage(s).colors : 7;
  const theme = s => s.level ? Math.floor((s.level-1)/3) : Math.floor(s.cleared/45)%4;
  function progress(s) {
    const d=stage(s);
    switch(d.type) {
      case 'score': return s.score;
      case 'color': return s.tally[d.color];
      case 'buds': return d.target - s.buds.length;
      case 'ice': return d.target - s.frozen.length;
      case 'long': return s.longest;
      case 'chain': return s.maxChain;
      default: return s.cleared;
    }
  }
  function objective(level) {
    const d=levels[level];
    switch(d.type) {
      case 'score': return '获得分数';
      case 'color': return '收集'+colors[d.color]+'珠';
      case 'buds': return '唤醒花朵';
      case 'ice': return '融化冰珠';
      case 'long': return '最长连线';
      case 'chain': return '连续消除';
      case 'total': return '消除彩珠';
      default: return '已消除';
    }
  }
  const goal = level => {
    const d=levels[level];
    return (level ? objective(level)+' '+d.target+({total:' 颗',score:' 分',color:' 颗',buds:' 朵',ice:' 颗',long:' 颗',chain:' 次'}[d.type]) : '挑战最高分');
  };
  const stars = s => s.status!=='won' ? 0 : s.moves<=stage(s).par ? 3 : s.moves<=stage(s).par*2 ? 2 : 1;
  function random(s,n) {
    let z = s.rng|0;
    z ^= z<<13; z ^= z>>>17; z ^= z<<5;
    s.rng = z>>>0;
    return Math.floor(n*(s.rng/4294967296));
  }
  const pick = (s,arr) => arr.splice(random(s,arr.length),1)[0];
  const empty = s => positions.filter(i=>!s.cells[i]);
  function drawColor(s) {
    if (modern(s) && stage(s).type==='color' && random(s,6)===0) return stage(s).color;
    return 1+random(s,nColors(s));
  }
  function forecast(s) {
    const available=empty(s);
    s.next=Array.from({length:Math.min(3,available.length)},()=>({pos:pick(s,available),color:drawColor(s)}));
    if (modern(s) && (s.level===0 || s.level>=4) && s.next.length && random(s,9)===0)
      s.next[random(s,s.next.length)].color=WILD;
  }
  // Inspect each maximal contiguous run once. A prism may be part of two
  // intersecting colours. A shared marble is only scored and removed once.
  function lines(cells) {
    const found=[],seen=new Set();
    for(const row of tracks) {
      const tones=new Set(row.map(p=>cells[p]).filter(c=>c && c!==WILD));
      tones.add(WILD);
      for (const c of tones) {
        let a=0;
        for(let b=0;b<=row.length;++b) {
          const current=cells[row[b]];
          if(current===c || current===WILD) continue;
          if(b-a>=5) {
            const ids=row.slice(a,b);
            const key=ids[0]+'-'+ids[ids.length-1];
            if(!seen.has(key) && (c===WILD || ids.some(i=>cells[i]===c))) {
              found.push({ids,color:c}); seen.add(key);
            }
          }
          a=b+1;
        }
      }
    }
    return found.filter(line => line.color!==WILD || !found.some(l=>l.color!==WILD && line.ids.every(i=>l.ids.includes(i))));
  }

  function create(mode,level=1,seed=Date.now(),welcome=false) {
    if (mode!=='modern') level=0;
    const d=levels[level];
    const s={mode,level,rng:(seed>>>0)||7654321,cells:Array(SIZE).fill(0),frozen:[...(d.ice||[])],
      buds:[...(d.buds||[])],next:[],moves:0,score:0,cleared:0,tally:Array(9).fill(0),
      longest:0,chain:0,maxChain:0,energy:mode==='modern'?3:0,status:'play'};
    if(!modern(s)) {
      const open=empty(s);
      for(let j=0;j<3;++j) s.cells[pick(s,open)]=drawColor(s);
    } else if(level===1 && welcome) {
      s.cells=[
        0,2,0,0,0,0,4,0,0,
        0,0,3,0,1,0,0,5,0,
        4,0,3,0,0,2,0,0,0,
        0,0,0,0,0,0,5,0,4,
        0,0,1,1,0,1,1,0,0,
        0,3,0,0,0,0,0,2,0,
        0,0,0,4,1,0,3,0,5,
        0,5,0,0,0,0,0,2,0,
        0,0,4,0,2,0,0,0,0
      ];
      s.next=[{pos:12,color:4},{pos:34,color:3},{pos:63,color:5}];
      return s;
    } else {
      // Seed one promising run, leaving room to approach it from another row.
      const c=d.color || drawColor(s);
      const low=level===1||level===2, len=low ? 4 : 3;
      const row=2+random(s,5), col=1+random(s,3), vertical=random(s,2);
      const base=(dx,dy)=>vertical?index(row+dy,col+dx):index(col+dx,row+dy);
      const gap=2;
      for (let i=0;i<=len;i++) if (i!==gap) s.cells[base(i,0)]=c;
      const free=base(gap,0), candidate=base(gap,row>4?-1:1);
      if(!s.frozen.includes(candidate))s.cells[candidate]=c;
      else s.cells[base(gap,row>4?1:-1)]=c;
      for(const i of s.frozen) if(!s.cells[i]) s.cells[i]=drawColor(s);
      const vacant=empty(s).filter(i=>i!==free);
      for(let w=0;w<(d.wild||0);w++) s.cells[pick(s,vacant)]=WILD;
      while(empty(s).length>SIZE-d.count) s.cells[pick(s,vacant)]=drawColor(s);
      // An opening clear must be earned by moving, never hidden in a new game.
      for(let pass=0;pass<30;pass++) {
        const run=lines(s.cells)[0]; if(!run)break;
        const p=run.ids.find(i=>s.cells[i]!==WILD);
        s.cells[p]=s.cells[p]%d.colors+1;
      }
    }
    forecast(s);
    return s;
  }

  function reachable(s,start) {
    const prev=new Int16Array(SIZE).fill(-1);
    if(!validPos(start) || !s.cells[start] || s.frozen.includes(start))return prev;
    const queue=[start]; prev[start]=start;
    for(let h=0;h<queue.length;++h) {
      for(const p of neighbors[queue[h]])if(!s.cells[p] && prev[p]===-1) {
        prev[p]=queue[h]; queue.push(p);
      }
    }
    return prev;
  }
  function pathTo(prev,end) {
    if(!validPos(end)||!prev||prev[end]<0)return [];
    const path=[end];
    while(prev[end]!==end) {end=prev[end];path.push(end);}
    return path.reverse();
  }
  function canMove(s) {
    return s.cells.some((c,i)=>c && !s.frozen.includes(i) && neighbors[i].some(p=>!s.cells[p]));
  }
  function copy(s) {
    return {...s,cells:s.cells.slice(),buds:s.buds.slice(),frozen:s.frozen.slice(),
      tally:s.tally.slice(),next:s.next.map(item=>({...item}))};
  }
  function resolve(s,events,source,lotusIds) {
    const runs=lotusIds ? [] : lines(s.cells);
    const ids=lotusIds || Array.from(new Set(runs.flatMap(line=>line.ids)));
    if(!ids.length)return false;
    const removed=ids.map(pos=>({pos,color:s.cells[pos]}));
    const around=new Set(ids.flatMap(i=>area[i]));
    const bloomed=s.buds.filter(i=>around.has(i)), thawed=s.frozen.filter(i=>around.has(i));
    s.buds=s.buds.filter(i=>!around.has(i));
    s.frozen=s.frozen.filter(i=>!around.has(i));
    for(const {pos,color} of removed) {
      s.cells[pos]=0;
      const as=stage(s).color;
      const credit=color===WILD && as && runs.some(r=>r.color===as && r.ids.includes(pos)) ? as : color;
      s.tally[credit]++; s.cleared++;
    }
    const length=Math.max(0,...runs.map(r=>r.ids.length));
    s.longest=Math.max(length,s.longest);
    let gain=ids.length*2;
    if(modern(s)) {
      if(source==='lotus') gain=ids.length*5;
      else {
        s.chain++;
        s.maxChain=Math.max(s.chain,s.maxChain);
        gain=(ids.length*10 + 20*(length-5) + (runs.length-1)*30) * Math.min(5,s.chain);
        const bonus=length>5||runs.length>1||s.chain>1;
        s.energy=Math.min(MAX_ENERGY,s.energy+1+(bonus?1:0));
        if(bonus && s.next.length && !s.next.some(it=>it.color===WILD))s.next[0].color=WILD;
      }
    }
    s.score+=gain;
    events.push({type:'clear',source,runs,removed,gain,bloomed,thawed,chain:s.chain});
    return true;
  }
  function topUp(s) {
    if(s.next.length<3) {
      const open=empty(s).filter(p=>!s.next.some(t=>t.pos===p));
      while (open.length && s.next.length<3) s.next.push({pos:pick(s,open),color:drawColor(s)});
    }
  }
  function spawn(s,events) {
    // Reserve every unchanged forecast before choosing a replacement for an
    // occupied preview square. The other previews therefore never drift.
    const reserved=new Set(s.next.map(t=>t.pos));
    const available=empty(s).filter(p=>!reserved.has(p));
    const items=[];
    for(const item of s.next) {
      const pos=s.cells[item.pos] ? pick(s,available) : item.pos;
      if(pos===undefined)continue;
      s.cells[pos]=item.color;
      items.push({pos,color:item.color});
    }
    events.push({type:'spawn',items});
    forecast(s);
    resolve(s,events,'spawn');
  }
  function play(input, {from,to,power=0}) {
    if(input.status!=='play')return {error:'done'};
    if(!validPos(to) || !isInt(power,0,3))return {error:'invalid'};
    if(power && (!modern(input) || input.energy<power))return {error:'energy'};
    const s=copy(input), events=[];
    s.energy-=power; s.moves++;
    if (power===3) {
      const ids=area[to].filter(p=>s.cells[p]);
      if (!ids.length)return {error:'emptyArea'};
      events.push({type:'lotus',to});
      resolve(s,events,'lotus',ids);
    } else {
      if(power===2) {
        if (!s.cells[to] || s.cells[to]===WILD)return {error:'ordinary'};
        if(s.frozen.includes(to))return {error:'frozen'};
        s.cells[to]=WILD;
        events.push({type:'prism',to});
      } else {
        if(!validPos(from)||!s.cells[from]||s.cells[to])return {error:'invalid'};
        if(s.frozen.includes(from))return {error:'frozen'};
        const path=power===1 ? [from,to] : pathTo(reachable(s,from),to);
        if(path.length<2)return {error:'blocked'};
        events.push({type:'move',from,to,path,flight:power===1,color:s.cells[from]});
        s.cells[to]=s.cells[from]; s.cells[from]=0;
      }
      if(!resolve(s,events,'move') && !power) { s.chain=0; spawn(s,events); }
      else {
        const shifted=s.next.find(item=>s.cells[item.pos]);
        if(shifted) shifted.pos=pick(s,empty(s).filter(p=>!s.next.some(t=>t.pos===p)));
      }
    }
    topUp(s);
    if (s.level && progress(s)>=stage(s).target) s.status='won';
    else {
      if(!s.cells.some(Boolean)) {
        if(!s.next.length)forecast(s);
        spawn(s,events);
      }
      if(!canMove(s))s.status='lost';
    }
    return {state:s,events};
  }

  // A two-ply search for the chain stage. Preserve the first four-in-a-row
  // until we can actually reach and close the second one after it disappears.
  function ready(s,list=five,firstOnly=false) {
    const found=[],paths=new Map(),seen=new Set();
    for(const line of list) {
      let colour=0,to=-1,good=true;
      for(const pos of line) {
        const v=s.cells[pos];
        if(!v){if(to!==-1){good=false;break;}to=pos;}
        else if(v!==WILD){if(colour && colour!==v){good=false;break;} colour=v;}
      }
      if(!good||to===-1)continue;
      for(const from of positions) {
        const c=s.cells[from];
        if(!c||(colour && c!==colour && c!==WILD)||line.includes(from)||s.frozen.includes(from))continue;
        if(!paths.has(from))paths.set(from,reachable(s,from));
        if(paths.get(from)[to]<0||seen.has(from*SIZE+to))continue;
        seen.add(from*SIZE+to);
        found.push({from,to,line,points:1000000});
        if(firstOnly)return found;
      }
    }
    return found;
  }
  // Score every reachable destination. The search favours a real clear first,
  // then open five-cell windows, and penalises dismantling existing groups.
  function hint(s, selected=-1) {
    if(s.status!=='play')return null;
    const desired=stage(s).color, target=[...s.buds,...s.frozen];
    const board=s.cells.slice(), plans=new Map(s.next.map(t=>[t.pos,t.color]));
    const hasSpace=empty(s).length>=20;
    const aimLong=stage(s).type==='long' && hasSpace;
    const aimPair=stage(s).type==='chain' && !s.chain && hasSpace;
    let keep=null;
    if(aimLong||aimPair) {
      const threats=ready(s,aimLong?six:five).filter(m=>selected<0||m.from===selected);
      if(aimLong&&threats.length)return threats[0];
      if(aimPair&&threats.length) {
        for(const m of threats) {
          const r=play(s,m);
          if(r.state.status==='won'||ready(r.state,five,true).length)return m;
        }
        keep=new Set([...threats[0].line,threats[0].from]);
      }
    }
    const value=[0,1,7,44,265,aimLong||keep?-4000:10000];
    const totals=Array(9).fill(0);for(const v of board)totals[v]++;
    const tones=Array.from({length:nColors(s)},(_,i)=>i+1);
    function rank(pos,c) {
      let points=0;
      for(const lane of lanes[pos]) {
        let n=0,blocked=false,risk=0;
        for(const p of lane) {
          const v=board[p];
          if(!v) {
            if(plans.has(p) && plans.get(p)!==c && plans.get(p)!==WILD)risk++;
          } else if(v===c || v===WILD) n++;
          else {blocked=true;break;}
        }
        if(blocked)continue;
        let w=value[n] / (1+risk*.7);
        if(c===desired) w*=1.5;
        if(n>=3 && target.length)w*=1+.55*target.filter(t=>lane.some(p=>area[t].includes(p))).length;
        if(keep && n<5 && lane.some(i=>keep.has(i)))w*=.14;
        points+=w;
      }
      if(aimLong) {
        for (const lane of longLanes[pos]) {
          let n=0,risk=0;
          for(const i of lane) {
            if(!board[i]){if(plans.has(i)&&plans.get(i)!==c&&plans.get(i)!==WILD)risk++;}
            else if(board[i]===c||board[i]===WILD)n++;
            else{n=0;break;}
          }
          points+=[0,1,14,189,1430,9100,100000][n]*(totals[c]+totals[WILD]>=6?1:.25)/(1+risk);
        }
      }
      return points;
    }
    let best=null;
    function score(pos,c) {return c===WILD ? Math.max(...tones.map(t=>rank(pos,t))) : rank(pos,c);}
    for(const from of positions) {
      if(!board[from] || s.frozen.includes(from) || (selected>=0 && selected!==from))continue;
      const prev=reachable(s,from), c=board[from], before=score(from,c);
      board[from]=0;
      for(const to of positions) {
        if(to===from || prev[to]<0)continue;
        board[to]=c;
        const points=score(to,c)-before*.8 -(keep&&(keep.has(from)||keep.has(to))?3000:0)- .01*(Math.abs(x(from)-x(to))+Math.abs(y(from)-y(to)));
        if(!best || points>best.points) best={from,to,points};
        board[to]=0;
      }
      board[from]=c;
    }
    return best;
  }
  function valid(s) {
    const nums=(a,min,max) => Array.isArray(a) && a.every(n=>isInt(n,min,max));
    if(!s || !['classic','modern'].includes(s.mode) || !isInt(s.level,0,levels.length-1) ||
      (!modern(s) && s.level!==0) || !isInt(s.rng,1,4294967295) ||
      !nums(s.cells,0,modern(s)?8:7) || s.cells.length!==SIZE ||
      !nums(s.tally,0) || s.tally.length!==9 || !nums(s.buds,0,SIZE-1) || !nums(s.frozen,0,SIZE-1) ||
      !nums([s.moves,s.score,s.cleared,s.chain,s.maxChain,s.longest],0) ||
      !isInt(s.energy,0,MAX_ENERGY) || (!modern(s) && s.energy!==0) ||
      !['play','won','lost'].includes(s.status) || !Array.isArray(s.next) || s.next.length>3)return false;
    const colour=c=>c<=nColors(s) || (modern(s)&&c===WILD);
    return s.cells.every(colour) && s.tally.reduce((a,b)=>a+b,0)===s.cleared &&
      s.buds.every(i=>stage(s).buds?.includes(i)) && s.frozen.every(i=>s.cells[i] && stage(s).ice?.includes(i)) &&
      [s.buds,s.frozen].every(arr=>arr.length===new Set(arr).size) &&
      s.next.every(t=>t && validPos(t.pos) && !s.cells[t.pos] && isInt(t.color,1,8) && colour(t.color)) &&
      new Set(s.next.map(t=>t.pos)).size===s.next.length && !lines(s.cells).length &&
      (s.status!=='won' || s.level>0 && progress(s)>=stage(s).target) &&
      (s.status!=='lost' || !canMove(s)) && (s.status!=='play' || (canMove(s) && s.next.length>0));
  }
  return {N,SIZE,MAX_ENERGY,WILD,colors,chapters,levels,powers,x,y,index,positions,neighbors,area,
    stage,theme,progress,objective,goal,stars,empty,lines,create,reachable,pathTo,canMove,play,hint,valid};
})();
if(typeof module!=='undefined' && module.exports)module.exports=Pearls;
