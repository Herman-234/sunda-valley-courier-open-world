// Four jobs braid the valley together: a five-parcel courier chain,
// coffee cherries in the groves, four hill beacons to light, and one
// lost goat who must be home before dusk. One golden objective at a
// time keeps the route readable on the minimap and the big map.

import { QUEST_REWARDS, distance } from "./config.js";
import { LANDMARKS, PARCEL_JOBS, BEACONS, COFFEE_GROVES, landmarkById } from "./world-data.js";
import { makeRng, rngRange } from "./random.js";

export function createQuestState() {
  const rng = makeRng(4242);
  const cherries = [];
  for (const grove of COFFEE_GROVES) {
    for (let i = 0; i < 5; i += 1) {
      cherries.push({
        x: grove.x + rngRange(rng, -130, 130),
        y: grove.y + rngRange(rng, -95, 95),
        taken: false,
        bob: rngRange(rng, 0, 6),
      });
    }
  }
  return {
    parcelIndex: 0,
    parcelStage: "pickup", // pickup -> deliver -> next job
    cherries,
    cherriesFound: 0,
    cherriesNeeded: 12,
    beacons: BEACONS.map((b) => ({ ...b, lit: false })),
    goatStage: "find", // find -> follow -> home
    finished: false,
    log: [],
  };
}

export function currentParcel(state) {
  return PARCEL_JOBS[state.parcelIndex] || null;
}

export function objectiveFor(state, player) {
  const parcel = currentParcel(state);
  if (parcel) {
    const place = landmarkById(state.parcelStage === "pickup" ? parcel.from : parcel.to);
    return {
      kind: "parcel",
      x: place.x, y: place.y,
      title: parcel.title,
      detail: state.parcelStage === "pickup"
        ? `Pick up ${parcel.item} from ${parcel.giver} at ${place.name}.`
        : `Deliver ${parcel.item} to ${parcel.receiver} at ${place.name}.`,
      story: parcel.story,
    };
  }
  if (state.cherriesFound < state.cherriesNeeded) {
    let nearest = null;
    let best = Infinity;
    for (const cherry of state.cherries) {
      if (cherry.taken) continue;
      const d = distance(player, cherry);
      if (d < best) { best = d; nearest = cherry; }
    }
    if (nearest) {
      return {
        kind: "coffee",
        x: nearest.x, y: nearest.y,
        title: `Coffee cherries ${state.cherriesFound}/${state.cherriesNeeded}`,
        detail: "Gather ripe cherries in the groves below the windmill.",
        story: "Red cherries, quick hands: Mang Ujang pays by the basket.",
      };
    }
  }
  const dark = state.beacons.find((b) => !b.lit);
  if (dark) {
    return {
      kind: "beacon",
      x: dark.x, y: dark.y,
      title: `Light the ${dark.name}`,
      detail: "Stand at the beacon and press E to light its lamp.",
      story: "When all four beacons answer, the lighthouse knows the road is safe.",
    };
  }
  if (state.goatStage === "find") {
    return {
      kind: "goat",
      x: 640, y: 760,
      title: "Find the lost goat",
      detail: "She shades herself near Cikahuripan Falls. Press E to call her.",
      story: "Bu Sari's goat slipped her rope at dawn.",
    };
  }
  if (state.goatStage === "follow") {
    const market = landmarkById("market");
    return {
      kind: "goat",
      x: market.x, y: market.y,
      title: "Bring the goat home",
      detail: "Walk her back to Cibodas Market. She follows, mostly.",
      story: "Slow feet, kind voice: goats dislike being hurried.",
    };
  }
  return {
    kind: "done",
    x: landmarkById("market").x,
    y: landmarkById("market").y,
    title: "Valley courier of the day",
    detail: "Every job is done. Explore, or press R for a new day.",
    story: "The beacons are lit and the road home is gold.",
  };
}

export function interactablesNear(state, player, bike, villagers, animals) {
  const options = [];
  const parcel = currentParcel(state);
  if (parcel) {
    const place = landmarkById(state.parcelStage === "pickup" ? parcel.from : parcel.to);
    if (distance(player, place) < 150) {
      options.push({
        kind: state.parcelStage === "pickup" ? "pickup" : "deliver",
        label: state.parcelStage === "pickup"
          ? `E — take ${parcel.item}`
          : `E — deliver to ${parcel.receiver}`,
        x: place.x, y: place.y,
      });
    }
  }
  for (const beacon of state.beacons) {
    if (!beacon.lit && distance(player, beacon) < 105) {
      options.push({ kind: "beacon", label: `E — light the ${beacon.name}`, x: beacon.x, y: beacon.y, beacon });
    }
  }
  const goat = animals.find((a) => a.kind === "goat");
  if (goat && state.goatStage === "find" && distance(player, goat) < 110) {
    options.push({ kind: "goat-call", label: "E — call the goat", x: goat.x, y: goat.y });
  }
  if (!player.onBike && distance(player, bike) < 95) {
    options.push({ kind: "mount", label: "E — ride the motorbike", x: bike.x, y: bike.y });
  }
  if (player.onBike) {
    options.push({ kind: "dismount", label: "E — park the motorbike", x: bike.x, y: bike.y });
  }
  let nearestVillager = null;
  let best = 105;
  for (const person of villagers) {
    const d = distance(player, person);
    if (d < best) { best = d; nearestVillager = person; }
  }
  if (nearestVillager && !player.onBike) {
    options.push({
      kind: "talk",
      label: `E — talk to ${nearestVillager.name}`,
      x: nearestVillager.x, y: nearestVillager.y,
      person: nearestVillager,
    });
  }
  return options;
}

