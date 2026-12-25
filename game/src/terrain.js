// Procedural valley dressing: forests, rocks, flowers, houses and
// fields, all grown from one seed so the world is identical every run.
// Collision circles are collected here and shared with the player.

import { WORLD, distance } from "./config.js";
import { makeRng, rngRange, rngInt, rngPick, fbm } from "./random.js";
import { LANDMARKS, ROAD, SIDE_ROADS, RIVER, LAKE, VILLAGES, BRIDGE } from "./world-data.js";

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy || 1;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

export function distanceToPolyline(p, line) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i += 1) {
    best = Math.min(best, distanceToSegment(p, line[i], line[i + 1]));
  }
  return best;
}

export function distanceToRoad(p) {
  let best = distanceToPolyline(p, ROAD);
  for (const side of SIDE_ROADS) best = Math.min(best, distanceToPolyline(p, side));
  return best;
}

export function distanceToRiver(p) {
  return distanceToPolyline(p, RIVER);
}

export function insideLake(p, pad = 0) {
  const dx = (p.x - LAKE.x) / (LAKE.rx + pad);
  const dy = (p.y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}

export function nearLandmark(p, pad) {
  return LANDMARKS.some((place) => distance(p, place) < pad);
}

export function buildTerrain(seed = 20261226) {
  const rng = makeRng(seed);
  const trees = [];
  const pines = [];
  const rocks = [];
  const flowers = [];
  const grassTufts = [];
  const houses = [];
  const colliders = [];

  // Forest belts follow the noise field, thicker in the north-west and
  // around the volcano, always clear of the road and the river.
  for (let i = 0; i < 2600; i += 1) {
    const x = rngRange(rng, 60, WORLD.width - 60);
    const y = rngRange(rng, 60, WORLD.height - 60);
    const p = { x, y };
    const density = fbm(x / 620, y / 620, 11);
    if (density < 0.52 && rng() > 0.12) continue;
    if (distanceToRoad(p) < 92) continue;
    if (distanceToRiver(p) < 86) continue;
    if (insideLake(p, 40)) continue;
    if (nearLandmark(p, 150)) continue;
    const highland = y < 780 || x > 2520;
    const tree = {
      x, y,
      scale: rngRange(rng, 0.75, 1.5),
      shade: rng(),
      sway: rngRange(rng, 0, Math.PI * 2),
    };
    if (highland && rng() < 0.62) pines.push(tree);
    else trees.push(tree);
    colliders.push({ x, y, r: 13 * tree.scale, kind: "tree" });
  }

  for (let i = 0; i < 420; i += 1) {
    const p = { x: rngRange(rng, 50, WORLD.width - 50), y: rngRange(rng, 50, WORLD.height - 50) };
    if (distanceToRoad(p) < 70 || insideLake(p, 10)) continue;
    const rock = { ...p, scale: rngRange(rng, 0.5, 1.7), shade: rng() };
    rocks.push(rock);
    if (rock.scale > 0.9) colliders.push({ x: p.x, y: p.y, r: 15 * rock.scale, kind: "rock" });
  }

  const flowerColors = ["#ff8fab", "#ffd166", "#ffffff", "#c77dff", "#ff9770"];
  for (let i = 0; i < 1500; i += 1) {
    const p = { x: rngRange(rng, 40, WORLD.width - 40), y: rngRange(rng, 40, WORLD.height - 40) };
    if (distanceToRoad(p) < 46 || distanceToRiver(p) < 60 || insideLake(p, 6)) continue;
    flowers.push({ ...p, color: rngPick(rng, flowerColors), size: rngRange(rng, 2.4, 4.6) });
  }

  for (let i = 0; i < 2200; i += 1) {
    const p = { x: rngRange(rng, 30, WORLD.width - 30), y: rngRange(rng, 30, WORLD.height - 30) };
    if (distanceToRoad(p) < 40 || distanceToRiver(p) < 54 || insideLake(p, 4)) continue;
    grassTufts.push({ ...p, lean: rngRange(rng, -0.4, 0.4), size: rngRange(rng, 7, 15) });
  }

  // Village houses ring each settlement, roofs in valley colours,
  // doors facing the road so the screenshots read as lived-in places.
  const roofColors = ["#b5503c", "#3c6e91", "#d9a441", "#7a4a8c", "#4c956c"];
  for (const village of VILLAGES) {
    for (let i = 0; i < village.houses; i += 1) {
      const angle = rngRange(rng, 0, Math.PI * 2);
      const radius = rngRange(rng, 90, village.spread);
      const x = village.x + Math.cos(angle) * radius;
      const y = village.y + Math.sin(angle) * radius * 0.72;
      const p = { x, y };
      if (distanceToRoad(p) < 84 || distanceToRiver(p) < 90 || insideLake(p, 30)) continue;
      const house = {
        x, y,
        w: rngRange(rng, 54, 86),
        h: rngRange(rng, 42, 62),
        roof: rngPick(rng, roofColors),
        wall: rngPick(rng, ["#f3e5c3", "#eed9b7", "#f7ecd2", "#e8d3ae"]),
        flip: rng() < 0.5,
        village: village.name,
      };
      houses.push(house);
      colliders.push({ x, y: y + 8, r: house.w * 0.42, kind: "house" });
    }
  }

  // Landmark footprints block walking through the big structures.
  for (const place of LANDMARKS) {
    const r = place.kind === "volcano" ? 250 : place.kind === "terraces" ? 60 : 64;
    colliders.push({ x: place.x, y: place.y, r, kind: place.kind });
  }
  colliders.push({ x: BRIDGE.x - 150, y: BRIDGE.y + 52, r: 34, kind: "bridge-post" });
  colliders.push({ x: BRIDGE.x + 150, y: BRIDGE.y - 52, r: 34, kind: "bridge-post" });

  const sorted = (items) => items.sort((a, b) => a.y - b.y);
  return {
    trees: sorted(trees),
    pines: sorted(pines),
    rocks: sorted(rocks),
    flowers,
    grassTufts,
    houses: sorted(houses),
    colliders,
    seed,
  };
}

export function groundKindAt(p) {
  if (insideLake(p)) return "lake";
  if (distanceToRiver(p) < 58) return "river";
  if (distanceToRoad(p) < 44) return "road";
  if (p.x > 3000 && p.y > 1500) return "beach";
  if (p.y < 520 && p.x > 2400) return "highland";
  const n = fbm(p.x / 700, p.y / 700, 23);
  if (n > 0.62) return "forest-floor";
  if (n < 0.38) return "meadow";
  return "grass";
}

export function isWalkable(p, terrain, onBike) {
  if (p.x < 36 || p.y < 36 || p.x > WORLD.width - 36 || p.y > WORLD.height - 36) return false;
  if (insideLake(p, -6)) return false;
  const onBridge = distance(p, BRIDGE) < 150;
  if (!onBridge && distanceToRiver(p) < 52) return false;
  for (const c of terrain.colliders) {
    const rr = c.r + (onBike ? 20 : 14);
    if (Math.hypot(p.x - c.x, p.y - c.y) < rr) {
      // The market and terraces are open ground you can stroll through.
      if (c.kind === "market" || c.kind === "terraces" || c.kind === "harbor") continue;
      return false;
    }
  }
  return true;
}

export function tryMove(entity, dx, dy, terrain, onBike) {
  const next = { x: entity.x + dx, y: entity.y + dy };
  if (isWalkable(next, terrain, onBike)) {
    entity.x = next.x;
    entity.y = next.y;
    return true;
  }
  const slideX = { x: entity.x + dx, y: entity.y };
  if (isWalkable(slideX, terrain, onBike)) {
    entity.x = slideX.x;
    return true;
  }
  const slideY = { x: entity.x, y: entity.y + dy };
  if (isWalkable(slideY, terrain, onBike)) {
    entity.y = slideY.y;
    return true;
  }
  return false;
}

export { rngInt };
