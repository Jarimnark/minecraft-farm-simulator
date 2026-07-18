import { describe, expect, it } from 'vitest';
import { read } from 'nbtify';
import { getFarm } from '../src/index.js';
import { blockStateString, boundsOf } from '../src/core/types.js';
import { toDense } from '../src/export/common.js';
import { encodeVanillaStructure } from '../src/export/vanilla-structure.js';
import { encodeSpongeSchematic } from '../src/export/sponge-schem.js';
import { encodeLitematic } from '../src/export/litematic.js';

const structure = getFarm('skeleton-spawner-farm');
const bounds = boundsOf(structure);
const dense = toDense(structure);

describe('vanilla structure (.nbt)', () => {
  it('round-trips size, palette, and every block entry', async () => {
    const bytes = await encodeVanillaStructure(structure);
    const nbt = await read<any>(bytes);
    const root = nbt.data;

    expect(root.size.map(Number)).toEqual([bounds.size.x, bounds.size.y, bounds.size.z]);
    expect(Number(root.DataVersion)).toBe(3955);
    expect(root.blocks).toHaveLength(structure.blocks.length);

    const paletteNames = root.palette.map((p: any) => p.Name);
    expect(paletteNames).toContain('minecraft:spawner');
    expect(paletteNames).toContain('minecraft:water');

    // Every decoded entry must match the definition exactly.
    const expected = new Map(
      structure.blocks.map((b) => [
        `${b.x - bounds.min.x},${b.y - bounds.min.y},${b.z - bounds.min.z}`,
        blockStateString(b),
      ]),
    );
    for (const entry of root.blocks) {
      const [x, y, z] = entry.pos.map(Number);
      const p = root.palette[Number(entry.state)];
      const props = p.Properties
        ? `[${Object.keys(p.Properties).sort().map((k) => `${k}=${p.Properties[k]}`).join(',')}]`
        : '';
      expect(`${p.Name}${props}`).toBe(expected.get(`${x},${y},${z}`));
    }
  });

  it('preserves block state properties (hopper facing)', async () => {
    const bytes = await encodeVanillaStructure(structure);
    const root = (await read<any>(bytes)).data;
    const hopper = root.palette.find(
      (p: any) => p.Name === 'minecraft:hopper' && p.Properties?.facing === 'north',
    );
    expect(hopper).toBeDefined();
  });
});

describe('sponge schematic v2 (.schem)', () => {
  it('round-trips dimensions and the varint block stream', async () => {
    const bytes = await encodeSpongeSchematic(structure);
    const nbt = await read<any>(bytes, { rootName: 'Schematic' });
    const root = nbt.data;

    expect(Number(root.Version)).toBe(2);
    expect(Number(root.Width)).toBe(bounds.size.x);
    expect(Number(root.Height)).toBe(bounds.size.y);
    expect(Number(root.Length)).toBe(bounds.size.z);

    // Invert the palette, then decode the LEB128 stream cell by cell.
    const byId = new Map<number, string>(
      Object.entries(root.Palette as Record<string, unknown>).map(([k, v]) => [Number(v), k]),
    );
    const data: Uint8Array = new Uint8Array(root.BlockData.buffer.slice(0));
    let pos = 0;
    const readVarint = () => {
      let value = 0;
      let shift = 0;
      for (;;) {
        const byte = data[pos++]!;
        value |= (byte & 0x7f) << shift;
        if ((byte & 0x80) === 0) return value >>> 0;
        shift += 7;
      }
    };
    const width = bounds.size.x;
    const length = bounds.size.z;
    for (let y = 0; y < bounds.size.y; y++)
      for (let z = 0; z < length; z++)
        for (let x = 0; x < width; x++) {
          const paletteEntry = dense.palette[dense.cells[dense.index(x, y, z)]!]!;
          expect(byId.get(readVarint())).toBe(blockStateString(paletteEntry));
        }
    expect(pos).toBe(data.length);
  });
});

describe('litematica (.litematic)', () => {
  it('round-trips metadata and the bit-packed block state array', async () => {
    const bytes = await encodeLitematic(structure);
    const root = (await read<any>(bytes)).data;

    expect(Number(root.Version)).toBe(6);
    expect(Number(root.MinecraftDataVersion)).toBe(3955);
    const meta = root.Metadata;
    expect(Number(meta.EnclosingSize.x)).toBe(bounds.size.x);
    expect(Number(meta.EnclosingSize.y)).toBe(bounds.size.y);
    expect(Number(meta.EnclosingSize.z)).toBe(bounds.size.z);

    const region = root.Regions[structure.meta.name];
    expect(region).toBeDefined();
    const palette = region.BlockStatePalette;
    expect(palette[0].Name).toBe('minecraft:air');

    const bits = Math.max(2, Math.ceil(Math.log2(palette.length)));
    const longs = new BigUint64Array(region.BlockStates.buffer.slice(0));
    const mask = (1n << BigInt(bits)) - 1n;
    const readEntry = (i: number): number => {
      const bitIndex = i * bits;
      const startLong = bitIndex >> 6;
      const startOffset = BigInt(bitIndex & 63);
      const endLong = (bitIndex + bits - 1) >> 6;
      let value = longs[startLong]! >> startOffset;
      if (endLong !== startLong) value |= longs[endLong]! << (64n - startOffset);
      return Number(value & mask);
    };

    let nonAir = 0;
    const volume = bounds.size.x * bounds.size.y * bounds.size.z;
    for (let i = 0; i < volume; i++) {
      const decoded = palette[readEntry(i)]!;
      const expectedEntry = dense.palette[dense.cells[i]!]!;
      expect(decoded.Name).toBe(`minecraft:${expectedEntry.blockId}`);
      if (decoded.Name !== 'minecraft:air') nonAir++;
    }
    expect(nonAir).toBe(Number(meta.TotalBlocks));
    expect(Number(meta.TotalVolume)).toBe(volume);
  });
});
