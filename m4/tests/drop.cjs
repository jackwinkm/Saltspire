const fs=require('fs');
(async()=>{
const name=process.argv[2]||'isolated',g=await require('./load.cjs')(false,fs.readFileSync('m4/src/'+name+'.js','utf8'))
for(let r=1;r<=3;r++){
 const s=g.info();s.round=r;s.f=g.cue(r).impact;s.target=720
 const h=g.rig().hook
 let lowest=0
 for(let y=0;y<418;y++)for(let x=0;x<440;x++)if(g.mask(x,y))lowest=Math.max(lowest,.95*((x-301)*Math.sin(h.angle)+(y-19)*Math.cos(h.angle)))
 console.log('Swing',r,' Tilt',h.angle,' Metal below pin',lowest.toFixed(2),' Clearance at impact',(626-h.y-lowest).toFixed(2),'px')
}
})()
