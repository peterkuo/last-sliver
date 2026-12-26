'use strict';

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LastSliverEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const EPS = 1e-6;
  const WORLD_RADIUS = 158;
  const MAX_ISLAND_RADIUS = 176;
  const MIN_SURVIVAL_RATIO = 0.08; // < 8% => Game Over
  const GOLDEN_WINDOW = 0.80;      // <= 0.80s => mid-air blast inflates island
  const GOD_WINDOW = 0.25;         // <= 0.25s => GOD SLICE! impact frame + big heal + shock delay

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seed) {
    let s = (typeof seed === 'string' ? hashString(seed) : (seed >>> 0)) || 0x9e3779b9;
    return function next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDailySeedInfo(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const label = `${y}-${m}-${day}`;
    return { label, seed: hashString(`last-sliver-daily-${label}`) };
  }

  function polygonArea(poly) {
    if (!Array.isArray(poly) || poly.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      sum += p1.x * p2.y - p2.x * p1.y;
    }
    const area = Math.abs(sum) * 0.5;
    return Number.isFinite(area) ? area : 0;
  }

  function ensureCCW(poly) {
    if (!Array.isArray(poly) || poly.length < 3) return [];
    let sum = 0;
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      sum += p1.x * p2.y - p2.x * p1.y;
    }
    return sum < 0 ? poly.slice().reverse() : poly.slice();
  }

  function cleanPolygon(poly, minDist = 0.6) {
    if (!Array.isArray(poly) || poly.length < 3) return [];
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      const prev = out[out.length - 1];
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) >= minDist) {
        out.push({ x: p.x, y: p.y });
      }
    }
    while (out.length > 2) {
      const first = out[0];
      const last = out[out.length - 1];
      if (Math.hypot(first.x - last.x, first.y - last.y) < minDist) {
        out.pop();
      } else {
        break;
      }
    }
    if (out.length < 3) return [];
    const ccw = ensureCCW(out);
    return polygonArea(ccw) > 1 ? ccw : [];
  }

  function convexHull(points) {
    if (!Array.isArray(points) || points.length < 3) return [];
    const pts = points
      .filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map(p => ({ x: p.x, y: p.y }))
      .sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
    if (pts.length < 3) return [];
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of pts) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= EPS) {
        lower.pop();
      }
      lower.push(p);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= EPS) {
        upper.pop();
      }
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    return cleanPolygon(lower.concat(upper));
  }

  function polygonCentroid(poly) {
    if (!Array.isArray(poly) || poly.length === 0) return { x: 0, y: 0 };
    if (poly.length < 3) {
      const sx = poly.reduce((a, p) => a + p.x, 0) / poly.length;
      const sy = poly.reduce((a, p) => a + p.y, 0) / poly.length;
      return { x: Number.isFinite(sx) ? sx : 0, y: Number.isFinite(sy) ? sy : 0 };
    }
    let twiceArea = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      const f = p1.x * p2.y - p2.x * p1.y;
      twiceArea += f;
      cx += (p1.x + p2.x) * f;
      cy += (p1.y + p2.y) * f;
    }
    if (Math.abs(twiceArea) < 1e-4) {
      const sx = poly.reduce((a, p) => a + p.x, 0) / poly.length;
      const sy = poly.reduce((a, p) => a + p.y, 0) / poly.length;
      return { x: sx, y: sy };
    }
    return { x: cx / (3 * twiceArea), y: cy / (3 * twiceArea) };
  }

  function createInitialIsland(radius = WORLD_RADIUS, sides = 16, rng = null) {
    const pts = [];
    const baseAngle = rng ? rng() * Math.PI * 2 : -Math.PI / 2;
    for (let i = 0; i < sides; i++) {
      const angle = baseAngle + (i / sides) * Math.PI * 2;
      const wobble = rng ? 0.93 + rng() * 0.12 : 1.0;
      const r = radius * wobble;
      pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    const hull = convexHull(pts);
    const c = polygonCentroid(hull);
    return hull.map(p => ({ x: p.x - c.x, y: p.y - c.y }));
  }

  function pointInPolygon(pt, poly) {
    if (!Array.isArray(poly) || poly.length < 3) return false;
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y;
      const xj = poly[j].x, yj = poly[j].y;
      const intersect = ((yi > pt.y) !== (yj > pt.y)) &&
        (pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function clipHalfPlane(poly, a, b, side) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < EPS) return [];
    const signed = p => (((p.x - a.x) * dy - (p.y - a.y) * dx) / len) * side;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const next = poly[(i + 1) % poly.length];
      const d1 = signed(curr);
      const d2 = signed(next);
      const in1 = d1 >= -EPS;
      const in2 = d2 >= -EPS;
      if (in1) out.push({ x: curr.x, y: curr.y });
      if ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) {
        const t = Math.max(0, Math.min(1, d1 / (d1 - d2)));
        out.push({
          x: curr.x + (next.x - curr.x) * t,
          y: curr.y + (next.y - curr.y) * t
        });
      }
    }
    return cleanPolygon(out);
  }

  function splitConvexPolygon(poly, a, b) {
    if (!Array.isArray(poly) || poly.length < 3 || !a || !b) {
      return { valid: false, left: [], right: [], cutSegment: null };
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 4) {
      return { valid: false, left: [], right: [], cutSegment: null };
    }

    const left = clipHalfPlane(poly, a, b, 1);
    const right = clipHalfPlane(poly, a, b, -1);
    if (left.length < 3 || right.length < 3) {
      return { valid: false, left, right, cutSegment: null };
    }

    // Find intersection segment along line a->b
    const ux = dx / len;
    const uy = dy / len;
    const onLine = [];
    for (const p of left) {
      const dist = Math.abs(((p.x - a.x) * dy - (p.y - a.y) * dx) / len);
      if (dist <= 1.2) {
        onLine.push({ p, proj: (p.x - a.x) * ux + (p.y - a.y) * uy });
      }
    }
    let cutSegment = null;
    if (onLine.length >= 2) {
      onLine.sort((m, n) => m.proj - n.proj);
      cutSegment = [onLine[0].p, onLine[onLine.length - 1].p];
    }

    return { valid: true, left, right, cutSegment };
  }

  function evaluateSlice(poly, bombs, a, b, initialArea) {
    const split = splitConvexPolygon(poly, a, b);
    if (!split.valid) {
      return { valid: false, reason: 'miss' };
    }
    const baseArea = Math.max(1, initialArea || polygonArea(poly));
    const leftArea = polygonArea(split.left);
    const rightArea = polygonArea(split.right);
    const minPiece = baseArea * 0.008;
    if (leftArea < minPiece || rightArea < minPiece) {
      return { valid: false, reason: 'thin', cutSegment: split.cutSegment };
    }

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const leftBombs = [];
    const rightBombs = [];
    let leftBombWeight = 0;
    let rightBombWeight = 0;

    for (const bomb of bombs || []) {
      const signed = ((bomb.x - a.x) * dy - (bomb.y - a.y) * dx) / len;
      const w = Number.isFinite(bomb.weight) ? bomb.weight : 0.24;
      if (signed >= 0) {
        leftBombs.push(bomb);
        leftBombWeight += w;
      } else {
        rightBombs.push(bomb);
        rightBombWeight += w;
      }
    }

    const leftIslandWeight = leftArea / baseArea;
    const rightIslandWeight = rightArea / baseArea;
    const leftWeight = leftIslandWeight + leftBombWeight;
    const rightWeight = rightIslandWeight + rightBombWeight;

    // Heavier half plunges into the abyss!
    const fallingSide = leftWeight >= rightWeight ? 'left' : 'right';
    const survivorSide = fallingSide === 'left' ? 'right' : 'left';

    const falling = fallingSide === 'left' ? split.left : split.right;
    const survivor = survivorSide === 'left' ? split.left : split.right;
    const fallingBombs = fallingSide === 'left' ? leftBombs : rightBombs;
    const survivorBombs = survivorSide === 'left' ? leftBombs : rightBombs;
    const fallingArea = fallingSide === 'left' ? leftArea : rightArea;
    const survivorArea = survivorSide === 'left' ? leftArea : rightArea;
    const fallingWeight = fallingSide === 'left' ? leftWeight : rightWeight;
    const survivorWeight = survivorSide === 'left' ? leftWeight : rightWeight;

    // Check best timing among falling bombs
    let minFuse = Infinity;
    let goldenCount = 0;
    let godCount = 0;
    for (const bomb of fallingBombs) {
      if (bomb.fuse < minFuse) minFuse = bomb.fuse;
      if (bomb.fuse <= GOLDEN_WINDOW) goldenCount++;
      if (bomb.fuse <= GOD_WINDOW) godCount++;
    }

    return {
      valid: true,
      cutSegment: split.cutSegment,
      left: split.left,
      right: split.right,
      fallingSide,
      survivorSide,
      falling,
      survivor,
      fallingBombs,
      survivorBombs,
      fallingArea,
      survivorArea,
      survivorRatio: survivorArea / baseArea,
      fallingWeight,
      survivorWeight,
      totalWeight: leftWeight + rightWeight,
      goldenCount,
      godCount,
      minFallingFuse: minFuse
    };
  }

  function inflateIsland(poly, healFraction, initialArea, maxRadius = MAX_ISLAND_RADIUS) {
    if (!Array.isArray(poly) || poly.length < 3 || healFraction <= 0) {
      return poly ? poly.slice() : [];
    }
    const currentArea = polygonArea(poly);
    if (currentArea <= 1) return poly.slice();
    const baseArea = Math.max(currentArea, initialArea || currentArea);
    const maxArea = baseArea * 1.02;
    const targetArea = Math.min(maxArea, currentArea + baseArea * healFraction);
    if (targetArea <= currentArea + 1) return poly.slice();

    const centroid = polygonCentroid(poly);
    const scale = Math.sqrt(targetArea / currentArea);
    const avgR = Math.sqrt(targetArea / Math.PI);

    // Inflate outward with slight rounding toward average radius so thin slivers recover nicely
    const expanded = poly.map(p => {
      const vx = p.x - centroid.x;
      const vy = p.y - centroid.y;
      const dist = Math.hypot(vx, vy) || 1;
      const ux = vx / dist;
      const uy = vy / dist;
      const scaledR = dist * scale;
      const blendedR = Math.min(maxRadius, scaledR * 0.84 + avgR * 0.16);
      return {
        x: centroid.x + ux * blendedR,
        y: centroid.y + uy * blendedR
      };
    });

    // If polygon has few vertices (e.g. triangle/quad), subdivide midpoints slightly outward to restore organic silhouette
    let candidate = expanded;
    if (expanded.length <= 6) {
      const subdivided = [];
      for (let i = 0; i < expanded.length; i++) {
        const p1 = expanded[i];
        const p2 = expanded[(i + 1) % expanded.length];
        subdivided.push(p1);
        const mx = (p1.x + p2.x) * 0.5 - centroid.x;
        const my = (p1.y + p2.y) * 0.5 - centroid.y;
        const md = Math.hypot(mx, my) || 1;
        const push = Math.min(maxRadius, md * 1.07);
        subdivided.push({
          x: centroid.x + (mx / md) * push,
          y: centroid.y + (my / md) * push
        });
      }
      candidate = subdivided;
    }

    const hull = convexHull(candidate);
    if (hull.length < 3) return poly.slice();

    // Fine-tune area if overshoot occurred
    const newArea = polygonArea(hull);
    if (newArea > maxArea) {
      const c2 = polygonCentroid(hull);
      const fix = Math.sqrt(maxArea / newArea);
      return cleanPolygon(hull.map(p => ({
        x: c2.x + (p.x - c2.x) * fix,
        y: c2.y + (p.y - c2.y) * fix
      })));
    }
    return hull;
  }

  function randomPointInIsland(poly, rng, existingBombs = []) {
    if (!Array.isArray(poly) || poly.length < 3) return { x: 0, y: 0 };
    const c = polygonCentroid(poly);
    // Shrink vertices slightly toward centroid so bombs don't spawn right on the cliff edge
    const inset = poly.map(p => ({
      x: c.x + (p.x - c.x) * 0.74,
      y: c.y + (p.y - c.y) * 0.74
    }));

    // Build fan triangles weighted by area
    const tris = [];
    let total = 0;
    for (let i = 0; i < inset.length; i++) {
      const p1 = inset[i];
      const p2 = inset[(i + 1) % inset.length];
      const area = Math.abs((p1.x - c.x) * (p2.y - c.y) - (p2.x - c.x) * (p1.y - c.y)) * 0.5;
      if (area > 0.1) {
        total += area;
        tris.push({ p1, p2, acc: total });
      }
    }
    if (tris.length === 0 || total <= 0) return { x: c.x, y: c.y };

    let bestPt = { x: c.x, y: c.y };
    let bestMinDist = -1;

    // Sample up to 10 candidates and pick the one farthest from existing bombs
    const attempts = existingBombs.length > 0 ? 10 : 1;
    for (let k = 0; k < attempts; k++) {
      const pick = rng() * total;
      const tri = tris.find(t => pick <= t.acc) || tris[tris.length - 1];
      let r1 = rng();
      let r2 = rng();
      if (r1 + r2 > 1) {
        r1 = 1 - r1;
        r2 = 1 - r2;
      }
      const pt = {
        x: c.x + r1 * (tri.p1.x - c.x) + r2 * (tri.p2.x - c.x),
        y: c.y + r1 * (tri.p1.y - c.y) + r2 * (tri.p2.y - c.y)
      };
      if (existingBombs.length === 0) return pt;
      let minDist = Infinity;
      for (const b of existingBombs) {
        const d = Math.hypot(pt.x - b.x, pt.y - b.y);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestPt = pt;
      }
    }
    return bestPt;
  }

  function translatePolygon(poly, dx, dy) {
    return poly.map(p => ({ x: p.x + dx, y: p.y + dy }));
  }

  return {
    WORLD_RADIUS,
    MAX_ISLAND_RADIUS,
    MIN_SURVIVAL_RATIO,
    GOLDEN_WINDOW,
    GOD_WINDOW,
    createRng,
    getDailySeedInfo,
    polygonArea,
    polygonCentroid,
    convexHull,
    createInitialIsland,
    pointInPolygon,
    splitConvexPolygon,
    evaluateSlice,
    inflateIsland,
    randomPointInIsland,
    translatePolygon
  };
});
