// One-off image prep. Run again only when a source photo changes: node scripts/prepare-photos.mjs
import sharp from "sharp";
const dir = "src/assets/photos/";

// Logo mark: turn the white-backed PNG into a one-colour shape.
const mark = await sharp("src/assets/logo.png").extract({ left: 0, top: 0, width: 130, height: 132 }).flatten({ background: "#fff" }).png().toBuffer();
const { data, info } = await sharp(await sharp(mark).trim().toBuffer()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const rgba = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) rgba[i * 4 + 3] = Math.min(255, (255 - data[i * 3]) * 1.35);
await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile("src/assets/logo-jel.png");

// Before and after: turn, scale and crop so the corners of the mouth meet.
const src = 810 / 700;
const cut = async (top, height, angle, scale, corner, out) => {
  const w = 768, W = 620, H = 330;
  const half = await sharp(dir + "eset-3.jpg").extract({ left: 22, top, width: w, height }).toBuffer();
  const turned = await sharp(half).rotate(angle, { background: "#c9a090" }).toBuffer({ resolveWithObject: true });
  const a = (angle * Math.PI) / 180, cx = corner[0] * src - 22 - w / 2, cy = corner[1] * src - top - height / 2;
  const x = (cx * Math.cos(a) - cy * Math.sin(a) + turned.info.width / 2) * scale;
  const y = (cx * Math.sin(a) + cy * Math.cos(a) + turned.info.height / 2) * scale;
  const big = await sharp(turned.data).resize({ width: Math.round(turned.info.width * scale) }).toBuffer();
  await sharp(big).extract({ left: Math.round(x - 4), top: Math.round(y - 120), width: W + 36, height: H }).resize(1312, 660, { kernel: "lanczos3" }).jpeg({ quality: 88 }).toFile(dir + out);
};
await cut(48, 632, 3, 1, [58, 215], "mosoly-elotte.jpg");
await cut(730, 688, 0.5, 560 / 525, [85, 815], "mosoly-utana.jpg");
