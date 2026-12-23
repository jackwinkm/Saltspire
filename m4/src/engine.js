// Tidewright • separate local combat study. Simulation coordinates: 1600 by 900.
'use strict';
const W=1600,H=900,deck=626, PI=Math.PI,TAU=PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
 mix=(a,b,t)=>a+(b-a)*t, ease=t=>clamp(t)**2*(3-2*clamp(t)), sq=x=>x*x, sin=Math.sin,cos=Math.cos;
// Tidewright: crane crab attack cues, tuned for 60Hz.
var PLANS = [
  { lift: 90, wind: 150, impact: 181, open: 211, close: 347, end: 418, reach: 150, tilt: 0.24 },
  { lift: 70, wind: 140, impact: 176, open: 198, close: 318, end: 390, reach: 125, tilt: 0.19 },
  { lift: 100, wind: 168, impact: 200, open: 226, close: 350, end: 428, reach: 160, tilt: 0.34 }
];

function cue(round) {
  var i = Math.round(round-1) || 0;
  i = i < 0 ? 0 : i > 2 ? 2 : i;
  var p = PLANS[i];
  return {
    lift: p.lift,
    wind: p.wind,
    impact: p.impact,
    open: p.open,
    close: p.close,
    end: p.end,
    jumpStart: p.impact - 50,
    jumpEnd: p.impact - 50 + 30 + i,
    reach: p.reach,
    tilt: p.tilt
  };
}

function pressureGuard(f, round) {
  var c = cue(round);
  var t = Math.round(f);
  if (t < c.jumpStart || t > c.jumpEnd) return 0;
  return c.impact + 3 - t + 1;
}

