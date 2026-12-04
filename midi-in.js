/**
 * midi-in: a MIDI keyboard plays a web app.
 * https://github.com/csciuto/midi-in
 *
 * One file, no dependencies. Apps keep a copy at a pinned version (see the README) instead of loading
 * it from here at run time, so nothing changes under an app until it chooses to update.
 *
 * Works in Chrome, Edge and Firefox. Safari has no Web MIDI.
 */
export const VERSION = '1.0.0';

/**
 * Decode one MIDI message.
 * @param {ArrayLike<number>} data the message's bytes
 * @returns {object|null} one of
 *   { type: 'noteOn', note, velocity, channel }     velocity 0..1 (a note-on at velocity 0 is a noteOff)
 *   { type: 'noteOff', note, channel }
 *   { type: 'cc', controller, value, channel }      value 0..1
 *   { type: 'bend', value, channel }                -1..1, 0 at rest
 *   { type: 'clock' | 'start' | 'continue' | 'stop' }
 *   null for anything else
 */
export function parseMidi(data) {
  if (!data || !data.length) return null;
  const status = data[0], a = data[1] ?? 0, b = data[2] ?? 0;
  if (status === 0xf8) return { type: 'clock' };
  if (status === 0xfa) return { type: 'start' };
  if (status === 0xfb) return { type: 'continue' };
  if (status === 0xfc) return { type: 'stop' };
  if (status < 0x80 || status >= 0xf0) return null;
  const kind = status & 0xf0, channel = (status & 0x0f) + 1;
  if (kind === 0x90 && b > 0) return { type: 'noteOn', note: a, velocity: b / 127, channel };
  if (kind === 0x80 || kind === 0x90) return { type: 'noteOff', note: a, channel };
  if (kind === 0xb0) return { type: 'cc', controller: a, value: b / 127, channel };
  if (kind === 0xe0) {
    const raw = (a | (b << 7)) - 8192;
    return { type: 'bend', value: Math.max(-1, Math.min(1, raw / (raw < 0 ? 8192 : 8191))), channel };
  }
  return null;
}
