let ac,mixBus,outTrack,noise;
function enableAudio(){
 if(!window.AudioContext)return;
 if(!ac){
 ac=new AudioContext();
 outTrack=ac.createMediaStreamDestination();
 mixBus=ac.createGain();mixBus.gain.value=.55;
 const limit=ac.createDynamicsCompressor();limit.threshold.value=-12;limit.knee.value=10;limit.ratio.value=6;
 mixBus.connect(limit);limit.connect(ac.destination);limit.connect(outTrack);
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume();return outTrack.stream
}
function tone(a,b,time,vol=.21,type='sine',delay=0){
 let t=ac.currentTime+delay,g=ac.createGain(),o,osc;
 if(type==='noise'){
  o=ac.createBufferSource();o.buffer=noise;
  osc=ac.createBiquadFilter();osc.type='lowpass';osc.Q.value=1.75;o.connect(osc)
 }else{o=ac.createOscillator();o.type=type;osc=o}
 osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+time);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(time*.12,.014));g.gain.exponentialRampToValueAtTime(.0001,t+time);
 osc.connect(g);g.connect(mixBus);o.start(t);o.stop(t+time+.02)
}
sound=name=>{
 if(!ac)return;
 switch(name){
 case 'start':tone(129,80,.35,.55);tone(440,440,.48,.12,'triangle',.09);tone(660,660,.5,.15,'triangle',.19);break;
 case 'tick':tone(2100,960,.07,.2,'noise');tone(660,405,.07,.08,'square');break;
 case 'wind':tone(75,196,.91,.22,'triangle');tone(450,1100,.83,.15,'noise');break;
 case 'warn':tone(620,610,.22,.22,'triangle');tone(810,830,.25,.2,'triangle',.145);break;
 case 'sweep':tone(450,3800,.5,.41,'noise');tone(241,72,.44,.23,'triangle');break;
 case 'slam':tone(118,34,1.02,.93);tone(2300,85,.8,.69,'noise');tone(470,3700,.78,.2,'noise',.06);tone(175,160,.67,.14,'triangle',.05);break;
 case 'jump':tone(178,530,.32,.27,'triangle');tone(1400,2850,.18,.12,'noise');break;
 case 'land':tone(385,150,.22,.26,'noise');break;
 case 'slash':case 'dash':tone(2100,318,.31,.28,'noise');tone(220,330,.17,.15,'triangle');break;
 case 'parry':case 'clang':tone(2200,1860,.35,.1);tone(870,870,.4,.15);tone(4380,1890,.17,.24,'noise');break;
 case 'hurt':tone(110,40,.32,.45,'sawtooth');tone(1800,235,.18,.44,'noise');break;
 case 'open':tone(480,490,.54,.23);tone(730,735,.65,.15,'sine',.1);break;
 case 'reel':tone(295,90,.53,.18,'triangle');break;
 case 'fire':tone(1600,135,.22,.39,'triangle');tone(7800,450,.13,.19,'noise');break;
 case 'counter':tone(197,60,.49,.52);tone(5400,222,.38,.35,'noise');tone(988,988,.54,.16,'sine',.068);break;
 case 'burst':tone(177,42,.4,.58);tone(3300,129,.51,.33,'noise');break;
 case 'lost':tone(330,82,1.4,.32,'triangle');break;
 case 'won':[392,494,587,784].forEach((v,i)=>tone(v,v,1,.28,'triangle',1+i*.11));break
 }
}
