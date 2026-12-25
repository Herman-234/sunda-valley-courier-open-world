// The valley itself: nine landmarks joined by one golden courier road,
// a river crossed by a single bridge, rice terraces, forest, beach and
// a volcano watching over everything. Coordinates are world pixels.

export const LANDMARKS = [
  {
    id: "market",
    name: "Cibodas Market",
    short: "Market",
    x: 620, y: 1780,
    kind: "market",
    blurb: "Morning stalls, ginger tea and the courier board.",
    color: "#d9a441",
  },
  {
    id: "station",
    name: "Kencana Station",
    short: "Station",
    x: 1180, y: 1960,
    kind: "station",
    blurb: "The valley train sighs in twice a day.",
    color: "#3c6e91",
  },
  {
    id: "terraces",
    name: "Emerald Terraces",
    short: "Terraces",
    x: 980, y: 1180,
    kind: "terraces",
    blurb: "Rice steps mirror the sky after rain.",
    color: "#7fbf6a",
  },
  {
    id: "waterfall",
    name: "Cikahuripan Falls",
    short: "Waterfall",
    x: 560, y: 620,
    kind: "waterfall",
    blurb: "Cold spray, ferns and a lost goat's favourite shade.",
    color: "#4fa8c9",
  },
  {
    id: "temple",
    name: "Stone Gate Temple",
    short: "Temple",
    x: 1620, y: 760,
    kind: "temple",
    blurb: "Old stones, frangipani and a bell at dawn.",
    color: "#b5503c",
  },
  {
    id: "windmill",
    name: "Sawargi Windmill",
    short: "Windmill",
    x: 2260, y: 560,
    kind: "windmill",
    blurb: "It grinds coffee when the mountain wind wakes.",
    color: "#e8e3d5",
  },
  {
    id: "volcano",
    name: "Mount Laras",
    short: "Volcano",
    x: 2860, y: 420,
    kind: "volcano",
    blurb: "A quiet giant with a ribbon of cloud.",
    color: "#8d8d94",
  },
  {
    id: "harbor",
    name: "Tanjung Harbor",
    short: "Harbor",
    x: 2920, y: 1780,
    kind: "harbor",
    blurb: "Fishing boats, salt air and the evening ferry.",
    color: "#2f7fa8",
  },
  {
    id: "lighthouse",
    name: "Benteng Lighthouse",
    short: "Lighthouse",
    x: 3160, y: 2140,
    kind: "lighthouse",
    blurb: "Its lamp answers the beacons on the hills.",
    color: "#f2f2f2",
  },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}

// The courier road: one readable route that threads every landmark,
// so the map, the minimap and the golden guide line always agree.
export const ROAD = [
  { x: 420, y: 2080 },
  { x: 620, y: 1780 },
  { x: 900, y: 1660 },
  { x: 1180, y: 1960 },
  { x: 1460, y: 1700 },
  { x: 1620, y: 1240 },
  { x: 1620, y: 760 },
  { x: 1960, y: 640 },
  { x: 2260, y: 560 },
  { x: 2580, y: 760 },
  { x: 2720, y: 1220 },
  { x: 2920, y: 1780 },
  { x: 3160, y: 2140 },
];

export const SIDE_ROADS = [
  [
    { x: 620, y: 1780 }, { x: 700, y: 1420 }, { x: 980, y: 1180 },
    { x: 760, y: 860 }, { x: 560, y: 620 },
  ],
  [
    { x: 1620, y: 1240 }, { x: 1980, y: 1180 }, { x: 2380, y: 1320 },
    { x: 2720, y: 1220 },
  ],
  [
    { x: 2260, y: 560 }, { x: 2560, y: 470 }, { x: 2860, y: 420 },
  ],
];

