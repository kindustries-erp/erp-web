import { getSmoothStepPath, Position } from "@xyflow/react";
import type { NodeRect } from "../types/traceability.flow.type";

export interface EdgeGeometryInput {
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  obstacles?: NodeRect[];
  endpointRects?: NodeRect[];
  parallelIndex?: number;
  parallelTotal?: number;
  laneOffset?: number;
  avoidLabelRects?: NodeRect[];
}

export interface EdgeGeometry {
  path: string;
  labelX: number;
  labelY: number;
}

interface Point {
  x: number;
  y: number;
}

const BORDER_RADIUS = 8;
const STUB = 22;
const BUS_OFFSET_H = 60;
const BUS_OFFSET_V = 40;
const CLEARANCE = 20;
const BEND_PENALTY = 18;
const PARALLEL_STAGGER = 34;

function stepOut(x: number, y: number, pos: Position, dist: number): Point {
  switch (pos) {
    case Position.Left:
      return { x: x - dist, y };
    case Position.Right:
      return { x: x + dist, y };
    case Position.Top:
      return { x, y: y - dist };
    case Position.Bottom:
      return { x, y: y + dist };
  }
}

function segmentHitsObstacleInterior(
  a: Point,
  b: Point,
  obstacles: NodeRect[],
  pad: number,
): boolean {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  for (const r of obstacles) {
    const rx1 = r.x - pad;
    const rx2 = r.x + r.width + pad;
    const ry1 = r.y - pad;
    const ry2 = r.y + r.height + pad;
    if (maxX > rx1 && minX < rx2 && maxY > ry1 && minY < ry2) {
      return true;
    }
  }
  return false;
}

function polylineHitsObstacle(
  pts: Point[],
  obstacles: NodeRect[],
  endpointRects: NodeRect[] = [],
): boolean {
  for (let i = 0; i < pts.length - 1; i++) {
    if (
      segmentHitsObstacleInterior(pts[i], pts[i + 1], obstacles, CLEARANCE - 2)
    ) {
      return true;
    }
    if (segmentHitsObstacleInterior(pts[i], pts[i + 1], endpointRects, 2)) {
      return true;
    }
  }
  return false;
}

