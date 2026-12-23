// Four keyboard-only clears from a fresh title screen. The alternate return
// skips The Spillway, and skipping Pearl Trench leaves the player at five HP.
// No recorded input, warps, health edits, inventory edits or enemy overrides.
const assert=require('node:assert/strict')

function quietGoal(g,goal){
  const view=g.view()
  assert.match(view,goal)
  assert.doesNotMatch(view,/at gold|No dash|next peak|Save your dash/)
}
function clear(g,pearl,back){
  const {key,tap,step,state}=g
  const describe=()=>JSON.stringify(state())
  function move(x){
    const sign=Math.sign(x-state().x),btn=sign===1?'KeyD':'KeyA'
    key(btn)
    for(let i=0;i<280&&(x-state().x)*sign>5;i++)step()
    key(btn,false)
    step(12)
  }
  function door(x,room){
    move(x)
    tap('KeyE')
    step(12)
    assert.equal(state().room,room,describe())
  }
  function jump(x,side,y,second=-1,dash=-1){
    move(x)
    if(side)key(side)
    for(let t=0;t<95;t++){
      if(t===0||t===second)tap('Space')
      else if(t===dash)tap('KeyK')
      else step()
      if(t>2&&state().ground)break
    }
    if(side)key(side,false)
    assert(state().ground&&state().y===y,describe())
    if(side)step(6)
  }
  function fire(){
    key('KeyL')
    for(let i=0;i<1400&&state().foes.length&&state().mode==='play';i++)step()
    key('KeyL',false)
    assert(!state().foes.length,describe())
  }
  tap('Enter')
  step(20)
  door(27,1)
  fire()
  jump(388,'KeyA',169)
  jump(316,'KeyA',125)
  jump(216,'KeyA',81)
  jump(118,'KeyA',47)
  move(45)
  step(5)
  assert(state().dash)
  door(442,0)
  door(441,2)
  jump(133,'KeyD',216,-1,19)
  assert(state().x>253)
  door(444,3)
  fire()
  jump(72,'KeyD',170)
  jump(170,'KeyD',124)
  jump(278,'KeyD',78)
  move(345)
  step(2)
  assert(state().jump)
  if(back){
    door(19,2)
    assert.match(g.view(),/Return left to Tidegate/)
    assert.doesNotMatch(g.view(),/Hold A.*next peak/)
    jump(273,'KeyA',216,18,33)
    assert(state().x<142)
    door(21,0)
  }else{
    jump(377,'KeyD',51)
    door(436,8)
    quietGoal(g,/Reach the middle ledge/)
    jump(105,'KeyD',179,18)
    quietGoal(g,/Reach the far ledge/)
    jump(230,'KeyD',137,18,33)
    door(442,0)
  }
  if(pearl){
    door(26,1)
    door(20,7)
    jump(385,'KeyA',117,18)
    jump(286,'KeyA',74,-1,18)
    jump(149,'KeyA',62,-1,18)
    move(44)
    step(3)
    assert.equal(state().max,7)
    door(440,1)
    door(443,0)
  }
  jump(233,'',104,18)
  tap('KeyE')
  step(13)
  assert.equal(state().room,4)
  quietGoal(g,/Reach the middle ledge/)
  jump(134,'KeyD',158,18)
  quietGoal(g,/Reach the far ledge/)
  jump(285,'KeyD',63,18,33)
  door(442,5)
  fire()
  door(445,6)
  fire()
  door(442,9)
  for(let i=0;i<1900&&state().mode==='play';i++){
    const a=state(),t=a.localTick
    if(a.cycle>1&&t===55)tap('Space')
    else if(t===[145,142,164][a.cycle-1])tap('Space')
    else if(a.coreOpen&&t===[235,224,243][a.cycle-1])tap('KeyL')
    else step()
  }
  step(160)
  const end=state()
  assert.equal(end.mode,'won',describe())
  assert.equal(end.max,pearl?7:5)
  assert.equal(end.visited.includes(7),pearl)
  assert.equal(end.visited.includes(8),!back)
  console.log('PASS: '+(pearl?'pearl':'no pearl')+', '+(back?'return via Broken Span':'Spillway')+
              ', rooms '+end.visited.join(' > ')+', '+end.hp+' HP at finish, '+end.deaths+' deaths.')
}
module.exports=make=>{for(const pearl of [false,true])for(const back of [false,true])clear(make(),pearl,back)}
