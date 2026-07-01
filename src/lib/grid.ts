// Coordinate convention: floor centered at world origin, y-up.
// Floor spans x, z ∈ [-HALF, +HALF]. Container (x, z) is its footprint CENTER.
export const FLOOR_SIZE = 10;
export const HALF = FLOOR_SIZE / 2;
export const GRID = 0.5;
export const WALL_HEIGHT = 4;
export const MAX_CONTAINER_HEIGHT = WALL_HEIGHT;

export const snap = (v: number) => Math.round(v / GRID) * GRID;
