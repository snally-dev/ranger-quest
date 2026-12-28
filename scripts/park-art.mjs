import sharp from "sharp";
import { existsSync } from "node:fs";
const [id, file] = process.argv.slice(2);
if (!file || !/^[a-z][a-z0-9-]*$/.test(id))
  throw Error("Usage: node scripts/park-art.mjs ART-ID SOURCE.png [--replace]");
const paths = [
  "public/art/" + id + ".webp",
  "public/badges/" + id + ".webp",
  "public/badges/" + id + "-locked.webp",
];
if (paths.some((f) => existsSync(f)) && !process.argv.includes("--replace"))
  throw Error("Existing artwork. Choose a unique ID or specify --replace for a deliberate update.");
const svg = (body) =>
  Buffer.from(
    '<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">' + body + "</svg>",
  );
const disc = (r, fill, extra = "") =>
  '<circle cx="256" cy="256" r="' + r + '" fill="' + fill + '" ' + extra + "/>";
const ring = svg(
  disc(248, "none", 'stroke="#153e33" stroke-width="16"') +
    disc(236, "none", 'stroke="#ecb450" stroke-width="9"') +
    disc(229, "none", 'stroke="#163a2c" stroke-width="6"') +
    disc(247, "none", 'stroke="#f4d69c" stroke-width="3" stroke-dasharray="8 6"'),
);
const patch = await sharp(file)
  .resize(512, 512)
  .composite([{ input: svg(disc(253, "black")), blend: "dest-in" }, { input: ring }])
  .png()
  .toBuffer();
await sharp(file)
  .resize({ width: 1050, withoutEnlargement: true })
  .webp({ quality: 87 })
  .toFile(paths[0]);
await sharp(patch).webp({ quality: 90 }).toFile(paths[1]);
await sharp(patch).grayscale().linear(0.69, 65).webp({ quality: 90 }).toFile(paths[2]);
