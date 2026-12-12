# tamburo

A synthesized drum kit in plain JavaScript, as a tracker device: twelve
pieces, no samples. The note picks the piece (C kick, C# rim, D snare, D#
clap, E low tom, F mid tom, F# closed hat, G high tom, G# cowbell, A open
hat, A# crash, B ride); octaves away from 4 retune the tuned pieces. Every
piece rings on its own, so a hat does not cut the kick on the same track;
the two hats choke each other.

The name: *tamburo* is "drum" in Italian.

No dependencies, no build: ES modules that run in an AudioWorklet in the
browser and in Node, where you can test and render offline. Born inside
[Hexline](https://github.com/MindContact/hexline), the tracker that plays it.

## Modules

| Module | What it exports |
|---|---|
| `src/device.js` | the tracker device (default export) and `PIECES`, the names of the twelve pieces |
| `src/dsp.js` | the pieces it is built from: a state-variable filter, noise |

## As a tracker device

`src/device.js` exports a descriptor in Hexline's device interface
(`docs/devices.md` there, api 1): `id` `'drums'`, `createInstrument()`,
`presets()`, `commands` and `create(sampleRate)`. An instance plays one note
at a time: `noteOn(instrument, pitch)`, `noteOff()`, `command(letter, param)`,
`tick(pitch)` once per tick and `render(...)` in blocks.

```js
import device from './tamburo/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // MIDI note
synth.tick(60);                         // once per tick: 50 times a second at 125 BPM
synth.render(buffer, 960);              // mono
synth.noteOff();
```

## The instrument

| Field | Meaning |
|---|---|
| `drive`, `tone`, `grit` | overdrive, brightness 0–1, sample-rate reduction 0–1 |
| `kickSweep`, `kickClick` | pitch sweep and click of the kick |
| `snap` | noise of the snare |
| `volume` | 0–1 |
| `pieces` | twelve `{ tune, decay, level }`: semitones, a factor on the piece's length, 0–1 |

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8150, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.
