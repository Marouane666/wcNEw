/* Embed / extract a tEXt metadata chunk in a PNG so a downloaded
   poster carries the owner's picks — uploading it later restores
   them exactly, no image recognition needed. */

const KEYWORD = "bracketeer";

let CRC_TABLE;
function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

export function embedCodeInPNG(dataURL, code) {
  const b64 = dataURL.split(",")[1];
  const bin = atob(b64);
  const png = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) png[i] = bin.charCodeAt(i);

  // tEXt chunk: keyword \0 text
  const payload = `${KEYWORD}\0${code}`;
  const data = new Uint8Array(4 + payload.length);
  data.set([0x74, 0x45, 0x58, 0x74]); // "tEXt"
  for (let i = 0; i < payload.length; i++) data[4 + i] = payload.charCodeAt(i) & 0xff;

  const chunk = new Uint8Array(4 + data.length + 4);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, data.length - 4); // length excludes type
  chunk.set(data, 4);
  dv.setUint32(4 + data.length, crc32(data));

  // insert before IEND (last 12 bytes of a well-formed PNG)
  const iend = png.length - 12;
  const out = new Uint8Array(png.length + chunk.length);
  out.set(png.subarray(0, iend));
  out.set(chunk, iend);
  out.set(png.subarray(iend), iend + chunk.length);

  let s = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < out.length; i += CHUNK) {
    s += String.fromCharCode.apply(null, out.subarray(i, i + CHUNK));
  }
  return `data:image/png;base64,${btoa(s)}`;
}

export async function extractCodeFromPNG(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  // walk chunks: 8-byte signature, then [len][type][data][crc]
  let pos = 8;
  const dv = new DataView(buf.buffer);
  while (pos + 8 <= buf.length) {
    const len = dv.getUint32(pos);
    const type = String.fromCharCode(buf[pos + 4], buf[pos + 5], buf[pos + 6], buf[pos + 7]);
    if (type === "tEXt") {
      let s = "";
      for (let i = 0; i < len; i++) s += String.fromCharCode(buf[pos + 8 + i]);
      const zero = s.indexOf("\0");
      if (zero > 0 && s.slice(0, zero) === KEYWORD) return s.slice(zero + 1);
    }
    if (type === "IEND") break;
    pos += 12 + len;
  }
  return null;
}
