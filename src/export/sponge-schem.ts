import { Int16, Int32, write } from 'nbtify';
import type { Structure } from '../core/types.js';
import { blockStateString } from '../core/types.js';
import { DATA_VERSION, toDense } from './common.js';

/**
 * Encode Sponge Schematic v2 (`.schem`) — the format WorldEdit reads
 * (`//schem load`, `//paste`). Gzip'd big-endian NBT, root tag "Schematic".
 *
 * Block data is a varint (unsigned LEB128) stream of palette indices in
 * YZX order: index = x + z*Width + y*Width*Length.
 */
export async function encodeSpongeSchematic(structure: Structure): Promise<Uint8Array> {
  const dense = toDense(structure);
  const { x: width, y: height, z: length } = dense.size;

  const palette: Record<string, Int32> = {};
  dense.palette.forEach((entry, i) => {
    palette[blockStateString(entry)] = new Int32(i);
  });

  const blockData: number[] = [];
  for (let y = 0; y < height; y++)
    for (let z = 0; z < length; z++)
      for (let x = 0; x < width; x++) {
        let value = dense.cells[dense.index(x, y, z)]!;
        while ((value & ~0x7f) !== 0) {
          blockData.push((value & 0x7f) | 0x80);
          value >>>= 7;
        }
        blockData.push(value);
      }

  const root = {
    Version: new Int32(2),
    DataVersion: new Int32(DATA_VERSION),
    Width: new Int16(width),
    Height: new Int16(height),
    Length: new Int16(length),
    Offset: new Int32Array([0, 0, 0]),
    PaletteMax: new Int32(dense.palette.length),
    Palette: palette,
    BlockData: new Int8Array(blockData.map((v) => (v << 24) >> 24)),
  };
  return write(root, { rootName: 'Schematic', endian: 'big', compression: 'gzip' });
}
