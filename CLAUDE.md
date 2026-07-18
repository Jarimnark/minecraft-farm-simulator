# Minecraft Farm Simulator

## Concept

This repository is a collection of **practical Minecraft farm tutorials** backed by an
**interactive 3D visualization**, so every farm is readable, learnable, and directly
**importable into the game**.

Every farm lives as a single source of truth: a **code-defined structure**
(TypeScript). From that one definition we generate everything else:

1. **Interactive 3D web viewer** — rotate, zoom, and step through the build
   **layer by layer**, with a per-layer material list. This is what makes the
   tutorial readable: a player follows the build one Y-layer at a time.
2. **Export files** the player imports into Minecraft:
   - `.nbt` — vanilla structure block (no mods needed)
   - `.litematic` — Litematica mod (ghost-block overlay for survival building)
   - `.schem` — WorldEdit / Sponge schematic (instant paste on servers)
3. **Written tutorial** — a markdown page per farm explaining the *mechanics*
   (why the farm works), the build steps, rates, and common mistakes.

Target game version: **Minecraft Java Edition 1.21.x**. All spawning mechanics,
villager behavior, and redstone described here are Java rules — Bedrock differs
and is out of scope.

## Planned farms (roadmap order)

| Farm | Key mechanic taught |
|------|--------------------|
| Iron farm | Villager mechanics: beds + workstations + zombie scare → iron golem spawning |
| Skeleton spawner farm | Monster spawner mechanics, water streams, fall damage / kill chamber |
| Spider spawner farm | Same spawner mechanics but for a 2×2 wide mob (climbing, different chamber design) |
| General monster farm (dark room) | Natural hostile spawning rules: light level 0, mob caps, spawning sphere, AFK position |

Shared mechanics live in `docs/mechanics/` (spawning rules, mob caps, light
levels, villager AI, water stream transport, hopper collection) and are linked
from each farm tutorial instead of repeated.

## Stack

- **Language:** TypeScript (strict), Node.js 20+, ESM.
- **Farm definitions:** plain TypeScript in `src/farms/` using a small builder
  API (`src/core/`). A farm definition produces a `Structure`: a set of
  `{x, y, z, blockId, blockState?}` entries plus metadata (name, version,
  description, annotations like "AFK spot", "spawner location", per-layer notes).
- **3D viewer:** [Vite](https://vitejs.dev) + [Three.js](https://threejs.org)
  single-page app in `viewer/`, deployed as a static site (GitHub Pages).
  Blocks render as textured/colored voxel meshes; UI provides layer slider,
  material list, and annotation toggles.
- **NBT encoding:** [`nbtify`](https://www.npmjs.com/package/nbtify) for
  reading/writing NBT. Exporters in `src/export/` encode:
  - vanilla structure format (`.nbt`, gzip'd, `DataVersion` for 1.21.x)
  - Litematica format (`.litematic`)
  - Sponge Schematic v2 (`.schem`)
- **Tutorials:** markdown in `docs/`, one file per farm + shared mechanics pages.
- **Tests:** Vitest. Every exporter has a round-trip/shape test; every farm
  definition has a sanity test (block counts, bounding box, no floating
  gravity blocks where unsupported, structure ≤ 48×48×48 if it claims vanilla
  `.nbt` support).

## Repository layout

```
CLAUDE.md               ← this file
README.md               ← user-facing: what this is + how to import farms
src/
  core/                 ← Structure model, builder helpers (fill, walls, hollowBox…), block ids
  farms/                ← one file per farm (iron.ts, skeleton-spawner.ts, …)
  export/               ← nbt / litematic / schem encoders + CLI (npm run export)
  index.ts              ← farm registry (id → definition), consumed by exporters and viewer
viewer/                 ← Vite + Three.js app (imports src/ directly)
docs/
  farms/                ← per-farm tutorial markdown
  mechanics/            ← shared mechanic explainers (spawning, mob cap, villagers…)
exports/                ← generated .nbt / .litematic / .schem (committed, so users can download without building)
```

## Commands

```bash
npm install
npm run export          # regenerate all files in exports/ from farm definitions
npm run dev             # run the 3D viewer locally
npm run build           # build the static viewer site
npm test                # exporter + farm sanity tests
```

## Conventions

- **One farm = one file** in `src/farms/`, registered in `src/index.ts`.
  Farm ids are kebab-case (`iron-farm`, `skeleton-spawner-farm`).
- **Block ids** are vanilla namespaced ids without the `minecraft:` prefix in
  farm code (`hopper`, `glass`, `water`); exporters add the prefix. Block
  states are explicit objects (`{ facing: 'north' }`), never baked into strings.
- **Y = 0 is the lowest layer of the structure**, not a world height. Tutorials
  say where to anchor the build in the world (e.g. "player AFK spot at Y+20").
- **Annotations over comments:** anything a player must know at a specific
  block (AFK spot, lava blade position, "this must be a solid block") goes in
  the structure's annotation list so the viewer can display it — not only in
  prose.
- **Correctness of game mechanics matters more than code elegance.** When a
  spawning rule or version behavior is uncertain, verify against the current
  Minecraft Wiki for Java 1.21.x and cite it in the tutorial page. Do not
  guess rates or mechanics from memory.
- Regenerate `exports/` (`npm run export`) in the same commit whenever a farm
  definition or exporter changes; tests fail if exports drift.

## What "done" means for a farm

A farm is complete only when all of these exist and agree with each other:

1. Definition in `src/farms/` with annotations and per-layer notes.
2. It renders correctly in the viewer (check layer stepping + material list).
3. All three export files generate and load in-game.
4. Tutorial page in `docs/farms/` covering: how it works (mechanics), build
   guide (layer by layer, mirroring the viewer), how to import it, expected
   rates, and common mistakes.
