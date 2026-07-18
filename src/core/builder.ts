import type {
  Annotation,
  BlockEntry,
  BlockId,
  BlockState,
  Structure,
  StructureMetadata,
} from './types.js';

/**
 * Small builder API for farm definitions. Later writes to the same coordinate
 * override earlier ones, so a farm can fill a solid shell and then carve
 * interiors with `air`.
 */
export class StructureBuilder {
  private readonly cells = new Map<string, BlockEntry>();
  private readonly annotations: Annotation[] = [];

  constructor(private readonly meta: StructureMetadata) {}

  set(x: number, y: number, z: number, blockId: BlockId, blockState?: BlockState): this {
    for (const [name, v] of [
      ['x', x],
      ['y', y],
      ['z', z],
    ] as const) {
      if (!Number.isInteger(v)) throw new Error(`${this.meta.id}: non-integer ${name}=${v}`);
    }
    if (y < 0) throw new Error(`${this.meta.id}: y=${y} < 0 (Y=0 must be the lowest layer)`);
    this.cells.set(`${x},${y},${z}`, { x, y, z, blockId, ...(blockState ? { blockState } : {}) });
    return this;
  }

  /** Fill the inclusive cuboid [x1..x2, y1..y2, z1..z2]. */
  fill(
    x1: number, y1: number, z1: number,
    x2: number, y2: number, z2: number,
    blockId: BlockId, blockState?: BlockState,
  ): this {
    const [xa, xb] = x1 <= x2 ? [x1, x2] : [x2, x1];
    const [ya, yb] = y1 <= y2 ? [y1, y2] : [y2, y1];
    const [za, zb] = z1 <= z2 ? [z1, z2] : [z2, z1];
    for (let y = ya; y <= yb; y++)
      for (let z = za; z <= zb; z++)
        for (let x = xa; x <= xb; x++) this.set(x, y, z, blockId, blockState);
    return this;
  }

  /** Fill only the outer shell (walls, floor, ceiling) of the inclusive cuboid. */
  hollowBox(
    x1: number, y1: number, z1: number,
    x2: number, y2: number, z2: number,
    blockId: BlockId,
  ): this {
    const [xa, xb] = x1 <= x2 ? [x1, x2] : [x2, x1];
    const [ya, yb] = y1 <= y2 ? [y1, y2] : [y2, y1];
    const [za, zb] = z1 <= z2 ? [z1, z2] : [z2, z1];
    for (let y = ya; y <= yb; y++)
      for (let z = za; z <= zb; z++)
        for (let x = xa; x <= xb; x++) {
          const onShell =
            x === xa || x === xb || y === ya || y === yb || z === za || z === zb;
          if (onShell) this.set(x, y, z, blockId);
        }
    return this;
  }

  /** Pin a player-facing note to a block position (shown in the 3D viewer). */
  annotate(x: number, y: number, z: number, label: string, detail?: string): this {
    this.annotations.push({ x, y, z, label, ...(detail ? { detail } : {}) });
    return this;
  }

  build(): Structure {
    const blocks = [...this.cells.values()].sort(
      (a, b) => a.y - b.y || a.z - b.z || a.x - b.x,
    );
    return { meta: this.meta, blocks, annotations: this.annotations };
  }
}
