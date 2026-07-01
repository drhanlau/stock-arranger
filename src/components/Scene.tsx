import { Suspense } from 'react';
import { useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Warehouse } from './Warehouse';
import { ContainerMesh } from './ContainerMesh';
import { useStore } from '../store';

export function Scene() {
  const containers = useStore((s) => s.containers);
  const three = useThree();
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__three = three;
  }

  return (
    <>
      <color attach="background" args={['#0b0d12']} />
      <fog attach="fog" args={['#0b0d12', 30, 70]} />

      <hemisphereLight args={['#8fa3c7', '#1a1e2a', 0.5]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
      />

      <Suspense fallback={null}>
        {/* procedural environment — no network fetch, soft studio reflections */}
        <Environment resolution={64}>
          <Lightformer intensity={1.6} position={[0, 6, -9]} scale={[12, 6, 1]} />
          <Lightformer intensity={0.8} position={[-9, 2, 0]} rotation-y={Math.PI / 2} scale={[14, 2, 1]} />
          <Lightformer intensity={0.8} position={[9, 2, 0]} rotation-y={-Math.PI / 2} scale={[14, 2, 1]} />
          <Lightformer intensity={0.5} color="#6a8dff" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        </Environment>
      </Suspense>

      <ContactShadows
        position={[0, 0.02, 0]}
        scale={22}
        resolution={512}
        blur={2.4}
        opacity={0.55}
        far={6}
      />

      <Warehouse />
      {containers.map((c) => (
        <ContainerMesh key={c.id} id={c.id} />
      ))}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        maxPolarAngle={Math.PI / 2.06}
        minDistance={4}
        maxDistance={40}
        target={[0, 0, 0]}
      />
    </>
  );
}
