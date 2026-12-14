# tamburo

*[Italiano](README.it.md)*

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
| `src/voices.js` | `Voices`, `TICK_RATE`: the device played with several voices, outside a tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | the AudioWorklet processor `'tamburo'`: `Voices` behind a message port |
| `src/node.js` | `createTamburoNode(ctx, { voices })`: loads the worklet, returns the node |
| `src/editor.js` | the instrument editor for a host page (default export): `{ id, build(kit, instrument) }` |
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

## In a page

`src/node.js` loads the worklet and gives back an `AudioWorkletNode` that
plays the device with several voices, no tracker needed:

```js
import { createTamburoNode } from './tamburo/src/node.js';

const ctx = new AudioContext();
const node = await createTamburoNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Kit analog boom' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

The messages: `instrument` (the fields of the table above), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
they are listed at the top of `src/worklet.js`.

Without a worklet (in Node, in a test, in your own processor) use `Voices`:

```js
import { Voices } from './tamburo/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Kit analog boom');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, overwrites the buffers
voices.noteOff(60);
```

## As a plugin

A host that speaks Hexline's device interface takes two modules: the device
(`src/device.js`, pure computation, for the audio thread) and the editor of
its instrument (`src/editor.js`, DOM, for the page). The editor exports
`{ id, build(kit, instrument) }`: `build` returns the controls, made with
the `kit` the host passes (`kit.range`, `kit.select`, `kit.section`...,
described in Hexline's `docs/devices.md`), so it carries no styles and no
framework. In Hexline the two lines are:

```js
import drums from '../../lib/tamburo/src/device.js';     // src/devices/index.js
import drums from '../../lib/tamburo/src/editor.js';     // src/devices/editors.js
```

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8150, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.

## License

[MIT](LICENSE) © MindContact | Roberto Luttino
