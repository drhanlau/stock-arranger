import { useStore } from '../store';
import { AddContainerForm } from './AddContainerForm';
import { FLOOR_SIZE } from '../lib/grid';
import type { ContainerData } from '../types';

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function Row({ c }: { c: ContainerData }) {
  const isSelected = useStore((s) => s.selectedId === c.id);
  const select = useStore((s) => s.select);
  const setHovered = useStore((s) => s.setHovered);
  const rotate = useStore((s) => s.rotate);
  const removeContainer = useStore((s) => s.removeContainer);

  return (
    <li
      className={`row${isSelected ? ' row--selected' : ''}`}
      onClick={() => select(c.id)}
      onMouseEnter={() => setHovered(c.id)}
      onMouseLeave={() => setHovered(null)}
    >
      <span className="row__swatch" style={{ background: c.color }} />
      <div className="row__info">
        <div className="row__label">{c.label}</div>
        <div className="row__dims">
          {fmt(c.w)} × {fmt(c.d)} × {fmt(c.h)} m · {fmt(c.w * c.d)} m²
          {c.rotated ? ' · rotated' : ''}
        </div>
      </div>
      <button
        className="icon-btn"
        title="Rotate 90° (R)"
        onClick={(e) => {
          e.stopPropagation();
          rotate(c.id);
        }}
      >
        ⟳
      </button>
      <button
        className="icon-btn icon-btn--danger"
        title="Delete"
        onClick={(e) => {
          e.stopPropagation();
          removeContainer(c.id);
        }}
      >
        ✕
      </button>
    </li>
  );
}

export function Sidebar() {
  const containers = useStore((s) => s.containers);
  const usedArea = containers.reduce((sum, c) => sum + c.w * c.d, 0);
  const totalArea = FLOOR_SIZE * FLOOR_SIZE;
  const pct = Math.min(100, (usedArea / totalArea) * 100);

  return (
    <aside className="sidebar">
      <header className="sidebar__header">
        <h1>Stock Arranger</h1>
        <p>
          {FLOOR_SIZE} × {FLOOR_SIZE} m warehouse
        </p>
      </header>

      <AddContainerForm />

      <div className="sidebar__list-title">
        Containers <span className="count">{containers.length}</span>
      </div>

      {containers.length === 0 ? (
        <div className="empty">No containers yet — add one above, then drag it around the floor.</div>
      ) : (
        <ul className="list">
          {containers.map((c) => (
            <Row key={c.id} c={c} />
          ))}
        </ul>
      )}

      <footer className="sidebar__footer">
        <div className="util__head">
          <span>Floor utilization</span>
          <strong>{pct.toFixed(1)}%</strong>
        </div>
        <div className="util__bar">
          <div className="util__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="util__detail">
          {usedArea.toFixed(1)} / {totalArea} m²
        </div>
        <div className="hint-keys">
          <span><kbd>drag</kbd> move</span>
          <span><kbd>R</kbd> rotate</span>
          <span><kbd>⌫</kbd> delete</span>
        </div>
      </footer>
    </aside>
  );
}
