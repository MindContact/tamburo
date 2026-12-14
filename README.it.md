# tamburo

*[English](README.md)*

Una batteria sintetizzata in JavaScript puro, come device per tracker: dodici
pezzi, nessun campione. La nota sceglie il pezzo (C cassa, C# rim, D
rullante, D# clap, E tom basso, F tom medio, F# hi-hat chiuso, G tom alto, G#
cowbell, A hi-hat aperto, A# crash, B ride); le ottave diverse dalla 4
riaccordano i pezzi intonati. Ogni pezzo risuona per conto suo, così un
hi-hat non taglia la cassa sulla stessa traccia; i due hi-hat si smorzano a
vicenda.

Il nome: *tamburo*, in inglese "drum".

Nessuna dipendenza, nessuna build: moduli ES che girano in un AudioWorklet
nel browser e in Node, dove si può provare e renderizzare offline. Nato
dentro [Hexline](https://github.com/MindContact/hexline), il tracker che lo
suona.

## Moduli

| Modulo | Cosa esporta |
|---|---|
| `src/device.js` | il device per tracker (export di default) e `PIECES`, i nomi dei dodici pezzi |
| `src/voices.js` | `Voices`, `TICK_RATE`: il device suonato con più voci, fuori da un tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | il processor AudioWorklet `'tamburo'`: `Voices` dietro una porta di messaggi |
| `src/node.js` | `createTamburoNode(ctx, { voices })`: carica il worklet, restituisce il nodo |
| `src/editor.js` | l'editor dello strumento per una pagina host (export di default): `{ id, build(kit, instrument) }` |
| `src/dsp.js` | i pezzi di cui è fatto: un filtro a stato variabile, rumore |

## Come device di un tracker

`src/device.js` esporta un descrittore nell'interfaccia dei device di Hexline
(`docs/devices.md` in quel repository, api 1): `id` `'drums'`,
`createInstrument()`, `presets()`, `commands` e `create(sampleRate)`.
Un'istanza suona una nota alla volta: `noteOn(instrument, pitch)`,
`noteOff()`, `command(letter, param)`, `tick(pitch)` una volta per tick e
`render(...)` a blocchi.

```js
import device from './tamburo/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // nota MIDI
synth.tick(60);                         // una volta per tick: 50 volte al secondo a 125 BPM
synth.render(buffer, 960);              // mono
synth.noteOff();
```

## Lo strumento

| Campo | Significato |
|---|---|
| `drive`, `tone`, `grit` | overdrive, brillantezza 0–1, riduzione della frequenza di campionamento 0–1 |
| `kickSweep`, `kickClick` | sweep di pitch e clic della cassa |
| `snap` | rumore del rullante |
| `volume` | 0–1 |
| `pieces` | dodici `{ tune, decay, level }`: semitoni, un fattore sulla durata del pezzo, 0–1 |

## In una pagina

`src/node.js` carica il worklet e restituisce un `AudioWorkletNode` che suona
il device con più voci, senza bisogno di un tracker:

```js
import { createTamburoNode } from './tamburo/src/node.js';

const ctx = new AudioContext();
const node = await createTamburoNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Kit analog boom' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

I messaggi: `instrument` (i campi della tabella qui sopra), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
sono elencati in cima a `src/worklet.js`.

Senza worklet (in Node, in un test, in un tuo processor) usa `Voices`:

```js
import { Voices } from './tamburo/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Kit analog boom');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, sovrascrive i buffer
voices.noteOff(60);
```

## Come plugin

Un host che parla l'interfaccia dei device di Hexline prende due moduli: il
device (`src/device.js`, puro calcolo, per il thread audio) e l'editor del
suo strumento (`src/editor.js`, DOM, per la pagina). L'editor esporta `{ id,
build(kit, instrument) }`: `build` restituisce i controlli, fatti con il
`kit` che l'host gli passa (`kit.range`, `kit.select`, `kit.section`...,
descritto in `docs/devices.md` di Hexline), quindi non porta stili né
framework. In Hexline le due righe sono:

```js
import drums from '../../lib/tamburo/src/device.js';     // src/devices/index.js
import drums from '../../lib/tamburo/src/editor.js';     // src/devices/editors.js
```

## Sviluppo

```bash
npm test        # node:test, nessuna dipendenza
npm run demo    # serve il repo su :8150, apri /examples/ (node tools/serve.mjs [porta])
```

La pagina in `examples/` suona una breve frase con ogni preset.

## Licenza

[MIT](LICENSE) © MindContact | Roberto Luttino
