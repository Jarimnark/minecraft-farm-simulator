import { skeletonSpawnerFarm } from './farms/skeleton-spawner.js';
import type { Structure } from './core/types.js';

export type { Structure } from './core/types.js';
export * from './core/types.js';

/** Farm registry: id → definition. Consumed by the exporters and the viewer. */
export const farms: ReadonlyMap<string, () => Structure> = new Map([
  ['skeleton-spawner-farm', skeletonSpawnerFarm],
]);

export function getFarm(id: string): Structure {
  const factory = farms.get(id);
  if (!factory) {
    throw new Error(`unknown farm '${id}' — known: ${[...farms.keys()].join(', ')}`);
  }
  const structure = factory();
  if (structure.meta.id !== id) {
    throw new Error(`farm '${id}' has mismatched meta.id '${structure.meta.id}'`);
  }
  return structure;
}
