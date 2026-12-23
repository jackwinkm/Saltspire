// All coordinates in game space. The cable and the boom are pinned to the same joints as the physics hook.
const cyan='#80fff3',sun='#ffb348',white='#fff6dc',ink='#061326',red='#ff613f';
function line(x,y,u,v,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function arc(x,y,r,col,w,a=0,b=TAU){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
function glow(x,y,r,color,alpha=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
 rect(x-r,y-r,r*2,r*2,g);c.restore()
}
function txt(str,x,y,size,col=white,align='left',weight=800,font='Arial'){
 c.font=weight+' '+size+'px '+font+', sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y)
}
function shadow(x,y,rx,ry){
 c.save();c.translate(x,y);c.scale(rx,ry);
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#0c0c23eb');g.addColorStop(1,'#07082300');disc(0,0,1,g);c.restore()
}
function plate(x,y,w,h,fill,stroke){
 c.beginPath();c.moveTo(x+10,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-10);c.lineTo(x+w-10,y+h);c.lineTo(x,y+h);c.lineTo(x,y+10);c.closePath();
 c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
}
function rope(x,y,u,v,scale=1){
 line(x,y,u,v,23*scale,'#150f21');line(x,y,u,v,17*scale,'#544959');line(x-2,y,u-2,v,8*scale,'#c4ac92');
 let d=Math.hypot(v-y,u-x);for(let i=0;i<d;i+=12*scale){let a=mix(x,u,i/d),b=mix(y,v,i/d);line(a-7*scale,b+4*scale,a+6*scale,b-4*scale,3*scale,'#281e2e')}
}
function harbor(){
 c.drawImage(bg,0,0,W,H);
 // Sun flecks and distant salt mist.
 let t=S.t;for(let i=0;i<108;i++){
  let x=((i*332.7+t*.48)%1640)-20,y=543+50*sin(i*93)+sin(t*.044+i)*4;
  c.globalAlpha=.28+.22*sin(i+t*.067);rect(x,y,6+cos(i*5)*5,2,'#ffffda')
 }
 c.globalAlpha=1;
 for(let i=0;i<30;i++){let x=(i*937.23+t*.57)%1700-50,y=585-((i*109.71+t*.37)%520);
  c.globalAlpha=.4+.35*sin(t*.046+i);disc(x,y,1.2+i%3*.5,'#ffeda4')
 }c.globalAlpha=1;
}
function leg(x,y,fx,fy,side,width=1){
 let dx=(fx-x)*side,dy=fy-y;
 c.save();c.translate(x,y);c.scale(side,1);let d=Math.hypot(dx,dy),sy=Math.min(.59*width,d*.0025),sx=Math.sqrt(d*d-(145*sy)**2)/452;
 c.rotate(Math.atan2(dy,dx)-Math.atan2(145*sy,452*sx));c.scale(sx,sy);
 sprite(c,hero,[790,756,546,273],-71,-120,546,273);c.restore();
}
function surf(x,y,scale){
 c.save(); c.translate(x,y); c.scale(scale,scale);
 for(let i=0;i<85;i++){
  let a=(S.t*.018+i*.187)%1,side=i%2?-1:1,dist=side*(19+a*(39+i%13*9));
  let ht=(i%13*5.3+12)*Math.pow(sin(PI*a),.93);
  let v=(i%9)*.08,w=1+(i%6)*.85;
  c.globalAlpha=.85*sin(PI*a);
  line(dist,-ht,dist+side*(w+v*4),-ht+(a-.5)*8,w,i%4?'#75ecfb':'#f5ffff')
 }
 c.restore()
}
function shell(o){
 const {body:b,core:k,pulley:u,hook:h,sink}=o,t=S.t;
 let x=b.x,y=b.y,off=sink*26;
 shadow(x+220,deck+1,417,39);
 for(let i=0;i<3;i++)leg(x+100+i*127,y+202,x+[-117,70,508][i]+off,deck-1,i===0?-1:1,.77);
 // Ballast wheel with its own moment of inertia.
 const wheel=[1084,2,493,479],rad=189;
 const fan=()=>sprite(c,mech,wheel,-198,-185,391,380);
 c.save();c.translate(k.x,k.y);fan();c.save();c.beginPath();c.arc(0,0,129,0,TAU);c.clip();c.rotate(S.wheel);fan();c.restore();
 let exposed=S.stage==='exposed'&&!S.lock&&S.mode==='play';
 if(exposed){
   glow(0,0,152,'#00e6ec',.65);disc(0,0,26,white);
   for(let j=0;j<4;j++){let a=t*.035+j*PI/2;arc(0,0,58+5*cos(t*.13),white,6,a,a+1)}
   arc(0,0,81+((t*1.9)%38),cyan,2)
 }else if(S.mode!=='won')glow(0,0,51,'#0bfff8',.61);
 if(S.flash)glow(0,0,259,'#abffff',S.flash/14);c.restore();
 // Drain jets.
 for(let j=0;j<3;j++){
  let px=k.x-61+j*59,py=k.y+151+(j===1?10:0);
  for(let i=0;i<37;i++){
   let f=((i*23+t*2)%76)/76,tx=px+(j+1)*17*f+f*6*sin(t*.11+i*18),ty=py+f*42+180*f*f;
   line(tx,ty,tx+3,ty+13,3+i%5,i%3===0?'#c9ffff':'#31bcd1')
  }
 }
 surf(x+210,deck-8,1.32);surf(x+399,deck-11,.78);
 // Rotating articulated derrick, with telescoping hydraulic support.
 let px=x+74,py=y+115;
 line(u.x,u.y-34,x+238,y+62,9,ink);line(u.x,u.y-36,x+238,y+60,3,'#efd6ae');
 c.save();c.translate(u.x,u.y);c.rotate(Math.atan2(py-u.y,px-u.x)-Math.atan2(30,727));
 c.scale(Math.hypot(px-u.x,py-u.y)/728,.82);
 sprite(c,mech,[887,578,887,225],-102,-77,887,225);c.restore();
 for(let j of [-1,1]){
  let a=j*48;
  rope(u.x+j*21,u.y+8,h.x+a*cos(h.angle),h.y+a*sin(h.angle))
 }
 disc(u.x,u.y,14,ink);disc(u.x,u.y,9,'#ce7531');disc(u.x-2,u.y-2,4,'#ffc871');
 sprite(c,mech,[90,0,758,475],x,y,503,312);
 for(let i=0;i<2;i++)glow(x+79+93*i,y+200,50,'#ff6d0d',S.stage==='windup'?.94:.4+.14*sin(t*.08));
 for(let i=0;i<3;i++){
  let a=x+[269,378,466][i],b=y+[246,229,224][i];
  leg(a,b,x+[-12,183,610][i]+off,deck+2,i<2?-1:1,1.09)
 }
}
function hook(h){
 const {x,y,angle:a}=h;
 shadow(x-53,deck,208,20);
 c.save();c.translate(x,y);c.rotate(a);c.scale(hs,hs);
 sprite(c,mech,srcHook,-hx,-hy,440,418);
 if(S.stage==='windup'||S.stage==='swing'){
  glow(-265,201,93,'#ff4c0d',.57+.3*sin(S.t*.38));
  for(let i=-1;i<=1;i++)disc(i*45,50,7,'#fff6ab')
 }c.restore();
}
const poses=[[54,18,568,302,266,290],[782,18,593,301,276,287],[82,349,543,346,235,332],[772,402,642,227,310,217],[36,729,603,333,264,321]];
function diver(x,y,d,i,angle=0){
 const r=poses[i],a=.536;c.save();c.translate(x,y);c.scale(d*a,a);c.rotate(angle);sprite(c,hero,r.slice(0,4),-r[4],-r[5],r[2],r[3]);c.restore()
}
function player(){
 let p=S.p,x=p.x,y=p.y,d=p.face,t=S.t;shadow(x,deck+1,118-(deck-y)*.18,17);
 for(let v of S.trail){c.globalAlpha=v.life*.041;diver(v.x,v.y,v.face,3)}c.globalAlpha=1;
 let running=p.ground&&Math.abs(p.vx)>.4;
 let i=p.shot?4:p.dash?3:!p.ground?2:running&&sin(p.walk)>-.31?1:0;
 let tilt=p.stun?-.28:p.slash?-.54*sin((17-p.slash)*.19):running?.055:.015*sin(t*.076);
 if(S.mode==='lost')tilt=-ease(S.fail/46)*1.28;
 diver(x,y-(running?Math.abs(sin(p.walk))*14:0),d,i,tilt);
 if(p.shield>0&&!p.ground){
  arc(x,y-84,110,'#97fffd99',4,t*.14,t*.14+4.5);glow(x,y-84,115,'#068eb5',.27)
 }
 if(p.slash){c.save();c.translate(x,y-78);c.scale(d,1);arc(0,0,147,cyan,8,-1.35,1.14);arc(0,0,155,white,3,-1.25,.67);c.restore()}
 if(S.beam){
  let b=S.beam,k=rig().core,a=b.ok?Math.atan2(k.y-b.y,k.x-b.x):d===1?0:PI;
  line(b.x,b.y,b.x-135*cos(a),b.y-135*sin(a),14,'#09d7fc');line(b.x,b.y,b.x-97*cos(a),b.y-97*sin(a),6,white);
  glow(b.x,b.y,64,'#37d6ff');disc(b.x,b.y,12,white)
 }
}
function hud(){
 let f=S.f,T=typeof cue==='function'?cue(S.round):{...CLOCK,jumpStart:145,jumpEnd:147};
 const g=c.createLinearGradient(0,690,0,900);g.addColorStop(0,'#020b1900');g.addColorStop(.65,'#020813c7');g.addColorStop(1,'#020813ef');rect(0,690,W,210,g);
 plate(33,29,270+(hull-5)*34,74,'#071524ee','#a98658');
 let n=clamp(1-S.p.cool/20);
 disc(74,66,44,ink);disc(74,66,40,'#c78d4b');disc(74,66,35,'#311d19');disc(74,66,31,'#f9deb2');
 for(let j=0;j<11;j++){let a=PI*(.81+j*.138);line(74+cos(a)*21,66+sin(a)*21,74+cos(a)*27,66+sin(a)*27,3,j>8?'#bd341a':ink)}
 let a=PI*(.81+n*1.21);line(74,66,74+cos(a)*23,66+sin(a)*23,4,'#af220f');disc(74,66,5,ink);
 for(let j=0;j<hull;j++){
  let x=124+j*34;rect(x,42,26,48,'#997751');rect(x+2,45,22,42,ink);rect(x+5,37,16,6,'#f3b663');if(j<S.hp){
    rect(x+4,49,18,35,'#00b9cf');rect(x+6,49,14,6,cyan);rect(x+6,55,3,18,cyan);glow(x+12,65,25,'#04cde0',.24)
  }
 }
 plate(1270,28,298,66,'#061326ec','#a98658');
 txt('T I D E W R I G H T',1419,51,21,white,'center');
 for(let i=0;i<3;i++){let x=1288+i*89;rect(x,69,83,10,i<S.boss?'#fb7847':'#364256');if(i<S.boss)rect(x,69,83,3,'#ffd58d')}
 let title='',detail='',color=white;
 if(S.paused){title='PAUSED';detail='P   /   RESUME'}
 else if(S.mode==='ready'){title='TIDEWRIGHT';detail='ENTER   /   START THE FIGHT';color=sun}
 else if(S.mode==='won'){title='HARBOR CLEAR';detail='ENTER   /   RETURN TO TITLE';color=cyan}
 else if(S.mode==='lost'){title='DIVER DOWN';detail='ENTER   /   RETRY HARBOR       R   /   TITLE';color=sun}
 else{
  if(S.stage==='windup'||S.stage==='swing'){
   title=S.deflected?'PARRIED':S.damage?'DIRECT HIT':!S.p.ground&&S.p.spent?'AIR DASH':!S.p.ground?'K   /   AIR DASH':f<T.jumpStart?'GET READY':f<=T.jumpEnd?'SPACE   /   JUMP':'J   /   PARRY';
   color=f>=T.jumpStart&&f<=T.jumpEnd?cyan:'#ffc15d';detail=S.deflected||S.damage?'':!S.p.ground?'CLEAR THE HOOK':f<=T.jumpEnd?'JUMP ON THE BLUE FLASH':'DEFLECT THE HOOK'
  }
  else if(S.stage==='exposed'&&!S.lock){title=S.p.face>0?'L   /   FIRE AT THE CORE':'D   /   FACE THE CORE';color=cyan;detail=''}
  else if(S.lock){title='CORE HIT';detail=S.boss===1?'ONE MORE TO GO':'TWO MORE TO GO';color=cyan}
  else if(S.stage==='impact'){title=S.damage?'DIRECT HIT':S.deflected?'PARRIED':'CLEAR';color=S.damage?red:cyan;detail=''}
  else if(S.round>=2&&f<96){title=S.round===2?'LOW SURGE    /    JUMP':'HIGH SURGE    /    JUMP';color=S.round===2?cyan:sun;detail='SPACE TWICE   /   DOUBLE JUMP'}
  else {title='WATCH THE HOOK';detail='A  D   /   MOVE      ·      SPACE   /   JUMP      ·      P   /   PAUSE'}
 }
 const sz=S.mode==='ready'||S.mode==='won'?54:39;
 c.save();c.shadowColor='#030613';c.shadowBlur=10;c.shadowOffsetY=3;txt(title,800,775,sz,color,'center',900);c.restore();
 if(detail)txt(detail,800,837,22,white,'center',700);
 else if(S.mode==='play'&&!S.paused&&S.stage==='exposed'){
  rect(584,827,432,8,'#203145');rect(584,827,432*clamp((T.close-f)/(T.close-T.open)),8,cyan)
 }
}
function draw(){
 let o=rig(),t=S.t,shake=S.shake;
 c.save();c.translate(shake*sin(t*43),shake*cos(t*11));if(shake){c.translate(-13,-8);c.scale(1.017,1.018)}
 harbor();
 if(typeof cue==='function' && S.mode==='play' && S.f>=cue(S.round).jumpStart && S.f<=cue(S.round).jumpEnd){
   glow(S.p.x,deck-45,178,'#00dfff',.74);
   for(let j=0;j<2;j++){let x=S.p.x,y=deck-199-j*24;line(x-17,y+10,x,y-3,7,cyan);line(x,y-3,x+17,y+10,7,cyan)}
 }
 if(S.stage==='windup'||S.stage==='swing'){
   let x=S.target;let a=.49+.29*sin(t*.22);c.globalAlpha=a;rect(x-142,deck-5,284,14,'#ff3c10');glow(x,deck,143,'#ff4c05',a);c.globalAlpha=1
 }
 shell(o);hook(o.hook);seaFoam();player();
 for(let p of S.sparks){c.globalAlpha=clamp(p.life/10);line(p.x,p.y,p.x-p.dx,p.y-p.dy,p.r,p.color)}
 c.globalAlpha=1;
 if(S.hit)rect(0,0,W,H,'rgba(255,38,10,'+S.hit*.014+')');c.restore();hud()
}
