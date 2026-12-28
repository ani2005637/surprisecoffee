import sharp from "sharp";

const OUT_W = 512;
const OUT_H = 860;

/**
 * Linear regression helper: fits x = a * y + b
 */
function fitLine(pts) {
  const n = pts.length;
  let sumY = 0, sumX = 0, sumYY = 0, sumYX = 0;
  for (const [y, x] of pts) {
    sumY += y;
    sumX += x;
    sumYY += y * y;
    sumYX += y * x;
  }
  const denom = n * sumYY - sumY * sumY;
  const a = denom === 0 ? 0 : (n * sumYX - sumY * sumX) / denom;
  const b = (sumX - a * sumY) / n;
  return (y) => a * y + b;
}

/**
 * Detects whether a pixel belongs to the pouch (vs white background or neutral gray drop shadow).
 */
function isPouchPixel(r, g, b, a, isBack) {
  if (a < 80) return false;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC - minC;
  if (isBack) {
    // Back pouch is deep dark espresso/black with warm yellow/brown accents
    return lum < 175 || (sat > 28 && lum < 230);
  }
  // Front pouch is warm kraft tan (r > b significantly, unlike neutral gray floor shadow)
  return (sat > 24 && r > b + 12) || lum < 150;
}

async function buildTexture(inFile, outFile, isBack) {
  const { data, info } = await sharp(`public/real/${inFile}`)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const px = (x, y) => {
    const cx = Math.max(0, Math.min(width - 1, Math.round(x)));
    const cy = Math.max(0, Math.min(height - 1, Math.round(y)));
    const i = (cy * width + cx) * channels;
    return [data[i], data[i + 1], data[i + 2], channels === 4 ? data[i + 3] : 255];
  };

  // Find vertical top & bottom of the pouch across the middle third
  let topY = height, botY = 0;
  for (let y = 0; y < height; y++) {
    let count = 0;
    for (let x = Math.floor(width * 0.3); x < Math.floor(width * 0.7); x++) {
      const [r, g, b, a] = px(x, y);
      if (isPouchPixel(r, g, b, a, isBack)) count++;
    }
    if (count > width * 0.2) {
      if (y < topY) topY = y;
      if (y > botY) botY = y;
    }
  }

  // Fit straight left/right perspective lines across 20%..78% of pouch height (avoids rounded corners & bottom shadow)
  const leftPts = [];
  const rightPts = [];
  const yStartFit = Math.floor(topY + (botY - topY) * 0.2);
  const yEndFit = Math.floor(topY + (botY - topY) * 0.78);

  for (let y = yStartFit; y <= yEndFit; y += 3) {
    let l = -1, r = -1;
    for (let x = 0; x < width; x++) {
      const [R, G, B, A] = px(x, y);
      if (isPouchPixel(R, G, B, A, isBack)) {
        if (l === -1) l = x;
        r = x;
      }
    }
    if (l !== -1 && r - l > 100) {
      leftPts.push([y, l]);
      rightPts.push([y, r]);
    }
  }

  const leftEdge = fitLine(leftPts);
  const rightEdge = fitLine(rightPts);

  // Sample strictly inside the fitted edges (+6 px inset horizontally, +14 px top to clear rounded top corners, -5 px bottom)
  const y0 = topY + 14;
  const y1 = botY - 8;

  const outBuf = Buffer.alloc(OUT_W * OUT_H * 3);

  for (let oy = 0; oy < OUT_H; oy++) {
    const ty = oy / (OUT_H - 1);
    const sy = y0 + ty * (y1 - y0);
    const xL = leftEdge(sy) + 7;
    const xR = rightEdge(sy) - 7;

    for (let ox = 0; ox < OUT_W; ox++) {
      const tx = ox / (OUT_W - 1);
      const sx = xL + tx * (xR - xL);

      // Bilinear interpolation
      const xFloor = Math.floor(sx);
      const yFloor = Math.floor(sy);
      const fx = sx - xFloor;
      const fy = sy - yFloor;

      const c00 = px(xFloor, yFloor);
      const c10 = px(xFloor + 1, yFloor);
      const c01 = px(xFloor, yFloor + 1);
      const c11 = px(xFloor + 1, yFloor + 1);

      const oi = (oy * OUT_W + ox) * 3;
      for (let c = 0; c < 3; c++) {
        const v0 = c00[c] * (1 - fx) + c10[c] * fx;
        const v1 = c01[c] * (1 - fx) + c11[c] * fx;
        outBuf[oi + c] = Math.round(v0 * (1 - fy) + v1 * fy);
      }
    }
  }

  await sharp(outBuf, { raw: { width: OUT_W, height: OUT_H, channels: 3 } })
    .png()
    .toFile(`public/real/${outFile}`);

  console.log(inFile, "->", outFile, {
    topY: y0,
    botY: y1,
    topSpan: [Math.round(leftEdge(y0) + 5), Math.round(rightEdge(y0) - 5)],
    botSpan: [Math.round(leftEdge(y1) + 5), Math.round(rightEdge(y1) - 5)],
  });
}

await buildTexture("500-web.png", "tex-500-front.png", false);
await buildTexture("500-back-web.png", "tex-500-back.png", true);
await buildTexture("200-web.png", "tex-200-front.png", false);
await buildTexture("200-back-web.png", "tex-200-back.png", true);
