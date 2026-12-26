/** The same random generator Python and NumPy use (MT19937), so a seed gives the very same numbers here as on a computer. */
/** Set while a program waits for an answer, so running it again gives the same dice. */
export const luck: { seed: number | null } = { seed: null };
export class MT {
  m = new Uint32Array(624); i = 625; g: number | null = null;
  genrand(s: number) { const m = this.m; m[0] = s >>> 0; for (let i = 1; i < 624; i++) { const x = m[i - 1] ^ (m[i - 1] >>> 30); m[i] = (Math.imul(1812433253, x) + i) >>> 0; } this.i = 624; this.g = null; }
  byArray(k: number[]) { this.genrand(19650218); const m = this.m; let i = 1, j = 0; for (let c = Math.max(624, k.length); c; c--) { m[i] = ((m[i] ^ Math.imul(m[i - 1] ^ (m[i - 1] >>> 30), 1664525)) + k[j] + j) >>> 0; i++; j++; if (i >= 624) { m[0] = m[623]; i = 1; } if (j >= k.length) j = 0; } for (let c = 623; c; c--) { m[i] = ((m[i] ^ Math.imul(m[i - 1] ^ (m[i - 1] >>> 30), 1566083941)) - i) >>> 0; i++; if (i >= 624) { m[0] = m[623]; i = 1; } } m[0] = 0x80000000; this.i = 624; this.g = null; }
  next(): number { const m = this.m; if (this.i >= 624) { if (this.i === 625) this.genrand(luck.seed !== null ? luck.seed++ : (Date.now() ^ (Math.random() * 2 ** 32)) >>> 0); for (let k = 0; k < 624; k++) { const y = (m[k] & 0x80000000) | (m[(k + 1) % 624] & 0x7fffffff); m[k] = m[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); } this.i = 0; } let y = m[this.i++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18; return y >>> 0; }
  double() { const a = this.next() >>> 5, b = this.next() >>> 6; return (a * 67108864 + b) / 9007199254740992; }
  // Python's random module
  below(n: number) { if (n <= 0) return 0; const k = 32 - Math.clz32(n); let r = this.next() >>> (32 - k); while (r >= n) r = this.next() >>> (32 - k); return r; }
  gaussPy() { let z = this.g; this.g = null; if (z === null) { const x = this.double() * 2 * Math.PI, r = Math.sqrt(-2 * Math.log(1 - this.double())); z = Math.cos(x) * r; this.g = Math.sin(x) * r; } return z; }
  // NumPy's classic generator
  gaussNp() { if (this.g !== null) { const t = this.g; this.g = null; return t; } let a, b, r; do { a = 2 * this.double() - 1; b = 2 * this.double() - 1; r = a * a + b * b; } while (r >= 1 || r === 0); const f = Math.sqrt(-2 * Math.log(r) / r); this.g = f * a; return f * b; }
  masked(max: number) { if (max <= 0) return 0; let k = max; k |= k >>> 1; k |= k >>> 2; k |= k >>> 4; k |= k >>> 8; k |= k >>> 16; k >>>= 0; let v; do v = (this.next() & k) >>> 0; while (v > max); return v; }
}
