function makeVoyage(surface,ctx,bus,atlas){
const cv=document.createElement('canvas');cv.width=1600;cv.height=900;const output=surface.getContext('2d');let gate=false;const handlers={};const addEventListener=(n,f)=>handlers[n]=f;const cv2=cv,X=cv2.getContext('2d'),W=480,H=270;
X.scale(1600/480,900/270);
const p={x:203,y:216,vx:0,vy:0,w:12,h:22};
p.g=0;p.f=1;p.d=0;p.used=0;p.air=0; // grounded, facing, dash frames left, air dash used, air jump used
const k={},tap={},S={r:0,dash:0,dj:0}; // keys held, keys pressed since last tick, room + skills
addEventListener('keydown',e=>{if(!e.repeat){k[e.code]=1;tap[e.code]=1}if(e.code=='Space')e.preventDefault()});
addEventListener('keyup',e=>k[e.code]=0);
addEventListener('blur',()=>{for(const c in k)k[c]=0;if(S.mode==="play")S.mode="pause"});
// Original procedural pixel scenery. Backdrops render once for each new room.
function makeCoast(c) {
const palettes=[
 ['16223f','885782','fca65c','ffedaf','624767','322748','16192d','ff8031','9cece5'],
 ['0b1531','2c5775','82c9c7','ffefb4','305373','203154','10112c','fb9b4b','76ffff'],
 ['261632','8f3e4c','ed704c','ffe299','73303c','462235','1d172f','ff9266','fff0a9'],
 ['061123','0d4660','169f91','d4efb9','145664','10314b','0e152a','f38166','66fde1'],
 ['18102b','4e367f','b682ae','fadbbd','4e3766','292044','111127','ea817d','c8baff'],
 ['1b223a','4f7494','d6e2da','fffcdd','58758b','364859','161f39','ff7f52','bcffef'],
 ['1b0f22','623051','cf734f','ffe89c','6e3744','3c2038','180f24','ff712d','feefa5']
].map(p=>p.map(h=>'#'+h))
let cx=c,seed=9,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),floor=Math.floor, sin=Math.sin,cos=Math.cos,pi=Math.PI;
function r(x,y,w,h,f){cx.fillStyle=f;cx.fillRect(floor(x),floor(y),Math.ceil(w),Math.ceil(h))}
function line(x1,y1,x2,y2,f,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x2),Math.abs(y1-y2))));for(let i=0;i<=n;i++)r(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,w,w,f)}
function circle(x,y,d,f){for(let i=-d;i<=d;i++){let h=Math.round(Math.sqrt(d*d-i*i));r(x-h,y+i,2*h+1,1,f)}}
function ring(x,y,d,f,w=1){for(let i=0;i<d*9;i++)r(x+d*cos(i*.7/d),y+d*sin(i*.7/d),w,w,f)}
function glow(x,y,radius,color,intensity=1){let a=cx.globalAlpha;cx.globalAlpha*=intensity;let shade=cx.createRadialGradient(x,y,0,x,y,radius);shade.addColorStop(0,color);shade.addColorStop(1,color+'00');r(x-radius,y-radius,radius*2,radius*2,shade);cx.globalAlpha=a}
let id,P,canvas,mid,sea=202;
function tower(x,y,w,h,f,strength=0){
 let roof=Math.floor(w*.96)
 r(x,y,w,h,f);r(x-2,y,w+4,2,f)
 for(let i=0;i<roof;i++){let g=1+floor((w+5)*i*i/(2*roof*roof));r(x+w/2-g,y-roof+i,2*g,1,f)}
 r(x+w/2,y-roof-9,1,11,f);r(x+w/2-1,y-roof-3,3,2,f);
 if(w>=10){
 r(x+w-3,y+3,2,h-4,'#000b232e')
 for(let j=6;j<h-5;j+=10)for(let k=3;k<w-3;k+=5){
 r(x+k,y+j,2,5,'#0b102855')
 if(rand()<strength){r(x+k,y+j,2,3,P[3]);glow(x+k,y+j,7,P[7],.32)}
 }
 for(let j=15;j<h;j+=27){r(x-2,y+j,w+4,2,f);r(x-1,y+j,w+2,1,'#efffff16')}
 }}