const CLOCK={lift:90,wind:150,impact:181,open:211,close:357,end:418};
const srcHook=[220,469,440,418],hx=301,hy=19,hs=.95;
const sprite=(c,img,rect,x,y,w,h)=>c.drawImage(img,...rect,x,y,w,h);
function hookMask(img) {
 const can=document.createElement('canvas');can.width=440;can.height=418;
 const c=can.getContext('2d',{willReadFrequently:true});
 sprite(c,img,srcHook,0,0,440,418);const bytes=c.getImageData(0,0,440,418).data;
 const mask=new Uint8Array(440*418);
 for(let i=0;i<mask.length;i++)mask[i]=bytes[i*4+3]>150?1:0;
 return mask;
}
function inMetal(h,x,y){
 const dx=(x-h.x)/hs,dy=(y-h.y)/hs,s=sin(h.angle),c=cos(h.angle);
 const u=Math.floor(dx*c+dy*s+hx),v=Math.floor(-dx*s+dy*c+hy);
 return u>=0&&v>=0&&u<440&&v<418&&metal[v*440+u]===1;
}
function touches(h,x,y,r=0){
 // Test small discs in the local coordinate system of the actual hook sprite.
 if(inMetal(h,x,y))return true;
 for(let i=0;i<12;i++){let a=i*PI/6;if(inMetal(h,x+r*cos(a),y+r*sin(a)))return true}
 return false;
}
function burst(x,y,n,color,v,spray=false){
 for(let i=0;i<n;i++){
  const a=PI*(.08+.84*Math.random()),k=(.1+Math.random())*v;
  S.sparks.push({x,y,dx:cos(a)*k*(spray?1.8:1),dy:-sin(a)*k,life:13+Math.random()*25,max:38,r:1+Math.random()*(spray?6:4),color:i%4?color:'#fffae6',g:spray?.62:.38})
 }
}
function motion(f,target,round,death=0,clock=f) {
 const T=cue(round), sway=sin(clock*.046), lift=ease((f-T.close)/(T.end-T.close)),
 drawBack=ease((f-T.lift)/(T.wind-T.lift)), brace=ease((f-T.wind)/(T.jumpEnd-T.wind)),
 swing=ease((f-T.jumpEnd)/(T.impact-T.jumpEnd)), jam=ease((f-T.impact)/7)*(1-ease((f-T.impact-8)/24)),
 recover=ease((f-T.impact-3)/45),unload=ease((f-T.open)/19)*(1-ease((f-T.close)/26)),
 settle=sin((f-T.impact)*.23)*Math.exp(-Math.max(0,f-T.impact)/14)*(f>=T.impact+3?1:0);
 let x=676+sway*22,y=201+cos(clock*.038)*7,a=.038+sway*.068;
 let tx=clamp(target+T.reach,297,885);
 const poses=[[drawBack,800,104,-.215],[brace,848,80,-.34],[swing,tx,626-(T.tilt===.24?351.88:T.tilt===.19?358.06:340.33),T.tilt],[recover,738,172,.038],[lift,x,y,a]];
 for(const [t,xx,yy,aa] of poses){x=mix(x,xx,t);y=mix(y,yy,t);a=mix(a,aa,t)}
 const sink=ease(death/73);
 x+=settle*14+sway*recover*(1-lift)*12;
 a+=settle*.052+recover*(1-lift)*sin(clock*.06)*.054;
 y+=-jam*5+sink*76;
 const hook={x,y,angle:a};
 const reach=124-54*drawBack*(1-swing)-10*brace*(1-swing)+44*swing-60*recover+16*lift;
 const pulley={x:x+sin(a*1.32)*reach,y:y-cos(a*1.32)*reach};
 const body={x:1060+sin(clock*.029)*6-95*swing*(1-recover)+drawBack*(1-swing)*26-43*unload,y:286+sin(clock*.055)*5+25*jam-18*drawBack*(1-swing)+unload*14+sink*119};
 const core={x:body.x+246,y:body.y-69+unload*18,open:unload};
 return {hook,pulley,body,core,jam,unload,sink};
}
function step(){
 if(tap.Enter&&S.mode!=='play'){reset();return}
 if((tap.KeyP||tap.Escape)&&S.mode==='play')S.paused=!S.paused;
 if(S.paused)return;
 S.t++;
 S.flash=Math.max(0,S.flash-1);S.hit=Math.max(0,S.hit-1);S.shake=Math.max(0,S.shake-.75);
 S.sparks=S.sparks.filter(v=>{v.x+=v.dx;v.y+=v.dy;v.dy+=v.g;return --v.life>0});
 S.trail=S.trail.filter(v=>--v.life>0);
 if(S.mode!=='play'){
   if(S.mode==='won'){S.victory++;if(S.victory<76&&S.victory%12===0){
    let b=rig().body;burst(b.x+Math.random()*405,b.y+Math.random()*144,49,'#ffb24e',18);S.shake=7;sound('burst')
   }}else if(S.mode==='lost')S.fail++;else S.wheel+=.02;
   return
 }
 const p=S.p;let T=cue(S.round);
 S.frame++;S.f++;
 if(S.f>=T.end){S.f=0;S.round++;T=cue(S.round);S.lock=S.deflected=false;S.damage=0;S.jumped=false;S.charged=false}
 const f=S.f;
 S.stage=f<T.lift?'watch':f<T.wind?'windup':f<T.impact?'swing':f<T.open?'impact':f<T.close?'exposed':'reel';
 if(f===T.lift){S.target=p.x;note('wind')}
 if(f>T.lift&&f<T.wind&&f%9===0)sound('tick');
 if(f===T.jumpStart)note('warn');
 if(f===T.wind)note('sweep');
 if(f===T.impact){note('slam');S.shake=13;burst(S.target+15,deck,91,'#71edea',19,true);burst(S.target+20,deck-5,28,'#ffa525',13)}
 if(f===T.open)note('open');
 if(f===T.close)note('reel');
 S.spin=mix(S.spin,f<T.lift?.035:f<T.impact?.126:f<T.close?0:.04,.095);
 S.wheel+=S.spin;
 controls();
 const {hook,core}=rig();
 if(f>=T.wind&&f<=T.impact+2&&!S.damage&&!S.deflected){
  if(p.slash>=6&&touches(hook,p.x+126*p.face,p.y-78,34)){
   S.deflected=true;S.flash=6;note('parry');burst(p.x+126*p.face,p.y-78,43,'#96ffff',14);
  }
  if(f>T.jumpEnd&&!S.deflected&&!p.shield&&!p.dash&&[27,65,99].some((dy,i)=>touches(hook,p.x+(i===2?13:0)*p.face,p.y-dy,i===2?23:21)))stun()
 }
 if(S.mode!=='play')return;
 if(S.beam){
  const bolt=S.beam,dx=core.x-bolt.x,dy=core.y-bolt.y,d=Math.hypot(dx,dy);
  if(bolt.ok){
   if(d<=72){S.beam=null;strike()}
   else {bolt.x+=dx*72/d;bolt.y+=dy*72/d}
  }else {
   bolt.x+=bolt.dir*60;
   if(bolt.x>1050||bolt.x<0){burst(bolt.x,bolt.y,15,'#ffa94c',9);S.beam=null;sound('clang')}
  }
 }
}
'use strict';
function fresh(mode='ready'){
 return {mode,paused:false,t:0,frame:0,f:0,stage:'idle',hp:5,boss:3,round:1,damage:0,deflected:false,lock:false,target:248,
 hTime:0,flash:0,shake:0,hit:0,fail:0,victory:0,latch:0,charged:false,wheel:0,spin:.041,
 waveRound:1,waveF:0,waveHit:false,wave:{active:false,x:1010,height:0},
 p:{x:248,y:deck,vx:0,vy:0,face:1,ground:true,dash:0,spent:false,airJumps:0,shot:0,slash:0,cool:0,stun:0,shield:0,walk:0},
 beam:null,sparks:[],trail:[],events:[],jumped:false}
}
let S=fresh(),keys={},tap={},sound=()=>{};
let offshore=false,trial=false,hull=5,tally=0;
function note(name){S.events.push([S.frame,name]);sound(name)}
function reset(){S=fresh('play');S.hp=hull;note('start')}
function hurt(fromHook){
 if(S.mode!=='play')return;
 const p=S.p;
 if(fromHook)S.damage++;
 S.hit=15;S.shake=11;p.stun=16;S.hp--;note('hurt');
 burst(p.x,p.y-66,33,'#ff7744',13);
 if(S.hp<=0){S.hp=0;S.mode='lost';S.fail=0;note('lost')}
}
function stun(){hurt(true)}
function strike(){
 if(S.mode!=='play')return;
 S.lock=true;S.boss--;S.flash=14;S.shake=10;note('counter');
 const {core}=rig();burst(core.x,core.y,64,'#75fdf5',16);
 if(S.boss<=0){S.boss=0;S.mode='won';S.victory=0;note('won')}
}
function rig(){return motion(S.f,S.target,S.round,S.victory,S.t)}
function state(){
 const {hook,core}=rig(),p=S.p;
 return {mode:S.mode,paused:S.paused,frame:S.frame,phase:S.stage,localTick:S.f,cycle:S.round,hp:S.hp,bossHp:S.boss,
  player:{x:p.x,y:p.y,airborne:!p.ground,dash:p.dash},hook,core,
  coreOpen:S.stage==='exposed'&&!S.lock&&S.mode==='play'&&!S.paused,events:S.events.slice(-8)}
}
function waveStep(){
 const p=S.p;
 if(S.waveRound!==S.round||S.f<S.waveF){S.waveRound=S.round;S.waveHit=false}
 S.waveF=S.f;
 const active=offshore&&S.round>=2&&S.f>=46&&S.f<=94;
 S.wave.active=active;
 if(!active){S.wave.x=1010;S.wave.height=0;return}
 const x=1010-22*(S.f-46),height=S.round===2?55:118;
 S.wave.x=x;S.wave.height=height;
 if(!S.waveHit&&p.x+26>=x-18&&p.x-26<=x+96&&p.y>=deck-height){
  S.waveHit=true;hurt(false)
 }
}
function controls(){
 const p=S.p;
 if(p.shot>0)p.shot--;
 if(p.slash>0)p.slash--;
 if(p.cool>0)p.cool--;
 if(p.stun>0)p.stun--;
 if(p.shield>0)p.shield--;
 if(p.stun){waveStep();return}
 const dir=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 if(dir&&!p.dash)p.face=dir;
 if((tap.Space||tap.ArrowUp)&&p.ground){
  p.shield=pressureGuard(S.f,S.round);p.vy=-19.9;p.ground=false;p.airJumps=0;note('jump');
  burst(p.x,p.y,12,'#b4f9ff',5);S.jumped=true
 }else if(tap.Space&&!p.ground&&!p.dash&&p.airJumps<1){
  p.airJumps++;p.vy=-18.6;note('jump');burst(p.x,p.y,16,'#d8ffff',7)
 }
 if(tap.KeyK&&!p.ground&&!p.spent){p.dash=13;p.spent=true;note('dash')}
 if(p.dash){
  if(p.dash%2)S.trail.push({x:p.x,y:p.y,face:p.face,life:10});
  p.vx=16*p.face;p.dash--;p.vy=0
 }else{
  p.vx=p.vx*.73+dir*1.86;
  if(!p.ground)p.vy=Math.min(20,p.vy+.64)
 }
 p.x=clamp(p.x+p.vx,90,856);p.y+=p.vy;
 if(p.y>=deck){
  if(!p.ground){note('land');burst(p.x,p.y,13,'#b1eef9',6)}
  p.ground=true;p.vy=0;p.y=deck;p.spent=false;p.airJumps=0
 }
 if(p.ground)p.walk+=Math.abs(p.vx)*.033;
 if(tap.KeyJ&&!p.slash){p.slash=17;note('slash')}
 if(tap.KeyL&&!p.cool&&!S.beam){
  const ok=S.stage==='exposed'&&!S.lock&&p.face===1;
  p.shot=15;p.cool=20;
  S.beam={x:p.x+p.face*113,y:p.y-103,life:30,ok,dir:p.face};
  note('fire')
 }
 waveStep()
}
function tick(){step();tap={}}
function down(e){
 if(e&&e.preventDefault&&['Space','ArrowUp','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault();
 if(e&&!e.repeat){keys[e.code]=1;tap[e.code]=1}
}
function up(e){if(e)keys[e.code]=0}
function blurGame(){keys={};tap={};if(S.mode==='play')S.paused=true}
function beginBoss(practice,hp){
 expedition.blur();
 keys={};tap={};
 offshore=true;trial=!!practice;hull=hp;tally=0;
 reset()
}
function leaveBoss(){
 keys={};tap={};
 offshore=false;trial=false;hull=5;tally=0;
 S=fresh('ready');
 expedition.newGame()
}
function campaignBossHp(st){
 const foes=Array.isArray(st.foes)?st.foes:[];
 for(const foe of foes){
  if(!foe)continue;
  const type=typeof foe[0]==='string'?foe[0].toLowerCase():foe[0];
  if(type===9||(typeof type==='string'&&/boss|crane|crab|hook|tide/.test(type)))return Number(foe[1])||0
 }
 return 0
}
function journeyKey(e){
 if(!e)return;
 if(!offshore){
  if(e.code==='KeyB'&&!e.repeat&&expedition.state().mode==='start'){beginBoss(true,5);return}
  expedition.down(e);return
 }
 if(!e.repeat&&S.mode==='won'&&e.code==='Enter'){leaveBoss();return}
 if(!e.repeat&&S.mode==='lost'&&e.code==='KeyR'){leaveBoss();return}
 down(e)
}
function releaseKey(e){if(offshore)up(e);else expedition.up(e)}
function suspend(){blurGame();expedition.blur()}
function worldStep(){
 if(!offshore){
  expedition.tick();
  if(expedition.atGate()){
   const st=expedition.state();
   beginBoss(false,Number(st.max)||5)
  }
  return
 }
 if(S.mode==='won'&&tap.Enter){leaveBoss();return}
 if(S.mode==='lost'&&tap.KeyR){leaveBoss();return}
 const before=S.mode;
 tick();
 if(before!=='lost'&&S.mode==='lost')tally++
}
function statusNow(){
 const st=expedition.state();
 if(!offshore){
  return {...st,frame:st.elapsed,phase:st.name,paused:st.mode==='pause',cycle:st.room,
   localTick:Math.round(Number(st.x)||0),bossHp:campaignBossHp(st)}
 }
 const visited=Array.isArray(st.visited)?st.visited.slice():[];
 if(!visited.includes(9))visited.push(9);
 return {...state(),room:9,max:hull,visited,deaths:(Number(st.deaths)||0)+tally,challenge:trial}
}
