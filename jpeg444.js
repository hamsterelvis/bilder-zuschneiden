/* Kleiner JPEG-Encoder (Baseline, 4:4:4 ohne Farb-Unterabtastung, 300 dpi, sRGB-Profil).
   Browser speichern JPEGs unter 100 % meist mit halbierter Farbauflösung (4:2:0);
   Photoshop speichert bei hoher Qualität in 4:4:4. Dieser Encoder macht es wie Photoshop.
   Grundlage: klassischer JPEG-Encoder nach ITU T.81 (Standard-Huffman-Tabellen, AAN-DCT). */
(function (global) {
  'use strict';
  const ZZ = [0,1,5,6,14,15,27,28,2,4,7,13,16,26,29,42,3,8,12,17,25,30,41,43,9,11,18,24,31,40,44,53,10,19,23,32,39,45,52,54,20,22,33,38,46,51,55,60,21,34,37,47,50,56,59,61,35,36,48,49,57,58,62,63];
  const YQ = [16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
  const CQ = [17,18,24,47,99,99,99,99,18,21,26,66,99,99,99,99,24,26,56,99,99,99,99,99,47,66,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99];
  const DC_L_NRC = [0,0,1,5,1,1,1,1,1,1,0,0,0,0,0,0,0], DC_L_VAL = [0,1,2,3,4,5,6,7,8,9,10,11];
  const AC_L_NRC = [0,0,2,1,3,3,2,4,3,5,5,4,4,0,0,1,0x7d];
  const AC_L_VAL = [0x01,0x02,0x03,0x00,0x04,0x11,0x05,0x12,0x21,0x31,0x41,0x06,0x13,0x51,0x61,0x07,0x22,0x71,0x14,0x32,0x81,0x91,0xa1,0x08,0x23,0x42,0xb1,0xc1,0x15,0x52,0xd1,0xf0,0x24,0x33,0x62,0x72,0x82,0x09,0x0a,0x16,0x17,0x18,0x19,0x1a,0x25,0x26,0x27,0x28,0x29,0x2a,0x34,0x35,0x36,0x37,0x38,0x39,0x3a,0x43,0x44,0x45,0x46,0x47,0x48,0x49,0x4a,0x53,0x54,0x55,0x56,0x57,0x58,0x59,0x5a,0x63,0x64,0x65,0x66,0x67,0x68,0x69,0x6a,0x73,0x74,0x75,0x76,0x77,0x78,0x79,0x7a,0x83,0x84,0x85,0x86,0x87,0x88,0x89,0x8a,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9a,0xa2,0xa3,0xa4,0xa5,0xa6,0xa7,0xa8,0xa9,0xaa,0xb2,0xb3,0xb4,0xb5,0xb6,0xb7,0xb8,0xb9,0xba,0xc2,0xc3,0xc4,0xc5,0xc6,0xc7,0xc8,0xc9,0xca,0xd2,0xd3,0xd4,0xd5,0xd6,0xd7,0xd8,0xd9,0xda,0xe1,0xe2,0xe3,0xe4,0xe5,0xe6,0xe7,0xe8,0xe9,0xea,0xf1,0xf2,0xf3,0xf4,0xf5,0xf6,0xf7,0xf8,0xf9,0xfa];
  const DC_C_NRC = [0,0,3,1,1,1,1,1,1,1,1,1,0,0,0,0,0], DC_C_VAL = [0,1,2,3,4,5,6,7,8,9,10,11];
  const AC_C_NRC = [0,0,2,1,2,4,4,3,4,7,5,4,4,0,1,2,0x77];
  const AC_C_VAL = [0x00,0x01,0x02,0x03,0x11,0x04,0x05,0x21,0x31,0x06,0x12,0x41,0x51,0x07,0x61,0x71,0x13,0x22,0x32,0x81,0x08,0x14,0x42,0x91,0xa1,0xb1,0xc1,0x09,0x23,0x33,0x52,0xf0,0x15,0x62,0x72,0xd1,0x0a,0x16,0x24,0x34,0xe1,0x25,0xf1,0x17,0x18,0x19,0x1a,0x26,0x27,0x28,0x29,0x2a,0x35,0x36,0x37,0x38,0x39,0x3a,0x43,0x44,0x45,0x46,0x47,0x48,0x49,0x4a,0x53,0x54,0x55,0x56,0x57,0x58,0x59,0x5a,0x63,0x64,0x65,0x66,0x67,0x68,0x69,0x6a,0x73,0x74,0x75,0x76,0x77,0x78,0x79,0x7a,0x82,0x83,0x84,0x85,0x86,0x87,0x88,0x89,0x8a,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9a,0xa2,0xa3,0xa4,0xa5,0xa6,0xa7,0xa8,0xa9,0xaa,0xb2,0xb3,0xb4,0xb5,0xb6,0xb7,0xb8,0xb9,0xba,0xc2,0xc3,0xc4,0xc5,0xc6,0xc7,0xc8,0xc9,0xca,0xd2,0xd3,0xd4,0xd5,0xd6,0xd7,0xd8,0xd9,0xda,0xe2,0xe3,0xe4,0xe5,0xe6,0xe7,0xe8,0xe9,0xea,0xf2,0xf3,0xf4,0xf5,0xf6,0xf7,0xf8,0xf9,0xfa];
  const SRGB = 'AAACTGxjbXMEQAAAbW50clJHQiBYWVogB+oADAANAAkAAgAjYWNzcEFQUEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPbWAAEAAAAA0y1sY21zAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALZGVzYwAAAQgAAAA2Y3BydAAAAUAAAABMd3RwdAAAAYwAAAAUY2hhZAAAAaAAAAAsclhZWgAAAcwAAAAUYlhZWgAAAeAAAAAUZ1hZWgAAAfQAAAAUclRSQwAAAggAAAAgZ1RSQwAAAggAAAAgYlRSQwAAAggAAAAgY2hybQAAAigAAAAkbWx1YwAAAAAAAAABAAAADGVuVVMAAAAaAAAAHABzAFIARwBCACAAYgB1AGkAbAB0AC0AaQBuAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAADAAAAAcAE4AbwAgAGMAbwBwAHkAcgBpAGcAaAB0ACwAIAB1AHMAZQAgAGYAcgBlAGUAbAB5WFlaIAAAAAAAAPbWAAEAAAAA0y1zZjMyAAAAAAABDEIAAAXe///zJQAAB5MAAP2Q///7of///aIAAAPcAADAblhZWiAAAAAAAABvoAAAOPUAAAOQWFlaIAAAAAAAACSfAAAPhAAAtsNYWVogAAAAAAAAYpcAALeHAAAY2XBhcmEAAAAAAAMAAAACZmYAAPKnAAANWQAAE9AAAApbY2hybQAAAAAAAwAAAACj1wAAVHsAAEzNAACZmgAAJmYAAA9c';

  function huff(nrc, val) {
    const t = []; let code = 0, k = 0;
    for (let l = 1; l <= 16; l++) { for (let j = 1; j <= nrc[l]; j++) { t[val[k]] = [code, l]; k++; code++; } code *= 2; }
    return t;
  }
  const YDC = huff(DC_L_NRC, DC_L_VAL), YAC = huff(AC_L_NRC, AC_L_VAL), CDC = huff(DC_C_NRC, DC_C_VAL), CAC = huff(AC_C_NRC, AC_C_VAL);
  // Kategorie und Bitmuster für Werte -32767..32767
  const CAT = new Int32Array(65535), BITC = new Array(65535);
  (function () {
    let lo = 1, hi = 2;
    for (let c = 1; c <= 15; c++) {
      for (let n = lo; n < hi; n++) { CAT[32767 + n] = c; BITC[32767 + n] = [n, c]; }
      for (let n = -(hi - 1); n <= -lo; n++) { CAT[32767 + n] = c; BITC[32767 + n] = [hi - 1 + n, c]; }
      lo <<= 1; hi <<= 1;
    }
  })();
  const AASF = [1.0, 1.387039845, 1.306562965, 1.175875602, 1.0, 0.785694958, 0.541196100, 0.275899379];

  function tables(quality) {
    let q = Math.max(1, Math.min(100, Math.round(quality)));
    const sf = q < 50 ? Math.floor(5000 / q) : Math.floor(200 - q * 2);
    const yt = new Array(64), ct = new Array(64), fy = new Float64Array(64), fc = new Float64Array(64);
    for (let i = 0; i < 64; i++) {
      yt[ZZ[i]] = Math.min(255, Math.max(1, Math.floor((YQ[i] * sf + 50) / 100)));
      ct[ZZ[i]] = Math.min(255, Math.max(1, Math.floor((CQ[i] * sf + 50) / 100)));
    }
    let k = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      fy[k] = 1 / (yt[ZZ[k]] * AASF[r] * AASF[c] * 8);
      fc[k] = 1 / (ct[ZZ[k]] * AASF[r] * AASF[c] * 8);
      k++;
    }
    return { yt, ct, fy, fc };
  }

  function encode(imageData, quality, dpi) {
    dpi = dpi || 300;
    const { yt, ct, fy, fc } = tables(quality);
    const W = imageData.width, H = imageData.height, px = imageData.data;
    let out = new Uint8Array(Math.max(65536, W * H * 2)), pos = 0;
    let bytenew = 0, bytepos = 7;
    function grow() { const n = new Uint8Array(out.length * 2); n.set(out); out = n; }
    function wb(v) { if (pos >= out.length) grow(); out[pos++] = v; }
    function ww(v) { wb((v >> 8) & 255); wb(v & 255); }
    function bits(bs) {
      const value = bs[0]; let len = bs[1] - 1;
      while (len >= 0) {
        if (value & (1 << len)) bytenew |= (1 << bytepos);
        len--; bytepos--;
        if (bytepos < 0) { if (bytenew === 0xFF) { wb(0xFF); wb(0); } else wb(bytenew); bytepos = 7; bytenew = 0; }
      }
    }
    // Kopf
    ww(0xFFD8);
    ww(0xFFE0); ww(16); wb(0x4A); wb(0x46); wb(0x49); wb(0x46); wb(0); wb(1); wb(1); wb(1); ww(dpi); ww(dpi); wb(0); wb(0);
    const icc = Uint8Array.from(atob(SRGB), c => c.charCodeAt(0));
    ww(0xFFE2); ww(2 + 12 + 2 + icc.length);
    for (const ch of 'ICC_PROFILE') wb(ch.charCodeAt(0)); wb(0); wb(1); wb(1);
    for (let i = 0; i < icc.length; i++) wb(icc[i]);
    ww(0xFFDB); ww(132);
    wb(0); for (let i = 0; i < 64; i++) wb(yt[i]);
    wb(1); for (let i = 0; i < 64; i++) wb(ct[i]);
    ww(0xFFC0); ww(17); wb(8); ww(H); ww(W); wb(3);
    wb(1); wb(0x11); wb(0); wb(2); wb(0x11); wb(1); wb(3); wb(0x11); wb(1);
    ww(0xFFC4); ww(0x01A2);
    wb(0); for (let i = 1; i <= 16; i++) wb(DC_L_NRC[i]); for (const v of DC_L_VAL) wb(v);
    wb(0x10); for (let i = 1; i <= 16; i++) wb(AC_L_NRC[i]); for (const v of AC_L_VAL) wb(v);
    wb(1); for (let i = 1; i <= 16; i++) wb(DC_C_NRC[i]); for (const v of DC_C_VAL) wb(v);
    wb(0x11); for (let i = 1; i <= 16; i++) wb(AC_C_NRC[i]); for (const v of AC_C_VAL) wb(v);
    ww(0xFFDA); ww(12); wb(3); wb(1); wb(0); wb(2); wb(0x11); wb(3); wb(0x11); wb(0); wb(0x3f); wb(0);

    const YD = new Float64Array(64), UD = new Float64Array(64), VD = new Float64Array(64), DU = new Int32Array(64), outF = new Float64Array(64);
    function fdct(d, f) {
      for (let o = 0; o < 64; o += 8) {
        const t0 = d[o] + d[o+7], t7 = d[o] - d[o+7], t1 = d[o+1] + d[o+6], t6 = d[o+1] - d[o+6];
        const t2 = d[o+2] + d[o+5], t5 = d[o+2] - d[o+5], t3 = d[o+3] + d[o+4], t4 = d[o+3] - d[o+4];
        let t10 = t0 + t3, t13 = t0 - t3, t11 = t1 + t2, t12 = t1 - t2;
        d[o] = t10 + t11; d[o+4] = t10 - t11;
        const z1 = (t12 + t13) * 0.707106781; d[o+2] = t13 + z1; d[o+6] = t13 - z1;
        t10 = t4 + t5; t11 = t5 + t6; t12 = t6 + t7;
        const z5 = (t10 - t12) * 0.382683433, z2 = 0.541196100 * t10 + z5, z4 = 1.306562965 * t12 + z5, z3 = t11 * 0.707106781;
        const z11 = t7 + z3, z13 = t7 - z3;
        d[o+5] = z13 + z2; d[o+3] = z13 - z2; d[o+1] = z11 + z4; d[o+7] = z11 - z4;
      }
      for (let o = 0; o < 8; o++) {
        const t0 = d[o] + d[o+56], t7 = d[o] - d[o+56], t1 = d[o+8] + d[o+48], t6 = d[o+8] - d[o+48];
        const t2 = d[o+16] + d[o+40], t5 = d[o+16] - d[o+40], t3 = d[o+24] + d[o+32], t4 = d[o+24] - d[o+32];
        let t10 = t0 + t3, t13 = t0 - t3, t11 = t1 + t2, t12 = t1 - t2;
        d[o] = t10 + t11; d[o+32] = t10 - t11;
        const z1 = (t12 + t13) * 0.707106781; d[o+16] = t13 + z1; d[o+48] = t13 - z1;
        t10 = t4 + t5; t11 = t5 + t6; t12 = t6 + t7;
        const z5 = (t10 - t12) * 0.382683433, z2 = 0.541196100 * t10 + z5, z4 = 1.306562965 * t12 + z5, z3 = t11 * 0.707106781;
        const z11 = t7 + z3, z13 = t7 - z3;
        d[o+40] = z13 + z2; d[o+24] = z13 - z2; d[o+8] = z11 + z4; d[o+56] = z11 - z4;
      }
      for (let i = 0; i < 64; i++) { const v = d[i] * f[i]; outF[i] = v > 0 ? Math.floor(v + 0.5) : Math.ceil(v - 0.5); }
    }
    function block(d, f, DC, HTDC, HTAC) {
      fdct(d, f);
      for (let j = 0; j < 64; j++) DU[ZZ[j]] = outF[j];
      const diff = DU[0] - DC; DC = DU[0];
      if (diff === 0) bits(HTDC[0]); else { const p = 32767 + diff; bits(HTDC[CAT[p]]); bits(BITC[p]); }
      let end0 = 63; while (end0 > 0 && DU[end0] === 0) end0--;
      if (end0 === 0) { bits(HTAC[0x00]); return DC; }
      let i = 1;
      while (i <= end0) {
        const start = i; while (DU[i] === 0 && i <= end0) i++;
        let zeros = i - start;
        if (zeros >= 16) { const lng = zeros >> 4; for (let n = 1; n <= lng; n++) bits(HTAC[0xF0]); zeros &= 0xF; }
        const p = 32767 + DU[i]; bits(HTAC[(zeros << 4) + CAT[p]]); bits(BITC[p]); i++;
      }
      if (end0 !== 63) bits(HTAC[0x00]);
      return DC;
    }
    let DCY = 0, DCU = 0, DCV = 0;
    for (let y = 0; y < H; y += 8) {
      for (let x = 0; x < W; x += 8) {
        for (let k = 0; k < 64; k++) {
          const row = Math.min(y + (k >> 3), H - 1), col = Math.min(x + (k & 7), W - 1), p = (row * W + col) * 4;
          const r = px[p], g = px[p+1], b = px[p+2];
          YD[k] = 0.299 * r + 0.587 * g + 0.114 * b - 128;
          UD[k] = -0.168735892 * r - 0.331264108 * g + 0.5 * b;
          VD[k] = 0.5 * r - 0.418687589 * g - 0.081312411 * b;
        }
        DCY = block(YD, fy, DCY, YDC, YAC);
        DCU = block(UD, fc, DCU, CDC, CAC);
        DCV = block(VD, fc, DCV, CDC, CAC);
      }
    }
    if (bytepos >= 0) bits([(1 << (bytepos + 1)) - 1, bytepos + 1]);
    ww(0xFFD9);
    return new Blob([out.subarray(0, pos)], { type: 'image/jpeg' });
  }
  global.JPEG444 = { encode };
})(window);
