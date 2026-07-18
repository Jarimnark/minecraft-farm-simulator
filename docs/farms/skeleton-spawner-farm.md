# Skeleton Spawner XP Farm

**Java 1.21.x · footprint 11×11 · height 29 · difficulty: easy**
Converts a naturally generated dungeon skeleton spawner into an XP + bones +
arrows farm. One-hit kills at ~30 levels of enchanting XP per AFK session.

> 🧊 **View it in 3D:** run `npm run dev` and step through every layer with the
> slider — each layer of this guide matches a slider position.
> 📦 **Import files:** [`exports/skeleton-spawner-farm/`](../../exports/skeleton-spawner-farm/) —
> see the [README](../../README.md#how-to-import-a-farm-into-minecraft) for how to import.

## How it works

Mechanics background: [spawner mechanics](../mechanics/spawner-mechanics.md) ·
[water streams](../mechanics/water-streams.md).

1. The **spawner** attempts to spawn 4 skeletons every 10–40 s in a 9×3×9
   volume around itself — the spawn room is dug out to exactly that size.
2. **Water sources along the north wall** flow 8 blocks — the full room —
   pushing every skeleton into the collection channel on the south side
   without the water spilling in.
3. The **channel** (a water source at each end) carries them to the center,
   where a **sign stops the water** and the skeleton drops through a hole.
4. They fall **~22 blocks** and land on a hopper with **half a heart** left:
   fall damage is 1 HP per block beyond the third, and skeletons have 20 HP.
5. You stand in the **kill chamber**, punch their feet through a 1-block gap
   for one-hit kills and all the XP. Drops flow through the **hopper chain
   into the chest** even while you're away.

Getting mobs out of the room within seconds matters: the spawner pauses
whenever 6+ skeletons linger near it.

## Before you build

- Find a **skeleton dungeon** (mossy/cobblestone room with a spawner —
  check it spins a skeleton inside).
- **Torch the spawner first** (light 12+ pauses it) while you work.
- The build replaces the dungeon: the spawn room is centered on the existing
  spawner, everything else is dug straight down below it.
- Materials: ~821 cobblestone (or any solid block — you'll get most of it
  from digging), 2 water buckets (refill for 11 placements), 3 hoppers,
  1 chest, 1 sign, 2 torches.

## Build guide (bottom to top — matches the viewer layers)

Structure Y=0 is **28 blocks below the spawner** (spawner sits at layer 25).
In practice you build top-down: clear the spawn room first, then dig the
shaft down and build the kill chamber at the bottom.

| Layer(s) | What goes there |
|----------|-----------------|
| 0 | Kill chamber floor, 7×6, plus the base under the shaft. |
| 1 | Kill chamber walls. **Hopper under the shaft** (skeletons land on it) feeding **two hoppers** that feed the **chest**. Two torches. 1×2 entrance in the south wall. |
| 2 | The **attack gap**: exactly one air block in the shaft wall at (5, 2, 8). Everything else stays sealed. |
| 3–4 | Rest of the chamber walls + ceiling. |
| 2–21 | The **drop shaft**: 1×1 air column fully enclosed in a 3×3 ring. No gaps — skeleton arrows hurt. |
| 22 | Bottom of the spawn box + **channel floor** with the drop hole at its center. |
| 23 | The collection channel: **water source at each end**, **sign in the middle** over the hole. |
| 24 | Spawn floor level: **9 water sources along the entire north wall**. |
| 25 | **The spawner layer** — the room is 4 blocks of air in every horizontal direction from the spawner, 2 above, 2 below. |
| 26–28 | Air, air, sealed ceiling. **Remove every torch inside before closing up.** |

## ⚠️ The 16-block activation catch

The spawner ticks only with a player within 16 blocks (spherical). The kill
chamber floor is ~24 blocks below the spawner — **outside activation range**.
This is the most common mistake with deep-drop spawner farms. Two good fixes:

1. **AFK next to the spawn box, kill in batches:** wait beside the spawn room
   (within 16 blocks) while skeletons accumulate on the hopper, then go down
   and clear them. Hoppers collect loot the whole time. Simple, zero changes.
2. **Shorten the drop to ~10 blocks** and stand at the shaft bottom: you stay
   in range and kill continuously, but skeletons keep ~half health, so use a
   sword (any sword one-shots at 10 HP with a bit of crit). Change the shaft
   section (layers 2–21) to 10 tall when building.

The exported design uses the full 22-block drop (option 1), because one-hit
punching is the classic experience and hoppers make batch-killing painless.

## Expected rates

A single skeleton spawner produces roughly **30–60 skeletons/hour** while
active (spawn cycles average ~25 s, up to 4 per cycle, minus failed attempts).
Expect on the order of **1 XP level per minute** early on, plus a steady
supply of bones and arrows. Rates are inherently random — the spawner delay
is rolled per cycle.

## Common mistakes

- **AFK spot out of the 16-block range** — see above; the #1 farm-killer.
- **A torch left in the spawn room** — block light ≥ 12 at the spawner stops
  it entirely (light ≤ 11 is required for spawner spawns since 1.18).
- **Water spilling into the drop hole** — you skipped the sign, so the water
  carries mobs down gently with no fall damage.
- **Shaft one block too deep** — skeletons die on impact: loot but no XP.
  One too shallow: two hits per kill. Tune by ±1 block.
- **Gaps in the shaft or chamber wall** — skeletons shoot through any hole
  that has line of sight; only the single foot-level attack gap is safe.
- **Standing too far from the gap** — attack reach is ~3 blocks; stand
  directly at the wall.

## Importing

All three formats are in [`exports/skeleton-spawner-farm/`](../../exports/skeleton-spawner-farm/):
`.nbt` (structure block, vanilla), `.litematic` (Litematica overlay — the
recommended way, since you must align layer 25 with the existing spawner),
`.schem` (WorldEdit). Import steps: [README](../../README.md#how-to-import-a-farm-into-minecraft).
Note the exported spawner block is **empty** — a survival build always reuses
the naturally generated spawner, which is why alignment matters.
