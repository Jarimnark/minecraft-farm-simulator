import { StructureBuilder } from '../core/builder.js';
import type { Structure } from '../core/types.js';

/**
 * Skeleton spawner XP farm (Java 1.21.x) — the classic dungeon conversion.
 *
 * Built around an existing skeleton monster spawner. Water along the north
 * wall pushes spawned skeletons into a collection channel, where two more
 * water streams carry them to a central hole (a sign stops the water). They
 * fall ~21–22 blocks down a shaft and land on a hopper at ~1 heart, so one
 * hit kills them and the player gets the XP. Loot runs through a hopper
 * chain into a chest.
 *
 * Vertical layout (structure-local Y):
 *   y 0..4   kill chamber (floor, hoppers, chest, attack gap, ceiling)
 *   y 2..21  drop shaft (1×1, enclosed)
 *   y 22..28 spawn box: channel floor, spawn floor, spawner, ceiling
 */
export function skeletonSpawnerFarm(): Structure {
  const b = new StructureBuilder({
    id: 'skeleton-spawner-farm',
    name: 'Skeleton Spawner XP Farm',
    description:
      'Dungeon spawner conversion: water streams, 22-block drop, one-hit kill chamber with hopper collection.',
    gameVersion: '1.21.x',
    author: 'minecraft-farm-simulator',
    createdMs: Date.UTC(2026, 6, 18),
    layerNotes: {
      0: 'Kill chamber floor. In the real world this is ~22 blocks below the dungeon — dig down from the spawner room.',
      1: 'Kill chamber: hopper under the shaft feeds two more hoppers into the chest. Entrance on the south wall, torches keep it spawn-proof.',
      2: 'Attack gap: the single air block in the shaft wall. You hit the skeletons’ feet through here.',
      4: 'Kill chamber ceiling. Above this, only the enclosed drop shaft continues up.',
      5: 'Drop shaft: 1×1 air column, fully enclosed so skeletons (and their arrows) cannot escape.',
      22: 'Bottom of the spawn box and the collection channel floor — note the hole at the center of the channel.',
      23: 'Collection channel: water source at each end, flowing to the center. The sign stops the water so skeletons drop through the hole.',
      24: 'Spawn floor level: water sources along the entire north wall push skeletons south into the channel.',
      25: 'Spawner layer. Build so this position lines up with the existing dungeon spawner. No torches inside!',
      28: 'Seal the ceiling completely — the spawn room must stay at light level 0.',
    },
  });

  const WALL = 'cobblestone';

  // ── Kill chamber (y 0..4) ────────────────────────────────────────────────
  b.fill(2, 0, 3, 8, 4, 8, WALL); // solid chunk…
  b.fill(3, 1, 4, 7, 3, 7, 'air'); // …carve the room out of it
  // Base under the shaft (z 8..10 sits behind the chamber's north wall).
  b.fill(4, 0, 8, 6, 1, 10, WALL);

  // ── Drop shaft (y 2..21): 3×3 ring of wall around a 1×1 air column ──────
  b.fill(4, 2, 8, 6, 21, 10, WALL);
  b.fill(5, 2, 9, 5, 21, 9, 'air');
  b.set(5, 2, 8, 'air'); // attack gap: hit skeleton feet through this hole

  // Landing hopper + collection chain into the chest.
  b.set(5, 1, 9, 'hopper', { facing: 'north' }); // skeletons land on this
  b.set(5, 1, 8, 'hopper', { facing: 'north' });
  b.set(5, 1, 7, 'hopper', { facing: 'west' });
  b.set(4, 1, 7, 'chest', { facing: 'north' });
  b.set(3, 1, 4, 'torch');
  b.set(7, 1, 4, 'torch');
  // Entrance: 1×2 doorway in the south wall.
  b.set(5, 1, 3, 'air');
  b.set(5, 2, 3, 'air');

  // ── Spawn box (y 22..28) ────────────────────────────────────────────────
  // Outer shell.
  b.fill(0, 22, 0, 0, 28, 10, WALL);
  b.fill(10, 22, 0, 10, 28, 10, WALL);
  b.fill(1, 22, 0, 9, 28, 0, WALL);
  b.fill(1, 22, 10, 9, 28, 10, WALL);
  b.fill(1, 28, 1, 9, 28, 9, WALL); // ceiling
  b.fill(1, 22, 1, 9, 22, 8, WALL); // box bottom
  // Interior air (spawn room + above channel).
  b.fill(1, 23, 1, 9, 27, 9, 'air');
  // Spawn floor (one above the box bottom, so the channel at z=9 sits lower).
  b.fill(1, 23, 1, 9, 23, 8, WALL);
  // Collection channel along z=9: floor with a central drop hole.
  b.fill(1, 22, 9, 9, 22, 9, WALL);
  b.set(5, 22, 9, 'air'); // drop hole into the shaft
  b.set(1, 23, 9, 'water');
  b.set(9, 23, 9, 'water');
  b.set(5, 23, 9, 'oak_sign', { rotation: '0' }); // stops the water; mobs fall through
  // Push water: sources along the whole north wall at spawn-floor level.
  b.fill(1, 24, 1, 9, 24, 1, 'water');
  // The spawner itself, centered, one block above the spawn floor.
  b.set(5, 25, 5, 'spawner');

  // ── Annotations (shown in the 3D viewer) ────────────────────────────────
  b.annotate(5, 25, 5, 'Spawner', 'Line this up with the existing dungeon spawner. The exported block is an empty spawner — you cannot create a skeleton spawner in survival.');
  b.annotate(5, 24, 1, 'Water sources ×9', 'One source against each block of the north wall. They flow exactly 8 blocks, ending at the channel edge without spilling in.');
  b.annotate(1, 23, 9, 'Channel water source', 'Flows 4 blocks toward the center hole.');
  b.annotate(9, 23, 9, 'Channel water source', 'Flows 4 blocks toward the center hole.');
  b.annotate(5, 23, 9, 'Sign', 'Any sign works. It stops the water so skeletons fall through the hole below it.');
  b.annotate(5, 22, 9, 'Drop hole', 'Skeletons fall ~22 blocks from here and land on the hopper at about half a heart.');
  b.annotate(5, 2, 8, 'Attack gap', 'The only opening in the shaft: hit the skeletons’ feet through it. One hit with any weapon kills.');
  b.annotate(5, 1, 5, 'Kill spot', 'Face the gap and one-hit skeletons for XP. Note: the spawner only runs while a player is within 16 blocks of it — AFK up near the spawn box and come down to clear the batch (loot is hoppered automatically). See the tutorial for a shorter-drop variant.');
  b.annotate(4, 1, 7, 'Loot chest', 'Bones and arrows arrive via the hopper chain. Add a second chest for long sessions.');
  b.annotate(5, 1, 9, 'Landing hopper', 'Skeletons land here; it collects drops even if you are not killing them.');
  b.annotate(3, 1, 4, 'Torch', 'Keep the kill chamber lit so nothing spawns down here — light cannot reach the spawner from here.');
  b.annotate(5, 1, 3, 'Entrance', '1×2 doorway. Connect it to your base or mine.');

  return b.build();
}
