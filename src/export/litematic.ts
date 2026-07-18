import { Int32, write } from 'nbtify';
import type { Structure } from '../core/types.js';
import { countNonAir, DATA_VERSION, toDense } from './common.js';

/**
 * Encode the Litematica mod format (`.litematic`). Gzip'd big-endian NBT.
 *
 * Block states are stored as a tightly bit-packed long array (entries span
 * long boundaries, little-endian bit order — the pre-1.16 chunk packing),
 * with bitsPerEntry = max(2, ceil(log2(paletteSize))) and cell order
 * index = (y * sizeZ + z) * sizeX + x. Palette index 0 must be air.
 */
export async function encodeLitematic(structure: Structure): Promise<Uint8Array> {
  const dense = toDense(structure);
  const { x: sx, y: sy, z: sz } = dense.size;
  const volume = sx * sy * sz;
  const bits = Math.max(2, Math.ceil(Math.log2(dense.palette.length)));

  const longs = new BigInt64Array(Math.ceil((volume * bits) / 64));
  const asUnsigned = new BigUint64Array(longs.buffer);
  for (let i = 0; i < volume; i++) {
    const value = BigInt(dense.cells[i]!);
    const bitIndex = i * bits;
    const startLong = bitIndex >> 6;
    const startOffset = BigInt(bitIndex & 63);
    asUnsigned[startLong]! |= (value << startOffset) & 0xffffffffffffffffn;
    const endLong = (bitIndex + bits - 1) >> 6;
    if (endLong !== startLong) {
      asUnsigned[endLong]! |= value >> (64n - startOffset);
    }
  }

  const paletteNbt = dense.palette.map((entry) => ({
    Name: `minecraft:${entry.blockId}`,
    ...(entry.blockState && Object.keys(entry.blockState).length > 0
      ? { Properties: { ...entry.blockState } }
      : {}),
  }));

  const created = BigInt(structure.meta.createdMs);
  const root = {
    MinecraftDataVersion: new Int32(DATA_VERSION),
    Version: new Int32(6),
    SubVersion: new Int32(1),
    Metadata: {
      Name: structure.meta.name,
      Author: structure.meta.author,
      Description: structure.meta.description,
      RegionCount: new Int32(1),
      TotalBlocks: new Int32(countNonAir(dense)),
      TotalVolume: new Int32(volume),
      EnclosingSize: { x: new Int32(sx), y: new Int32(sy), z: new Int32(sz) },
      TimeCreated: created,
      TimeModified: created,
    },
    Regions: {
      [structure.meta.name]: {
        Position: { x: new Int32(0), y: new Int32(0), z: new Int32(0) },
        Size: { x: new Int32(sx), y: new Int32(sy), z: new Int32(sz) },
        BlockStatePalette: paletteNbt,
        BlockStates: longs,
        Entities: [],
        PendingBlockTicks: [],
        PendingFluidTicks: [],
        TileEntities: [],
      },
    },
  };
  return write(root, { rootName: '', endian: 'big', compression: 'gzip' });
}
