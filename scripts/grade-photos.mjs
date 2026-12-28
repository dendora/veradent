// The practice's own photos of 2026-12-27. Vera had most of them retouched and sent those back (2026-12-28):
// they are only cropped here. The rest get crop, white balance and brightness, no retouching.
// Originals stay outside the public repo: node scripts/grade-photos.mjs ../veradent-fotok/2026-12-27
import sharp from "sharp";
const from = process.argv[2], out = process.argv[3] ?? "src/assets/photos/";
if (!from) throw new Error("Folder of the originals?");

// [original, name, crop, white balance per channel, gamma, saturation]
const photos = [
  // Under anaesthesia at Medicare: cropped so that nothing of the patient shows.
  ["../altatas/38.png", "altatas", [212, 176, 810, 608], [1.02, 1.02, 1.06], 1.08, 1],
  ["12.png", "varo", [130, 0, 1740, 924], [1.02, 1.04, 1.2], 1.16, 0.92],
];

// [name, crop] from ../retusalt
const retouched = [
  ["vera-portre", [0, 101, 1010, 1457]],
  ["vera-szek", [0, 0, 1086, 1448]],
  ["vera-paciens", [0, 340, 1086, 823]],
  ["magyaraz", [0, 0, 1467, 1072]],
  ["modellt-mutat", [0, 330, 1086, 815]],
  ["rontgen", [0, 0, 1532, 1027]],
  ["kezeles", [0, 0, 1532, 1027]],
  ["nagyito", [188, 0, 1451, 959]],
  ["rendelo", [0, 0, 1036, 1519]],
];
for (const [name, [left, top, width, height]] of retouched) {
  await sharp(`${from}/../retusalt/${name}.png`).removeAlpha().extract({ left, top, width, height }).jpeg({ quality: 92, mozjpeg: true }).toFile(`${out}/${name}.jpg`);
}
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
