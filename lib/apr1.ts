// APR1 (Apache MD5) htpasswd hashing.
// Pure JS implementation using the SubtleCrypto MD5? Browsers don't have MD5,
// so we use a minimal MD5 implementation here.

function md5Bytes(input: Uint8Array): Uint8Array {
  // Standard MD5 implementation operating on bytes -> 16-byte digest
  const bits = input.length * 8;
  const padLen = ((bits + 64) >>> 9) << 4;
  const x = new Int32Array(padLen + 16);
  for (let i = 0; i < input.length; i++) {
    x[i >> 2] |= input[i] << ((i & 3) << 3);
  }
  x[input.length >> 2] |= 0x80 << ((input.length & 3) << 3);
  x[padLen + 14] = bits;

  let a = 0x67452301 | 0;
  let b = -0x10325477 | 0;
  let c = -0x67452302 | 0;
  let d = 0x10325476 | 0;

  function ad(x: number, y: number) {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  }
  function rl(n: number, c: number) {
    return (n << c) | (n >>> (32 - c));
  }
  function cmn(q: number, a: number, b: number, x: number, s: number, t: number) {
    return ad(rl(ad(ad(a, q), ad(x, t)), s), b);
  }
  function ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return cmn(c ^ (b | ~d), a, b, x, s, t);
  }

  for (let i = 0; i < x.length; i += 16) {
    const oa = a, ob = b, oc = c, od = d;
    a = ff(a, b, c, d, x[i + 0], 7, -680876936);
    d = ff(d, a, b, c, x[i + 1], 12, -389564586);
    c = ff(c, d, a, b, x[i + 2], 17, 606105819);
    b = ff(b, c, d, a, x[i + 3], 22, -1044525330);
    a = ff(a, b, c, d, x[i + 4], 7, -176418897);
    d = ff(d, a, b, c, x[i + 5], 12, 1200080426);
    c = ff(c, d, a, b, x[i + 6], 17, -1473231341);
    b = ff(b, c, d, a, x[i + 7], 22, -45705983);
    a = ff(a, b, c, d, x[i + 8], 7, 1770035416);
    d = ff(d, a, b, c, x[i + 9], 12, -1958414417);
    c = ff(c, d, a, b, x[i + 10], 17, -42063);
    b = ff(b, c, d, a, x[i + 11], 22, -1990404162);
    a = ff(a, b, c, d, x[i + 12], 7, 1804603682);
    d = ff(d, a, b, c, x[i + 13], 12, -40341101);
    c = ff(c, d, a, b, x[i + 14], 17, -1502002290);
    b = ff(b, c, d, a, x[i + 15], 22, 1236535329);

    a = gg(a, b, c, d, x[i + 1], 5, -165796510);
    d = gg(d, a, b, c, x[i + 6], 9, -1069501632);
    c = gg(c, d, a, b, x[i + 11], 14, 643717713);
    b = gg(b, c, d, a, x[i + 0], 20, -373897302);
    a = gg(a, b, c, d, x[i + 5], 5, -701558691);
    d = gg(d, a, b, c, x[i + 10], 9, 38016083);
    c = gg(c, d, a, b, x[i + 15], 14, -660478335);
    b = gg(b, c, d, a, x[i + 4], 20, -405537848);
    a = gg(a, b, c, d, x[i + 9], 5, 568446438);
    d = gg(d, a, b, c, x[i + 14], 9, -1019803690);
    c = gg(c, d, a, b, x[i + 3], 14, -187363961);
    b = gg(b, c, d, a, x[i + 8], 20, 1163531501);
    a = gg(a, b, c, d, x[i + 13], 5, -1444681467);
    d = gg(d, a, b, c, x[i + 2], 9, -51403784);
    c = gg(c, d, a, b, x[i + 7], 14, 1735328473);
    b = gg(b, c, d, a, x[i + 12], 20, -1926607734);

    a = hh(a, b, c, d, x[i + 5], 4, -378558);
    d = hh(d, a, b, c, x[i + 8], 11, -2022574463);
    c = hh(c, d, a, b, x[i + 11], 16, 1839030562);
    b = hh(b, c, d, a, x[i + 14], 23, -35309556);
    a = hh(a, b, c, d, x[i + 1], 4, -1530992060);
    d = hh(d, a, b, c, x[i + 4], 11, 1272893353);
    c = hh(c, d, a, b, x[i + 7], 16, -155497632);
    b = hh(b, c, d, a, x[i + 10], 23, -1094730640);
    a = hh(a, b, c, d, x[i + 13], 4, 681279174);
    d = hh(d, a, b, c, x[i + 0], 11, -358537222);
    c = hh(c, d, a, b, x[i + 3], 16, -722521979);
    b = hh(b, c, d, a, x[i + 6], 23, 76029189);
    a = hh(a, b, c, d, x[i + 9], 4, -640364487);
    d = hh(d, a, b, c, x[i + 12], 11, -421815835);
    c = hh(c, d, a, b, x[i + 15], 16, 530742520);
    b = hh(b, c, d, a, x[i + 2], 23, -995338651);

    a = ii(a, b, c, d, x[i + 0], 6, -198630844);
    d = ii(d, a, b, c, x[i + 7], 10, 1126891415);
    c = ii(c, d, a, b, x[i + 14], 15, -1416354905);
    b = ii(b, c, d, a, x[i + 5], 21, -57434055);
    a = ii(a, b, c, d, x[i + 12], 6, 1700485571);
    d = ii(d, a, b, c, x[i + 3], 10, -1894986606);
    c = ii(c, d, a, b, x[i + 10], 15, -1051523);
    b = ii(b, c, d, a, x[i + 1], 21, -2054922799);
    a = ii(a, b, c, d, x[i + 8], 6, 1873313359);
    d = ii(d, a, b, c, x[i + 15], 10, -30611744);
    c = ii(c, d, a, b, x[i + 6], 15, -1560198380);
    b = ii(b, c, d, a, x[i + 13], 21, 1309151649);
    a = ii(a, b, c, d, x[i + 4], 6, -145523070);
    d = ii(d, a, b, c, x[i + 11], 10, -1120210379);
    c = ii(c, d, a, b, x[i + 2], 15, 718787259);
    b = ii(b, c, d, a, x[i + 9], 21, -343485551);

    a = ad(a, oa);
    b = ad(b, ob);
    c = ad(c, oc);
    d = ad(d, od);
  }

  const out = new Uint8Array(16);
  [a, b, c, d].forEach((v, i) => {
    out[i * 4 + 0] = v & 0xff;
    out[i * 4 + 1] = (v >> 8) & 0xff;
    out[i * 4 + 2] = (v >> 16) & 0xff;
    out[i * 4 + 3] = (v >> 24) & 0xff;
  });
  return out;
}

