import type { BlockEntry, Structure } from '../core/types.js';
import { blockStateString, boundsOf } from '../core/types.js';

/** DataVersion for Minecraft Java 1.21.1 — later 1.21.x clients upgrade on load. */
export const DATA_VERSION = 3955;

export interface DenseStructure {
  size: { x: number; y: number; z: number };
  /**
   * Palette of canonical block entries; index 0 is always air. `paletteKey`
   * maps a block-state string to its palette index.
   */
  palette: BlockEntry[];
  paletteKey: Map<string, number>;
  /** Palette index per cell, x-fastest then z then y; unset cells are air (0). */
  cells: Uint32Array;
  index(x: number, y: number, z: number): number;
}

/**
 * Normalize a sparse structure to origin (0,0,0) and lay it out as a dense
 * palette-indexed grid — the shape every schematic format wants.
 */
export function toDense(structure: Structure): DenseStructure {
  const { min, size } = boundsOf(structure);
  const airEntry: BlockEntry = { x: 0, y: 0, z: 0, blockId: 'air' };
  const palette: BlockEntry[] = [airEntry];
  const paletteKey = new Map<string, number>([[blockStateString(airEntry), 0]]);
  const cells = new Uint32Array(size.x * size.y * size.z);
  const index = (x: number, y: number, z: number): number =>
    (y * size.z + z) * size.x + x;

  for (const b of structure.blocks) {
    const key = blockStateString(b);
    let id = paletteKey.get(key);
    if (id === undefined) {
      id = palette.length;
      palette.push(b);
      paletteKey.set(key, id);
    }
    cells[index(b.x - min.x, b.y - min.y, b.z - min.z)] = id;
  }
  return { size, palette, paletteKey, cells, index };
}

export function countNonAir(dense: DenseStructure): number {
  let n = 0;
  for (const cell of dense.cells) if (cell !== 0) n++;
  return n;
}
