// Living things: the courier, the motorbike, villagers with somewhere
// to be, goats, chickens, ducks on the lake and birds over the valley.

import { PLAYER, clamp, distance } from "./config.js";
import { makeRng, rngRange, rngPick } from "./random.js";
import { VILLAGES, VILLAGER_NAMES, VILLAGER_LINES, LAKE } from "./world-data.js";
import { tryMove, isWalkable } from "./terrain.js";

export function createPlayer() {
  return {
    x: 620, y: 1860,
    vx: 0, vy: 0,
    facing: -Math.PI / 2,
    speedNow: 0,
    walkCycle: 0,
    hop: 0,
    hopVelocity: 0,
    stamina: PLAYER.staminaMax,
    onBike: false,
    carrying: null,
    coins: 0,
    discoveries: new Set(),
  };
}

export function createBike() {
  return {
    x: 700, y: 1885,
    angle: -0.5,
    speed: 0,
    fuel: 100,
    color: "#c0392b",
    parked: true,
  };
}

const SHIRT_COLORS = ["#e76f51", "#2a9d8f", "#e9c46a", "#457b9d", "#9d4edd", "#ef476f", "#06d6a0"];
const SKIN_TONES = ["#8d5524", "#a9713f", "#c68642", "#e0ac69"];

export function createVillagers(seed = 99) {
  const rng = makeRng(seed);
  const villagers = [];
  let nameIndex = 0;
  for (const village of VILLAGES) {
    const count = Math.max(3, Math.round(village.houses / 3));
    for (let i = 0; i < count; i += 1) {
      const angle = rngRange(rng, 0, Math.PI * 2);
      const radius = rngRange(rng, 40, village.spread * 0.8);
      villagers.push({
        name: VILLAGER_NAMES[nameIndex % VILLAGER_NAMES.length],
        line: rngPick(rng, VILLAGER_LINES),
        home: { x: village.x, y: village.y },
        x: village.x + Math.cos(angle) * radius,
        y: village.y + Math.sin(angle) * radius * 0.7,
        target: null,
        wait: rngRange(rng, 0, 4),
        speed: rngRange(rng, 42, 78),
        facing: rngRange(rng, 0, Math.PI * 2),
        walkCycle: rngRange(rng, 0, 6),
        shirt: rngPick(rng, SHIRT_COLORS),
        skin: rngPick(rng, SKIN_TONES),
        hat: rng() < 0.45,
        moving: false,
      });
      nameIndex += 1;
    }
  }
  return villagers;
}

export function updateVillagers(villagers, dt, terrain, rng) {
  for (const person of villagers) {
    person.moving = false;
    if (person.wait > 0) {
      person.wait -= dt;
      continue;
    }
    if (!person.target) {
      const angle = rngRange(rng, 0, Math.PI * 2);
      const radius = rngRange(rng, 30, 230);
      person.target = {
        x: person.home.x + Math.cos(angle) * radius,
        y: person.home.y + Math.sin(angle) * radius * 0.72,
      };
    }
    const d = distance(person, person.target);
    if (d < 14) {
      person.target = null;
      person.wait = rngRange(rng, 1.5, 6);
      continue;
    }
    const angle = Math.atan2(person.target.y - person.y, person.target.x - person.x);
    person.facing = angle;
    const step = person.speed * dt;
    if (tryMove(person, Math.cos(angle) * step, Math.sin(angle) * step, terrain, false)) {
      person.moving = true;
      person.walkCycle += dt * 9;
    } else {
      person.target = null;
      person.wait = rngRange(rng, 0.4, 1.6);
    }
  }
}

export function createAnimals(seed = 1234) {
  const rng = makeRng(seed);
  const animals = [];
  // The lost goat waits in the waterfall shade until the courier finds her.
  animals.push({
    kind: "goat", name: "Kambing", x: 640, y: 760,
    home: { x: 640, y: 760 }, target: null, wait: 2,
    speed: 95, facing: 0.6, walkCycle: 0, following: false, delivered: false,
  });
  for (let i = 0; i < 7; i += 1) {
    const village = rngPick(rng, VILLAGES);
    animals.push({
      kind: "chicken", name: "Ayam",
      x: village.x + rngRange(rng, -160, 160),
      y: village.y + rngRange(rng, -110, 110),
      home: { x: village.x, y: village.y },
      target: null, wait: rngRange(rng, 0, 3),
      speed: rngRange(rng, 55, 95), facing: 0, walkCycle: 0,
    });
  }
  for (let i = 0; i < 6; i += 1) {
    animals.push({
      kind: "duck", name: "Bebek",
      x: LAKE.x + rngRange(rng, -190, 190),
      y: LAKE.y + rngRange(rng, -110, 110),
      home: { x: LAKE.x, y: LAKE.y },
      target: null, wait: 0,
      speed: rngRange(rng, 26, 44), facing: rngRange(rng, 0, 6), walkCycle: 0,
    });
  }
  for (let i = 0; i < 5; i += 1) {
    animals.push({
      kind: "buffalo", name: "Kerbau",
      x: 980 + rngRange(rng, -260, 260),
      y: 1330 + rngRange(rng, -130, 130),
      home: { x: 980, y: 1330 },
      target: null, wait: rngRange(rng, 2, 8),
      speed: 30, facing: rngRange(rng, 0, 6), walkCycle: 0,
    });
  }
  return animals;
}

