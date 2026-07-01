export interface ContainerData {
  id: string;
  label: string;
  /** dimensions in meters: w along X, d along Z, h along Y (when not rotated) */
  w: number;
  d: number;
  h: number;
  /** footprint CENTER on the floor, floor-center origin (x, z ∈ [-5, 5]) */
  x: number;
  z: number;
  /** rotated 90° about Y: footprint becomes d × w */
  rotated: boolean;
  color: string;
}

export interface Footprint {
  fw: number;
  fd: number;
}
