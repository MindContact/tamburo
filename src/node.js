// Main-thread side: loads the worklet into an AudioContext and returns the
// node, connected to nothing. Talk to it with `node.port.postMessage` (the
// messages are listed in worklet.js). `voices`: how many notes at once.

export async function createTamburoNode(ctx, { voices = 8 } = {}) {
  await ctx.audioWorklet.addModule(new URL('./worklet.js', import.meta.url));
  return new AudioWorkletNode(ctx, 'tamburo', {
    numberOfInputs: 0,
    outputChannelCount: [2],
    processorOptions: { voices },
  });
}
