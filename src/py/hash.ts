/** SHA-1 (the names git gives to commits), SHA-256 (fingerprints of files) and MD5 (quick, not for secrets). */
const rot = (x: number, n: number) => (x << n) | (x >>> (32 - n)), hex = (x: number) => (x >>> 0).toString(16).padStart(8, '0');
function words(s: string): number[] {
  const b = [...unescape(encodeURIComponent(s))].map(c => c.charCodeAt(0)), n = b.length, w: number[] = []; b.push(0x80); while (b.length % 64 !== 56) b.push(0); const hi = Math.floor(n / 536870912), lo = (n * 8) >>> 0; for (const q of [hi, lo]) b.push(q >>> 24 & 255, q >>> 16 & 255, q >>> 8 & 255, q & 255);
  for (let i = 0; i < b.length; i += 4) w.push(b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]); return w;
}
export function sha1(s: string): string {
  const m = words(s), h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  for (let o = 0; o < m.length; o += 16) { const w = m.slice(o, o + 16); for (let i = 16; i < 80; i++) w[i] = rot(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1); let [a, b, c, d, e] = h; for (let i = 0; i < 80; i++) { const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6], t = (rot(a, 5) + f + e + k + w[i]) | 0; e = d; d = c; c = rot(b, 30); b = a; a = t; } [a, b, c, d, e].forEach((x, i) => { h[i] = (h[i] + x) | 0; }); }
  return h.map(hex).join('');
}
const PR: number[] = []; for (let n = 2; PR.length < 64; n++) if (PR.every(p => n % p)) PR.push(n);
const frac = (x: number) => ((x - Math.floor(x)) * 4294967296) | 0, K = PR.map(p => frac(Math.cbrt(p)));
export function sha256(s: string): string {
  const m = words(s), h = PR.slice(0, 8).map(p => frac(Math.sqrt(p))), r = (x: number, n: number) => rot(x, 32 - n);
  for (let o = 0; o < m.length; o += 16) { const w = m.slice(o, o + 16); for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0; } let [a, b, c, d, e, f, g, z] = h; for (let i = 0; i < 64; i++) { const t = (z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; z = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0; } [a, b, c, d, e, f, g, z].forEach((x, i) => { h[i] = (h[i] + x) | 0; }); }
  return h.map(hex).join('');
}
const SHIFT = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], swap = (x: number) => (x << 24) | ((x & 0xff00) << 8) | ((x >>> 8) & 0xff00) | (x >>> 24);
export function md5(s: string): string {
  const m = words(s).map(swap), h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]; [m[m.length - 2], m[m.length - 1]] = [swap(m[m.length - 1]), swap(m[m.length - 2])];
  for (let o = 0; o < m.length; o += 16) {
    let [a, b, c, d] = h;
    for (let i = 0; i < 64; i++) { const q = i >> 4, f = q === 0 ? (b & c) | (~b & d) : q === 1 ? (d & b) | (~d & c) : q === 2 ? b ^ c ^ d : c ^ (b | ~d), g = [i, 5 * i + 1, 3 * i + 5, 7 * i][q] % 16; [a, d, c, b] = [d, c, b, (b + rot((a + f + Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) + m[o + g]) | 0, SHIFT[q * 4 + (i % 4)])) | 0]; }
    [a, b, c, d].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
  }
  return h.map(v => hex(swap(v))).join('');
}
