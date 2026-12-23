// Black-box keyboard checks for the narrative route and the wrong turn at Tidegate.
// The tests listen for drawn text but never edit player coordinates or inventory.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
process.chdir(path.resolve(__dirname,'../../..'))
const input=require('../../../reference/story-keys.json')
const read=f=>fs.readFileSync(f,'utf8')
const current=read('Saltspire.html'),archive=read('versions/v1.0/Saltspire.html')
const images=h=>h.slice(h.indexOf('Promise.all([')+12,h.indexOf('].map(src=>')+1)
assert.ok(images(current)===images(archive))
const logic=h=>h.slice(h.indexOf('// Tidewright • separate local combat study.'),h.indexOf('const metal=hookMask(mech);'))
const engine=read('m4/src/engine.js')
assert.ok(logic(archive).startsWith(engine)&&logic(current).startsWith(engine))
const action=h=>logic(h).split('function action(){')[1].split('function spawnFight')[0]
assert.ok(action(current)===action(archive))

function loadGame(html,imgs){
  let text=[]
  function canvas(w=480,h=270){
    const cv=createCanvas(w,h),ctx=cv.getContext('2d')
    const original=ctx.fillText.bind(ctx)
    ctx.fillText=(s,...rest)=>{text.push(String(s));original(s,...rest)}
    return cv
  }
  const run=new Function('document','can','imgs','window',
    'const c=can.getContext("2d"),[bg,mech,hero,...paintings]=imgs;'+logic(html)+
    '\nconst metal=hookMask(mech);return {step:worldStep,down:journeyKey,up:releaseKey,draw:worldPaint,state:statusNow,blur:suspend}')
  const g=run({createElement:()=>canvas()},canvas(1600,900),imgs,{})
  const key=(code,down=true)=>(down?g.down:g.up)({code,repeat:false,preventDefault(){}})
  const step=(n=1)=>{for(let j=0;j<n;j++)g.step()}
  const tap=k=>{key(k);step();key(k,false)}
  const view=()=>{text=[];g.draw();return text.join(' ').replace(/ +/g,' ')}
  const walk=target=>{
    const dir=target<g.state().x?-1:1,k=dir<0?'KeyA':'KeyD'
    key(k)
    for(let i=0;i<270&&(target-g.state().x)*dir>5;i++)step()
    key(k,false);step(15)
    assert(Math.abs(g.state().x-target)<5,'Walk to '+target)
  }
  return {key,step,tap,walk,view,state:g.state,blur:g.blur}
}
function replay(games,from,to,checks){
  let k=input.findIndex(([t])=>t>=from)
  for(let n=from;n<to;n++){
    while(input[k]?.[0]===n){
      const [,key,down]=input[k++]
      games.forEach(g=>g.key(key,down))
    }
    games.forEach(g=>g.step())
    if(games.length===2)assert.deepEqual(games[0].state(),games[1].state(),'State changed on tick '+n)
    checks(n+1,games[0])
  }
}
async function main(){
  const imgs=await Promise.all(JSON.parse(images(current)).map(s=>loadImage(Buffer.from(s.split(',')[1],'base64'))))
  const g=loadGame(current,imgs),v1=loadGame(archive,imgs)
  replay([g,v1],0,9703,(t,q)=>{
    if(t===20)assert.match(q.view(),/Go left to Copper Steps/)
    if(t===517)assert.match(q.view(),/Air dash unlocked/)
    if(t===770)assert.match(q.view(),/Go right to Broken Span/)
    if(t===970){
      const view=q.view()
      assert.match(view,/Cross to Moon Reef/)
      assert.doesNotMatch(view,/gold edge|in midair/)
    }
    if(t===1083){assert(q.state().ground);assert.doesNotMatch(q.view(),/gold edge/)}
    if(t===1458)assert.match(q.view(),/Double jump unlocked/)
    if(t===1820){
      const view=q.view()
      assert.match(view,/Reach the upper door/)
      assert.doesNotMatch(view,/tap again near the top/i)
    }
    if(t===3042){assert.doesNotMatch(q.view(),/tap again near the top/i);assert.equal(q.state().y,104)}
    if(t===5878)assert(q.state().dash&&q.state().jump&&q.state().room===5)
    if(t===6981)assert.match(q.view(),/Parry the hook/)
    if(t===9678)assert.equal(q.state().mode,'won')
    if(t===9697)assert(!q.state().dash&&!q.state().jump)
  })
  console.log('PASS: 9,703 matching ticks including respawn, victory and restart.')
  const q=loadGame(current,imgs)
  q.tap('Enter');q.step(20);q.tap('Space');q.step(45)
  assert.match(q.view(),/upper door needs double jump/)
  q.walk(440);q.tap('KeyE');q.step(20)
  assert.equal(q.state().room,2);assert(!q.state().dash)
  assert.match(q.view(),/Go left through Tidegate to Copper Steps.*Air dash required/)
  q.tap('KeyM');assert.match(q.view(),/Tidegate NEXT/);assert.match(q.view(),/Copper Steps/)
  q.tap('KeyM');q.tap('KeyP');assert.match(q.view(),/LOCKED.*LOCKED/);q.tap('KeyP')
  q.walk(130);q.key('KeyD');q.tap('Space');q.step(52);q.key('KeyD',false)
  assert(q.state().hp===4 && !q.state().dash);assert.match(q.view(),/Air dash required/)
  q.walk(24);q.tap('KeyE');q.step(20);assert.equal(q.state().room,0)
  q.walk(27)
  replay([q],124,1820,(t,v)=>{
    if(t===770)assert.match(v.view(),/Go right to Broken Span/)
    if(t===970)assert.doesNotMatch(v.view(),/gold edge|in midair/)
    if(t===1083)assert.doesNotMatch(v.view(),/gold edge/)
  })
  assert(q.state().jump&&q.state().dash&&q.state().room===0)
  q.blur();assert.match(q.view(),/Air dash.*Double jump/);assert.doesNotMatch(q.view(),/LOCKED/)
  q.tap('KeyP');q.tap('KeyM');assert.match(q.view(),/Chime Vault NEXT/)
  console.log('PASS: early bridge, fall, map, backtrack, pickups, crossing and controls.')
  const make=()=>loadGame(current,imgs)
  const at=t=>{const test=make();replay([test],0,t,()=>{});return test}
  for(const [t,key,pattern] of [[1083,'KeyA',/Cross to Moon Reef/],[1648,'KeyD',/Reach the middle ledge/],[3182,'KeyD',/Reach the middle ledge/]]){
    const test=at(t)
    test.key(key)
    for(let i=0;i<110&&(!test.state().ground||test.state().x>60);i++)test.step()
    test.key(key,false)
    test.step(3)
    assert(test.state().x<60&&test.state().ground&&test.state().hp>0)
    const view=test.view()
    assert.match(view,pattern)
    assert.doesNotMatch(view,/next peak|gold edge|No dash/)
  }
  for(const t of [1021,1588,3121]){
    const test=at(t),before=test.state()
    for(let i=0;i<2200&&test.state().mode==='play';i++)test.step()
    assert.equal(test.state().mode,'lost')
    test.tap('Enter')
    test.step(5)
    const after=test.state()
    assert.equal(after.room,0)
    assert(after.dash===before.dash&&after.jump===before.jump&&after.hp===before.max)
    assert.match(test.view(),before.jump?/Reach the upper door/:/Go right to Broken Span/)
  }
  for(const [t,x,expected] of [[138,21,/low step on the right/],[1196,436,/low step on the left/]]){
    const test=at(t)
    test.walk(x)
    assert.match(test.view(),expected)
  }
  for(const [t,x,room,y] of [[1196,20,2,216],[1536,13,3,51],[3056,19,0,216],[3320,20,4,63],[3850,17,5,216]]){
    const test=at(t)
    test.walk(x)
    test.tap('KeyE')
    test.step(5)
    assert.equal(test.state().room,room)
    assert(test.state().ground&&test.state().y===y)
  }
  console.log('PASS: restored hints after 3 falls, 3 checkpoint retries, 2 missed staircases, 5 return doors.')
  // Only keyboard events are sent. The checks read the text that Canvas draws.
  const fall=test=>{
    const hp=test.state().hp
    test.key('KeyD')
    for(let i=0;i<136;i++){
      test.step()
      if(i>14&&test.state().ground&&test.state().x<60)break
    }
    test.key('KeyD',false)
    test.step(4)
    const a=test.state()
    assert(a.hp<hp&&a.mode==='play'&&a.ground&&a.x<60)
  }
  const jump=(test,dash=false)=>{
    test.key('KeyD')
    for(let i=0;i<100;i++){
      if(i===0||(i===18&&!dash))test.tap('Space')
      else if(i===19&&dash)test.tap('KeyK')
      else test.step()
      if(i>2&&test.state().ground)break
    }
    test.key('KeyD',false)
  }
  const b=at(1021)
  assert.doesNotMatch(b.view(),/in midair|gold edge/)
  fall(b)
  assert.match(b.view(),/Press K in midair/)
  b.tap('KeyP')
  b.step(270)
  assert.match(b.view(),/Jump at the gold edge/)
  b.tap('KeyP')
  assert.match(b.view(),/Press K in midair/)
  b.walk(131)
  fall(b)
  assert.match(b.view(),/Hold D SPACE at the gold edge K near the top/)
  b.walk(133)
  jump(b,true)
  assert(b.state().ground&&b.state().x>=254)
  assert.doesNotMatch(b.view(),/gold edge|in midair/)
  for(const [start,mid,edge,y] of [[1588,1648,103,179],[3121,3182,133,158]]){
    const a=at(start)
    fall(a)
    assert.match(a.view(),/Save your dash/)
    a.walk(edge)
    fall(a)
    assert.match(a.view(),/SPACE at gold SPACE at the top No dash/)
    const c=at(mid)
    for(let attempt=1;attempt<=2;attempt++){
      fall(c)
      assert.doesNotMatch(c.view(),/next peak|Dash at the top|Save your dash/)
      c.walk(edge)
      jump(c)
      assert.equal(c.state().y,y)
      assert.match(c.view(),attempt===1?/Dash at the top of your second jump/:/K at the next peak/)
    }
  }
  const d=at(2996)
  d.tap('Space');d.step(43)
  assert.match(d.view(),/Jump again near the top/)
  d.tap('Space');d.step(43)
  assert.match(d.view(),/Release and tap again near the top/)
  d.tap('Space');d.step(17);d.tap('Space');d.step(36)
  assert.equal(d.state().y,104)
  assert.doesNotMatch(d.view(),/near the top/)
  const timed=at(20)
  timed.step(190)
  assert.doesNotMatch(timed.view(),/Use a door/)
  const picked=at(447)
  picked.step(239)
  assert.match(picked.view(),/Air dash unlocked/)
  picked.step()
  assert.doesNotMatch(picked.view(),/Air dash unlocked/)
  const trial=at(970)
  trial.tap('Space');trial.step(50)
  assert.doesNotMatch(trial.view(),/Press K in midair/)
  console.log('PASS: staged hints, pause timer, same-gap retries, high door, expiry and clearing on success.')
  require('./routes.cjs')(make)
}
main().catch(e=>{console.error(e);process.exitCode=1})
