import { Grid } from '@react-three/drei';
import { FLOOR_SIZE, HALF, WALL_HEIGHT } from '../lib/grid';
import { useStore } from '../store';

const WALL_T = 0.12;
const WALL_VIS_H = 1.1;
const noRaycast = () => null;

function Wall({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position} raycast={noRaycast}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#3d4a63" transparent opacity={0.22} depthWrite={false} />
    </mesh>
  );
}

function CornerPost({ x, z }: { x: number; z: number }) {
  return (
    <mesh position={[x, WALL_HEIGHT / 2, z]} raycast={noRaycast}>
      <boxGeometry args={[WALL_T, WALL_HEIGHT, WALL_T]} />
      <meshStandardMaterial color="#55688c" transparent opacity={0.4} depthWrite={false} />
    </mesh>
  );
}

export function Warehouse() {
  const select = useStore((s) => s.select);
  const edge = HALF + WALL_T / 2;
  const len = FLOOR_SIZE + WALL_T * 2;

  return (
    <group>
      {/* surrounding ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#0b0d12" roughness={1} />
      </mesh>

      {/* warehouse floor — clicking empty floor deselects */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerDown={(e) => {
          if (e.button === 0) select(null);
        }}
      >
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        <meshStandardMaterial color="#151a24" roughness={0.85} metalness={0.05} />
      </mesh>

      <Grid
        position={[0, 0.01, 0]}
        args={[FLOOR_SIZE, FLOOR_SIZE]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#26304a"
        sectionSize={2.5}
        sectionThickness={1.1}
        sectionColor="#3a4d78"
        fadeDistance={45}
        fadeStrength={1}
        raycast={noRaycast}
      />

      {/* low translucent walls, outside the 10×10 area */}
      <Wall position={[0, WALL_VIS_H / 2, -edge]} size={[len, WALL_VIS_H, WALL_T]} />
      <Wall position={[0, WALL_VIS_H / 2, edge]} size={[len, WALL_VIS_H, WALL_T]} />
      <Wall position={[-edge, WALL_VIS_H / 2, 0]} size={[WALL_T, WALL_VIS_H, len]} />
      <Wall position={[edge, WALL_VIS_H / 2, 0]} size={[WALL_T, WALL_VIS_H, len]} />

      {/* full-height corner posts for scale context */}
      <CornerPost x={-edge} z={-edge} />
      <CornerPost x={edge} z={-edge} />
      <CornerPost x={-edge} z={edge} />
      <CornerPost x={edge} z={edge} />
    </group>
  );
}
