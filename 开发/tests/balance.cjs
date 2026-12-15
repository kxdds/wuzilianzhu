// Exercise real moves suggested by the hint engine, with no access to spells.
const P=require('../src/rules.js');
const iterations=+(process.argv[2]||50);
const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
for(let level=1;level<=12;level++){
  const samples=[],moves=[],delay=[],losses=[];
  for(let seed=1;seed<=iterations;++seed) {
    let s=P.create('modern',level,seed*869335847);
    for(let i=0;i<100&&s.status==='play';i++){
      const t=performance.now(),p=P.hint(s);delay.push(performance.now()-t);
      if(!p)throw Error(JSON.stringify(s));
      const result=P.play(s,p);
      if(!result.state || !P.valid(result.state))throw Error(JSON.stringify({level,seed,i,s,p,result}));
      s=result.state;
    }
    samples.push(s.status);
    if(s.status==='won')moves.push(s.moves);else losses.push(seed);
  }
  const quantile=arr=>arr.slice().sort((a,b)=>a-b)[Math.floor(.8*arr.length)];
  console.log(level, P.levels[level].name,'win', moves.length+'/'+iterations,'moves med/p80/max',median(moves),quantile(moves),Math.max(...moves),'hint ms',median(delay).toFixed(2),'loss seeds',losses.slice(0,6));
}