function simplifyCollinear(pts: Point[]): Point[] {
  if (pts.length <= 2) return pts;
  const out: Point[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = out[out.length - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const sameX =
      Math.abs(prev.x - curr.x) < 0.5 && Math.abs(curr.x - next.x) < 0.5;
    const sameY =
      Math.abs(prev.y - curr.y) < 0.5 && Math.abs(curr.y - next.y) < 0.5;
    if (!sameX && !sameY) out.push(curr);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function buildRoundedSvgPath(pts: Point[], radius: number): string {
  if (pts.length < 2) return "";
  if (pts.length === 2) {
    return `M${pts[0].x} ${pts[0].y} L${pts[1].x} ${pts[1].y}`;
  }
  const cmds: string[] = [`M${pts[0].x} ${pts[0].y}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const d1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const d2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const r = Math.min(radius, d1 / 2, d2 / 2);
    if (r < 0.5) {
      cmds.push(`L${p1.x} ${p1.y}`);
      continue;
    }
    const u1x = (p0.x - p1.x) / d1;
    const u1y = (p0.y - p1.y) / d1;
    const u2x = (p2.x - p1.x) / d2;
    const u2y = (p2.y - p1.y) / d2;
    const startX = p1.x + u1x * r;
    const startY = p1.y + u1y * r;
    const endX = p1.x + u2x * r;
    const endY = p1.y + u2y * r;
    cmds.push(`L${startX} ${startY}`);
    cmds.push(`Q${p1.x} ${p1.y} ${endX} ${endY}`);
  }
  const last = pts[pts.length - 1];
  cmds.push(`L${last.x} ${last.y}`);
  return cmds.join(" ");
}

function pickBestLabelAnchor(
  pts: Point[],
  endpointRects: NodeRect[] = [],
  sharedBusX?: number,
  sharedBusY?: number,
): Point {
  if (pts.length < 2) return pts[0] ?? { x: 0, y: 0 };

  // Trên đồ thị thật (`endpointRects` có dữ liệu), ưu tiên đặt nhãn trên đoạn nhánh cuối
  // trước khi vào target để các nhãn không đè lên trục bus dùng chung.
  if (endpointRects.length > 0 && pts.length >= 3) {
    const tailA = pts[pts.length - 2];
    const tailB = pts[pts.length - 1];
    const tailHoriz = Math.abs(tailA.y - tailB.y) < 1;
    const tailVert = Math.abs(tailA.x - tailB.x) < 1;
    const tailLen = Math.hypot(tailB.x - tailA.x, tailB.y - tailA.y);
    if ((tailHoriz || tailVert) && tailLen >= 96) {
      return { x: (tailA.x + tailB.x) / 2, y: (tailA.y + tailB.y) / 2 };
    }
  }

  let bestIdx = 0;
  let bestLen = -1;
  const startIdx = pts.length > 3 ? 1 : 0;
  const endIdx = pts.length > 3 ? pts.length - 2 : pts.length - 1;

  for (let i = startIdx; i < endIdx; i++) {
    const isOnSharedBusX =
      sharedBusX !== undefined &&
      Math.abs(pts[i].x - sharedBusX) < 1 &&
      Math.abs(pts[i + 1].x - sharedBusX) < 1;
    const isOnSharedBusY =
      sharedBusY !== undefined &&
      Math.abs(pts[i].y - sharedBusY) < 1 &&
      Math.abs(pts[i + 1].y - sharedBusY) < 1;
    if ((isOnSharedBusX || isOnSharedBusY) && endpointRects.length > 0)
      continue;
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    if (len > bestLen) {
      bestLen = len;
      bestIdx = i;
    }
  }
  return {
    x: (pts[bestIdx].x + pts[bestIdx + 1].x) / 2,
    y: (pts[bestIdx].y + pts[bestIdx + 1].y) / 2,
  };
}

function collectCorridorAxes(
  start: Point,
  end: Point,
  obstacles: NodeRect[],
  endpointRects: NodeRect[],
  extraXs: number[],
  extraYs: number[],
  laneOffset = 0,
) {
  const xSet = new Set<number>([start.x, end.x, ...extraXs]);
  const ySet = new Set<number>([start.y, end.y, ...extraYs]);

  // Gom các cặp card xếp chồng theo Y hoặc đứng cạnh theo X tạo thành khe giữa -> dùng 1 làn giữa duy nhất
  const gapBoxes = [...obstacles, ...endpointRects];
  const gapBandsY: Array<{ top: number; bottom: number }> = [];
  const gapBandsX: Array<{ left: number; right: number }> = [];
  for (let i = 0; i < gapBoxes.length; i++) {
    for (let j = i + 1; j < gapBoxes.length; j++) {
      const a = gapBoxes[i];
      const b = gapBoxes[j];
      const overlapX =
        Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      if (overlapX > 0) {
        const [upper, lower] = a.y <= b.y ? [a, b] : [b, a];
        const gapY = lower.y - (upper.y + upper.height);
        if (gapY >= 40 && gapY <= 260) {
          ySet.add((upper.y + upper.height + lower.y) / 2 + laneOffset);
          gapBandsY.push({ top: upper.y + upper.height, bottom: lower.y });
        }
      }
      const overlapY =
        Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (overlapY > 0) {
        const [leftBox, rightBox] = a.x <= b.x ? [a, b] : [b, a];
        const gapX = rightBox.x - (leftBox.x + leftBox.width);
        if (gapX >= 40 && gapX <= 260) {
          xSet.add((leftBox.x + leftBox.width + rightBox.x) / 2 + laneOffset);
          gapBandsX.push({
            left: leftBox.x + leftBox.width,
            right: rightBox.x,
          });
        }
      }
    }
  }
  const inGapBandY = (y: number) =>
    gapBandsY.some((b) => y > b.top && y < b.bottom);
  const inGapBandX = (x: number) =>
    gapBandsX.some((b) => x > b.left && x < b.right);

  for (const r of gapBoxes) {
    const rawLeftX = r.x - CLEARANCE;
    const rawRightX = r.x + r.width + CLEARANCE;
    if (!inGapBandX(rawLeftX)) xSet.add(rawLeftX + laneOffset);
    if (!inGapBandX(rawRightX)) xSet.add(rawRightX + laneOffset);
    const rawTopY = r.y - CLEARANCE;
    const rawBotY = r.y + r.height + CLEARANCE;
    if (!inGapBandY(rawTopY)) ySet.add(rawTopY + laneOffset);
    if (!inGapBandY(rawBotY)) ySet.add(rawBotY + laneOffset);
  }
  return {
    xs: [...xSet].sort((a, b) => a - b),
    ys: [...ySet].sort((a, b) => a - b),
  };
}

function findShortestOrthogonalPath(
  start: Point,
  end: Point,
  obstacles: NodeRect[],
  endpointRects: NodeRect[] = [],
  extraXs: number[] = [],
  extraYs: number[] = [],
  laneOffset = 0,
): Point[] | null {
  const { xs, ys } = collectCorridorAxes(
    start,
    end,
    obstacles,
    endpointRects,
    extraXs,
    extraYs,
    laneOffset,
  );

  const sx = xs.indexOf(start.x);
  const sy = ys.indexOf(start.y);
  const ex = xs.indexOf(end.x);
  const ey = ys.indexOf(end.y);
  if (sx < 0 || sy < 0 || ex < 0 || ey < 0) return null;

  // dir: 0=none, 1=horizontal, 2=vertical
  const key = (ix: number, iy: number, dir: number) => `${ix}:${iy}:${dir}`;
  const dist = new Map<string, number>();
  const prev = new Map<string, string>();
  const queue: Array<{ ix: number; iy: number; dir: number; cost: number }> = [
    { ix: sx, iy: sy, dir: 0, cost: 0 },
  ];
  dist.set(key(sx, sy, 0), 0);

  let goalKey: string | null = null;
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift()!;
    const curKey = key(cur.ix, cur.iy, cur.dir);
    if (cur.cost > (dist.get(curKey) ?? Infinity)) continue;
    if (cur.ix === ex && cur.iy === ey) {
      goalKey = curKey;
      break;
    }

    const candidates: Array<{ nx: number; ny: number; ndir: number }> = [];
    if (cur.ix > 0) candidates.push({ nx: cur.ix - 1, ny: cur.iy, ndir: 1 });
    if (cur.ix < xs.length - 1)
      candidates.push({ nx: cur.ix + 1, ny: cur.iy, ndir: 1 });
    if (cur.iy > 0) candidates.push({ nx: cur.ix, ny: cur.iy - 1, ndir: 2 });
    if (cur.iy < ys.length - 1)
      candidates.push({ nx: cur.ix, ny: cur.iy + 1, ndir: 2 });

    const p1 = { x: xs[cur.ix], y: ys[cur.iy] };
    for (const c of candidates) {
      const p2 = { x: xs[c.nx], y: ys[c.ny] };
      if (
        segmentHitsObstacleInterior(p1, p2, obstacles, CLEARANCE - 2) ||
        segmentHitsObstacleInterior(p1, p2, endpointRects, 2)
      ) {
        continue;
      }
      const stepDist = Math.abs(p2.x - p1.x) + Math.abs(p2.y - p1.y);
      const bend = cur.dir !== 0 && cur.dir !== c.ndir ? BEND_PENALTY : 0;
      const nextCost = cur.cost + stepDist + bend;
      const nKey = key(c.nx, c.ny, c.ndir);
      if (nextCost < (dist.get(nKey) ?? Infinity)) {
        dist.set(nKey, nextCost);
        prev.set(nKey, curKey);
        queue.push({ ix: c.nx, iy: c.ny, dir: c.ndir, cost: nextCost });
      }
    }
  }

  if (!goalKey) return null;
  const pts: Point[] = [];
  let trace: string | undefined = goalKey;
  while (trace) {
    const [ixStr, iyStr] = trace.split(":");
    pts.push({ x: xs[Number(ixStr)], y: ys[Number(iyStr)] });
    trace = prev.get(trace);
  }
  return pts.reverse();
}

function shiftLabelAwayFromCards(
  label: Point,
  source: Point,
  target: Point,
  obstacles: NodeRect[],
  endpointRects: NodeRect[] = [],
  avoidLabelRects: NodeRect[] = [],
): Point {
  const allCards = [...obstacles, ...endpointRects];
  if (allCards.length === 0 && avoidLabelRects.length === 0) return label;
  const labelW = 148;
  const labelH = 44;
  const overlapsBox = (lx: number, ly: number, r: NodeRect, pad: number) =>
    lx + labelW / 2 > r.x - pad &&
    lx - labelW / 2 < r.x + r.width + pad &&
    ly > r.y - pad &&
    ly - labelH < r.y + r.height + pad;

  const overlapsAny = (lx: number, ly: number) =>
    allCards.some((r) => overlapsBox(lx, ly, r, 6)) ||
    avoidLabelRects.some((r) => overlapsBox(lx, ly, r, 4));

  if (!overlapsAny(label.x, label.y)) return label;

  const minX = Math.min(source.x, target.x) + 84;
  const maxX = Math.max(source.x, target.x) - 84;
  const midX = (source.x + target.x) / 2;
  if (maxX < minX) {
    if (!overlapsAny(midX, label.y)) return { x: midX, y: label.y };
    const minY = Math.min(source.y, target.y) + 48;
    const maxY = Math.max(source.y, target.y) - 24;
    for (let y = minY; y <= maxY; y += 16) {
      if (!overlapsAny(label.x, y)) return { x: label.x, y };
    }
    for (const dy of [-34, 34]) {
      if (!overlapsAny(label.x, label.y + dy)) {
        return { x: label.x, y: label.y + dy };
      }
    }
    return label;
  }

  const allBlockers = [...allCards, ...avoidLabelRects];
  const cardGapScore = (lx: number, ly: number) => {
    let gap =
      Math.min(Math.abs(lx - source.x), Math.abs(target.x - lx)) - labelW / 2;
    for (const r of allBlockers) {
      if (ly > r.y - 12 && ly - labelH < r.y + r.height + 12) {
        const dx =
          lx < r.x
            ? r.x - (lx + labelW / 2)
            : lx - labelW / 2 - (r.x + r.width);
        gap = Math.min(gap, dx);
      }
    }
    return gap;
  };

  const step = 16;
  let bestX = label.x;
  let bestScore = -Infinity;
  for (let x = minX; x <= maxX; x += step) {
    if (!overlapsAny(x, label.y)) {
      const score = cardGapScore(x, label.y);
      if (score > bestScore) {
        bestScore = score;
        bestX = x;
      }
    }
  }
  if (bestScore !== -Infinity) return { x: bestX, y: label.y };

  const minY = Math.min(source.y, target.y) + 48;
  const maxY = Math.max(source.y, target.y) - 24;
  for (let y = minY; y <= maxY; y += 16) {
    if (!overlapsAny(label.x, y)) {
      return { x: label.x, y };
    }
  }
  for (const dy of [-34, 34]) {
    if (!overlapsAny(label.x, label.y + dy)) {
      return { x: label.x, y: label.y + dy };
    }
  }
  if (!overlapsAny(midX, label.y)) {
    return { x: midX, y: label.y };
  }
  return { x: bestX, y: label.y };
}

function applyParallelStagger(
  label: Point,
  source: Point,
  target: Point,
  parallelIndex = 0,
  parallelTotal = 1,
): Point {
  if (parallelTotal <= 1) return label;
  const offset = (parallelIndex - (parallelTotal - 1) / 2) * PARALLEL_STAGGER;
  const isHorizontal =
    Math.abs(target.x - source.x) >= Math.abs(target.y - source.y);
  return isHorizontal
    ? { x: label.x, y: label.y + offset }
    : { x: label.x + offset, y: label.y };
}

/**
 * Đường nối trực tiếp ngắn nhất giữa hai chứng từ; tự động định tuyến vuông góc
 * né mọi bounding box của các node trung gian khi phát hiện giao cắt.
 */
export function computeEdgeGeometry(input: EdgeGeometryInput): EdgeGeometry {
  const {
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    obstacles = [],
    endpointRects = [],
    parallelIndex = 0,
    parallelTotal = 1,
    laneOffset = 0,
    avoidLabelRects = [],
  } = input;

  const isForwardH =
    sourcePosition === Position.Right &&
    targetPosition === Position.Left &&
    targetX > sourceX + 80 &&
    sourceY !== targetY;

  const isForwardV =
    sourcePosition === Position.Bottom &&
    targetPosition === Position.Top &&
    targetY > sourceY + 80 &&
    sourceX !== targetX;

  const busX =
    sourcePosition === Position.Right && targetX > sourceX + 80
      ? sourceX + BUS_OFFSET_H + laneOffset
      : undefined;
  const targetBusX =
    targetPosition === Position.Left && targetX > sourceX + 160
      ? targetX - BUS_OFFSET_H + laneOffset
      : undefined;
  const busY =
    sourcePosition === Position.Bottom && targetY > sourceY + 80
      ? sourceY + BUS_OFFSET_V + laneOffset
      : undefined;
  const targetBusY =
    targetPosition === Position.Top && targetY > sourceY + 160
      ? targetY - BUS_OFFSET_V + laneOffset
      : undefined;
  const centerX = isForwardH ? busX : undefined;
  const centerY = isForwardV ? busY : undefined;

  if (obstacles.length > 0) {
    const isVerticalFlow =
      sourcePosition === Position.Bottom || sourcePosition === Position.Top;
    let sOut: Point;
    let tIn: Point;
    let directPts: Point[];

    if (isVerticalFlow) {
      const sBus = busY ? { x: sourceX, y: busY } : null;
      const tBus = targetBusY ? { x: targetX, y: targetBusY } : null;
      sOut =
        sBus &&
        !polylineHitsObstacle(
          [stepOut(sourceX, sourceY, sourcePosition, 4), sBus],
          obstacles,
          endpointRects,
        )
          ? sBus
          : stepOut(sourceX, sourceY, sourcePosition, STUB);
      tIn =
        tBus &&
        (!sBus || tBus.y > sOut.y + 20) &&
        !polylineHitsObstacle(
          [tBus, stepOut(targetX, targetY, targetPosition, 4)],
          obstacles,
          endpointRects,
        )
          ? tBus
          : stepOut(targetX, targetY, targetPosition, STUB);
      const directMidY = centerY ?? (sOut.y + tIn.y) / 2;
      directPts = [
        sOut,
        { x: sOut.x, y: directMidY },
        { x: tIn.x, y: directMidY },
        tIn,
      ];
    } else {
      const sBus = busX ? { x: busX, y: sourceY } : null;
      const tBus = targetBusX ? { x: targetBusX, y: targetY } : null;
      sOut =
        sBus &&
        !polylineHitsObstacle(
          [stepOut(sourceX, sourceY, sourcePosition, 4), sBus],
          obstacles,
          endpointRects,
        )
          ? sBus
          : stepOut(sourceX, sourceY, sourcePosition, STUB);
      tIn =
        tBus &&
        (!sBus || tBus.x > sOut.x + 20) &&
        !polylineHitsObstacle(
          [tBus, stepOut(targetX, targetY, targetPosition, 4)],
          obstacles,
          endpointRects,
        )
          ? tBus
          : stepOut(targetX, targetY, targetPosition, STUB);
      const directMidX = centerX ?? (sOut.x + tIn.x) / 2;
      directPts = [
        sOut,
        { x: directMidX, y: sOut.y },
        { x: directMidX, y: tIn.y },
        tIn,
      ];
    }

    if (polylineHitsObstacle(directPts, obstacles, endpointRects)) {
      const extraXs = isVerticalFlow
        ? []
        : [busX, targetBusX].filter((v): v is number => v !== undefined);
      const extraYs = isVerticalFlow
        ? [busY, targetBusY].filter((v): v is number => v !== undefined)
        : [];
      const avoided = findShortestOrthogonalPath(
        sOut,
        tIn,
        obstacles,
        endpointRects,
        extraXs,
        extraYs,
        laneOffset,
      );
      if (avoided && avoided.length >= 2) {
        const fullPts = simplifyCollinear([
          { x: sourceX, y: sourceY },
          ...avoided,
          { x: targetX, y: targetY },
        ]);
        const anchor = applyParallelStagger(
          shiftLabelAwayFromCards(
            pickBestLabelAnchor(fullPts, endpointRects, busX, busY),
            { x: sourceX, y: sourceY },
            { x: targetX, y: targetY },
            obstacles,
            endpointRects,
            avoidLabelRects,
          ),
          { x: sourceX, y: sourceY },
          { x: targetX, y: targetY },
          parallelIndex,
          parallelTotal,
        );
        return {
          path: buildRoundedSvgPath(fullPts, BORDER_RADIUS),
          labelX: anchor.x,
          labelY: anchor.y,
        };
      }
    }
  }

  const [path, rawLabelX, rawLabelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: BORDER_RADIUS,
    centerX,
    centerY,
  });

  // Với nhánh rẽ cùng luồng nối vào cột tiếp theo, đặt nhãn trên đoạn ngang cuối (nếu đủ rộng >= 96px)
  // để nhiều cạnh chung bus không chồng nhãn lên trục bus dọc `sourceX + 60`.
  const branchSpanX =
    isForwardH && centerX !== undefined && endpointRects.length > 0
      ? targetX - centerX
      : 0;
  const labelX = branchSpanX >= 96 ? (centerX! + targetX) / 2 : rawLabelX;
  const labelY = branchSpanX >= 96 ? targetY : rawLabelY;

  const staggered = applyParallelStagger(
    shiftLabelAwayFromCards(
      { x: labelX, y: labelY },
      { x: sourceX, y: sourceY },
      { x: targetX, y: targetY },
      obstacles,
      endpointRects,
      avoidLabelRects,
    ),
    { x: sourceX, y: sourceY },
    { x: targetX, y: targetY },
    parallelIndex,
    parallelTotal,
  );
  return { path, labelX: staggered.x, labelY: staggered.y };
}
