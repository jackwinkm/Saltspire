// Saltspire 1.1. Canvas-only guidance. Positions use the 480 x 270 campaign grid.
// Both game modes use the same lettering, keycaps and controls panel.
function guidePen(c) {
  const gold='#ffd083', mint='#85ffec', paper='#fff6e4', muted='#b8cddc', ink='#061324'
  function box(x,y,w,h,fill,stroke,cut=2) {
    c.beginPath()
    c.moveTo(x+cut,y);c.lineTo(x+w-cut,y);c.lineTo(x+w,y+cut);c.lineTo(x+w,y+h-cut)
    c.lineTo(x+w-cut,y+h);c.lineTo(x+cut,y+h);c.lineTo(x,y+h-cut);c.lineTo(x,y+cut);c.closePath()
    c.fillStyle=fill;c.fill()
    if(stroke){c.lineWidth=.6;c.strokeStyle=stroke;c.stroke()}
  }
  function line(x,y,u,v,color,w=.65) {
    c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function font(size,weight=700,family='Arial') {c.font=weight+' '+size+'px '+family}
  function label(str,x,y,size,col=paper,align='left',limit=460,weight=700,family='Arial'){
    font(size,weight,family);c.textBaseline='middle';c.textAlign=align;c.fillStyle=col
    c.fillText(str,x,y,limit)
  }
  function arrow(x,y,dx,dy,tint=gold,r=3.6){
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
    line(-r*1.35,0,r,0,tint,1.25);line(r,0,-.1*r,-r,tint,1.25);line(r,0,-.1*r,r,tint,1.25)
    c.restore()
  }
  function key(x,y,k,hot=false,w=0){
    font(8.1,800);w=w||Math.max(15,c.measureText(k).width+8)
    box(x,y-6.2,w,13.6,hot?'#bd8037':'#518285',null,2)
    box(x,y-6.2,w,12,hot?gold:mint,null,2)
    label(k,x+w/2,y+.05,8.1,ink,'center',w-3,800)
    return w
  }
  function plate() {
    c.fillStyle='#020b1bfa';c.fillRect(0,0,480,270)
    box(10,9,460,252,'#061225fa','#b5864f',7)
    box(13,12,454,246,'#07182bfd','#24405a',5)
    for(const x of [19,461])for(const y of [18,252])box(x-1,y-1,2,2,gold,null,.5)
    line(25,46,455,46,'#976e43')
    line(25,215,455,215,'#38556b')
  }
  return {gold,mint,paper,muted,ink,box,line,label,arrow,key,plate,font}
}

function drawControls(c,area,hasDash,hasJump,tip,harbor=false){
  c.save();c.setTransform(1600/480,0,0,900/270,0,0)
  const {gold,mint,paper,muted,box,line,label,key,plate}=guidePen(c)
  plate()
  label('Paused',27,30,17,gold,'left',94,700,'Georgia')
  label(area,104,31,10,paper,'left',216)
  key(378,30,'P');label('Resume',400,30,9.6)
  label('CONTROLS',28,61,9,mint)
  const actions=harbor?
    [['A  D','Move'],['SPACE','Jump'],['J','Parry the hook'],['L','Fire at the open core'],['P','Pause / resume']]:
    [['A  D','Move'],['SPACE','Jump'],['E','Use a door'],['J','Slash'],['L','Fire a pulse'],['M','Open / close map']]
  actions.forEach(([k,title],i)=>{
    const y=82+i*(harbor?27:23)
    key(28,y,k,false,43);label(title,80,y,10,paper,'left',130)
  })
  line(213,58,213,202,'#365167')
  label('ABILITIES',229,61,9,mint)
  function ability(y,active,name,k,where,how){
    box(228,y,225,60,'#0d243a',active?'#29716f':'#304b62',3)
    label(name,237,y+13,11.4,active?paper:muted)
    if(active)key(k==='K'?428:399,y+13,k,true)
    else label('LOCKED',443,y+13,8.2,gold,'right')
    const msg=active?how:where
    msg.forEach((s,i)=>label(s,237,y+32+13*i,9.3,muted,'left',208,600))
  }
  ability(73,hasDash,'Air dash','K',['Find the blue light at the top of','Copper Steps, west of Tidegate.'],
          ['Jump, then press K in midair.','Hold the direction you want to go.'])
  ability(141,hasJump,'Double jump','SPACE',['Cross Broken Span with an air dash.','Climb Moon Reef for the blue light.'],
          ['Release Space after the first jump.','Press it again near the top.'])
  label('TIP',28,235,8.6,gold)
  label(tip,58,235,10,paper,'left',395)
  c.restore()
}

function makeGuide(c,S,p){
  const {gold,mint,paper,muted,ink,box,line,label,arrow,key,plate,font}=guidePen(c)
  const names=['Tidegate','Copper Steps','Broken Span','Moon Reef','Chime Vault','Last Watch','Drowned Clock','Pearl Trench','The Spillway','Harbor']
  // Guidance runs on simulation ticks, with no writes to the campaign state.
  // Each jump has its own retry count, so missing a second gap cannot teach a
  // dash at the first one. A fresh voyage gets a fresh S.seen set.
  const misses=new Map(),taught=new Set()
  let voyage,previousRoom=-1,ledge=0,previousFeet=0,attempt=false
  let lesson='',lessonTime=0,helpTime=0,skill=''
  const target=()=>S.r+'/'+ledge
  const retries=()=>misses.get(target())||0
  function teach(id,duration=180){
    if(taught.has(id))return
    taught.add(id)
    lesson=id
    lessonTime=duration
  }
  function landing(feet){
    switch(S.r){
      case 0:return +(feet===126)
      case 1:return Math.max(0,[238,191,147,103,69].indexOf(feet))
      case 2:return +(p.x+p.w>=266)
      case 3:return Math.max(0,[238,192,146,100,73].indexOf(feet))
      case 4:return feet===85?2:feet===180?1:0
      case 7:return feet===84?3:feet===96?2:feet===139?1:0
      case 8:return feet===159?2:feet===201?1:0
      default:return 0
    }
  }
  function hasGoal(){
    switch(S.r){
      case 0:return S.dj&&!ledge
      case 1:return !S.dash&&ledge<4
      case 2:return S.dash&&!S.dj&&!ledge
      case 3:return !S.dj&&ledge<3
      case 4:case 8:return ledge<2
      case 7:return !S.pearl&&ledge<3
      default:return false
    }
  }
  function arrived(next,missed){
    if(next>ledge)misses.delete(target())
    else if(missed&&hasGoal())misses.set(target(),Math.min(2,retries()+1))
    ledge=next
    attempt=false
    // Start the countdown only on the launch ledge, including after a retry.
    helpTime=hasGoal()&&retries()?(retries()===1?240:420):0
    if(helpTime)lessonTime=0
  }
  function observe(){
    if(voyage!==S.seen){
      voyage=S.seen
      previousRoom=-1
      skill=lesson=''
      lessonTime=helpTime=0
      misses.clear()
      taught.clear()
    }
    if(S.mode==='lost'){
      if(previousRoom!==-1&&p.y>270)arrived(0,true)
      previousRoom=-1
      return
    }
    if(S.mode!=='play')return
    if(lessonTime)lessonTime--
    if(helpTime)helpTime--
    const feet=p.y+p.h
    if(previousRoom!==S.r){
      previousRoom=S.r
      if(lesson!=='dash'&&lesson!=='jump')lessonTime=0
      ledge=landing(feet)
      arrived(ledge,false)
      if(S.r===0)teach('move')
      if(S.r===1)teach('combat')
    }else{
      // A fall returns to the floor before the grounded flag is set. An
      // enemy hit alone, a pause, or standing still never counts as a miss.
      const fell=previousFeet>270&&feet===238&&p.vy===0
      if(fell)arrived(0,true)
      else if(p.g){
        const next=landing(feet)
        if(next!==ledge||attempt)arrived(next,attempt)
      }else if(!attempt&&p.vy<-5){
        const underDoor=S.r===0&&p.x>160&&p.x<306
        if(underDoor&&!S.dj)teach('locked')
        // Jumping in place by the entrance is not a bridge attempt.
        attempt=S.r===0?underDoor:S.r===2?p.x>=96:true
      }
    }
    previousFeet=feet
    const nextSkill=S.dj?'jump':S.dash?'dash':''
    if(skill!==nextSkill){
      skill=nextSkill
      helpTime=0
      teach(skill,240)
    }
  }
  // A route starts at the current room. It reveals only the useful part of the map.
  function route(){
    switch(S.r){
      case 0: return !S.dash?[0,1]:!S.dj?[0,2,3]:[0,4]
      case 1: return !S.dash?[1]:!S.dj?[1,0,2,3]:[1,0,4]
      case 2: return !S.dash?[2,0,1]:!S.dj?[2,3]:[2,0,4]
      case 3: return !S.dj?[3]:[3,8,0]
      case 4: return [4,5]
      case 5: return S.cleared.has(5)?[5,6]:[5]
      case 6: return S.cleared.has(6)?[6,9]:[6]
      case 7: return S.pearl?[7,1,0]:[7]
      case 8: return [8,0,4]
    }
  }
  function task(){
    switch(S.r){
      case 0:
        if(!S.dash)return 'Go left to Copper Steps'
        if(!S.dj)return 'Go right to Broken Span'
        if(ledge)return Math.abs(p.x+6-239)<=19?'Press E to enter Chime Vault':'Move to the door in the center'
        return 'Reach the upper door'
      case 1:
        if(S.dash)return 'Go right to Tidegate'
        return !ledge&&p.x<300?'Return to the low step on the right':'Climb left to the blue light'
      case 2:
        if(!S.dash)return 'Go left through Tidegate to Copper Steps'
        if(S.dj)return 'Return left to Tidegate'
        return ledge?'Enter Moon Reef on the right':'Cross to Moon Reef'
      case 3:
        if(S.dj)return 'Take the top right door to The Spillway'
        return !ledge&&p.x>183?'Return to the low step on the left':'Climb to the blue light'
      case 4: case 8:
        if(ledge===0)return 'Reach the middle ledge'
        if(ledge===1)return 'Reach the far ledge'
        return S.r===4?'Enter Last Watch on the right':'Take the right door back to Tidegate'
      case 5: return S.cleared.has(5)?'Go right to the Drowned Clock':'Defeat the guards to open the door'
      case 6: return S.cleared.has(6)?'Enter the harbor on the right':'Defeat the Clockmaker'
      case 7: return S.pearl?'Go right to Copper Steps':'Find the pearl'
    }
  }
  function labelTip(){
    if(S.r===2&&!S.dash)return 'Air dash required. Go left through Tidegate, then left again.'
    if(S.r===2&&!S.dj&&!ledge)return 'Jump at the gold edge. Tap K at the top. Use J if the flier gets close.'
    if(S.r===2&&S.dj&&ledge)return 'Go left. Double jump from the edge, then dash at the second peak.'
    if(S.r===0&&!S.dj)return 'The high door needs double jump. '+(S.dash?'Go right.':'Look for air dash on the left.')
    if(S.r===0&&S.dj&&!ledge)return 'Stand under the high door. Tap Space again near the top.'
    if(S.r===8||S.r===4){
      if(ledge===0)return 'Double jump from gold. Land in the middle without dashing.'
      if(ledge===1)return 'Jump again at the top. Wait for the next peak before you dash.'
    }
    if(S.r===7&&!S.pearl)return ledge?'Jump left, then press K near the top.':'Double jump onto the lowest ledge. Save your dash.'
    if((S.r===1&&!S.dash)||(S.r===3&&!S.dj))return 'Jump onto the lowest step. Jump from each edge to the next step.'
    if(S.r===1&&S.dj&&!S.pearl)return 'Right to Tidegate. The left door leads to two optional hearts.'
    if((S.r===5||S.r===6)&&!S.cleared.has(S.r))return 'Face the enemy. Hold L to keep firing. Tap J to slash up close.'
    return task()
  }
  function map(){
    c.save();plate()
    const path=route()
    const pos=[[150,133],[58,133],[241,133],[332,133],[150,78],[241,78],[332,78],[58,187],[332,187],[423,78]]
    label('Tidal Archive',27,30,16,gold,'left',143,700,'Georgia')
    label('ROOMS   '+S.seen.size+' / 10',189,30,9,muted)
    key(370,30,'M');label('Close map',392,30,9.5)
    const showShortcut=S.seen.has(8)||path.includes(8)
    const pairs=[[1,0],[0,2],[2,3],[0,4],[4,5],[5,6],[6,9],[1,7],[3,8]]
    for(const [a,b] of pairs){
      const active=path.some((n,i)=>n===a&&path[i+1]===b||n===b&&path[i+1]===a)
      const col=active?mint:S.seen.has(a)&&S.seen.has(b)?'#7197ab':'#34516a'
      const [x,y]=pos[a],[u,v]=pos[b]
      line(x,y,u,v,col,active?1.75:1)
      if(active&&x!==u){
        const d=path.indexOf(a)<path.indexOf(b)?1:-1
        arrow((x+u)/2,y,d,0,mint,3.3)
      }else if(active)arrow(x,(y+v)/2,0,path.indexOf(a)<path.indexOf(b)?v-y:y-v,mint,3.4)
    }
    if(showShortcut){
      const tint=path.includes(8)?mint:'#7394a8'
      line(332,187,150,187,tint,1.1);line(150,187,150,145,tint,1.1)
      arrow(150,158,0,-1,tint)
      label('One way',230,178,8,tint,'center')
    }
    for(let j=0;j<pos.length;j++){
      const [x,y]=pos[j],here=j===S.r,active=path.includes(j),side=j===7&&S.dj
      const known=S.seen.has(j)||active||side
      const border=here?gold:active?mint:known?'#57829e':'#33536b'
      const flag=here||j===path[1]
      const height=flag?32:23
      box(x-40,y-height/2,80,height,here?'#503820':active?'#0b393d':'#0a1d30',border,3)
      label(known?names[j]:'?',x,y+(flag?5:0),9,flag?paper:active?mint:known?paper:'#63819c','center',74)
      if(flag)label(here?'YOU':'NEXT',x,y-7,7.6,here?gold:mint,'center')
    }
    if(S.dj&&!S.pearl&&S.r!==7)label('Optional pearl',58,206,7.5,muted,'center')
    label(task(),240,235,11,mint,'center',412)
    c.restore()
  }
  // Format one contextual line in the strip beneath the walkable platforms.
  function strip(value,hot=''){
    const size=9.7,parts=value.split(/(\[[^\]]+\])/).filter(Boolean)
    const spans=parts.map(part=>{
      const isKey=part[0]==='[',s=isKey?part.slice(1,-1):part
      font(isKey?8.1:size,isKey?800:700)
      return {s,isKey,w:isKey?Math.max(15,c.measureText(s).width+8):c.measureText(s).width}
    })
    const width=spans.reduce((sum,item)=>sum+item.w,0)
    c.save()
    const ticks=helpTime||lessonTime
    if(ticks>0&&!(S.r===7&&S.pearl))c.globalAlpha*=Math.min(1,ticks/16)
    c.translate(240,255);c.scale(Math.min(1,436/width),1)
    let x=-width/2
    box(x-11,-11,width+22,22,'#041327f7','#557a84',3)
    // A two-jump instruction has two Space keycaps. Light only the current one.
    const keys=spans.map(part=>part.isKey?part.s:null)
    const selected=hot==='SPACE'&&!p.g?keys.lastIndexOf(hot):keys.indexOf(hot)
    for(const [i,{s,isKey,w}] of spans.entries()){
      if(isKey)key(x,0,s,i===selected,w)
      else label(s,x,.2,size,paper)
      x+=w
    }
    c.restore()
  }
  function bridge(){
    if(!S.dash){
      box(141,172,126,20,'#11192df5','#e6a55a',3)
      c.beginPath();c.arc(154,181,3.3,Math.PI,2*Math.PI);c.strokeStyle=gold;c.lineWidth=1.4;c.stroke()
      box(149.5,181,9,6,gold,null,1)
      label('Air dash required',165,182.5,10.8,gold)
      return
    }
    if(p.g){
      if(!S.dj&&!ledge)mark(142,238,-1)
      if(S.dj&&ledge)mark(266,238,1)
    }
  }
  function mark(edge,y,side){
    const x=edge+(side===1?0:-16)
    line(x,y-1,x+16,y-1,'#382318',4)
    line(x,y-1,x+16,y-1,'#ffdc67',2.4)
    if(Math.abs(p.x+6-x-8)>25){
      const h=y-16+Math.sin(S.elapsed*4)*1.4
      for(const dy of [0,5]){
        line(x+4,h+dy,x+8,h+dy+3,gold,1.6)
        line(x+8,h+dy+3,x+12,h+dy,gold,1.6)
      }
    }
  }
  function jumpKey(ready,dash,dir='D'){
    if(p.g)return ready?'SPACE':dir
    if(!p.air&&p.vy>=-1.9&&p.vy<=1.3)return 'SPACE'
    if(dash&&p.air&&!p.used&&p.vy>=-1.3&&p.vy<2.5)return 'K'
    return ''
  }
  function crossing(full){
    const [edge,y]=S.r===8?(ledge?[252,201]:[120,238]):(ledge?[305,180]:[150,238])
    if(p.g)mark(edge,y,-1)
    if(!helpTime)return
    if(!full){
      if(!ledge)strip('Double jump to the middle. Save your dash.')
      else strip('Dash at the top of your second jump.')
      return
    }
    const hot=jumpKey(p.x+6>=edge-16,ledge===1)
    if(!ledge){
      if(p.air&&p.x+6>=(S.r===8?207:238))strip('Release [D] to land in the middle.')
      else strip('Hold [D]    [SPACE] at gold    [SPACE] at the top    No dash',hot)
    }else{
      strip('Hold [D]    [SPACE] at gold    [SPACE] at the top    [K] at the next peak',hot)
    }
  }
  function stairs(left){
    if(!ledge){
      if(left&&p.x<300)strip('Move right with [D] to the lowest step.','D')
      else if(!left&&p.x>183)strip('Move left with [A] to the lowest step.','A')
      else if(p.g&&((left&&p.x>=300&&p.x<=388)||(!left&&p.x>=81&&p.x<=183)))strip('Jump straight up with [SPACE] onto the first step.','SPACE')
      else strip(left?'Move left with [A]    Jump up the steps with [SPACE]':'Move right with [D]    Jump up the steps with [SPACE]')
      return
    }
    const [edge,y]=left?[[310,191],[212,147],[112,103]][ledge-1]:[[183,192],[291,146]][ledge-1]
    if(p.g)mark(edge,y,left?1:-1)
    const dir=left?'A':'D'
    const ready=left?p.x+6<=edge+16:p.x+6>=edge-16
    strip('Hold ['+dir+']    Jump with [SPACE] at the gold edge',p.g&&ready?'SPACE':dir)
  }
  function hints(sign,remaining){
    if(S.r===2)bridge()
    if(remaining>0&&S.r===7&&S.pearl){strip(sign);return}
    const full=retries()>=2
    if((S.r===4||S.r===8)&&ledge<2)crossing(full)
    if(helpTime&&hasGoal()){
      if(S.r===2){
        if(!full)strip('Press [K] in midair to dash.','K')
        else {
          const hot=p.g&&p.x>=123?'SPACE':!p.g&&!p.used&&p.vy>=-.8&&p.vy<4.5?'K':'D'
          strip('Hold [D]    [SPACE] at the gold edge    [K] near the top',hot)
        }
      }else if(S.r===0){
        if(!full)strip('Jump again near the top.')
        else if(p.g&&Math.abs(p.x+6-239)>19){
          const dir=p.x+6<239?'D':'A'
          strip('Move ['+dir+'] under the door. Jump with [SPACE] and tap again near the top.',dir)
        }else strip('Jump with [SPACE]    Release and tap again near the top',jumpKey(true,false))
      }else if(S.r===1||S.r===3){
        if(!full)strip(ledge?'Jump from the edge of the step.':'Jump up onto the lowest step.')
        else stairs(S.r===1)
      }else if(S.r===7){
        if(!full)strip(ledge?'Dash left at the top of your jump.':'Double jump onto the lowest ledge.')
        else if(!ledge&&p.x<275)strip('Move right with [D] to get under the lowest ledge.','D')
        else if(!ledge&&p.x<=368)strip('Jump straight up. Tap [SPACE] again near the top.',jumpKey(true,false))
        else if(!ledge)strip('Hold [A]    Jump with [SPACE]    Jump again at the top. No dash.')
        else strip('Hold [A]    [SPACE] at the left edge    [K] at the top')
      }
      return
    }
    if(!lessonTime)return
    switch(lesson){
      case 'move':strip('[A] [D] Move    [SPACE] Jump    [E] Use a door');break
      case 'combat':strip('[J] Slash    Hold [L] to fire');break
      case 'locked':
        if(p.x>125&&p.x<344)strip('The upper door needs double jump. Come back later.')
        break
      case 'dash':strip('Air dash unlocked!    Jump, then press [K] in the air.','K');break
      case 'jump':strip('Double jump unlocked!    Tap [SPACE] again near the top.','SPACE');break
    }
  }
  function hud(sign,remaining){
    c.save()
    label(names[S.r],240,10.5,11.2,paper,'center')
    label(task(),240,23.5,9.1,mint,'center',278)
    label('M  MAP     P  CONTROLS',471,10.8,7.7,paper,'right',92)
    const badges=S.dj?'K  DASH    2× JUMP':S.dash?'K  AIR DASH':''
    label(badges,471,23.5,8.1,gold,'right',90)
    if(S.mode==='play')hints(sign,remaining)
    c.restore()
  }
  return {observe,hud,map,pause:()=>drawControls(c,names[S.r],!!S.dash,!!S.dj,labelTip())}
}