function gear(x,y,r0,t,f){
 for(let i=0;i<16;i++){let a=t+i*pi/8;
 line(x+cos(a)*r0*.86,y+sin(a)*r0*.86,x+cos(a)*r0*1.02,y+sin(a)*r0*1.02,f,Math.max(2,floor(r0*.12)));
 if(!(i%2))line(x,y,x+cos(a)*r0*.9,y+sin(a)*r0*.9,f,3)}
 ring(x,y,r0*.87,f,3);ring(x,y,r0*.74,f,1);circle(x,y,Math.max(2,Math.floor(r0*.19)),f);circle(x,y,2,P[7])
}
function backdrop(i){
 id=i;seed=2177+502*i;P=palettes[i%7]
 canvas=document.createElement('canvas');canvas.width=498;canvas.height=270;cx=canvas.getContext('2d')
 let g=cx.createLinearGradient(0,0,0,sea);g.addColorStop(0,P[0]);g.addColorStop(.48,P[1]);g.addColorStop(.85,P[2]);g.addColorStop(1,P[3]);r(0,0,498,270,g)
 for(let k=0;k<350;k++){let x=rand()*498,y=rand()*120;r(x,y,1,1,'#ffefc781');if(k%40===0)glow(x,y,4,P[3],.24)}
 const mx=[330,138,362,250,125,345,249][i%7],my=[91,79,89,85,100,72,101][i%7]
 glow(mx,my,102,P[2],.65);glow(mx,my,57,P[3],.6);circle(mx,my,i==6?56:25,P[3])
 if(i==6){circle(mx-2,my-3,53,'#381c35');ring(mx,my,62,P[3]+'8f')}
 if(i==4)circle(mx+10,my-8,23,P[1])
 for(let k=0;k<72;k++){
 let x=rand()*570-60,y=49+rand()*121,f=k%2?'#fef0db35':P[4]+'4f'
 for(let j=0;j<7;j++){let h=rand()*9;r(x+rand()*35,y-h,rand()*63,h+1,f)}
 }
 for(let layer=0;layer<2;layer++){
 let f=P[4+layer],alpha=layer?.88:.55;cx.globalAlpha=alpha;
 for(let x=0;x<500;x++){
 let y=137+23*layer+sin(x/53+layer)*14+sin(x/14+1.7*layer)*5+sin(x/7)*2+rand()*3
 r(x,y,1,205-y,f)
 if(rand()<.056){let w=4+rand()*9,h=rand()*27;tower(x,y-h,w,h+4,f,.13)}
 }
 cx.globalAlpha=1}
 for(let x=0;x<512;x+=43){
 r(x,142,44,5,P[5]);r(x,139,44,1,P[5]);r(x,144,6,60,P[5]);r(x-1,174,9,2,P[5])
 line(x+1,147,x+24,161,P[5],2);line(x+24,161,x+42,147,P[5],2)
 for(let k=0;k<12;k++)r(x+k*4,139,1,4,P[5])
 }
 let bx=[144,336,100,319,377,122,249][i%7]
 if(i===0||i===6){for(let s of [-1,1]){tower(bx+s*49-9,107,17,80,P[5],.33);tower(bx+s*31-10,86,19,92,P[5],.6)}
 tower(bx-18,64,37,128,P[5],.78)
 r(bx-25,65,51,9,P[5]);for(let j=0;j<5;j++){r(bx-20+j*9,68,4,5,P[7]);r(bx-20+j*9,68,4,3,P[3])}
 glow(bx,93,58,P[7],.35);circle(bx,95,20,P[6]);circle(bx,95,17,P[7]);circle(bx,95,15,P[3]);ring(bx,95,13,P[5]);
 for(let j=0;j<12;j++){let a=pi*j/6;line(bx+cos(a)*10,95+sin(a)*10,bx+cos(a)*13,95+sin(a)*13,P[6])}
 line(bx,95,bx+8,88,P[6],2);line(bx,95,bx-8,92,P[6]);circle(bx,95,2,P[6]);
 for(let j=0;j<5;j++){let x=bx+j*7-14; r(x,120,3,17,P[2]);r(x,120,3,9,P[3])}
 }
 for(let x of [4,462]){tower(x,87,30,136,P[6],.36);r(x+18,78,4,130,P[6]);for(let j=0;j<9;j++){let u=x+rand()*42-5,v=151+rand()*60;circle(u,v,5+floor(rand()*14),P[6])}}
 let ocean=cx.createLinearGradient(0,sea,0,270);ocean.addColorStop(0,P[4]);ocean.addColorStop(1,P[6]);r(0,sea,498,68,ocean);
 for(let j=0;j<520;j++){let x=rand()*498,y=sea+rand()*67;r(x,y,1+rand()*14,1,Math.abs(x-mx)<rand()*66?P[3]+'79':P[8]+'22')}
 for(let j=0;j<5500;j++)r(rand()*498,rand()*270,1,1,j%2?'#00011c0a':'#f2e0ba09')
 mid=bx;cx=c
}
function draw(i,time,px=240){
 if(id!==i)backdrop(i);
 const shift=floor(9+px/36-6);c.drawImage(canvas,-shift,0)
 for(let j=0;j<52;j++){let x=(j*91+time*(4+j%6))%548-60,y=(j*47+time*1.4)%246+sin(j+time)*5;r(x,y,1,1,P[3]);if(j%3===0)glow(x,y,4,P[3],.36)}
 for(let j=0;j<9;j++){let x=(j*13.4+time*12+140)%560-30,y=70+sin(j*10)*12+sin(j+time)*3,u=cos(time*4+j)*2;line(x-3,y-u,x,y,P[5]);line(x,y,x+3,y-u,P[5])}
 c.save();c.globalAlpha=.17;for(let y=0;y<59;y++){let dx=Math.round(2*Math.sin(time*3+y));c.drawImage(canvas,shift+dx,200-y,480,1,0,202+y,480,1)}c.restore();for(let j=0;j<42;j++)r((j*61+sin(time*.85+j)*13+550)%520-20,sea+2+(j*7)%44,3+j%13,1,P[3]+'4a');
 if(i==2||i===6||i==1){gear(32,166,47,time*.16,P[5]);gear(80,191,23,-time*.32,P[5]);gear(460,180,36,-time*.19,P[5])}
 let g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#05051d97');g.addColorStop(.25,'#05051d00');g.addColorStop(.61,'#0709210e');g.addColorStop(1,'#04041c7a');r(0,0,480,270,g)
}
function stone(x,y,w,h){
 seed=400*x+40*y+105;r(x,y,w,h,'#090c20');r(x+1,y+2,w-2,h-3,P[5])
 for(let j=2;j<h-2;j+=7)for(let k=j%2?-9:1;k<w;k+=14){let xx=Math.max(1,k),ww=Math.min(k+13,w-1)-xx;if(ww>0)r(x+xx,y+j,ww,Math.min(h-j-1,6),rand()<.55?'#11162ecd':'#101425a2')}
 r(x,y,w,1,P[8]);r(x,y+1,w,2,P[4]);r(x,y+3,w,1,'#0f0e26')
 for(let k=2;k<w-2;k+=4){let u=rand();r(x+k,y-1,2,2,P[8]);if(u>.8){for(let j=0;j<u*6;j++)r(x+k+sin(j),y-j,1,1,P[2])}if(u<.32)for(let j=2;j<7+rand()*8;j++){r(x+k,y+j,1,1,P[4]);if(j%3===0)r(x+k-1,y+j,2,1,P[8]+'bd')}}
 for(let u of [x+2,x+w-6]){r(u,y+2,4,5,P[6]);r(u,y+2,4,1,P[7]);r(u+1,y+4,2,1,P[3])}
}
return {draw,stone,glow,gear,r,line,circle,ring,get colors(){return P}}
}
// Saltspire sprites. Each animation uses its own silhouette and a moving light source.
function forgeSprites(c,art){
 const {r,line,glow,circle,ring,gear}=art,pi=Math.PI,s=Math.sin,q=Math.cos,I='#0c0d22',S='#784238',G='#e8903b',B='#ffe598',A='#52ffff',C='#008e9f',W='#f7ffff',R='#fa3c37',D='#b02032';
 function pose(x,y,d){c.save();c.translate(Math.round(x),Math.round(y));c.scale(d,1)}
 function hero(x,y,d,t,run,jump,slash,dash,inv){
 pose(x,y,d);c.scale(1.36,1.36)
 let bob=run?Math.round(s(t*28)):Math.round(s(t*4)*.65),stride=jump?1:run?Math.round(3*s(t*19)):0;
 if(inv>0 && (inv|0)%7>3)c.globalAlpha=.55;
 for(let i=0;i<2;i++){let foot=i===0?stride:-stride;let u=-5+i*7+foot,v=(jump&&i?3:run&&foot>0?2:0);line(-2+5*i,-6,u,-2-v,I,3);r(u,-3-v,3,2,S);r(u,-2-v,4,2,I);r(u+1,-2-v,2,1,G)}
 c.translate(0,bob)
 if(dash)glow(-2,-8,22,A,.55)
 for(let i=0;i<18;i++){let j=-12+Math.floor(s(t*9-i*.28)*1.6)+Math.floor(i*(run||dash?.0:.24));r(-i-3,j,1,i>12?2:4,D);r(-i-3,j,1,1,i>15?G:R)}
 r(-5,-12,10,9,I);r(-4,-10,7,5,'#1e4661');r(-3,-9,2,4,'#39768a');r(-7,-11,3,6,S);r(-7,-11,3,2,G)
 r(-4,-6,9,2,S);r(0,-6,2,2,B)
 circle(0,-16,7,I);circle(0,-16,6,S);circle(0,-17,5,G);r(-3,-22,6,2,B);r(-2,-24,4,2,I);r(-2,-23,4,1,G)
 r(-2,-20,8,8,S);r(-1,-19,7,6,I);r(0,-18,6,4,C);r(2,-18,4,3,A);r(3,-18,2,2,W);glow(4,-16,9,A,.48)
 circle(-5,-16,2,B);r(-6,-17,2,2,S);r(-5,-12,10,3,R);r(-5,-12,8,1,'#ff8467');r(-3,-10,8,1,D)
 let a=slash?(slash*3.7-1.85):1,tx=4+q(a)*5,ty=-9+s(a)*5;
 line(3,-9,tx,ty,I,3);r(tx,ty,3,2,G)
 let f=slash?a:.37,bx=tx+q(f)*14,by=ty+s(f)*14
 line(tx,ty,bx,by,C,2);line(tx,ty,bx,by,W);line(tx-s(f)*2,ty+q(f)*2,tx+s(f)*2,ty-q(f)*2,B)
 if(slash){for(let i=0;i<90;i++){let j=i*.032-1.52;let len=26-i*.045;r(2+q(j)*len,-9+s(j)*len,2,1,W);r(1+q(j)*(len-2),-9+s(j)*(len-2),2,2,A+'ab')}glow(18,-8,27,A,.22)}
 c.restore()
 }
 function monster(type,x,y,d,t,hit){
 pose(x,y,d);
 const col=hit?W:R
 if(type===1){
 let flap=Math.round(s(t*15)*6)
 for(let a of [-1,1]){for(let i=0;i<5;i++){line(0,0,(14-i*2)*a,flap-5+i*2,I,2);r((14-i*2)*a,flap-5+i*2,1,2,col)}}
 circle(0,0,6,I);circle(1,-1,4,'#533551');r(1,-2,5,2,col);r(3,-2,2,1,B);line(4,3,2,7,G);line(-2,3,-4,6,G)
 }else if(type===2){
 for(let i=0;i<5;i++){let u=-7+i*3;line(u,1,u+s(t*4+i)*3,9+(i%2)*3,C,1)}
 circle(0,0,9,I);circle(0,-1,7,'#733460');r(-9,-1,19,3,I);r(-7,2,15,1,R);circle(1,-1,3,col);circle(1,-1,1,B);line(-6,-7,-9,-12,G);line(5,-7,9,-12,G)
 }else{
 for(let i=-1;i<=1;i++)for(let a of [-1,1])line(i*4,2,(i*4+5)*a,7+s(t*15+i),I,2);
 circle(0,0,7,I);circle(0,-1,6,'#9a3944');r(-5,-5,8,2,G);r(-7,-2,15,5,I);r(1,-1,6,2,col);r(3,-1,2,1,B);r(7,3,5,3,R);r(8,1,4,1,G);r(-12,2,5,3,R)}
 glow(3,0,9,col,.47);c.restore()
 }
 function keeper(x,y,d,t,wind,phase,hit){
 pose(x,y,d)
 let f=phase?R:G,u=phase?'#ffca52':A
 gear(0,-53,36,t*.28,'#643635');ring(0,-53,33,G);ring(0,-53,40,B+'9a')
 for(let a of [-1,1]){
 let elbow=a*(29+wind*7),fy=-22+Math.sin(t*3+a)*4-wind*40;
 line(a*8,-22,a*13,-6,I,7);r(a*14-6,-7,14,7,I);r(a*14-5,-6,13,2,G);
 line(a*12,-41,elbow,-45,I,7);line(elbow,-45,a*36,fy,S,6);circle(elbow,-44,6,I);circle(elbow,-44,4,G);circle(elbow,-44,2,S);circle(a*36,fy,9,I);circle(a*36,fy,7,S);circle(a*36,fy,5,f);r(a*36-3,fy,7,4,I);for(let i=0;i<3;i++)r(a*36-6+i*4,fy+3,3,7,B);
 for(let j=0;j<4;j++)line(10*a,-41,(29-j*2)*a,-62-j*3,I,4)
 }
 circle(0,-37,23,I);circle(0,-37,21,hit?W:S);circle(0,-37,18,G);circle(0,-37,15,I);ring(0,-37,12,B)
 for(let j=0;j<12;j++){let a=pi*j/6;r(q(a)*10-1,s(a)*10-37,2,2,G)}
 line(0,-37,q(t)*11,-37+s(t)*11,u,2);line(0,-37,q(t*.26)*8,-37+s(t*.26)*8,B,2)
 circle(0,-37,3,u);glow(0,-37,22,u,.44)
 for(let i=0;i<5;i++)r(-12+i*5,-75+(i%2)*4,4,12,f);
 r(-14,-66,28,12,I);r(-12,-66,24,3,B);r(-10,-60,21,3,u);r(0,-61,3,7,G);glow(2,-59,21,u,.48)
 c.restore()
 }
 return {hero,monster,keeper}
}
// Nine stops on a tide lift. Foreground machinery, salt spray and suspended loads.
function tidalWorks(c,a) {
 const {r,line,ring,circle,glow,gear}=a,pi=Math.PI,cos=Math.cos,sin=Math.sin
 function cable(x,y,u,v,sag,f){let ly=y
  for(let j=x+1;j<=u;j++){let k=(j-x)/(u-x),yy=y*(1-k)+v*k+4*k*(1-k)*sag;line(j-1,ly,j,yy,f);ly=yy}}
 function windwheel(x,y,R,t,dir=1){
  const {colors:p}=a,col='#131327',rim='#d97b40',hot='#ffcf72'
  for(let i of [-1,1]){line(x+i*R*.5,y+R*1.4,x-3,y-2,col,8);line(x+i*R*.49,y+R*1.4,x-3,y,rim)}
  for(let j=0;j<16;j++){
    let u=pi*j/8+dir*t,d=R*.95,dx=cos(u),dy=sin(u),X=x+dx*d,Y=y+dy*d
    if(j%2===0){line(x,y,X,Y,col,4);line(x,y,X,Y,rim)}
    line(X,Y,X+dx*10,Y+dy*10,col,5)
    line(X-dy*6+dx*8,Y+dx*6+dy*8,X+dy*5+dx*8,Y-dx*5+dy*8,col,5)
    line(X-dy*6+dx*10,Y+dx*6+dy*10,X+dy*5+dx*10,Y-dx*5+dy*10,hot)
    if(dy>.45)for(let q=0;q<4;q++)r(X+q*2,Y+6+((q*7+t*227)%21),1,2,p[8]+'a0')
  }
  ring(x,y,R,col,4);ring(x+1,y+1,R,hot);ring(x,y,R*.8,col,2);ring(x,y,R*.7,rim);circle(x,y,10,col);circle(x,y,7,rim);circle(x,y,5,col);circle(x,y,2,hot)
 }
 function derrick(x,y,s,t){
 c.save();c.translate(x,y);c.scale(s,1)
 for(let side of [-1,1]){line(0,-40,side*10,126,'#091326',4);line(1,-40,side*10+1,126,'#bc6942')}
 line(0,5,78,-19,'#12142d',5);line(0,4,78,-20,'#ed9b51');line(1,-39,76,-20,'#181735',2);line(0,25,39,-6,'#1c1529',3)
 for(let j=0;j<8;j++)line(-j-2,9+j*14,j+3,23+j*14,'#282039',2)
 let v=46+sin(t*.65)*14
 for(let u of [65,71])line(u,-16,u,v,'#1f1a32')
 circle(68,-16,5,'#131425');ring(68,-16,4,'#ffb660')
 line(68,v,56,v+10,'#231728');line(68,v,80,v+10,'#231728')
 r(54,v+10,30,18,'#0c1428');r(56,v+11,26,15,'#7b3f35');for(let j=0;j<3;j++)r(56,v+11+j*5,26,1,'#c77947');for(let j of [58,76])r(j,v+9,4,19,'#1b1928');r(67,v+17,3,4,'#ecb55d')
 for(let j=0;j<24;j++){r(j,-39+sin(t*4-j*.3)*2,1,8-j*.23,'#f24428');r(j,-37+sin(t*4-j*.3)*2,1,1,'#ffbe6d')}
 c.restore()}
 function mast(x,y){r(x-2,y,5,241-y,'#202038');r(x-2,y,1,236-y,'#a85c42');r(x-5,y-1,11,3,'#11192d');r(x-3,y-7,7,6,'#fff3b6');glow(x,y-6,22,'#ff732b',.69)}
 function submersible(x,y,s,t){
 c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(s,s)
 for(let j=-8;j<=8;j++){let w=Math.round(24*Math.sqrt(1-j*j/70));r(-w,j,w*2,1,j<0?'#683437':'#241734')}
 r(-8,-13,12,7,'#302038');r(-3,-17,2,5,'#291636');r(-3,-17,6,2,'#130f24')
 for(let h=0;h<12;h++)r(-26-h*.5,h-6,11,1,'#1a2543')
 for(let i of [-9,0,9]){circle(i,-2,3,'#100f26');circle(i,-2,2,'#94f9f0');glow(i,-2,6,'#6afcff',.5)}
 for(let u=0;u<7;u++)ring(-28-u*6,-(t*8+u*7)%15,u%2+1,'#92e4ed87')
 c.restore()}
 return function scene(i,t){
 const p=a.colors
 if(i===0){
   windwheel(400,188,47,t*.22);derrick(14,115,1,t)
   cable(-4,31,186,0,35,'#240f26');cable(276,-8,489,30,30,'#28152a')
   for(let j=0;j<10;j++){let x=10+j*16,y=31*(1-x/186)+140*(x+4)/190*(1-(x+4)/190);line(x,y-2,x,y+7,'#180e2b');circle(x,y+8,2,'#ffe37c');glow(x,y+8,10,'#ffaa38',.64)}
   for(let j of [183,297]){r(j,0,2,123,'#101427');for(let y=0;y<124;y+=6)r(j,y,2,3,'#9e5d39');circle(j,123,5,'#150d26');ring(j,123,3,'#e38036')}
   for(let j=0;j<8;j++){let u=-t*19+j*81;u=(u%630+630)%630-20;let y=208+sin(j*8+t)*3;r(u,y,20,1,'#fffcb850')}
 }
 if(i===1||i===5){derrick(i===1?450:35,112,i===1?-1:1,t);windwheel(i===1?180:314,168,67,t*.27,-1)
  for(let j=0;j<5;j++){let u=j*99+10;line(u,0,u,42+j*7,p[6],3);gear(u,42+j*7,15+j*2,t*.2*(j%2?-1:1),p[5])}}
 if(i===2||i===8){for(let u of [43,425])mast(u,57);cable(43,61,425,61,62,p[6]);cable(43,71,425,71,64,p[6]);let v=235+155*sin(t*.28);let k=(v-43)/382,y=61+248*k*(1-k);r(v,y,4,16,p[6]);r(v-18,y+14,40,13,p[6]);for(let j=0;j<6;j++)r(v-16+6*j,y+16,4,5,p[3])
 for(let j=0;j<22;j++){let x=149+sin(t*2+j)*6+j*4;r(x,223+(j*31+t*47)%29,1,6,p[8]+'aa')}}
 if([3,4,7].includes(i)){
  const bg=c.createLinearGradient(0,0,0,238)
  bg.addColorStop(0,i===7?'#3a2468':i===3?'#06516b':'#23194b');bg.addColorStop(.4,i===7?'#6358ad':i===3?'#057b8a':'#5c4b96');bg.addColorStop(1,'#09182a');r(0,0,480,270,bg)
  for(let k=0;k<2;k++)for(let x=0;x<480;x+=2){let y=144+k*37+22*sin(x/48+2*k)+sin(x/17)*12+sin(x/7)*3-60*(Math.abs(x-240)/240)**4;r(x,y,2,229,'#03173380')}
  glow(134,64,98,p[8],.25)
  for(let j=0;j<7;j++){let x=60+j*64,y=182+13*sin(j*32),scale=j%2+1
    c.save();c.translate(x,y);c.scale(scale,scale)
    for(let k=0;k<4;k++){line(0,13,0,-9,'#0c293d',2);line(0,3,(k-1.5)*5,-5,'#0f3250',2);line((k-1.5)*5,-5,(k-1.5)*5,-9-j%6,'#103350',2)}c.restore()}
  for(let j=0;j<9;j++){let x=72+j*46,y=108+sin(j*17+t*.67)*8+j%3*19
    for(let u=0;u<3;u++)for(let v=0;v<21;v++)r(x+u*4-5+sin(t*2+u+v*.3),y+v,1,1,p[8]+'80')
    for(let h=-6;h<=6;h++)r(x+h,y-Math.sqrt(36-h*h),1,Math.sqrt(36-h*h)+1,p[8]+'95')
    glow(x,y,15,p[8],.44)}
 
  const sea=i===4?'#300d58':'#001834'
  let g=c.createLinearGradient(0,0,0,240);g.addColorStop(0,p[8]+'33');g.addColorStop(.6,sea+'b2');g.addColorStop(1,sea+'ed');r(0,0,480,240,g)
  for(let j=0;j<8;j++){let off=80+j*29+sin(t+j)*7;for(let h=0;h<210;h++){let w=h*.29;r(off-h*.47-w,h,5+w,1,'#b7ffef0a')}}
  submersible(520-(t*12+i*157)%660,91+sin(t)*5 ,1,t)
  for(let j=0;j<65;j++){let x=j*117%480,y=227+sin(j)*11
  for(let h=0;h<23;h++){let u=x+sin(t+h/8+j)*h*.26;r(u,y-h*1.6,2,3,h>19?p[7]:'#102b42');if(h%4===0)line(u,y-h*1.6,u+(h%8===0?5:-5),y-h*1.6-5,p[7]+'aa')}
  ring(x+sin(t+j)*4,234-(t*18+17*j)%238,j%3+1,p[8]+'7c')}
  if(i===4)for(let j of [83,375]){r(j,0,7,242,p[6]);for(let k=0;k<18;k++)r(j+2,k*14,3,4,p[7]);gear(j-10,112+sin(t*.7+j)*70,27,t*.68,p[5])}
 }
 if(i===6){for(let v of [34,442]){mast(v,33);windwheel(v,96,52,t*.4,v===34?-1:1)}
 for(let j=0;j<60;j++){let b=j*pi/30;line(240+cos(b)*74,115+sin(b)*74,240+cos(b)*(j%5?77:88),115+sin(b)*(j%5?77:88),p[3]+'a0',2)}}
 for(let j=0;j<42;j++){let x=(j*71+sin(j+t)*7+480)%480,y=235-(t*13+j*7.2)%83;r(x,y,1,1,p[3]+'cc')}
 }
}
// Doors use the floor coordinate. The fifth entry is an optional ability requirement.
const worlds=[
 ['Tidegate',0,[[0,238,480,32],[178,126,124,10]],[[31,238,1,416],[446,238,2,33],[239,126,4,34,'dj']]],
 ['Copper Steps',2,[[0,238,480,32],[310,191,78,9],[212,147,69,9],[112,103,72,9],[27,69,63,9]],[[451,238,0,67],[27,238,7,398,'dj']],[[51,54,'dash']]],
 ['Broken Span',1,[[0,238,142,32],[266,238,214,32],[323,176,60,9]],[[24,238,0,404],[452,238,3,42]]],
 ['Moon Reef',3,[[0,238,480,32],[93,192,90,10],[211,146,80,10],[318,100,76,10],[406,73,74,10]],[[23,238,2,407],[443,73,8,28,'dj']],[[350,86,'dj']]],
 ['Chime Vault',4,[[0,238,150,32],[220,180,85,10],[376,85,104,10]],[[19,238,0,218],[448,85,5,40]]],
 ['Last Watch',5,[[0,238,480,32],[118,179,73,10],[235,137,74,10],[372,180,80,10]],[[18,238,4,397],[455,238,6,48,'clear']]],
 ['The Drowned Clock',6,[[0,238,480,32]],[[18,238,5,418]]],
 ['Pearl Trench',3,[[0,238,480,32],[282,139,86,10],[144,96,72,10],[22,84,66,10]],[[449,238,1,64]],[[47,70,'pearl']]],
 ['The Spillway',1,[[0,238,120,32],[195,201,57,10],[334,159,146,10]],[[18,238,3,413],[449,159,0,280]]]
]
const rooms=worlds.map(([name,palette,plat,doors,items=[]])=>({name,palette,plat,doors,items}))
Object.assign(S,{mode:'start',max:5,hp:5,inv:0,checkpoint:0,deaths:0,kills:0,seen:new Set([0]),cleared:new Set(),elapsed:0,cd:0,streak:0,secret:0})
let R=rooms[0];let t=0,frame=0,sign='',signTime=0,returnPoint=[0,203,216],buffer=0,grace=0,stopTime=0,black=0,glints=[],after=[],shake=0,chain=0,combo=0,ac

