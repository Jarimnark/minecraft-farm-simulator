/**
 * Core data model. A farm definition produces a `Structure`: a sparse set of
 * block entries plus metadata and player-facing annotations.
 *
 * Coordinates are structure-local: Y = 0 is the lowest layer of the build,
 * X grows east, Z grows south (matching Minecraft's axes).
 */

/** Vanilla block id without the `minecraft:` prefix, e.g. `hopper`, `water`. */
export type BlockId = string;

/** Explicit block state properties, e.g. `{ facing: 'north' }`. */
export type BlockState = Record<string, string>;

export interface BlockEntry {
  x: number;
  y: number;
  z: number;
  blockId: BlockId;
  blockState?: BlockState;
}

/**
 * A note pinned to a specific block position, shown in the 3D viewer.
 * Anything a player must know at a specific block belongs here, not in prose.
 */
export interface Annotation {
  x: number;
  y: number;
  z: number;
  label: string;
  detail?: string;
}

export interface StructureMetadata {
  /** kebab-case id, e.g. `skeleton-spawner-farm` */
  id: string;
  name: string;
  description: string;
  /** Target game version, e.g. `1.21.x` */
  gameVersion: string;
  author: string;
  /**
   * Fixed creation timestamp (ms since epoch) written into export formats
   * that carry one (.litematic). A constant so exports are deterministic.
   */
  createdMs: number;
  /** Per-Y-layer build notes keyed by layer index, shown in the viewer. */
  layerNotes?: Record<number, string>;
}

export interface Structure {
  meta: StructureMetadata;
  blocks: BlockEntry[];
  annotations: Annotation[];
}

export interface Bounds {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
  size: { x: number; y: number; z: number };
}

export function boundsOf(structure: Structure): Bounds {
  if (structure.blocks.length === 0) {
    throw new Error(`structure ${structure.meta.id} has no blocks`);
  }
  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (const b of structure.blocks) {
    min.x = Math.min(min.x, b.x);
    min.y = Math.min(min.y, b.y);
    min.z = Math.min(min.z, b.z);
    max.x = Math.max(max.x, b.x);
    max.y = Math.max(max.y, b.y);
    max.z = Math.max(max.z, b.z);
  }
  return {
    min,
    max,
    size: { x: max.x - min.x + 1, y: max.y - min.y + 1, z: max.z - min.z + 1 },
  };
}

/** Material counts (block id -> count), excluding air. */
export function materialList(blocks: Iterable<BlockEntry>): Map<BlockId, number> {
  const counts = new Map<BlockId, number>();
  for (const b of blocks) {
    if (b.blockId === 'air') continue;
    counts.set(b.blockId, (counts.get(b.blockId) ?? 0) + 1);
  }
  return new Map([...counts.entries()].sort((a, b) => b[1] - a[1]));
}

/** Canonical block state string, e.g. `minecraft:hopper[facing=north]`. */
export function blockStateString(b: BlockEntry): string {
  const id = `minecraft:${b.blockId}`;
  const state = b.blockState;
  if (!state || Object.keys(state).length === 0) return id;
  const props = Object.keys(state)
    .sort()
    .map((k) => `${k}=${state[k]}`)
    .join(',');
  return `${id}[${props}]`;
}
