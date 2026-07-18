import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { read } from 'nbtify';
import { farms, getFarm } from '../src/index.js';
import { boundsOf, materialList } from '../src/core/types.js';
import { encodeVanillaStructure } from '../src/export/vanilla-structure.js';

describe.each([...farms.keys()])('farm %s', (id) => {
  const structure = getFarm(id);

  it('has valid metadata and annotations', () => {
    expect(structure.meta.id).toBe(id);
    expect(structure.meta.gameVersion).toMatch(/^1\.21/);
    expect(structure.annotations.length).toBeGreaterThan(0);
    expect(Object.keys(structure.meta.layerNotes ?? {}).length).toBeGreaterThan(0);
  });

  it('starts at Y=0 and fits the vanilla structure limit it claims', () => {
    const bounds = boundsOf(structure);
    expect(bounds.min.y).toBe(0);
    for (const axis of ['x', 'y', 'z'] as const) {
      expect(bounds.size[axis]).toBeLessThanOrEqual(48);
    }
  });

  it('has no duplicate block coordinates', () => {
    const seen = new Set<string>();
    for (const b of structure.blocks) {
      const key = `${b.x},${b.y},${b.z}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it('pins every annotation and layer note inside the structure bounds', () => {
    const bounds = boundsOf(structure);
    for (const a of structure.annotations) {
      expect(a.x).toBeGreaterThanOrEqual(bounds.min.x);
      expect(a.x).toBeLessThanOrEqual(bounds.max.x);
      expect(a.y).toBeGreaterThanOrEqual(bounds.min.y);
      expect(a.y).toBeLessThanOrEqual(bounds.max.y);
      expect(a.z).toBeGreaterThanOrEqual(bounds.min.z);
      expect(a.z).toBeLessThanOrEqual(bounds.max.z);
    }
    for (const layer of Object.keys(structure.meta.layerNotes ?? {})) {
      expect(Number(layer)).toBeGreaterThanOrEqual(bounds.min.y);
      expect(Number(layer)).toBeLessThanOrEqual(bounds.max.y);
    }
  });
});

describe('skeleton-spawner-farm specifics', () => {
  const structure = getFarm('skeleton-spawner-farm');
  const materials = materialList(structure.blocks);

  it('has exactly one spawner and a working collection chain', () => {
    expect(materials.get('spawner')).toBe(1);
    expect(materials.get('chest')).toBe(1);
    expect(materials.get('hopper')).toBe(3);
    // 9 push sources along the north wall + 2 channel sources.
    expect(materials.get('water')).toBe(11);
    expect(materials.get('oak_sign')).toBe(1);
  });

  it('keeps a clear 1×1 drop shaft from the channel hole to the landing hopper', () => {
    const byPos = new Map(structure.blocks.map((b) => [`${b.x},${b.y},${b.z}`, b.blockId]));
    expect(byPos.get('5,22,9')).toBe('air');
    for (let y = 2; y <= 21; y++) expect(byPos.get(`5,${y},9`)).toBe('air');
    expect(byPos.get('5,1,9')).toBe('hopper');
  });
});

describe('committed exports stay in sync with definitions', () => {
  it.each([...farms.keys()])('%s .nbt matches a fresh export', async (id) => {
    const committed = await readFile(new URL(`../exports/${id}/${id}.nbt`, import.meta.url));
    const fresh = await encodeVanillaStructure(getFarm(id));
    // Compare decoded NBT (not bytes) so gzip implementation details don't matter.
    const a = await read<any>(new Uint8Array(committed));
    const b = await read<any>(fresh);
    expect(JSON.stringify(a.data, bigintSafe)).toBe(JSON.stringify(b.data, bigintSafe));
  });
});

function bigintSafe(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? value.toString() : value;
}
