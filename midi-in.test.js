import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseMidi, VERSION } from './midi-in.js';

test('the version matches package.json', () => {
  assert.equal(VERSION, JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).version);
});

test('notes: on with velocity, off, and note-on at velocity 0 as off', () => {
  assert.deepEqual(parseMidi([0x90, 60, 127]), { type: 'noteOn', note: 60, velocity: 1, channel: 1 });
  assert.equal(parseMidi([0x93, 60, 64]).channel, 4);
  assert.ok(Math.abs(parseMidi([0x90, 60, 64]).velocity - 64 / 127) < 1e-9);
  assert.deepEqual(parseMidi([0x80, 60, 40]), { type: 'noteOff', note: 60, channel: 1 });
  assert.deepEqual(parseMidi([0x90, 60, 0]), { type: 'noteOff', note: 60, channel: 1 });
});

test('pitch bend runs -1 to 1 with 0 at rest', () => {
  assert.equal(parseMidi([0xe0, 0, 64]).value, 0);
  assert.equal(parseMidi([0xe0, 0, 0]).value, -1);
  assert.equal(parseMidi([0xe0, 127, 127]).value, 1);
});

test('controllers, clock and transport; everything else is ignored', () => {
  assert.deepEqual(parseMidi([0xb0, 1, 127]), { type: 'cc', controller: 1, value: 1, channel: 1 });
  assert.deepEqual(parseMidi([0xf8]), { type: 'clock' });
  assert.deepEqual(parseMidi([0xfa]), { type: 'start' });
  assert.deepEqual(parseMidi([0xfb]), { type: 'continue' });
  assert.deepEqual(parseMidi([0xfc]), { type: 'stop' });
  for (const junk of [[], null, [0xfe], [0xf0, 1, 2, 0xf7], [0xc0, 5], [0xd0, 9], [60, 100]]) assert.equal(parseMidi(junk), null);
});
