import type { BlockId } from './types.js';

/**
 * Display info for the 3D viewer: a readable name plus a voxel color.
 * This is intentionally a small hand-maintained map — add entries as farms
 * introduce new blocks. Unknown blocks render magenta so they stand out.
 */
export interface BlockDisplay {
  name: string;
  /** CSS hex color for the voxel mesh. */
  color: string;
  /** 0..1; below 1 renders transparent (water, glass). */
  opacity?: number;
}

export const BLOCKS: Record<BlockId, BlockDisplay> = {
  air: { name: 'Air', color: '#000000', opacity: 0 },
  cobblestone: { name: 'Cobblestone', color: '#7a7a7a' },
  stone_bricks: { name: 'Stone Bricks', color: '#8f8f8f' },
  glass: { name: 'Glass', color: '#c8e8ef', opacity: 0.3 },
  water: { name: 'Water', color: '#3d6fe0', opacity: 0.65 },
  spawner: { name: 'Monster Spawner', color: '#274156' },
  hopper: { name: 'Hopper', color: '#3b3b3b' },
  chest: { name: 'Chest', color: '#9a6b2f' },
  oak_sign: { name: 'Oak Sign', color: '#b8945f' },
  torch: { name: 'Torch', color: '#ffd966' },
  oak_slab: { name: 'Oak Slab', color: '#a07d4a' },
  ladder: { name: 'Ladder', color: '#8d6b3a' },
};

export const UNKNOWN_BLOCK: BlockDisplay = { name: 'Unknown block', color: '#ff00ff' };

export function displayOf(blockId: BlockId): BlockDisplay {
  return BLOCKS[blockId] ?? { ...UNKNOWN_BLOCK, name: blockId };
}
