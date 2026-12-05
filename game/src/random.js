// Seeded randomness for WORDBREW. Every shuffle and deal in a game comes
// from one mulberry32 stream, so a game started with the same seed plays
// exactly the same way — the screenshot modes rely on this.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that draws only from the given stream.
export function shuffle(array, rand) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Pick n distinct items from an array, using the stream.
export function pickMany(array, n, rand) {
  return shuffle(array, rand).slice(0, n);
}

// A seed from the page URL (?seed=123) or from the clock, so a normal game
// is fresh every time but a screenshot run is repeatable.
export function seedFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const given = Number(params.get('seed'));
  if (Number.isInteger(given) && given > 0) return given;
  return (Date.now() % 2147483647) || 1;
}
