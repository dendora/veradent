// The practice's own photos of 2026-12-27: crop, white balance and brightness only, no retouching.
// Originals stay outside the public repo: node scripts/grade-photos.mjs ../veradent-fotok/2026-12-27
import sharp from "sharp";
const from = process.argv[2], out = process.argv[3] ?? "src/assets/photos/";
if (!from) throw new Error("Folder of the originals?");

// [original, name, crop, white balance per channel, gamma, saturation]
const photos = [
  ["10.png", "vera-portre", [0, 130, 1297, 1870], [1.05, 1.03, 1.13], 1.16, 0.95],
  ["30.jpg", "vera-szek", [190, 60, 1636, 1500], [1.04, 1.03, 1.12], 1.12, 1],
  ["24.png", "vera-paciens", [0, 560, 924, 700], [1.04, 1.03, 1.12], 1.1, 1],
  ["19.png", "magyaraz", [0, 0, 2000, 1465], [1.04, 1.04, 1.14], 1.14, 0.97],
  ["18.png", "fogmodell", [0, 0, 2000, 1408], [1.04, 1.04, 1.14], 1.14, 0.97],
  ["16.png", "modellt-mutat", [0, 690, 924, 693], [1.04, 1.03, 1.12], 1.12, 1],
  // Under anaesthesia at Medicare: cropped so that nothing of the patient shows.
  ["../altatas/38.png", "altatas", [212, 176, 810, 608], [1.02, 1.02, 1.06], 1.08, 1],
  ["28.png", "kezeles", [0, 0, 2000, 1349], [1.02, 1.02, 1.1], 1.08, 1],
  ["20.png", "nagyito", [230, 0, 1770, 1171], [1.02, 1.02, 1.1], 1.08, 1],
  ["31.png", "rontgen", [0, 0, 2000, 1337], [1.02, 1.03, 1.14], 1.12, 0.96],
  ["8.jpg", "rendelo", [240, 170, 1760, 1300], [1.01, 1.03, 1.16], 1.14, 0.97],
  ["12.png", "varo", [130, 0, 1740, 924], [1.02, 1.04, 1.2], 1.16, 0.92],
  ["4.jpg", "bejarat", [0, 120, 924, 1330], [1.02, 1.01, 1.02], 1.1, 1.05],
];
for (const [file, name, [left, top, width, height], gain, gamma, saturation] of photos) {
  const { data, info } = await sharp(`${from}/${file}`).removeAlpha().extract({ left, top, width, height }).raw().toBuffer({ resolveWithObject: true });
  // Gain with a soft shoulder, so lamps and white trousers keep their detail.
  const curve = gain.map((g) => Uint8Array.from({ length: 256 }, (_, i) => {
    const x = (i / 255) ** (1 / gamma) * g;
    return Math.round(255 * (x < 0.8 ? x : 0.8 + 0.2 * Math.tanh((x - 0.8) / 0.2)));
  }));
  for (let i = 0; i < data.length; i++) data[i] = curve[i % 3][data[i]];
  await sharp(data, { raw: info }).modulate({ saturation }).jpeg({ quality: 90, mozjpeg: true }).toFile(`${out}/${name}.jpg`);
}
