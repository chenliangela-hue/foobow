// Shared by the daily blessing and the puzzle dialog. No graphics imports on first paint.
export function createBloom(host, allowed = () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  load = () => import('./bloom.mjs')) {
  let pending;
  let renderer;
  let generation = 0;
  let unavailable = false;

  async function show(progress = 1) {
    if (unavailable || !allowed()) return;
    const request = ++generation;
    try {
      pending ??= load();
      const module = await pending;
      if (request !== generation || !host.isConnected || !allowed()) return;
      renderer = module;
      if (renderer.bloom(host, progress) === false) unavailable = true;
    } catch {
      // A blocked asset or driver must not interrupt the text or puzzle.
      unavailable = true;
      close();
    }
  }
  function close() {
    generation++;
    renderer?.clearBloom(host);
    renderer = undefined;
  }
  return { show, close };
}
