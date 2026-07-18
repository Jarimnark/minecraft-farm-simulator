# Monster spawner mechanics (Java 1.21.x)

Shared reference for every spawner-based farm (skeleton, spider, …).
Source: [Minecraft Wiki — Monster Spawner](https://minecraft.wiki/w/Monster_Spawner)
(verify against the wiki if you're on a newer version — these are Java rules).

## When a spawner runs

- **Player range:** the spawner only ticks while a player is within **16 blocks**
  (spherical) of it. Your AFK spot must stay inside this range.
- **Spawn cycle:** each cycle it makes **4 spawn attempts**, then waits a random
  **10–39.95 seconds** before the next cycle.
- **Spawn area:** attempts pick random positions **up to 4 blocks horizontally**
  from the spawner and **one block above or below** it — effectively a
  9 wide × 3 tall × 9 deep volume centered on the spawner. This is why spawner
  rooms are dug out 4 blocks in every horizontal direction.
- **Mob cap check:** a cycle fails if there are already **6 or more mobs of the
  spawner's type** in and around the spawn area. A farm works by moving mobs
  out of the room *fast* — if skeletons pile up in the room, spawning stops.

## Light rules (changed in 1.18!)

Since Java 1.18, hostile mobs spawn *naturally* only at block light 0, but
**mobs from spawners spawn at block light 11 or less**. Consequences:

- To **disable** a spawner (while mining out the room), light it to block
  light **12+** — torches placed directly on/around the spawner do this.
- To **run** the farm, remove every light source in the spawn room. Light in
  the kill chamber ~22 blocks below doesn't reach the room and is fine.

## Each spawn attempt also checks

- The mob's collision box must fit in air at the chosen position (skeletons
  need 2 blocks of headroom, spiders need a 2×2 floor area).
- Conditions specific to the mob (e.g. most monsters can't spawn inside
  water sources — water placement in the room costs some spawn spots, which
  the farm designs account for).

## Practical rules of thumb

- Never light the inside of the spawn room; seal it from outside light.
- Keep the AFK/kill spot within 16 blocks of the spawner block.
- Get mobs out of the spawn volume within seconds — water streams straight
  to a drop shaft is the simplest reliable way.