let checkpoint=0;
function message(txt,n=138){sign=txt;signTime=n}
function tone(f,g,d=.18,shape='sine',v=.045){if(!ac)return;let a=ac.currentTime,o=ac.createOscillator(),gain=ac.createGain();o.type=shape;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(g,a+d);gain.gain.setValueAtTime(0,a);gain.gain.linearRampToValueAtTime(v,a+.01);gain.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(gain);gain.connect(bus());o.start();o.stop(a+d+.02)}
function bell(freq){tone(freq,freq,1.2);tone(2.02*freq,2*freq,.9,'sine',.021);tone(3.02*freq,3*freq,.55,'sine',.012)}
function burst(x,y,col,n=9){for(let i=0;i<n;i++){let a=Math.random()*6.28,d=1+Math.random()*2;glints.push([x,y,Math.sin(a)*d,Math.cos(a)*d,18,col])}}
let foes=[],bullets=[],slash={x:0,y:0,w:22,h:26,t:0,hit:[]}; // melee hitbox; draw it while slash.t>0
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const hitBox=(x,y,w,h)=>R.plat.find(b=>x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1]);
function shoot(from,x,y,vx,vy,wave){ // wave bullets ride the floor and ignore platforms
  bullets.push({from,x,y,vx,vy,wave:wave?1:0,w:wave?14:6,h:wave?14:6,dmg:from=='p'?4:1,life:wave?240:160});
}
function stepFoe(f){ // gravity + platform collision; sets f.g when standing, true if blocked sideways
  f.vy=Math.min(f.vy+0.4,10);f.g=0;
  let b=hitBox(f.x+f.vx,f.y,f.w,f.h),blocked=!!b;
  if(b)f.x=f.vx>0?b[0]-f.w:b[0]+b[2];else f.x+=f.vx;
  if(b=hitBox(f.x,f.y+f.vy,f.w,f.h)){f.y=f.vy>0?b[1]-f.h:b[1]+b[3];f.g=f.vy>0;f.vy=0}else f.y+=f.vy;
  return blocked;
}
function ai(f){ // one small brain per type
  if(f.flash)f.flash--;
  if(f.type=='walk'){ // patrol; turn at walls, ledges and screen edges
    if(stepFoe(f)||!hitBox(f.vx>0?f.x+f.w:f.x-1,f.y+f.h+1,1,2)||f.x<0||f.x>W-f.w)f.vx=-f.vx;
  }else if(f.type=='fly'){ // drift toward a point that bobs through the player
    f.t++;const dx=p.x-f.x,dy=p.y+Math.sin(f.t/30)*24-f.y,d=Math.hypot(dx,dy)||1;f.x+=dx/d*0.8;f.y+=dy/d*0.8;
  }else if(f.type=='shoot'){ // stand still, aimed shot every 90 frames when the player is near
    stepFoe(f);
    if(++f.t>=90){f.t=0;const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1;if(d<220)shoot('f',f.x+5,f.y+4,dx/d*2,dy/d*2)}
  }else boss(f);
}
function boss(f){ // clockwork boss: rest -> warn -> act; phase 2 at half health is faster and fires more
  const fast=f.phase==2,next=fast?40:90;
  if(f.phase==1&&f.hp<=20){f.phase=2;f.mode='rest';f.t=-60;f.atk=0}
  if(f.mode=='rest'){ // cooldown, then queue the next attack and start its warning
    stepFoe(f);
    if(--f.t<=0){f.atk=1+f.i++%3;f.mode='warn';f.t=fast?30:50;f.tx=p.x}
  }else if(f.mode=='warn'){ // telegraph only: draw can read f.mode, f.atk, f.t and f.tx
    if(f.atk==3)f.tx=p.x;
    if(--f.t>0)return;
    f.mode='act';f.t=0;f.act=0;f.n=0;if(f.atk==3)f.vy=-9;
  }else if(f.atk==1){ // aimed bolts, one every 12 frames
    if(f.t++%12==0&&f.n<(fast?5:3)){f.n++;const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1,s=fast?3.2:2.4;shoot('f',f.x+f.w/2,f.y+20,dx/d*s,dy/d*s)}
    if(f.t>=12*(fast?5:3)){f.mode='rest';f.t=next}
  }else if(f.atk==2){ // ground waves both ways
    for(const s of[-1,1])shoot('f',f.x+f.w/2-7,f.y+f.h-14,s*(fast?3.5:2.5),0,1);
    f.mode='rest';f.t=next;
  }else if(!f.act){ // slam: leap toward the marked spot
    f.vx=Math.max(-3,Math.min(3,(f.tx-f.x)/8));
    if(stepFoe(f)||f.vy>=0){f.act=1;f.vx=0}
  }else if(f.g){ // slam landed: shockwave, then a long rest to punish
    for(const s of[-1,1])shoot('f',f.x+f.w/2-7,f.y+f.h-14,s*3,0,1);
    f.mode='rest';f.t=next+50;
  }else stepFoe(f);
}
function enter(r,x,y=216){R=rooms[r];S.r=r;S.seen.add(r);S.mode='play';p.x=x;p.y=y;p.vx=p.vy=0;p.air=p.d=p.used=p.g=0;p.f=x>315?-1:1;S.inv=52;black=1;if(r==0||r==5){checkpoint=r;S.hp=S.max}if(S.cleared.has(r)){foes=[];bullets=[]}else spawnFight(r);tick.r=r;tick.n=foes.length}
function revive(){S.hp=S.max;S.cd=0;grace=buffer=0;enter(checkpoint,checkpoint?54:203)}
function death(){if(S.mode=='lost')return;S.mode='lost';S.deaths++;S.hp=0;S.inv=0;black=1;shake=12;bullets=[]}
function newGame(){p.w=12;p.h=22;p.x=203;p.y=216;p.f=1;p.vx=p.vy=p.air=p.d=p.used=p.g=0;Object.assign(S,{r:0,mode:'start',max:5,hp:5,cd:0,inv:0,elapsed:0,kills:0,deaths:0,dash:0,dj:0,pearl:0});S.seen=new Set([0]);S.cleared=new Set();R=rooms[0];gate=false;checkpoint=0;t=frame=signTime=black=shake=grace=buffer=0;glints=[];after=[];foes=[];bullets=[];tick.r=0;tick.n=0}
function tick(){ac=ctx();frame++;t+=1/60;if(tick.r==S.r&&foes.length<tick.n)S.kills+=tick.n-foes.length;tick.r=S.r;tick.n=foes.length;if(S.mode=='start'){if(tap.Enter)enter(0,203)}else if(S.mode=='lost'){if(tap.Enter||tap.KeyR)revive()}else{if(tap.KeyM&&(S.mode=='play'||S.mode=='map'))S.mode=S.mode=='map'?'play':'map';if(tap.KeyP||tap.KeyEscape)S.mode=S.mode=='play'?'pause':'play';if(S.mode=='play'){S.elapsed+=1/60;action()}}shake*=.85;black=Math.max(0,black-.03);if(signTime)signTime--;glints=glints.filter(g=>(g[0]+=g[2],g[1]+=g[3],g[3]+=.1,--g[4]>0));after=after.filter(a=>(--a[3]>0));for(let q in tap)tap[q]=false}
function near(d){return Math.abs(p.x+p.w/2-d[0])<=19&&Math.abs(p.y+p.h-d[1])<=7}
function unlocked(d){return!d[4]||S[d[4]]||d[4]=='clear'&&!foes.length}
function objective(){if(!S.dash)return'Get the dash in Copper Steps';if(!S.dj)return S.seen.has(2)?'Climb Moon Reef for double jump':'Dash across the eastern gap';if(!S.seen.has(8)||S.r==8)return"Take room 8's shortcut back to hub";if(!S.pearl&&!S.seen.has(4))return'Optional: pearl west of room 1';if(!S.seen.has(4))return'Double-jump through the top door';if(!S.cleared.has(5))return'Clear the guards at Last Watch';if(!S.cleared.has(6))return'Defeat the Clockmaker';return'Go east through the harbor gate'}
function clearRoom(){S.cleared.add(S.r);bullets=[];if(S.r==5||S.r==6)S.hp=S.max}
function action(){let e=tap.KeyE;if(e){if(S.r===6&&S.cleared.has(6)&&near([449,238])){gate=true;bell(880);burst(449,238,"#fff");message("The outer gate opens.");fight();return}for(const d of R.doors)if(near(d)&&unlocked(d)){let y=216;if(d[2]===3&&d[3]===413)y=51;if(d[2]===4&&d[3]===397)y=63;enter(d[2],d[3],y);fight();return}}for(const it of R.items){let s=it[2];if(s&&!S[s]&&Math.abs(p.x+6-it[0])<=15&&Math.abs(p.y+11-it[1])<=17){S[s]=1;if(s==="pearl"){S.max=7;message("Pearl found! Maximum health increased.")}else message(s==="dash"?"Dash acquired! Press K in the air.":"Double jump acquired! Jump again in the air.");S.hp=S.max;bell(660);tone(880,1320);burst(it[0],it[1],"#fff")}}let dir=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);if(dir)p.f=dir;if(p.g)grace=5;else if(grace)grace--;if(tap.Space)buffer=6;else if(buffer)buffer--;if(buffer&&(p.g||grace)){p.vy=-7.5;p.g=false;grace=buffer=0;tone(330,520)}else if(tap.Space&&!p.g&&S.dj&&!p.air){p.vy=-6.5;p.air=1;buffer=0;tone(520,780)}if(tap.KeyK&&!p.g&&S.dash&&!p.used&&p.d<=0){p.d=10;p.used=1;p.vx=6*p.f;p.vy=0;after.push([p.x+6,p.y+22,p.f,8]);tone(700,180)}let old=p.y+p.h;p.g=false;if(p.d){p.vx=6*p.f;p.vy=0;p.d--}else{p.vx=p.vx*.8+dir*.4;p.vy=Math.min(8,p.vy+.4)}p.x=Math.max(0,Math.min(468,p.x+p.vx));p.y+=p.vy;if(p.y<31){p.y=31;if(p.vy<0)p.vy=0}if(p.vy>=0)for(const q of R.plat)if(p.x+p.w>=q[0]&&p.x<=q[0]+q[2]&&old<=q[1]&&p.y+p.h>=q[1]){p.y=q[1]-p.h;p.vy=0;p.g=true;p.air=p.used=0;break}if(p.y>270){S.hp--;if(S.hp<=0)death();else enter(S.r,[203,403,46,47,45,46,43,410,43][S.r]);fight();return}let had=foes.length>0;fight();if(had&&!foes.length&&S.hp>0)clearRoom()}
function spawnFight(room){
  const mobs={
    1:[['walk',238,219]],
    2:[['fly',300,100]],
    3:[['shoot',183,219]],
    4:[['walk',244,162],['fly',300,106]],
    5:[['shoot',336,219],['fly',200,80],['walk',194,219]],
    7:[['fly',204,164]],
    8:[['fly',337,75]]
  }[room]||[];
  foes=[];bullets=[];slash.t=0;slash.hit=[];
  for(const [type,x,y] of mobs)foes.push({type,x,y,w:14,h:18,vx:type=='walk'?-0.6:0,vy:0,g:0,t:0,flash:0,hp:type=='fly'?2:3});
  if(room==6)foes.push({type:'boss',x:380,y:158,w:56,h:80,vx:0,vy:0,g:0,flash:0,hp:40,phase:1,mode:'rest',t:60,atk:0,act:0,i:0,n:0,tx:0});
}
function hurtPlayer(){
  if(S.hp<=0||S.inv>0||p.d)return;
  S.hp--;S.inv=65;S.shake=7;
  p.vx=-p.f*3;p.vy=-3;
  tone(180,70);burst(p.x+p.w/2,p.y+p.h/2,'#ffcc55');
  if(S.hp<=0)death();
}
function hurtFoe(f,dmg){
  if(f.hp<=0)return;
  f.hp-=dmg;f.flash=6;
  tone(520,260);burst(f.x+f.w/2,f.y+f.h/2,'#ffcc55');
}
function fight(){
  S.inv=Math.max(0,S.inv-1);S.cd=Math.max(0,S.cd-1);slash.t--;
  if(tap.KeyJ&&slash.t<=0){slash.t=10;slash.hit=[]}
  if(slash.t>0){slash.x=p.f>0?p.x+p.w:p.x-slash.w;slash.y=p.y-2}
  if((k.KeyL||tap.KeyL)&&S.cd<=0){
    S.cd=56;
    const x=p.f>0?p.x+p.w:p.x-10;
    shoot('p',x,p.y+6,p.f*5,0);
    tone(660,990);burst(x,p.y+6,'#ffcc55');
  }
  for(const f of foes){ai(f);if(overlap(p,f))hurtPlayer()}
  if(slash.t>0)for(const f of foes)if(overlap(slash,f)&&!slash.hit.includes(f)){slash.hit.push(f);hurtFoe(f,1)}
  for(const b of bullets){
    b.x+=b.vx;b.y+=b.vy;
    if(--b.life<0||b.x<-20||b.x>W+20||b.y>H+20||(!b.wave&&hitBox(b.x,b.y,b.w,b.h))){b.dead=1;continue}
    if(b.from=='p'){
      for(const f of foes)if(overlap(b,f)){hurtFoe(f,b.dmg);b.dead=1}
    }else if(!p.d&&overlap(b,p)){hurtPlayer();b.dead=1}
  }
  bullets=bullets.filter(b=>!b.dead);foes=foes.filter(f=>f.hp>0);
}
const art=makeCoast(X),unit=forgeSprites(X,art)
unit.hero=function(x,y,d,time,run,jump,cut,dash,inv){
 X.save(); X.translate(x,y);X.scale(d,1);
 if(inv&&Math.floor(inv/6)%2)X.globalAlpha*=.55;
 const pose=dash?3:jump?2:run&&sinLocal(time*21)>-.2?1:0;
 const [u,v,w,h,l,b]=poses[pose],a=.102;
 X.rotate(cut?-.39*Math.sin(cut*3.14):0);
 X.shadowColor='#051121';X.shadowBlur=10;X.drawImage(atlas,u,v,w,h,-l*a,-b*a-(run&&!jump?Math.abs(Math.sin(time*21))*1.9:0),w*a,h*a);
 if(cut){X.strokeStyle='#76ffff';X.lineWidth=2;X.beginPath();X.arc(0,-12,28,-1,0.42);X.stroke()}
 X.restore()
};const sinLocal=Math.sin;
const interior=tidalWorks(X,art),ivory='#fff4ce',blue='#86fff0',ember='#ffbc61',dark='#050e21'
function say(txt,x,y,s=8,f=ivory,align='center',font='monospace'){
 X.font='bold '+s+'px '+(font==='monospace'?'Arial':font);X.textAlign=align;X.fillStyle='#06091f';X.fillText(txt,x+1,y+1);X.fillStyle=f;X.fillText(txt,x,y)
}
function gold(txt,x,y,s=8){say(txt,x,y,s,ember)}
function veil(x,y,w,h,a=.83){X.save();X.globalAlpha=a;art.r(x,y,w,h,dark);X.restore()}
// Draw at the final surface resolution, in the original M4 collision coordinates.
const [mill,coast,spire,props]=paintings
const cuts=[[35,0,354,390],[450,0,360,390],[904,12,312,378],[60,518,300,208],[478,475,318,244],[860,449,359,290],[0,771,411,471],[430,946,393,147],[845,945,409,145]]
function piece(id,x,y,w,h){
 X.drawImage(props,...cuts[id],x,y,w,h)
}
function paintRoom(i,time){
 const [plate,q]=[[coast,0],[mill,0],[coast,1],[coast,2],[spire,0],[spire,1],[spire,2],[spire,3],[coast,3]][i]
 const w=plate.width/(i===1?1:2),h=plate.height/(i===1?1:2)
 X.imageSmoothingEnabled=true
 X.drawImage(plate,w*(q%2)+3,h*(q>>1)+3,w-6,h-6,-.8,-.7,481.6,271.4)
 const shade=X.createLinearGradient(0,0,0,265)
 shade.addColorStop(0,'#06132a55');shade.addColorStop(.33,'#13132a12');shade.addColorStop(.6,'#0b102433');shade.addColorStop(.91,'#050d27a6');shade.addColorStop(1,'#070f23c8')
 X.fillStyle=shade;X.fillRect(-1,-1,482,272)
 const deep=i===7
 X.save();X.globalCompositeOperation='lighter'
 for(let j=0;j<63;j++){
 const phase=j*27.3,time1=time*(.5+(j%5)*.19),x=(j*79+Math.sin(phase+time1)*4+2*time1)%490-5,y=241-((time1*(deep?13:5)+j*49)%224)
 X.globalAlpha=.26+.22*Math.sin(time1*2+phase)
 X.fillStyle=deep?'#9cfffe':'#fff8b8'
 if(deep){X.beginPath();X.arc(x,y,.8+(j%3)*.35,0,6.284);X.lineWidth=.33;X.strokeStyle='#c3faff';X.stroke()}
 else X.fillRect(x,y,.48+j%4*.21,.6+j%4*.2)
 }
 if([0,1,2,3,8].includes(i))for(let j=0;j<38;j++){
 let x=(j*33+6*Math.sin(j+time*1.7))%480,y=194+j*11.2%49;
 X.globalAlpha=.28+.26*Math.sin(j*8+time*3)
 X.fillStyle=i<2?'#ffb47c':'#77deff'
 X.fillRect(x,y,1.4+Math.sin(j)+j%5,.35)
 }
 if(i===1||i===8)for(let j=0;j<75;j++){
 let q=(j*17+time*64)%27;X.globalAlpha=.27*Math.sin(q*.116)
 X.fillStyle='#ceeeff';X.fillRect((i===1?259:194)+(j*39.7)%80-q*.19,200+q, .53,2+j%4)
 }
 X.restore()
}
function platform(x,y,w,h){
 if(h>20){
  X.save();X.beginPath();X.rect(x,y,w,33);X.clip()
  X.drawImage(bg,1,636,1669,165,0,y,480,47.45)
  if(x>0)X.drawImage(bg,454,664,47,106,x,y+6,10,26)
  if(x+w<480)X.drawImage(bg,454,664,47,106,x+w-10,y+6,10,26)
  X.restore()
 }else{
  X.save();X.shadowBlur=12;X.shadowOffsetY=5;X.shadowColor='#010924ee'
  piece((S.r===1||S.r===2||S.r===8)?7:8,x,y-1.4,w,Math.min(24,w*.32))
  X.restore();X.fillStyle='#ffd388';X.fillRect(x+3,y,w-6,.56)
 }
}
function drawDoor(d){
 let [x,y,to]=d,ok=unlocked(d),hot=near(d),col=ok?'#ffce80':'#b8d1ee'
 X.save();X.fillStyle='#081021';X.fillRect(x-8,y-28,16,28)
 X.shadowColor='#020918dd';X.shadowBlur=10
 piece(ok?0:1,x-18,y-40,36,40)
 X.restore()
 if(ok){art.glow(x,y-4,18,'#ff9f49',hot?.72:.4);for(let j=0;j<6;j++)art.r(x+6*Math.sin(j*63+t*.5),y-2-(j*15+t*8)%22,.6,.6,ivory)}
 const title=ok?(to===9?'Tidewright':rooms[to].name):to===7?'Sealed':d[4]==='clear'?'Defeat guards':'Double jump'
 let s=(hot&&ok?'E   ':'')+title,wd=s.length*4.4+9,xx=Math.max(wd/2+2,Math.min(478-wd/2,x)),top=y-55
 if(top<34){xx=x-22-wd/2;top=y-35}
 veil(xx-wd/2,top,wd,12,.94);say(s,xx,top+8.6,7,hot?ivory:col)
}
function guard(id,x,y,d,t,hit,warn,phase){
 X.save();X.translate(x,y);X.scale(-d,1)
 let boss=id===6,ww=[0,0,0,24,25,24,76][id],hh=[0,0,0,17,19,19,84][id]
 if(id===4)X.rotate(Math.sin(t*6)*.07)
 if(warn||phase||hit)art.glow(0,-hh/2,ww,hit?'#ffffff':'#ff4522',warn?.93:.38)
 X.shadowColor='#080413';X.shadowBlur=7
 if(hit)X.globalAlpha=.62
 piece(id,-ww/2-(boss?6:0),-hh+Math.sin(t*(boss?4:13))*(id===5?.1:1),ww,hh)
 X.restore()
}
unit.monster=(kind,x,y,d,t,hit)=>guard(kind+3,x,y+9,d,t,hit)
unit.keeper=(x,y,d,t,warn,phase,hit)=>guard(6,x,y,d,t,hit,warn,phase)


