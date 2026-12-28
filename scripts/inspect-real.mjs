import sharp from "sharp";

for (const f of ["500-web.png", "500-back-web.png", "200-web.png", "200-back-web.png"]) {
  const img = sharp("public/real/" + f);
  const meta = await img.metadata();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const corner = Array.from(data.slice(0, ch));
  const sampleRow = (y) => {
    let l = -1, r = -1;
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * ch;
      const a = ch === 4 ? data[i + 3] : 255;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const sat = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
      const isBg = a < 40 || (lum > 225 && sat < 18);
      if (!isBg) { if (l === -1) l = x; r = x; }
    }
    return [l, r, r - l + 1];
  };
  console.log(f, JSON.stringify({
    w: meta.width, h: meta.height, ch, hasAlpha: meta.hasAlpha, corner,
    r10: sampleRow(Math.floor(info.height * 0.10)),
    r25: sampleRow(Math.floor(info.height * 0.25)),
    r50: sampleRow(Math.floor(info.height * 0.50)),
    r75: sampleRow(Math.floor(info.height * 0.75)),
    r90: sampleRow(Math.floor(info.height * 0.90)),
  }));
}
