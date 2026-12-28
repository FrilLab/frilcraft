/** Authored garden path, landmark positions, and the geometry that places them on screen. */
export type WeddingJourneyOrientation = "landscape" | "portrait";
export type Point = { x: number; y: number };
export type PathSample = Point & { distance: number };
export type WorldSize = { width: number; height: number };
export type WorldFrame = {
  width: number;
  height: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  source: WorldSize;
};

export const landscapeSize: WorldSize = { width: 1536, height: 1024 };
export const portraitSize: WorldSize = { width: 1024, height: 1536 };

// Points follow the middle of the painted path, in source-image pixels.
export const paths: Record<WeddingJourneyOrientation, readonly Point[]> = {
  landscape: [
    { x: 780, y: 990 },
    { x: 805, y: 900 },
    { x: 815, y: 800 },
    { x: 840, y: 715 },
    { x: 785, y: 650 },
    { x: 665, y: 602 },
    { x: 530, y: 552 },
    { x: 440, y: 505 },
    { x: 480, y: 470 },
    { x: 570, y: 447 },
    { x: 655, y: 425 },
    { x: 740, y: 403 },
    { x: 795, y: 386 },
  ],
  portrait: [
    { x: 500, y: 1505 },
    { x: 530, y: 1360 },
    { x: 530, y: 1210 },
    { x: 540, y: 1100 },
    { x: 545, y: 1000 },
    { x: 495, y: 930 },
    { x: 390, y: 860 },
    { x: 285, y: 795 },
    { x: 190, y: 735 },
    { x: 175, y: 680 },
    { x: 245, y: 620 },
    { x: 330, y: 570 },
    { x: 355, y: 520 },
    { x: 395, y: 485 },
  ],
};

/** Position and height that cover the couple painted in the background, so they appear to turn around. */
export const couplePositions: Record<WeddingJourneyOrientation, Point & { height: number }> = {
  landscape: { x: 905, y: 338, height: 140 },
  portrait: { x: 528, y: 409, height: 155 },
};

/** Center of the water ripples and the butterfly's starting point. */
export const pondPositions: Record<WeddingJourneyOrientation, Point> = {
  landscape: { x: 920, y: 608 },
  portrait: { x: 710, y: 600 },
};

function catmullRom(points: readonly Point[], amount: number): Point {
  const position = Math.min(1, Math.max(0, amount)) * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(position));
  const local = position >= points.length - 1 ? 1 : position - index;
  const first = points[Math.max(0, index - 1)]!;
  const second = points[index]!;
  const third = points[index + 1]!;
  const fourth = points[Math.min(points.length - 1, index + 2)]!;
  const interpolate = (a: number, b: number, c: number, d: number) => 0.5 * (
    2 * b + (-a + c) * local
    + (2 * a - 5 * b + 4 * c - d) * local ** 2
    + (-a + 3 * b - 3 * c + d) * local ** 3
  );
  return {
    x: interpolate(first.x, second.x, third.x, fourth.x),
    y: interpolate(first.y, second.y, third.y, fourth.y),
  };
}

export function makePath(points: readonly Point[]): PathSample[] {
  const samples: PathSample[] = [];
  let distance = 0;
  let previous: Point | null = null;
  for (let index = 0; index <= 220; index += 1) {
    const point = catmullRom(points, index / 220);
    if (previous) distance += Math.hypot(point.x - previous.x, point.y - previous.y);
    samples.push({ ...point, distance });
    previous = point;
  }
  return samples;
}

export function pointAtDistance(samples: readonly PathSample[], distance: number): Point {
  const last = samples[samples.length - 1];
  if (!last) return { x: 0, y: 0 };
  const target = Math.min(last.distance, Math.max(0, distance));
  let upperIndex = samples.findIndex((sample) => sample.distance >= target);
  if (upperIndex <= 0) return samples[0] ?? { x: 0, y: 0 };
  if (upperIndex < 0) upperIndex = samples.length - 1;
  const lower = samples[upperIndex - 1]!;
  const upper = samples[upperIndex]!;
  const span = upper.distance - lower.distance || 1;
  const ratio = (target - lower.distance) / span;
  return {
    x: lower.x + (upper.x - lower.x) * ratio,
    y: lower.y + (upper.y - lower.y) * ratio,
  };
}

export function nearestPathDistance(
  samples: readonly PathSample[],
  point: Point,
  around?: number,
  searchRadius = Number.POSITIVE_INFINITY,
) {
  let closest = samples[0];
  let smallest = Number.POSITIVE_INFINITY;
  for (const sample of samples) {
    if (around !== undefined && Math.abs(sample.distance - around) > searchRadius) continue;
    const distance = (sample.x - point.x) ** 2 + (sample.y - point.y) ** 2;
    if (distance < smallest) {
      smallest = distance;
      closest = sample;
    }
  }
  return closest?.distance ?? 0;
}

export function imageFrame(width: number, height: number, source: WorldSize): WorldFrame {
  const safeWidth = width || source.width;
  const safeHeight = height || source.height;
  const scale = Math.max(safeWidth / source.width, safeHeight / source.height);
  return {
    width: safeWidth,
    height: safeHeight,
    scale,
    offsetX: (safeWidth - source.width * scale) / 2,
    offsetY: (safeHeight - source.height * scale) / 2,
    source,
  };
}

export function stagePoint(point: Point, frame: WorldFrame): Point {
  return {
    x: frame.offsetX + point.x * frame.scale,
    y: frame.offsetY + point.y * frame.scale,
  };
}