function drawMap(){
 veil(25,15,430,239,.95);gold('THE TIDAL ARCHIVE',210,39,13);say('Tidewright',397,34,8,S.cleared.has(6)?blue:ember);art.line(396,40,396,60,ember,1)
 let pos=[[203,151],[104,151],[302,151],[394,151],[203,106],[297,71],[396,71],[87,202],[303,203]]
 for(let j=0;j<rooms.length;j++){
 for(let d of rooms[j].doors){let [x,y]=pos[j],[u,v]=pos[d[2]];art.line(x,y,u,v,S.seen.has(j)&&S.seen.has(d[2])?'#b3935a':'#374757',2)}}
 for(let j=0;j<rooms.length;j++){const [x,y]=pos[j],here=S.r===j,b=S.seen.has(j)
 art.r(x-42,y-11,84,22,here?ember:b?'#377578':'#233455');art.r(x-41,y-10,82,20,dark);say(b?rooms[j].name:'?',x,y+3,7,here?ember:b?blue:'#7788a2')}
 say(objective()+'    /    M to resume',240,239,9)
}
function draw(){
 let {r,glow,ring,circle,line}=art,i=S.r
 X.imageSmoothingEnabled=false;X.save();
 if(shake>.5&&S.mode==='play')X.translate(shake%3-1,shake%2)
 paintRoom(i,t)
 if(i===2||i===4||i===8){
 for(let j=0;j<26;j++){let x=j*19;r(x,253+Math.sin(t*2+j)*2,21,23,'#131338');r(x,251+Math.sin(t*2+j)*2,19,2,'#fb695c');r(x+6,254+Math.sin(t*2+j)*2,11,1,'#ffbb50')}
 for(let j=0;j<46;j++)r(j*83%480,251-(t*13+j*8)%17,1,1,'#ffc771')}
 for(const q of R.plat)platform(...q);
 if(S.mode!=='start')for(const d of R.doors)drawDoor(d)
 for(let [x,y,skill]of R.items)if(!S[skill]){let py=y+Math.sin(3*t)*3,col=skill==='pearl'?'#ff6983':blue;glow(x,py,30,col,.74);ring(x,py,9,col);circle(x,py,4,col);circle(x-1,py-1,2,ivory)}
 if(i===5){piece(2,65,202,30,36);glow(80,224,17,blue,.28)}
 for(let f of foes){
 let x=f.x+f.w/2,y=f.y+f.h,d=p.x<f.x?-1:1
 if(f.type==='boss'){
  const warn=f.mode==='warn'
  if(warn){let col='#ff6860';if(f.atk===3){r(f.tx-18,235,54,3,col);glow(f.tx+6,234,42,col,.62)}else if(f.atk===2){r(0,235,480,2,'#ff555574')}
   say(['','VOLLEY','JUMP','SLAM'][f.atk],x,y-87,9,ember)}
  unit.keeper(x,y,d,t,warn?.85:0,f.phase===2,f.flash>0)
 }else{unit.monster(f.type==='walk'?0:f.type==='fly'?1:2,x,y-9,d,t,f.flash>0);if(f.flash>0)r(x-7,y-25,f.hp*4,2,ember)}
 }
 for(let b of bullets){let col=b.from==='p'?blue:'#ff5555',x=b.x+b.w/2,y=b.y+b.h/2;glow(x,y,15,col,.72);circle(x,y,b.wave?7:4,col);circle(x,y,2,ivory)}
 for(const a of glints)r(a[0],a[1],2,2,a[5])
 for(const [x,y,dir,left]of after){X.globalAlpha=left*.047;unit.hero(x,y,dir,t,0,1,0,0,0)}X.globalAlpha=1;
 glow(p.x+6,p.y+6,29,'#f48b37',.21);unit.hero(p.x+6,p.y+22,p.f,t,Math.abs(p.vx)>.5,!p.g,slash.t>0?slash.t/10:0,p.d,S.inv)
 X.restore()
 if(S.mode==='start'){
 veil(0,0,480,270,.18);let g=X.createLinearGradient(0,15,0,190);g.addColorStop(0,'#07122804');g.addColorStop(.4,'#020922e8');g.addColorStop(.75,'#020827ed');g.addColorStop(1,'#080f2000');r(0,15,480,180,g)
 gold('R I S E    O F    T H E    T I D E W R I G H T',240,60,10);say('SALTSPIRE',240,111,55,ivory,'center','Georgia')
 line(154,125,326,125,'#b9814a');circle(240,125,3,ember);say('E N T E R    /    D I V E',240,150,10,Math.sin(t*4)>-.5?blue:ivory)
 veil(106,163,268,18,.88);say('B   /   Practice the harbor boss',240,175,8,ember)
 veil(0,243,480,27,.95);say('A D  Move    SPACE  Jump    J  Slash    L  Pulse    E  Door    M  Map',240,260,9);return
 }
 veil(0,0,480,32,.90)
 for(let j=0;j<S.max;j++){const x=14+j*12,y=11,col=j<S.hp?'#ff7446':'#41435d';for(let h=-5;h<=5;h++){let u=4-Math.floor(Math.abs(h)*.8);r(x-u,y+h,u*2+1,1,col)}if(j<S.hp){r(x-1,y-2,2,4,ivory);glow(x,y,9,ember,.37)}}
 say(S.cd>0?'PULSE  '+(S.cd/60).toFixed(1):'L  PULSE',10,27,8,S.cd>0?'#7f91b1':blue,'left')
 say(R.name,240,14,11);say(objective(),240,26,8,blue)
 say(S.dash?'K  AIR DASH':'M  MAP',470,13,8,S.dash?blue:ivory,'right');say(S.dj?'2x  JUMP':'P  PAUSE',470,26,8,ivory,'right')
 if(i===6&&S.cleared.has(6))drawDoor([449,238,9,0])
 if(i===6&&foes.length){
 let b=foes[0];veil(105,37,270,22);say('CLOCKMAKER    /    '+(b.phase===1?'I':'II'),240,47,8,ember)
 r(115,51,250,4,'#330d2e');r(115,51,250*b.hp/40,4,b.phase===2?'#ff5461':ember)}
 if(signTime>0){let width=sign.length*5.55+28;veil(240-width/2,248,width,18,.96);say(sign,240,260,9,ivory)}
 if(black){veil(0,0,480,270,black/13)}
 if(S.mode==='map')drawMap()
 if(['lost','won','pause'].includes(S.mode)){
 veil(0,0,480,270,.78);gold(S.mode==='lost'?'LOST AT SEA':S.mode==='won'?'THE BELLS RING AGAIN':'PAUSED',240,94,22)
 say(S.seen.size+' / 10 rooms      '+S.kills+' defeated      '+S.deaths+' falls      '+Math.floor(S.elapsed)+'s',240,130,10)
 say(S.mode==='pause'?'P    Resume     /     R    Recover after resuming':S.mode==='won'?'ENTER    New voyage':'ENTER    Return to beacon',240,162,10,blue)
 say('J  Slash     K  Air dash     L  Pulse     E  Door     M  Map',240,219,9)}
}
const report=()=>({mode:S.mode,elapsed:S.elapsed,name:R.name,kills:S.kills,room:S.r,x:p.x,y:p.y,hp:S.hp,max:S.max,ground:!!p.g,dash:S.dash,jump:S.dj,visited:[...S.seen],foes:foes.map(f=>[f.type,f.hp,f.mode,f.phase]),deaths:S.deaths})

return {down:handlers.keydown,up:handlers.keyup,blur:()=>{handlers.blur();for(let v in tap)tap[v]=0},tick,draw(){draw();output.imageSmoothingEnabled=false;output.drawImage(cv,0,0,1600,900)},state:report,atGate:()=>gate,newGame}
}
