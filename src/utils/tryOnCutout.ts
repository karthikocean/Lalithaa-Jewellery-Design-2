export interface TryOnSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface TryOnPreparedAsset {
  primary: TryOnSprite;
  /** Secondary sprite when image contains a left/right earring pair */
  secondary?: TryOnSprite;
}

const spriteCache = new Map<string, Promise<TryOnPreparedAsset>>();
const cutoutUrlCache = new Map<string, Promise<string>>();

function colorDistSq(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

function cropOpaqueBounds(srcCanvas: HTMLCanvasElement): TryOnSprite {
  const ctx = srcCanvas.getContext('2d');
  if (!ctx) {
    return { canvas: srcCanvas, width: srcCanvas.width, height: srcCanvas.height };
  }
  const { width: w, height: h } = srcCanvas;
  const data = ctx.getImageData(0, 0, w, h).data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 18) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { canvas: srcCanvas, width: w, height: h };
  }

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const octx = out.getContext('2d');
  octx?.drawImage(srcCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
  return { canvas: out, width: cw, height: ch };
}

/**
 * Flood-fills solid studio backdrops (ivory, white, pure black, or velvet bust/cushion)
 * starting from the outer edges when the source asset isn't already transparent.
 */
function keyOutBorderBackground(
  canvas: HTMLCanvasElement,
  isDarkVelvetOrBust: boolean
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Check if corners already have transparency
  const cornerAlpha = [
    d[3],
    d[(w - 1) * 4 + 3],
    d[(h - 1) * w * 4 + 3],
    d[(h * w - 1) * 4 + 3],
  ];
  const alreadyTransparent = cornerAlpha.filter((a) => a < 40).length >= 3;
  if (alreadyTransparent && !isDarkVelvetOrBust) return;

  // Sample average border background pixel (ignoring any already-transparent pixels)
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let samples = 0;
  const step = Math.max(1, Math.floor(Math.min(w, h) / 24));

  for (let x = 0; x < w; x += step) {
    for (const y of [2, h - 3]) {
      const idx = (y * w + x) * 4;
      if (d[idx + 3] > 200) {
        sumR += d[idx];
        sumG += d[idx + 1];
        sumB += d[idx + 2];
        samples++;
      }
    }
  }
  if (samples === 0) return;

  const bgR = sumR / samples;
  const bgG = sumG / samples;
  const bgB = sumB / samples;
  const isBlackStudioBg = bgR < 22 && bgG < 22 && bgB < 22;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const hardThreshSq = isBlackStudioBg
    ? 26 * 26
    : isDarkVelvetOrBust
    ? 58 * 58
    : 42 * 42;
  const softThreshSq = isBlackStudioBg
    ? 44 * 44
    : isDarkVelvetOrBust
    ? 82 * 82
    : 62 * 62;

  const pushIfBg = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    const i = p * 4;
    if (d[i + 3] < 20) {
      visited[p] = 1;
      queue[tail++] = p;
      return;
    }
    const distSq = colorDistSq(d[i], d[i + 1], d[i + 2], bgR, bgG, bgB);
    const isLight = d[i] > 224 && d[i + 1] > 214 && d[i + 2] > 195;
    if (distSq <= hardThreshSq || (!isDarkVelvetOrBust && !isBlackStudioBg && isLight)) {
      visited[p] = 1;
      d[i + 3] = 0;
      queue[tail++] = p;
    } else if (distSq <= softThreshSq) {
      visited[p] = 1;
      const ratio = (distSq - hardThreshSq) / (softThreshSq - hardThreshSq);
      d[i + 3] = Math.round(d[i + 3] * Math.min(1, Math.max(0, ratio)));
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  // If pure-black studio backdrop, also seed upper-center interior in case collar closes
  if (isBlackStudioBg) {
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h * 0.25);
    const cIdx = (cy * w + cx) * 4;
    if (d[cIdx] < 14 && d[cIdx + 1] < 14 && d[cIdx + 2] < 14) {
      pushIfBg(cx, cy);
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) pushIfBg(x - 1, y);
    if (x + 1 < w) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y + 1 < h) pushIfBg(x, y + 1);
  }

  // Remove connected dark velvet bust/cushion pixels inside necklaces/bangles when requested
  if (isDarkVelvetOrBust) {
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      if (d[idx + 3] === 0) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const isMaroonVelvet = r < 115 && g < 35 && b < 55 && r > g * 1.9;
      const isEmeraldCushion = g < 95 && r < 45 && b < 70 && g > r * 1.45;
      if (isMaroonVelvet || isEmeraldCushion) {
        d[idx + 3] = 0;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

export function prepareTryOnCutout(
  src: string,
  options?: { splitPair?: boolean; stripVelvet?: boolean; maxSide?: number }
): Promise<TryOnPreparedAsset> {
  const maxSide = options?.maxSide ?? 720;
  const key = `${src}::${options?.splitPair ? 'pair' : 'single'}::${
    options?.stripVelvet ? 'velvet' : 'clean'
  }::${maxSide}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const promise = new Promise<TryOnPreparedAsset>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      const work = document.createElement('canvas');
      work.width = w;
      work.height = h;
      const ctx = work.getContext('2d');
      if (!ctx) {
        resolve({ primary: { canvas: work, width: w, height: h } });
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      keyOutBorderBackground(work, Boolean(options?.stripVelvet));

      if (options?.splitPair) {
        const halfW = Math.floor(w / 2);
        const leftC = document.createElement('canvas');
        leftC.width = halfW;
        leftC.height = h;
        leftC.getContext('2d')?.drawImage(work, 0, 0, halfW, h, 0, 0, halfW, h);

        const rightC = document.createElement('canvas');
        rightC.width = w - halfW;
        rightC.height = h;
        rightC
          .getContext('2d')
          ?.drawImage(work, halfW, 0, w - halfW, h, 0, 0, w - halfW, h);

        resolve({
          primary: cropOpaqueBounds(leftC),
          secondary: cropOpaqueBounds(rightC),
        });
        return;
      }

      resolve({ primary: cropOpaqueBounds(work) });
    };
    img.onerror = () => reject(new Error(`Failed to load try-on image: ${src}`));
    img.src = src;
  });

  spriteCache.set(key, promise);
  return promise;
}

/**
 * Produces a cached transparent-background WebP/PNG data URL for studio photos
 * whose source asset sits on a black/ivory studio backdrop.
 */
export function getTransparentCutoutUrl(
  src: string,
  options?: { stripVelvet?: boolean; maxSide?: number }
): Promise<string> {
  const key = `${src}::${options?.stripVelvet ? 'velvet' : 'clean'}::${
    options?.maxSide ?? 900
  }`;
  const cached = cutoutUrlCache.get(key);
  if (cached) return cached;

  const promise = prepareTryOnCutout(src, {
    stripVelvet: options?.stripVelvet,
    maxSide: options?.maxSide ?? 900,
  })
    .then((asset) => asset.primary.canvas.toDataURL('image/png'))
    .catch(() => src);

  cutoutUrlCache.set(key, promise);
  return promise;
}
