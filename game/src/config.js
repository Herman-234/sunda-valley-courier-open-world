// Sunda Valley Courier — shared constants for every module.
// One valley, drawn top-down, crossed on foot or by motorbike.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3400, height: 2500 };

export const COLORS = {
  grass: "#79b06a",
  grassDark: "#5d9455",
  meadow: "#93c47c",
  rice: "#a8d08d",
  riceWater: "#bfe3d0",
  forest: "#3e7a4c",
  pine: "#2c5f3e",
  sand: "#ecd9a0",
  dirt: "#b98a5a",
  road: "#d9c49a",
  roadEdge: "#b39b6d",
  water: "#4fa8c9",
  waterDeep: "#2f7fa8",
  rock: "#8d8d94",
  rockDark: "#666670",
  roofRed: "#b5503c",
  roofBlue: "#3c6e91",
  roofGold: "#d9a441",
  wall: "#f3e5c3",
  wood: "#8a5a33",
  ink: "#22301f",
  gold: "#ffd782",
  cream: "#fff7e6",
};

export const PLAYER = {
  radius: 16,
  walkSpeed: 235,
  runSpeed: 355,
  bikeSpeed: 560,
  bikeBoostSpeed: 720,
  staminaMax: 100,
  staminaDrain: 26,
  staminaRegen: 18,
};

export const DAY = {
  startMinute: 7 * 60 + 10, // 07:10, golden morning
  minutesPerSecond: 1.35,
  duskMinute: 18 * 60 + 20,
};

export const CAMERA = {
  lerp: 5.2,
  lookAhead: 70,
  mapZoom: 0.34,
};

export const QUEST_REWARDS = {
  parcel: 60,
  coffee: 8,
  beacon: 45,
  goat: 90,
  discovery: 15,
};

export const SHOT_MODES = ["cover", "map", "vehicle", "quest"];

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function angleTo(a, b) {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

export function formatClock(minuteOfDay) {
  const m = Math.floor(minuteOfDay) % (24 * 60);
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function formatCoins(coins) {
  return `${coins} coins`;
}
