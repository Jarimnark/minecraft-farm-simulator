# Minecraft Farm Simulator

Practical Minecraft farm tutorials with an **interactive 3D visualization** —
step through every build layer by layer, then **import the farm straight into
your game**.

- **Game version:** Minecraft Java Edition 1.21.x
- **Farms:** iron farm, skeleton spawner farm, spider spawner farm, general
  monster (dark room) farm — more coming.

## Farms

| Farm | Tutorial | Import files | Status |
|------|----------|--------------|--------|
| Skeleton Spawner XP Farm | [docs/farms/skeleton-spawner-farm.md](docs/farms/skeleton-spawner-farm.md) | [exports/skeleton-spawner-farm/](exports/skeleton-spawner-farm/) | ✅ ready |
| Iron farm | — | — | planned |
| Spider spawner farm | — | — | planned |
| General monster farm (dark room) | — | — | planned |
- **Each farm ships as:** a 3D viewer page, a written tutorial, and ready-to-use
  export files (`.nbt`, `.litematic`, `.schem`) in the [`exports/`](exports/) folder.

## How to import a farm into Minecraft

Every farm is provided in three formats. Pick the one that matches how you play:

### Option 1 — Vanilla, no mods: structure block (`.nbt`)

Works in any Java world where you have cheats/creative access.

1. Download the farm's `.nbt` file from `exports/`.
2. Put it in your world's structure folder — create the folders if they don't exist:
   ```
   .minecraft/saves/<your world>/generated/minecraft/structures/<farm-name>.nbt
   ```
3. In game (creative or cheats on): `/give @s structure_block`, place it,
   set mode to **Load**, enter the structure name `<farm-name>`, click
   **LOAD** to preview the bounding box, then **LOAD** again to place it.

Limit: structure blocks load at most 48×48×48 — all farms marked
"vanilla-importable" fit within that.

### Option 2 — Survival-friendly: Litematica (`.litematic`)

Best for survival: shows a **ghost overlay** of the farm so you place every
block yourself, block by block.

1. Install the [Litematica](https://modrinth.com/mod/litematica) mod (Fabric, needs MaLiLib).
2. Put the `.litematic` file in `.minecraft/schematics/`.
3. In game, press `M` for the Litematica menu → **Load Schematics** → select
   the farm → **Load schematic**, then position the ghost outline where you
   want the farm and build along the overlay. Materials list is built in
   (and also shown per-layer in our 3D viewer).

### Option 3 — Servers / instant paste: WorldEdit (`.schem`)

For creative servers or single player with WorldEdit installed.

1. Put the `.schem` file in WorldEdit's schematics folder
   (`config/worldedit/schematics/` for the mod, or
   `plugins/WorldEdit/schematics/` on a Bukkit/Paper server).
2. In game: `//schem load <farm-name>` then stand where you want it and `//paste`.

## Using the 3D viewer

```bash
npm install
npm run dev     # opens the interactive viewer locally
```

Rotate and zoom the farm, drag the **layer slider** to see exactly which blocks
go on each Y-layer, and read the per-layer material list — built to be followed
along in survival.

## Repository structure

See [CLAUDE.md](CLAUDE.md) for the full concept, stack, and contribution
conventions. Short version: farms are defined in code (`src/farms/`), and the
viewer, tutorials (`docs/`), and export files (`exports/`) are all generated
from those definitions.
