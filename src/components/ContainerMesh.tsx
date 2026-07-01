import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { easing } from 'maath';
import { useStore } from '../store';
import { footprint } from '../lib/collision';

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const planeHit = new THREE.Vector3();

export function ContainerMesh({ id }: { id: string }) {
  const container = useStore((s) => s.containers.find((c) => c.id === id));
  const isSelected = useStore((s) => s.selectedId === id);
  const isHovered = useStore((s) => s.hoveredId === id);
  const isDragging = useStore((s) => s.draggingId === id);
  const invalid = useStore(
    (s) => (s.draggingId === id && !s.dragValid) || s.flashId === id,
  );
  const groupRef = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null;

  // spawn above the floor; useFrame damps it down for the drop-in
  useLayoutEffect(() => {
    const c = useStore.getState().containers.find((c) => c.id === id);
    if (c && groupRef.current) groupRef.current.position.set(c.x, c.h / 2 + 6, c.z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g || !container) return;
    easing.damp3(
      g.position,
      [container.x, container.h / 2, container.z],
      isDragging ? 0.05 : 0.18,
      delta,
    );
    easing.damp(g.rotation, 'y', container.rotated ? Math.PI / 2 : 0, 0.12, delta);
    const s = isDragging ? 1.02 : 1;
    easing.damp3(g.scale, [s, s, s], 0.1, delta);
  });

  if (!container) return null;
  const { w, d, h, label, color } = container;

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const store = useStore.getState();
    store.select(id);
    if (!e.ray.intersectPlane(FLOOR_PLANE, planeHit)) return;
    const c = store.containers.find((c) => c.id === id);
    if (!c) return;
    const offX = c.x - planeHit.x;
    const offZ = c.z - planeHit.z;
    store.startDrag(id);
    if (controls) controls.enabled = false;
    gl.domElement.style.cursor = 'grabbing';

    const onMove = (ev: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(FLOOR_PLANE, planeHit)) {
        useStore.getState().updateDrag(planeHit.x + offX, planeHit.z + offZ);
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      useStore.getState().endDrag();
      if (controls) controls.enabled = true;
      gl.domElement.style.cursor = 'auto';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const emissiveIntensity = invalid ? 0.55 : isSelected ? 0.3 : isHovered ? 0.14 : 0;
  const fp = footprint(container);

  return (
    <group ref={groupRef}>
      <mesh
        castShadow
        receiveShadow
        onPointerDown={onPointerDown}
        onPointerOver={(e) => {
          e.stopPropagation();
          useStore.getState().setHovered(id);
          if (!useStore.getState().draggingId) gl.domElement.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          useStore.getState().setHovered(null);
          if (!useStore.getState().draggingId) gl.domElement.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={invalid ? '#ff3b3b' : color}
          emissive={invalid ? '#ff0000' : color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.38}
          metalness={0.12}
        />
        {isSelected && <Edges color="#ffffff" lineWidth={1.5} />}
      </mesh>

      {(isSelected || isHovered || isDragging) && (
        <Html
          center
          position={[0, h + 0.45, 0]}
          style={{ pointerEvents: 'none' }}
          distanceFactor={14}
          zIndexRange={[10, 0]}
        >
          <div className={`mesh-label${invalid ? ' mesh-label--invalid' : ''}`}>
            <strong>{label}</strong>
            <span>
              {fp.fw} × {fp.fd} × {h} m
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
