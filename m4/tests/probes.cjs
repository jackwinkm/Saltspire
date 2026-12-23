const fs=require("fs"),assert=require("assert").strict
const test=process.argv[2]||'isolated';
require('./load.cjs')(false,fs.readFileSync('m4/src/'+test+'.js','utf8')).then(g=>{
 let move={},p=code=>{g.down({code,preventDefault(){}});g.up({code})}
 for(let r=1;r<=3;r++){
  let cue=g.cue(r)
  for(let x of [90,160,248,360,480,600,720,856]){
   let errors=0,miss=0,hits=[],attempts=0
   for(let launch of [0,...Array.from({length:cue.jumpEnd-cue.jumpStart+1},(_,i)=>cue.jumpStart+i)]){
    g.reset();let s=g.info();s.p.x=x;s.round=r;s.boss=4-r
    for(let i=1;i<=cue.open;i++){
     if(i===launch)p('Space');
     g.tick()
    }
    if(launch===0){miss=s.hp===5?1:0;continue}
    if(s.hp<5){hits.push(launch);errors++}attempts++
   }
   move[r+'@'+x]={errors,attempts,unharmedWhileIdle:miss,hits}
  }
 }
 console.log('\x1b[1;36m SALTSPIRE    /    HOOK TIMING     +     '+test.toUpperCase()+'\x1b[0m')
 console.log(' Position       Swing 1    Swing 2    Swing 3      Hits     Idle')
 let sum=0,idle=0
 for(let x of [90,160,248,360,480,600,720,856]){
  const a=[1,2,3].map(r=>move[r+'@'+x]),bad=a.reduce((n,v)=>n+v.errors,0), safe=a.reduce((n,v)=>n+v.unharmedWhileIdle,0)
  console.log((bad?'\x1b[1;33m':'\x1b[1;32m')+' x = '+String(x).padEnd(11)+a.map(v=>String(v.errors).padStart(4)).join('       ')+String(bad).padStart(11)+' / 96     '+(3-safe)+'/3\x1b[0m')
  sum+=bad;idle+=3-safe
 }
 console.log('\n Damage during jump tests:',sum,'/ 768    Idle checks hit:',idle,'/ 24')
 console.log(' 720   /   First swing   /   Failing jumps:',move['1@720'].hits.join(' ')||'none')
 fs.writeFileSync('proof/positions-'+test+'.json',JSON.stringify(move,null,2))
})
