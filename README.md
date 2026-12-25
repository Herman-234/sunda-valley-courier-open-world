# Sunda Valley Courier

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Herman-234/sunda-valley-courier-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Herman-234/sunda-valley-courier-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world courier adventure in one living valley. Cross the whole
map on foot or by motorbike — Cibodas Market to Kencana Station, the
emerald rice terraces to the Stone Gate Temple, the Sawargi windmill
to the Benteng lighthouse — following the golden route, delivering
five parcels between nine landmarks, gathering coffee cherries,
lighting four hill beacons, and bringing the lost goat home before
dusk. Villagers wander, chickens peck, ducks cross the lake, the
station train breathes steam, and the volcano watches over it all.

## Play

Open `game/index.html` in a desktop browser. The game is fully
offline: plain HTML, CSS and ES modules, no library, no network
request, all art and sound drawn and synthesised in code.

- **WASD / arrows** — walk or ride
- **Shift** — run, or boost the motorbike
- **E** — talk, pick up, deliver, light a beacon, mount/park the bike
- **Space** — hop
- **M** — full valley map with route and landmarks
- **Mouse click** — drop a waypoint flag
- **R** — restart the day

## The world

One traversable valley (3400 × 2500) with a golden courier road and
side roads, a river with a wooden bridge, a lake with a jetty,
waterfall, rice terraces, coffee groves, fields, villages, harbor,
beach and lighthouse. Four jobs braid the map together: a five-parcel
chain, twelve coffee cherries, four beacons, and one lost goat. A
minimap, compass, task card and full map always show the route.

## Run the entry program

Node 22 or newer, standard library only:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored make.fun library.

## Screenshots

1. `screenshots/1-cover.jpg` — market morning, courier and motorbike
2. `screenshots/2-vehicle.jpg` — riding the river bridge
3. `screenshots/3-quest.jpg` — temple steps, beacon lit, goat in tow
4. `screenshots/4-map.jpg` — the full valley courier map

Entered in the make.fun best-open-world-game competition:
https://make.fun/bounty/best-open-world-game-20261224-0000