export function updateAnimals(animals, dt, terrain, player, rng) {
  for (const animal of animals) {
    if (animal.kind === "goat" && animal.following && !animal.delivered) {
      const d = distance(animal, player);
      if (d > 74) {
        const angle = Math.atan2(player.y - animal.y, player.x - animal.x);
        animal.facing = angle;
        const step = Math.min(d - 60, animal.speed * 2.6 * dt);
        tryMove(animal, Math.cos(angle) * step, Math.sin(angle) * step, terrain, false);
        animal.walkCycle += dt * 11;
      }
      continue;
    }
    if (animal.wait > 0) {
      animal.wait -= dt;
      continue;
    }
    if (!animal.target) {
      const spread = animal.kind === "duck" ? 210 : 170;
      animal.target = {
        x: animal.home.x + rngRange(rng, -spread, spread),
        y: animal.home.y + rngRange(rng, -spread * 0.62, spread * 0.62),
      };
      if (animal.kind !== "duck" && !isWalkable(animal.target, terrain, false)) {
        animal.target = null;
        animal.wait = 0.6;
        continue;
      }
    }
    const d = distance(animal, animal.target);
    if (d < 12) {
      animal.target = null;
      animal.wait = rngRange(rng, 1, 5);
      continue;
    }
    const angle = Math.atan2(animal.target.y - animal.y, animal.target.x - animal.x);
    animal.facing = angle;
    const step = animal.speed * dt;
    if (animal.kind === "duck") {
      animal.x += Math.cos(angle) * step;
      animal.y += Math.sin(angle) * step;
      animal.walkCycle += dt * 6;
    } else if (tryMove(animal, Math.cos(angle) * step, Math.sin(angle) * step, terrain, false)) {
      animal.walkCycle += dt * 8;
    } else {
      animal.target = null;
      animal.wait = 0.8;
    }
  }
}

export function createBirds(seed = 555) {
  const rng = makeRng(seed);
  const birds = [];
  for (let i = 0; i < 26; i += 1) {
    birds.push({
      x: rngRange(rng, 0, 3400),
      y: rngRange(rng, 0, 2500),
      angle: rngRange(rng, 0, Math.PI * 2),
      speed: rngRange(rng, 55, 115),
      flap: rngRange(rng, 0, 6),
      size: rngRange(rng, 7, 13),
    });
  }
  return birds;
}

export function updateBirds(birds, dt, time) {
  for (const bird of birds) {
    bird.angle += Math.sin(time * 0.35 + bird.flap) * 0.22 * dt;
    bird.x += Math.cos(bird.angle) * bird.speed * dt;
    bird.y += Math.sin(bird.angle) * bird.speed * dt;
    bird.flap += dt * 9;
    if (bird.x < -80) bird.x = 3480;
    if (bird.x > 3480) bird.x = -80;
    if (bird.y < -80) bird.y = 2580;
    if (bird.y > 2580) bird.y = -80;
  }
}

export function createParticles() {
  return [];
}

export function spawnBurst(particles, x, y, color, count = 22, speed = 130) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const v = speed * (0.35 + Math.random() * 0.85);
    particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 46,
      life: 0,
      maxLife: 0.7 + Math.random() * 0.7,
      size: 2.5 + Math.random() * 4,
      color,
      gravity: 190,
    });
  }
}

export function spawnDust(particles, x, y, count = 3) {
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: x + (Math.random() - 0.5) * 22,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 36,
      vy: -14 - Math.random() * 26,
      life: 0,
      maxLife: 0.55 + Math.random() * 0.5,
      size: 4 + Math.random() * 7,
      color: "rgba(217,196,154,0.55)",
      gravity: -18,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

export function updatePlayer(player, bike, input, dt, terrain) {
  const axis = input.axis();
  const moving = Math.hypot(axis.x, axis.y) > 0.01;
  if (player.onBike) {
    const targetSpeed = moving ? (input.boost ? PLAYER.bikeBoostSpeed : PLAYER.bikeSpeed) : 0;
    bike.speed += clamp(targetSpeed - bike.speed, -900 * dt, 620 * dt);
    if (moving) {
      const wanted = Math.atan2(axis.y, axis.x);
      let turn = wanted - bike.angle;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      bike.angle += clamp(turn, -3.4 * dt, 3.4 * dt);
    }
    const step = bike.speed * dt;
    const moved = tryMove(bike, Math.cos(bike.angle) * step, Math.sin(bike.angle) * step, terrain, true);
    if (!moved) bike.speed *= 0.35;
    player.x = bike.x;
    player.y = bike.y - 6;
    player.facing = bike.angle;
    player.speedNow = bike.speed;
    bike.fuel = Math.max(0, bike.fuel - dt * (moving ? 0.55 : 0.05));
    return moving;
  }

  const wantsRun = input.run && player.stamina > 1;
  const speed = wantsRun && moving ? PLAYER.runSpeed : PLAYER.walkSpeed;
  if (moving) {
    player.facing = Math.atan2(axis.y, axis.x);
    const length = Math.hypot(axis.x, axis.y) || 1;
    tryMove(player, (axis.x / length) * speed * dt, (axis.y / length) * speed * dt, terrain, false);
    player.walkCycle += dt * (wantsRun ? 13 : 9.5);
    player.speedNow = speed;
    if (wantsRun) player.stamina = Math.max(0, player.stamina - PLAYER.staminaDrain * dt);
  } else {
    player.speedNow = 0;
  }
  if (!wantsRun) {
    player.stamina = Math.min(PLAYER.staminaMax, player.stamina + PLAYER.staminaRegen * dt);
  }
  if (input.hopPressed && player.hop <= 0) player.hopVelocity = 265;
  if (player.hopVelocity !== 0 || player.hop > 0) {
    player.hop += player.hopVelocity * dt;
    player.hopVelocity -= 980 * dt;
    if (player.hop <= 0) {
      player.hop = 0;
      player.hopVelocity = 0;
    }
  }
  return moving;
}
