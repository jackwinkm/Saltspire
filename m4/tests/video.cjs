// Check the single-file build, the 17 prompt texts and the M4 code sections
// retained in the game. All paths below refer to the recording version.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const reference = require('../../reference/video-build.json')
const root = path.resolve(__dirname, '../..')
const read = name => fs.readFileSync(path.join(root, name))
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const html = read(reference.game)
assert.equal(sha256(html), reference.sha256, 'The original video build changed')

// The order and newlines here are the ones used to assemble v1.0.
const files = ['engine.js', 'visual.js', 'sound.js', 'voyage.js', 'bridge.js']
const modules = new Map(files.map(file => [file, read('m4/src/' + file)]))
const js = files.map(file => modules.get(file).toString('utf8')).join('\n')
const start = html.indexOf('// Tidewright • separate local combat study.')
const end = html.indexOf('const metal=hookMask(mech);', start)
assert(start > 0 && end > start)
assert(html.subarray(start, end).equals(Buffer.from(js + '\n')),
  'The five source modules must match the JavaScript embedded in v1.0')

const prompts = fs.readdirSync(path.join(root, 'prompts')).filter(f => f.endsWith('.txt')).sort()
assert.equal(prompts.length, 17)
assert.deepEqual(prompts, Object.keys(reference.prompts).sort())
for (const file of prompts) {
  assert.equal(sha256(read('prompts/' + file)), reference.prompts[file], file + ' changed')
}
assert.equal(reference.sections.length, 6)
for (const part of reference.sections) {
  assert(prompts.includes(part.prompt))
  const block = modules.get(part.source).subarray(part.offset, part.offset + part.bytes)
  assert.equal(block.length, part.bytes)
  assert.equal(sha256(block), part.sha256, 'Code mismatch for ' + part.prompt)
}
console.log('PASS: original v1.0 HTML, five embedded modules, 17 prompts and six M4 code sections.')
