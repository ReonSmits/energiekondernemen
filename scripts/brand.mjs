// Maakt het beeldmerk en de favicons uit het originele logo (public/images/logo.png).
// Draait automatisch voor elke build (npm run build). Zonder logo.png doet het niets.
import { existsSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const logo = path.join(root, "public/images/logo.png");
const outputs = {
  mark: path.join(root, "public/images/logo-mark.png"),
  icon: path.join(root, "src/app/icon.png"),
  apple: path.join(root, "src/app/apple-icon.png"),
  ico: path.join(root, "src/app/favicon.ico"),
};

if (!existsSync(logo)) {
  console.info("[brand] geen public/images/logo.png, favicon blijft ongewijzigd");
  process.exit(0);
}
const fresh = Object.values(outputs).every((f) => existsSync(f) && statSync(f).mtimeMs >= statSync(logo).mtimeMs);
if (fresh) process.exit(0);

try {
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  // De cirkel staat links. Zoek de eerste lege kolom na het beeldmerk, daarna de omsluitende rechthoek.
  // Transparant of (bijna) wit telt als achtergrond.
  const opaque = (x, y) => {
    const i = (y * info.width + x) * 4;
    return data[i + 3] > 16 && !(data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235);
  };
  const columnFilled = (x) => {
    for (let y = 0; y < info.height; y++) if (opaque(x, y)) return true;
    return false;
  };
  let x0 = 0;
  while (x0 < info.width && !columnFilled(x0)) x0++;
  let x1 = x0;
  while (x1 < info.width && columnFilled(x1)) x1++;
  let y0 = info.height;
  let y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = x0; x < x1; x++)
      if (opaque(x, y)) {
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y + 1);
      }
  const w = x1 - x0;
  const h = y1 - y0;
  const side = Math.max(w, h);
  const mark = await sharp(logo)
    .extract({ left: x0, top: y0, width: w, height: h })
    .extend({
      top: Math.floor((side - h) / 2),
      bottom: Math.ceil((side - h) / 2),
      left: Math.floor((side - w) / 2),
      right: Math.ceil((side - w) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  const size = (n, pad = 0) =>
    sharp(mark)
      .resize(n - 2 * pad, n - 2 * pad)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

  writeFileSync(outputs.mark, await size(512));
  writeFileSync(outputs.icon, await size(512, 16));
  // Apple-pictogram: witte achtergrond, want iOS vult transparantie zwart op.
  writeFileSync(
    outputs.apple,
    await sharp(await size(180, 18)).flatten({ background: "#ffffff" }).png().toBuffer(),
  );
  writeFileSync(outputs.ico, ico(await Promise.all([16, 32, 48].map((n) => size(n, n >= 32 ? 1 : 0)))));
  console.info(`[brand] beeldmerk en favicons gemaakt uit logo.png (cirkel ${w}×${h} px)`);
} catch (err) {
  console.warn("[brand] favicons maken mislukt, de bestaande blijven staan:", err.message);
}

/** ICO-bestand met PNG-afbeeldingen (ondersteund door alle huidige browsers). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((png, i) => {
    const n = png.readUInt32BE(16); // breedte uit de PNG-header
    const e = 6 + 16 * i;
    header.writeUInt8(n >= 256 ? 0 : n, e);
    header.writeUInt8(n >= 256 ? 0 : n, e + 1);
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(png.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...pngs]);
}
