const G = require('../game.js');
const {T, PW, PH} = G;
function reach(L) {
  const key = p => Math.round(p.x/8)+','+Math.round(p.y/8);
  const s = G.newPlayer(...L.start); s.ground = true;
  const q=[s], seen=new Set([key(s)]), got=new Set(); let exit=false;
  const dead = p => G.onSpikes(L,p) || L.hazards.some(h=>!h.on && G.hazardHit(h,p));
  const add = p => { const k=key(p); if(!seen.has(k)){seen.add(k); q.push(p);} };
  const touch = p => {
    L.crystals.forEach((c,i)=>{ if(p.x<(c.x+.8)*T && p.x+PW>(c.x+.2)*T && p.y<(c.y+.9)*T && p.y+PH>(c.y+.1)*T) got.add(i); });
    if (G.inPortal(p,L.exit)) exit=true;
  };
  const moves=[[-1,0,0,8],[1,0,0,8],[-1,1,0,999],[1,1,0,999],[0,1,0,999],[-1,1,20,999],[1,1,20,999],[-1,1,40,999],[1,1,40,999],[-1,1,0,25],[1,1,0,25],[-1,0,0,60],[1,0,0,60]];
  for (let n=0;n<q.length && n<20000;n++) {
    for (const [dir,jump,delay,hold] of moves) {
      const p = {...q[n]}; let lock = L.portals.some(o=>G.inPortal(p,o.a)||G.inPortal(p,o.b));
      for (let f=0; f<200; f++) {
        const move = f>=delay && f<delay+hold;
        G.stepPlayer(L,p,{left:move&&dir<0,right:move&&dir>0,jump:!!jump,jumpPressed:!!jump&&f===0},1/120);
        if (dead(p)) break;
        touch(p);
        let tp=null; for (const o of L.portals) for (const [a,b] of [[o.a,o.b],[o.b,o.a]]) if (G.inPortal(p,a)) tp=b;
        if (!tp) lock=false; else if (!lock) { const np=G.newPlayer(...tp); np.ground=true; add(np); break; }
        if (p.ground && f>= (jump?5:Math.min(hold,8)-1)) { add(p); break; }
      }
    }
  }
  return {spots:q, got, exit};
}
let allOk = true;
for (let i=0;i<G.LEVELS.length;i++) {
  const L = G.loadLevel(i); G.updateOptics(L);
  const startSolved = L.receivers.length && L.receivers.every(r=>L.lit.has(r.id));
  let ok=false, msg=''; const crystals=new Set(); const steps=[];
  for (let stage=0;stage<5;stage++) {
    const r = reach(L); r.got.forEach(c=>{crystals.add(c); L.crystals[c].got=true;});
    if (r.exit && G.exitReady(L)) { ok=true; break; }
    const mv = L.mirrors.concat(L.splitters);
    const near = s => r.spots.some(p=>G.inRange(p,{x:s[0],y:s[1]}));
    const usable = mv.filter(o => (o.rail||[[o.x,o.y]]).some(near));
    const opts = usable.map(o => { const out=[]; for (const s of (o.rail||[[o.x,o.y]])) if (near(s)) for(let k=0;k<8;k++) out.push([s,k]); return out; });
    const score = () => L.lit.size*10 + L.doors.filter(d=>d.open).length;
    let best=score(), bestCfg=null; const total = opts.reduce((a,o)=>a*o.length,1);
    for (let n=0;n<total;n++) {
      let m=n; usable.forEach((o,j)=>{ const [s,k]=opts[j][m%opts[j].length]; m=Math.floor(m/opts[j].length); o.x=s[0];o.y=s[1];o.k=k; });
      L.doors.forEach(d=>d.open=false); G.updateOptics(L);
      if (score()>best) { best=score(); bestCfg=usable.map(o=>[o.x,o.y,o.k]); if (L.lit.size===L.receivers.length) break; }
    }
    if (!bestCfg) { msg=`stuck: lit [${[...L.lit]}] exit ${r.exit} usable ${usable.length}/${mv.length}`; break; }
    usable.forEach((o,j)=>{ [o.x,o.y,o.k]=bestCfg[j]; }); L.doors.forEach(d=>d.open=false); G.updateOptics(L);
    steps.push([...L.lit].join(''));
  }
  reach(L).got.forEach(c=>crystals.add(c));
  const missing = L.crystals.map((c,j)=>crystals.has(j)?null:[c.x,c.y]).filter(Boolean);
  const good = ok && !startSolved && !missing.length; allOk = allOk && good;
  console.log(i+1, L.name, good?'PASS':'FAIL', 'stages', steps.join('>'), missing.length?'missing '+JSON.stringify(missing):'', startSolved?'START SOLVED':'', msg);
}
console.log(allOk?'ALL PASS':'FAILURES');
