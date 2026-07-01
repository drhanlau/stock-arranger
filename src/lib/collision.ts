import type { ContainerData, Footprint } from '../types';
import { FLOOR_SIZE, GRID, HALF } from './grid';

// flush edge-to-edge placement must be legal, so shrink by epsilon
const EPS = 1e-6;

export const footprint = (c: Pick<ContainerData, 'w' | 'd' | 'rotated'>): Footprint =>
  c.rotated ? { fw: c.d, fd: c.w } : { fw: c.w, fd: c.d };

export const fitsFloor = (fp: Footprint) => fp.fw <= FLOOR_SIZE + EPS && fp.fd <= FLOOR_SIZE + EPS;

export const clampToFloor = (x: number, z: number, fp: Footprint) => ({
  x: Math.min(HALF - fp.fw / 2, Math.max(-HALF + fp.fw / 2, x)),
  z: Math.min(HALF - fp.fd / 2, Math.max(-HALF + fp.fd / 2, z)),
});

export const overlaps = (
  ax: number, az: number, afp: Footprint,
  bx: number, bz: number, bfp: Footprint,
) =>
  Math.abs(ax - bx) < (afp.fw + bfp.fw) / 2 - EPS &&
  Math.abs(az - bz) < (afp.fd + bfp.fd) / 2 - EPS;

export const overlapsAny = (
  x: number, z: number, fp: Footprint,
  others: ContainerData[], excludeId?: string,
) => others.some((o) => o.id !== excludeId && overlaps(x, z, fp, o.x, o.z, footprint(o)));

/** First free grid-snapped center position for a new footprint, scanning from the near-left corner. */
export const findSpawnSpot = (fp: Footprint, others: ContainerData[]) => {
  if (!fitsFloor(fp)) return null;
  for (let z = -HALF + fp.fd / 2; z <= HALF - fp.fd / 2 + EPS; z += GRID) {
    for (let x = -HALF + fp.fw / 2; x <= HALF - fp.fw / 2 + EPS; x += GRID) {
      if (!overlapsAny(x, z, fp, others)) return { x, z };
    }
  }
  return null;
};
