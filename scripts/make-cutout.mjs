import sharp from "sharp";

const { data, info } = await sharp("public/real/500-web.png")
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const out = Buffer.from(data);

// Flood-fill ONLY outer off-white background from the 4 edges so zero pouch/label pixels are ever modified
const visited = new Uint8Array(width * height);
const queue = [];

const isBg = (x, y) => {
  const i = (y * width + x) * channels;
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  // White/sketch background & neutral gray drop shadow are low saturation & bright/mid-neutral
  return (lum > 188 && sat < 24) || (lum > 155 && sat < 14);
};

for (let x = 0; x < width; x++) {
  if (isBg(x, 0)) { visited[x] = 1; queue.push([x, 0]); }
  const b = (height - 1) * width + x;
  if (isBg(x, height - 1)) { visited[b] = 1; queue.push([x, height - 1]); }
}
for (let y = 0; y < height; y++) {
  const l = y * width;
  if (!visited[l] && isBg(0, y)) { visited[l] = 1; queue.push([0, y]); }
  const r = y * width + width - 1;
  if (!visited[r] && isBg(width - 1, y)) { visited[r] = 1; queue.push([width - 1, y]); }
}

let head = 0;
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
while (head < queue.length) {
  const [x, y] = queue[head++];
  const pi = (y * width + x) * channels;
  out[pi + 3] = 0;
  for (const [dx, dy] of dirs) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
    const ni = ny * width + nx;
    if (!visited[ni] && isBg(nx, ny)) {
      visited[ni] = 1;
      queue.push([nx, ny]);
    }
  }
}

await sharp(out, { raw: { width, height, channels: 4 } })
  .trim()
  .png()
  .toFile("public/real/pouch-cutout.png");

console.log("CUTOUT_DONE", "removed pixels:", queue.length);
