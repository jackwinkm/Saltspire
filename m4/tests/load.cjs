// Portable adapter for the production probes. Load the actual embedded crab sprite.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const root = path.resolve(__dirname, '../..');
module.exports = async (render = false, engine = null) => {
  assert.equal(render, false, 'These tests only simulate the encounter.');
  const html = fs.readFileSync(path.join(root, 'versions/v1.0/Saltspire.html'), 'utf8');
  const source = fs.readFileSync(path.join(root, 'm4/src/engine.js'), 'utf8');
  const start = html.indexOf(source);
  assert(start >= 0, 'engine.js does not match the v1.0 game');
  // Execute the exact text from the game for the final test, using earlier builds for comparison.
  const code = !engine || engine === source ? html.slice(start, start + source.length) : engine;
  const from = html.indexOf('Promise.all([');
  const end = html.indexOf('].map(src=>', from);
  assert(from > 0 && end > from);
  const images = JSON.parse(html.slice(from + 'Promise.all('.length, end + 1));
  assert.equal(images.length, 7);
  const crab = await loadImage(Buffer.from(images[1].split(',')[1], 'base64'));
  const api = new Function('document', 'mech', code + `
    const metal = hookMask(mech);
    return {
      cue, reset, tick, down, up, rig, info: () => S,
      mask: (x,y) => inMetal({x:301*.95, y:19*.95, angle:0}, x*.95, y*.95)
    };`);
  return api({createElement: () => createCanvas(440,418)}, crab);
};
