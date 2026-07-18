import { Int32, write } from 'nbtify';
import type { Structure } from '../core/types.js';
import { blockStateString, boundsOf } from '../core/types.js';
import { DATA_VERSION } from './common.js';

/** Vanilla structure blocks refuse to load anything larger than 48³. */
export const VANILLA_STRUCTURE_LIMIT = 48;

/**
 * Encode the vanilla structure-block format (`.nbt`, gzip'd big-endian NBT).
 * Loadable in any Java 1.21.x world via a structure block in Load mode —
 * no mods required.
 *
 * The format is sparse: only listed positions are placed on load, so we list
 * exactly the blocks in the definition. Explicit `air` entries (carved rooms,
 * shafts) are listed too and clear terrain; everything else is left alone.
 */
export async function encodeVanillaStructure(structure: Structure): Promise<Uint8Array> {
  const { min, size } = boundsOf(structure);
  for (const axis of ['x', 'y', 'z'] as const) {
    if (size[axis] > VANILLA_STRUCTURE_LIMIT) {
      throw new Error(
        `${structure.meta.id}: size ${size.x}×${size.y}×${size.z} exceeds the ` +
          `${VANILLA_STRUCTURE_LIMIT}³ vanilla structure block limit`,
      );
    }
  }

  const paletteKey = new Map<string, number>();
  const palette: { Name: string; Properties?: Record<string, string> }[] = [];
  const blocks: { pos: Int32[]; state: Int32 }[] = [];
  for (const b of structure.blocks) {
    const key = blockStateString(b);
    let state = paletteKey.get(key);
    if (state === undefined) {
      state = palette.length;
      palette.push({
        Name: `minecraft:${b.blockId}`,
        ...(b.blockState && Object.keys(b.blockState).length > 0
          ? { Properties: { ...b.blockState } }
          : {}),
      });
      paletteKey.set(key, state);
    }
    blocks.push({
      pos: [new Int32(b.x - min.x), new Int32(b.y - min.y), new Int32(b.z - min.z)],
      state: new Int32(state),
    });
  }

  const root = {
    size: [new Int32(size.x), new Int32(size.y), new Int32(size.z)],
    entities: [],
    blocks,
    palette,
    DataVersion: new Int32(DATA_VERSION),
  };
  return write(root, { rootName: '', endian: 'big', compression: 'gzip' });
}
