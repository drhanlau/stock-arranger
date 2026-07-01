import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ContainerData } from './types';
import { clampToFloor, findSpawnSpot, footprint, overlapsAny } from './lib/collision';
import { snap } from './lib/grid';
import { containerColor } from './lib/colors';

export interface AddResult {
  ok: boolean;
  error?: string;
}

interface Store {
  containers: ContainerData[];
  /** monotonic counter for colors + default labels */
  seq: number;
  selectedId: string | null;
  hoveredId: string | null;
  draggingId: string | null;
  dragValid: boolean;
  dragStart: { x: number; z: number } | null;
  /** container briefly flashed red after a refused rotation */
  flashId: string | null;

  addContainer: (w: number, d: number, h: number, label: string) => AddResult;
  removeContainer: (id: string) => void;
  select: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  startDrag: (id: string) => void;
  updateDrag: (rawX: number, rawZ: number) => void;
  endDrag: () => void;
  rotate: (id: string) => void;
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      containers: [],
      seq: 0,
      selectedId: null,
      hoveredId: null,
      draggingId: null,
      dragValid: true,
      dragStart: null,
      flashId: null,

      addContainer: (w, d, h, label) => {
        const { containers, seq } = get();
        const spot = findSpawnSpot({ fw: w, fd: d }, containers);
        if (!spot) return { ok: false, error: 'No free floor space for this footprint.' };
        const container: ContainerData = {
          id: crypto.randomUUID(),
          label: label.trim() || `Container ${seq + 1}`,
          w, d, h,
          x: spot.x,
          z: spot.z,
          rotated: false,
          color: containerColor(seq),
        };
        set({ containers: [...containers, container], seq: seq + 1, selectedId: container.id });
        return { ok: true };
      },

      removeContainer: (id) =>
        set((s) => ({
          containers: s.containers.filter((c) => c.id !== id),
          selectedId: s.selectedId === id ? null : s.selectedId,
          hoveredId: s.hoveredId === id ? null : s.hoveredId,
          draggingId: s.draggingId === id ? null : s.draggingId,
        })),

      select: (id) => set({ selectedId: id }),
      setHovered: (id) => set({ hoveredId: id }),

      startDrag: (id) => {
        const c = get().containers.find((c) => c.id === id);
        if (!c) return;
        set({ draggingId: id, dragValid: true, dragStart: { x: c.x, z: c.z } });
      },

      updateDrag: (rawX, rawZ) => {
        const { draggingId, containers, dragValid } = get();
        const c = containers.find((c) => c.id === draggingId);
        if (!c) return;
        const fp = footprint(c);
        const { x, z } = clampToFloor(snap(rawX), snap(rawZ), fp);
        const valid = !overlapsAny(x, z, fp, containers, c.id);
        if (x === c.x && z === c.z && valid === dragValid) return;
        set({
          dragValid: valid,
          containers: containers.map((o) => (o.id === c.id ? { ...o, x, z } : o)),
        });
      },

      endDrag: () => {
        const { draggingId, dragValid, dragStart, containers } = get();
        if (!draggingId) return;
        const next =
          !dragValid && dragStart
            ? containers.map((o) =>
                o.id === draggingId ? { ...o, x: dragStart.x, z: dragStart.z } : o,
              )
            : containers;
        set({ containers: next, draggingId: null, dragValid: true, dragStart: null });
      },

      rotate: (id) => {
        const { containers } = get();
        const c = containers.find((c) => c.id === id);
        if (!c) return;
        const rotated = !c.rotated;
        const fp = footprint({ ...c, rotated });
        const { x, z } = clampToFloor(c.x, c.z, fp);
        if (overlapsAny(x, z, fp, containers, c.id)) {
          set({ flashId: id });
          setTimeout(() => {
            if (useStore.getState().flashId === id) set({ flashId: null });
          }, 350);
          return;
        }
        set({
          containers: containers.map((o) => (o.id === id ? { ...o, rotated, x, z } : o)),
        });
      },
    }),
    {
      name: 'stock-arranger',
      version: 1,
      partialize: (s) => ({ containers: s.containers, seq: s.seq }),
    },
  ),
);

if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__store = useStore;
}