export function performInteraction(option, state, player, bike, animals, events) {
  if (!option) return null;
  if (option.kind === "pickup") {
    const parcel = currentParcel(state);
    state.parcelStage = "deliver";
    player.carrying = parcel.item;
    events.push({ type: "toast", text: `${parcel.giver}: “${parcel.story}”` });
    return { burst: { x: option.x, y: option.y, color: "#ffd782" } };
  }
  if (option.kind === "deliver") {
    const parcel = currentParcel(state);
    player.carrying = null;
    player.coins += QUEST_REWARDS.parcel;
    state.log.push(`Delivered: ${parcel.title}`);
    state.parcelIndex += 1;
    state.parcelStage = "pickup";
    events.push({
      type: "toast",
      text: `${parcel.receiver}: “Terima kasih, courier!” +${QUEST_REWARDS.parcel} coins`,
    });
    return { burst: { x: option.x, y: option.y, color: "#ffd782" } };
  }
  if (option.kind === "beacon") {
    option.beacon.lit = true;
    player.coins += QUEST_REWARDS.beacon;
    state.log.push(`Lit: ${option.beacon.name}`);
    events.push({ type: "toast", text: `${option.beacon.name} lit. +${QUEST_REWARDS.beacon} coins` });
    return { burst: { x: option.x, y: option.y, color: "#ffb703" } };
  }
  if (option.kind === "goat-call") {
    const goat = animals.find((a) => a.kind === "goat");
    goat.following = true;
    state.goatStage = "follow";
    events.push({ type: "toast", text: "The goat trots after you. Home to Cibodas Market." });
    return { burst: { x: option.x, y: option.y, color: "#ffffff" } };
  }
  if (option.kind === "mount") {
    player.onBike = true;
    bike.parked = false;
    events.push({ type: "toast", text: "Motorbike: WASD to ride, Shift to boost, E to park." });
    return null;
  }
  if (option.kind === "dismount") {
    player.onBike = false;
    bike.parked = true;
    bike.speed = 0;
    player.x = bike.x + 34;
    player.y = bike.y + 18;
    return null;
  }
  if (option.kind === "talk") {
    events.push({ type: "toast", text: `${option.person.name}: “${option.person.line}”` });
    return null;
  }
  return null;
}

export function updateQuests(state, player, animals, events) {
  for (const cherry of state.cherries) {
    if (!cherry.taken && distance(player, cherry) < 42) {
      cherry.taken = true;
      state.cherriesFound += 1;
      player.coins += QUEST_REWARDS.coffee;
      events.push({
        type: "burst", x: cherry.x, y: cherry.y, color: "#e63946",
      });
      if (state.cherriesFound === state.cherriesNeeded) {
        events.push({ type: "toast", text: "Basket full of coffee cherries. Mang Ujang approves." });
        state.log.push("Coffee basket filled");
      }
    }
  }
  for (const place of LANDMARKS) {
    if (!player.discoveries.has(place.id) && distance(player, place) < 210) {
      player.discoveries.add(place.id);
      player.coins += QUEST_REWARDS.discovery;
      events.push({
        type: "toast",
        text: `Discovered ${place.name} — ${place.blurb} +${QUEST_REWARDS.discovery} coins`,
      });
    }
  }
  const goat = animals.find((a) => a.kind === "goat");
  const market = landmarkById("market");
  if (state.goatStage === "follow" && goat && distance(goat, market) < 190 && distance(player, market) < 230) {
    goat.following = false;
    goat.delivered = true;
    state.goatStage = "home";
    player.coins += QUEST_REWARDS.goat;
    state.log.push("Goat brought home");
    events.push({ type: "toast", text: `Bu Sari: “Kambing! You found her!” +${QUEST_REWARDS.goat} coins` });
    events.push({ type: "burst", x: market.x, y: market.y, color: "#ffffff" });
  }
  const parcelDone = !currentParcel(state);
  const coffeeDone = state.cherriesFound >= state.cherriesNeeded;
  const beaconsDone = state.beacons.every((b) => b.lit);
  if (!state.finished && parcelDone && coffeeDone && beaconsDone && state.goatStage === "home") {
    state.finished = true;
    events.push({ type: "toast", text: "Every job done. You are the valley courier of the day." });
  }
}

export function questSummary(state) {
  return [
    `Parcels ${Math.min(state.parcelIndex, PARCEL_JOBS.length)}/${PARCEL_JOBS.length}`,
    `Coffee ${state.cherriesFound}/${state.cherriesNeeded}`,
    `Beacons ${state.beacons.filter((b) => b.lit).length}/${state.beacons.length}`,
    `Goat ${state.goatStage === "home" ? "home" : state.goatStage}`,
  ].join(" · ");
}
