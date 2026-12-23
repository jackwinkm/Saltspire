const expedition=makeVoyage(can,()=>ac,()=>mixBus,hero);
function seaFoam(){
 if(S.round<2||S.mode!=='play')return;
 const f=S.f,v=S.round>=3,col=v?'#ffb86b':cyan;
 if(f>=9&&f<46){
  rect(0,deck-6,996,6,col);
  for(let j=0;j<7;j++){const x=970-j*140-(f*4)%140;line(x,598,x-16,607,5,col);line(x,616,x-16,607,5,col)}
 }else if(f>=46&&f<=94){
  const x=1010-22*(f-46);glow(x,548,165,col,.5);
  for(let j=85;j>=0;j--){
   const h=(v?119:61)*Math.exp(-j*.037)*(1+.15*sin(j+f));rect(x+j*3,deck-h,4,h,j<5?white:j<19?col:'#1396b6ae')
  }
 }
}
function worldPaint(){
 if(!offshore){expedition.draw();return}
 draw();
 if(S.paused){
  drawControls(c,trial?'Harbor practice':'Tidewright',true,true,
    'Jump on the blue arrows. Face right and fire when the core opens.',true)
  return
 }
 if(S.mode==='won'&&S.victory>90){
  const a=expedition.state();c.save();c.globalAlpha=ease((S.victory-90)/48);
  plate(291,132,1018,169,'#05142af4','#f9b857');
  txt(trial?'TIDEWRIGHT  /  CHALLENGE CLEAR':'SALTSPIRE  /  THE BELLS RING AGAIN',800,187,41,sun,'center');
  txt(trial?'ENTER   /   RETURN TO TITLE':(a.visited.length+1)+' / 10 ROOMS     •     '+(a.kills+1)+' DEFEATED     •     '+(a.deaths+tally)+' FALLS     •     '+(hull>5?'TIDE HEART':'NO HEART'),800,250,27,white,'center');c.restore()
 }
}