function concat(...arrs: Uint8Array[]) {
  const total = arrs.reduce((a, b) => a + b.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const a of arrs) {
    out.set(a, pos);
    pos += a.length;
  }
  return out;
}

const ITOA64 =
  "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function to64(v: number, n: number) {
  let s = "";
  while (--n >= 0) {
    s += ITOA64[v & 0x3f];
    v >>= 6;
  }
  return s;
}

function randomSalt(len = 8) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let s = "";
  for (let i = 0; i < len; i++) s += ITOA64[bytes[i] & 0x3f];
  return s;
}

const enc = (s: string) => new TextEncoder().encode(s);

export function apr1(password: string, salt?: string): string {
  const magic = "$apr1$";
  const s = salt || randomSalt(8);
  const pwd = enc(password);
  const saltB = enc(s);

  // start = pwd + magic + salt
  let ctx = concat(pwd, enc(magic), saltB);

  // alt = md5(pwd + salt + pwd)
  const alt = md5Bytes(concat(pwd, saltB, pwd));

  // For each block of 16 bytes, append alt
  for (let i = pwd.length; i > 0; i -= 16) {
    ctx = concat(ctx, alt.subarray(0, Math.min(16, i)));
  }

  // For each bit of pwd.length, append \0 or first byte of pwd
  for (let i = pwd.length; i > 0; i >>= 1) {
    if (i & 1) {
      ctx = concat(ctx, new Uint8Array([0]));
    } else {
      ctx = concat(ctx, pwd.subarray(0, 1));
    }
  }

  let final = md5Bytes(ctx);

  for (let i = 0; i < 1000; i++) {
    let c: Uint8Array = new Uint8Array(0);
    if (i & 1) c = concat(c, pwd);
    else c = concat(c, final);
    if (i % 3) c = concat(c, saltB);
    if (i % 7) c = concat(c, pwd);
    if (i & 1) c = concat(c, final);
    else c = concat(c, pwd);
    final = md5Bytes(c);
  }

  let out = "";
  out += to64((final[0] << 16) | (final[6] << 8) | final[12], 4);
  out += to64((final[1] << 16) | (final[7] << 8) | final[13], 4);
  out += to64((final[2] << 16) | (final[8] << 8) | final[14], 4);
  out += to64((final[3] << 16) | (final[9] << 8) | final[15], 4);
  out += to64((final[4] << 16) | (final[10] << 8) | final[5], 4);
  out += to64(final[11], 2);

  return `${magic}${s}$${out}`;
}
