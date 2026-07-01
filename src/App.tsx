import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/Scene';
import { Sidebar } from './components/Sidebar';
import { useStore } from './store';

export default function App() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t instanceof HTMLInputElement ||
        t instanceof HTMLTextAreaElement ||
        (t && t.isContentEditable)
      ) {
        return;
      }
      const s = useStore.getState();
      if ((e.key === 'r' || e.key === 'R') && s.selectedId) {
        s.rotate(s.selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && s.selectedId) {
        s.removeContainer(s.selectedId);
      } else if (e.key === 'Escape') {
        s.select(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app">
      <Sidebar />
      <main className="viewport">
        <Canvas
          shadows
          camera={{ position: [11, 9, 11], fov: 45 }}
          onPointerMissed={() => useStore.getState().select(null)}
        >
          <Scene />
        </Canvas>
        <div className="viewport__hint">drag box to move · scroll to zoom · drag floor to orbit</div>
      </main>
    </div>
  );
}
