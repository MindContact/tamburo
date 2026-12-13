import { test } from 'node:test';
import assert from 'node:assert/strict';
import { device, PIECES, Voices } from '../src/index.js';
import { SR, TICK, checkDescriptor, checkPresets, checkVoices } from './contract.mjs';

test('the device follows the tracker contract', () => {
  checkDescriptor(device);
});

test('every preset sounds, stays finite and stops after release', () => {
  checkPresets(device);
});

test('every piece sounds and ends; hats choke each other', () => {
  const kitIns = device.createInstrument();
  assert.equal(PIECES.length, 12);
  for (let piece = 0; piece < 12; piece++) {
    const d = device.create(SR);
    d.noteOn(kitIns, 60 + piece);
    const buf = new Float32Array(TICK);
    let e = 0;
    for (let t = 0; t < 10; t++) { d.render(buf, TICK); for (const x of buf) e += x * x; }
    assert.ok(e > 0.01, `piece ${piece} sounds`);
    for (let t = 0; t < 600 && d.hits[piece].active; t++) d.render(buf, TICK);
    assert.equal(d.hits[piece].active, false, `piece ${piece} ends`);
  }
  const d = device.create(SR);
  d.noteOn(kitIns, 69);
  d.noteOn(kitIns, 66);
  assert.equal(d.hits[9].active, false, 'closed hat chokes open hat');
  assert.equal(d.hits[6].active, true);
});

test('Voices plays it polyphonically, outside a tracker', () => {
  checkVoices(Voices, device);
});

test('the editor builds controls with the kit it is given', async () => {
  const editor = (await import('../src/editor.js')).default;
  assert.equal(editor.id, device.id);
  assert.equal(typeof editor.build, 'function');
});
