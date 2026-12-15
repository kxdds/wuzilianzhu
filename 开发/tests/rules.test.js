const test=require('node:test');
const A=require('node:assert/strict');
const P=require('../src/rules.js');
const {index:at, WILD:W}=P;
function blank(level=-1) {
  const s=P.create(level<0?'classic':'modern',Math.max(0,level),17);
  s.cells.fill(0);
  s.frozen=[];
  s.next=[{pos:80,color:3},{pos:79,color:2},{pos:78,color:1}];
  return s;
}
const row=(s,ids,c=1)=>ids.forEach(i=>s.cells[i]=c);
test('orthogonal paths cannot slip through corners or wrap to another row',()=>{
  const s=blank();
  row(s,[8,7,17]);A.deepEqual(P.pathTo(P.reachable(s,8),9),[]);
  A.equal(P.play(s,{from:8,to:9}).error,'blocked');
  s.cells[17]=0;
  A.deepEqual(P.pathTo(P.reachable(s,8),15),[8,17,16,15]);
  A.deepEqual(P.pathTo(P.reachable(s,8),7),[]);
  A.equal(P.pathTo(P.reachable(s,8),9).length,10);
});
test('all four axes detect a length of five through nine, with corners and no wraps',()=>{
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])for(let n=4;n<=9;n++) {
    const a=blank(); const ids=Array.from({length:n},(_,i)=>at(dx*i,dy<0?8-i:i*dy));
    row(a,ids,3);
    A.deepEqual(P.lines(a.cells).map(l=>l.ids),n>=5?[ids]:[]);
  }
  const s=blank();row(s,[6,7,8,9,10,11,12]);A.deepEqual(P.lines(s.cells),[]);
});
test('crossing lines are removed simultaneously and the intersection is counted once',()=>{
  const s=blank();row(s,[38,39,41,42,22,31,49,58,28,0]);
  // A legal opening in one arm allows the central marble to enter.
  s.cells[40]=1;
  A.equal(P.lines(s.cells).length,2);
  const t=blank(0);row(t,[38,39,40,41,42],1);row(t,[22,31,49,58],2);t.cells[40]=4;t.cells[0]=3;
  const {state:r,events}=P.play(t,{to:40,power:2});
  A.equal(r.cleared,9);A.equal(r.tally[W],1);A.equal(r.score,120);
  A.equal(r.energy,3);A.equal(r.next[0].color,W);A.equal(events[1].runs.length,2);
  A.ok(P.valid(r));
});
test('a rainbow cannot join different colours into one run',()=>{
  const s=blank(0);row(s,[0,1]);row(s,[3,4],2);s.cells[2]=W;
  A.equal(P.lines(s.cells).length,0);
  row(s,[5,6],2);A.deepEqual(P.lines(s.cells),[{ids:[2,3,4,5,6],color:2}]);
  row(s,[2,3,4,5,6],W);A.equal(P.lines(s.cells).length,1);
});
test('a voluntary clear consumes no forecast and awards two points per classic marble',()=>{
  const s=blank();row(s,[0,1,3,4,11,50],6);
  const before=JSON.stringify(s);
  const {state,events}=P.play(s,{from:11,to:2});
  A.equal(state.score,10);A.equal(state.moves,1);A.equal(state.cleared,5);
  A.deepEqual(state.next,s.next);A.equal(state.cells[50],6);
  A.deepEqual(events.map(e=>e.type),['move','clear']);
  A.equal(JSON.stringify(s),before);A.ok(P.valid(state));
});
test('after clearing the entire board the three forecast marbles keep the game alive',()=>{
  const s=blank();row(s,[0,1,3,4,11],5);
  const {state}=P.play(s,{from:11,to:2});
  A.equal(P.empty(state).length,78);A.equal(state.status,'play');A.ok(P.valid(state));
});
test('a preview square remains playable, displacing only that new marble, deterministically',()=>{
  const s=blank();s.cells[70]=4;
  const a=P.play(s,{from:70,to:80}),b=P.play(s,{from:70,to:80});
  A.deepEqual(a,b);A.equal(a.state.cells[80],4);A.equal(a.state.cells[79],2);
  A.equal(a.state.cells[78],1);A.equal(a.events[1].items.length,3);A.ok(P.valid(a.state));
});
test('an automatic line on a filling board clears before defeat and restores the forecast',()=>{
  const s=blank();
  s.cells=s.cells.map((_,p)=>1+(P.x(p)+P.y(p)*2)%7);
  row(s,[72,73,74,75],6);
  s.cells[76]=0;s.cells[77]=4;s.next=[{pos:76,color:6}];
  s.cells[67]=6; // moving into the gap leaves just one insertion slot
  const {state,events}=P.play(s,{from:67,to:76});
  A.equal(state.status,'play');A.equal(state.next.length,3);A.ok(P.valid(state));
  // Force an actual auto clear by moving the non-red end away from a row of four.
  const t=blank();
  t.cells=t.cells.map((_,p)=>1+(P.x(p)+P.y(p)*2)%7);
  row(t,[72,73,74,75],6);t.cells[76]=4;t.cells[77]=0;t.next=[{pos:77,color:6}];
  const b=P.play(t,{from:76,to:77});
  A.deepEqual(b.events.map(e=>e.type),['move','spawn','clear']);
  A.equal(b.state.status,'play');A.equal(b.state.next.length,3);A.ok(P.valid(b.state));
});
test('a truly full board without a line ends exactly once',()=>{
  const s=blank();
  s.cells=s.cells.map((_,i)=>1+(P.x(i)+P.y(i)*2)%7);
  s.cells[0]=0;s.next=[{pos:0,color:5}];
  const {state}=P.play(s,{from:1,to:0});
  A.equal(state.status,'lost');A.equal(P.canMove(state),false);A.ok(P.valid(state));
  A.equal(P.play(state,{from:1,to:0}).error,'done');
});
test('flight crosses a blocked area, does not cause drops, and respects energy',()=>{
  const s=blank(0);row(s,[0,1,9],3);
  const r=P.play(s,{from:0,to:80,power:1});
  A.equal(r.state.energy,2);A.equal(r.state.cells[80],3);A.equal(r.events.length,1);A.ok(P.valid(r.state));
  A.equal(P.play(r.state,{to:0,power:3}).error,'energy');
  A.equal(P.play(blank(),{power:1,to:0,from:77}).error,'energy');
});
test('lotus has bounded edges, never recharges itself and wakes adjacent flowers',()=>{
  const s=blank(3);row(s,[1,2,3,4,5,12,13,14,15,21,23],4);s.cells[3]=2;
  const r=P.play(s,{to:13,power:3});
  A.equal(r.state.energy,0);A.equal(r.state.cells[1],4);A.equal(r.state.cells[13],0);
  A.equal(r.state.cleared,8);A.ok(!r.state.buds.includes(12));
  A.equal(P.area[0].length,4);A.equal(P.area[8].length,4);
  const empty=blank(3);empty.cells[78]=2;
  A.equal(P.play(empty,{to:0,power:3}).error,'emptyArea');
});
test('ice blocks selection until a neighbouring line thaws it',()=>{
  const s=blank(7);s.frozen=[12,24];row(s,[12,24],2);row(s,[0,1,3,4,11],1);
  A.equal(P.play(s,{from:12,to:13}).error,'frozen');
  A.equal(P.play(s,{to:12,power:2}).error,'frozen');
  const r=P.play(s,{from:11,to:2}).state;
  A.deepEqual(r.frozen,[24]);A.ok(P.valid(r));
});
test('chaining, long lines, colour credits, and winning conditions',()=>{
  const s=blank(8);row(s,[0,1,3,4,11],5);row(s,[45,46,48,49,50,56],2);
  const a=P.play(s,{from:11,to:2}).state;
  const b=P.play(a,{from:56,to:47}).state;
  A.equal(b.score,50+80*2);A.equal(b.maxChain,2);A.equal(b.longest,6);
  A.equal(b.status,'won');A.equal(P.stars(b),3);A.ok(P.valid(b));
  const t=blank(2);row(t,[0,1,3,4,11],1);t.cells[3]=W;
  A.equal(P.play(t,{from:11,to:2}).state.tally[1],5);
});
test('tutorial has an immediately accessible match and is solvable via hints',()=>{
  let s=P.create('modern',1,88,true);
  A.ok(P.valid(s));let n=0;
  while(s.status==='play'&&n++<30)s=P.play(s,P.hint(s)).state;
  A.equal(s.status,'won');A.ok(P.valid(s));
});
test('a broad range of seeded boards have legal openings with no pre-completed lines',()=>{
  for (let i=-1;i<=12;i++) for(let j=1;j<=100;j++) {
    const s=i<0 ? P.create('classic',0,j*71532345) : P.create('modern',i,j*71532345);
    A.ok(P.valid(s),i+' '+j);A.equal(s.next.length,3);
    A.equal(81-P.empty(s).length,i<0 ? 3 : P.levels[i].count);
  }
});
test('an invalid saved state is rejected',()=>{
  const s=P.create('classic');A.ok(P.valid(s));
  for (const patch of [{mode:4},{level:1},{cells:[]},{rng:0},{tally:[]},{next:[null]},{buds:'error'}, {score:NaN}, {frozen:[-1]}, {status:'won'}, {energy:1}, {status:'lost'}]) A.equal(P.valid({...s,...patch}),false);
});
