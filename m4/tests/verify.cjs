const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const load = require('./load.cjs');
process.chdir(path.resolve(__dirname, '../..'));
fs.mkdirSync('proof', {recursive:true});
const readJSON = f => JSON.parse(fs.readFileSync(f,'utf8'));
function run(name, version) {
  const output = execFileSync(process.execPath, [path.join(__dirname, name+'.cjs'),version], {encoding:'utf8'});
  console.log(output);
  return output;
}
async function verify(version, expectedHits, targetGap) {
  const outputFile = 'proof/positions-'+version+'.json';
  run('probes',version);
  const data=readJSON(outputFile);
  if (version !== 'timing') assert.deepEqual(data,readJSON('reference/positions-'+version+'.json'));
  assert.equal(Object.keys(data).length,24);
  let total=0, hits=0, idle=0;
  for(const x of [90,160,248,360,480,600,720,856]) {
    for(let swing=1;swing<=3;swing++) {
      const p=data[swing+'@'+x];
      assert.equal(p.attempts,30+swing);
      assert.equal(p.hits.length,p.errors);
      assert.equal(p.unharmedWhileIdle,0);
      total+=p.attempts; hits+=p.errors; idle++;
    }
  }
  assert.equal(total,768);
  assert.equal(hits,expectedHits);
  assert.equal(idle,24);
  const game=await load(false,fs.readFileSync('m4/src/'+version+'.js','utf8'));
  game.reset(); const s=game.info(); s.p.x=720;
  let firstDamage=null;
  for(let i=1;i<=game.cue(1).open;i++){
    if(i===156) {game.down({code:'Space',preventDefault(){}});game.up({code:'Space'});}
    game.tick();
    if(s.hp<5 && firstDamage===null)firstDamage=i;
  }
  assert.equal(firstDamage,version==='buggy'?150:null);
  if(version!=='buggy') assert(s.events.some(([t,k])=>k==='jump' && t===156));
  if(targetGap) {
    const gaps=Array.from(run('drop',version).matchAll(/Clearance at impact ([-.0-9]+) px/g),m=>Number(m[1]));
    assert.equal(gaps.length,3);
    gaps.forEach((g,i)=>assert(Math.abs(g-targetGap[i])<0.01, 'Unexpected clearance '+g));
  }
  return {build:version,attempts:total,hits,stationaryHits:idle,firstDamageAt720:firstDamage};
}
(async()=>{
  const summary=[];
  summary.push(await verify('buggy',115,null));
  summary.push(await verify('timing',0,[25.12,18.94,36.67]));
  summary.push(await verify('engine',0,[0,0,0]));
  console.log('PASS',JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1;});
