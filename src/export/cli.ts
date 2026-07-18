import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { farms, getFarm } from '../index.js';
import { boundsOf, materialList } from '../core/types.js';
import { encodeVanillaStructure, VANILLA_STRUCTURE_LIMIT } from './vanilla-structure.js';
import { encodeLitematic } from './litematic.js';
import { encodeSpongeSchematic } from './sponge-schem.js';

const OUT_DIR = new URL('../../exports/', import.meta.url).pathname;

for (const id of farms.keys()) {
  const structure = getFarm(id);
  const { size } = boundsOf(structure);
  const dir = join(OUT_DIR, id);
  await mkdir(dir, { recursive: true });

  const files: [string, Uint8Array][] = [
    [`${id}.litematic`, await encodeLitematic(structure)],
    [`${id}.schem`, await encodeSpongeSchematic(structure)],
  ];
  const fitsVanilla = [size.x, size.y, size.z].every((s) => s <= VANILLA_STRUCTURE_LIMIT);
  if (fitsVanilla) {
    files.push([`${id}.nbt`, await encodeVanillaStructure(structure)]);
  } else {
    console.warn(`${id}: skipping .nbt — ${size.x}×${size.y}×${size.z} exceeds ${VANILLA_STRUCTURE_LIMIT}³`);
  }

  for (const [name, bytes] of files) {
    await writeFile(join(dir, name), bytes);
  }

  const materials = Object.fromEntries(materialList(structure.blocks));
  console.log(
    `${id}: ${size.x}×${size.y}×${size.z}, ${structure.blocks.length} entries, ` +
      `${Object.values(materials).reduce((a, b) => a + b, 0)} non-air blocks → ` +
      files.map(([name]) => name).join(', '),
  );
}