// The river runs from the waterfall to the harbor; the road bridge at
// (2060, 1190) is the one dry crossing, which makes route choice matter.
export const RIVER = [
  { x: 560, y: 620 },
  { x: 820, y: 900 },
  { x: 1240, y: 1040 },
  { x: 1680, y: 1120 },
  { x: 2060, y: 1190 },
  { x: 2440, y: 1360 },
  { x: 2760, y: 1620 },
  { x: 2920, y: 1780 },
];

export const BRIDGE = { x: 2060, y: 1190, angle: -0.32, length: 260, width: 74 };

export const LAKE = { x: 2380, y: 1760, rx: 330, ry: 210 };

export const VILLAGES = [
  { name: "Cibodas", x: 620, y: 1780, houses: 14, spread: 230 },
  { name: "Kencana", x: 1180, y: 1960, houses: 10, spread: 200 },
  { name: "Sawargi", x: 2260, y: 700, houses: 8, spread: 180 },
  { name: "Tanjung", x: 2920, y: 1780, houses: 12, spread: 210 },
  { name: "Larangan", x: 1620, y: 920, houses: 7, spread: 160 },
];

export const BEACONS = [
  { id: "beacon-west", name: "West Beacon", x: 420, y: 980 },
  { id: "beacon-temple", name: "Temple Beacon", x: 1780, y: 560 },
  { id: "beacon-lake", name: "Lake Beacon", x: 2380, y: 1480 },
  { id: "beacon-coast", name: "Coast Beacon", x: 3060, y: 1960 },
];

export const COFFEE_GROVES = [
  { x: 2140, y: 760 }, { x: 2320, y: 860 }, { x: 2020, y: 900 },
  { x: 2460, y: 700 }, { x: 1880, y: 780 },
];

export const PARCEL_JOBS = [
  {
    id: "parcel-tea",
    title: "Ginger tea for the station master",
    from: "market",
    to: "station",
    item: "a tin of ginger tea",
    giver: "Bu Sari",
    receiver: "Pak Dedi",
    story: "The morning train leaves at noon and Pak Dedi swears by Bu Sari's tea.",
  },
  {
    id: "parcel-seed",
    title: "Rice seed for the terraces",
    from: "station",
    to: "terraces",
    item: "a sack of red rice seed",
    giver: "Pak Dedi",
    receiver: "Neng Rina",
    story: "The seed came on the train; the terraces are waiting for rain.",
  },
  {
    id: "parcel-bell",
    title: "A bell rope for the temple",
    from: "terraces",
    to: "temple",
    item: "a braided bell rope",
    giver: "Neng Rina",
    receiver: "Ki Wira",
    story: "The old rope frayed at dawn. The bell must ring by dusk.",
  },
  {
    id: "parcel-coffee",
    title: "Coffee for the windmill",
    from: "temple",
    to: "windmill",
    item: "a basket of coffee cherries",
    giver: "Ki Wira",
    receiver: "Mang Ujang",
    story: "Mang Ujang grinds only cherries that travelled the whole valley road.",
  },
  {
    id: "parcel-lamp",
    title: "Lamp oil for the lighthouse",
    from: "windmill",
    to: "lighthouse",
    item: "a sealed flask of lamp oil",
    giver: "Mang Ujang",
    receiver: "Bu Lestari",
    story: "The ferry comes home after dark. The lamp must not go out.",
  },
];

export const VILLAGER_NAMES = [
  "Bu Sari", "Pak Dedi", "Neng Rina", "Ki Wira", "Mang Ujang",
  "Bu Lestari", "Asep", "Tuti", "Dadan", "Euisa", "Yayan", "Imas",
];

export const VILLAGER_LINES = [
  "The road to the temple is prettier after rain.",
  "Mind the bridge planks, courier. They sing when wet.",
  "Coffee cherries ripen first near the windmill.",
  "If you hear the bell, dusk is close.",
  "The goat? She loves the waterfall shade.",
  "Follow the gold line and you cannot get lost.",
  "Mount Laras wears her cloud like a scarf today.",
  "The ferry horn means the harbor is awake.",
];
