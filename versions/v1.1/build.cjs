// Reuse the exact shell and embedded artwork from the version shown in the video.
// Only the readable JS block between the image loader and the game loop is replaced.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const read=name=>fs.readFileSync(path.join(root,name),'utf8')
const archived=read('versions/v1.0/Saltspire.html')
const start=archived.indexOf('// Tidewright • separate local combat study.')
const end=archived.indexOf('const metal=hookMask(mech);',start)
assert(start>0 && end>start && archived.indexOf('function worldPaint()',start)<end)
const shared=['engine','visual','sound'].map(n=>read('m4/src/'+n+'.js'))
const updated=['guide','voyage','bridge'].map(n=>read('versions/v1.1/src/'+n+'.js'))
const js=[...shared,...updated].join('\n')
assert(!/<\/script/i.test(js))
const built=archived.slice(0,start).replace('<title>Tidewright — Saltspire</title>','<title>Saltspire 1.1 — Rise of the Tidewright</title>')+js+'\n'+archived.slice(end)
const name=path.join(root,'Saltspire.html')
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(name,'utf8')===built,true,'Run npm run build to update Saltspire.html')
else {
 fs.writeFileSync(name+'.tmp',built)
 fs.renameSync(name+'.tmp',name)
}
