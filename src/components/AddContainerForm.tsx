import { useState } from 'react';
import { useStore } from '../store';
import { FLOOR_SIZE, MAX_CONTAINER_HEIGHT } from '../lib/grid';

const PRESETS = [
  { name: 'EUR Pallet', w: 1.2, d: 0.8, h: 1.5 },
  { name: '10ft', w: 3, d: 2.4, h: 2.6 },
  { name: '20ft', w: 6, d: 2.4, h: 2.6 },
];

export function AddContainerForm() {
  const addContainer = useStore((s) => s.addContainer);
  const [w, setW] = useState('2');
  const [d, setD] = useState('1.5');
  const [h, setH] = useState('1');
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (pw = w, pd = d, ph = h) => {
    const nw = parseFloat(pw);
    const nd = parseFloat(pd);
    const nh = parseFloat(ph);
    if ([nw, nd, nh].some((v) => Number.isNaN(v) || v <= 0)) {
      setError('All dimensions must be positive numbers.');
      return;
    }
    if (nw > FLOOR_SIZE || nd > FLOOR_SIZE) {
      setError(`Footprint can't exceed ${FLOOR_SIZE} m per side.`);
      return;
    }
    if (nh > MAX_CONTAINER_HEIGHT) {
      setError(`Height can't exceed ${MAX_CONTAINER_HEIGHT} m.`);
      return;
    }
    const result = addContainer(nw, nd, nh, label);
    if (!result.ok) {
      setError(result.error ?? 'Could not add container.');
      return;
    }
    setError(null);
    setLabel('');
  };

  return (
    <form
      className="add-form"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="add-form__title">Add container</div>

      <div className="add-form__dims">
        <label>
          <span>W (m)</span>
          <input type="number" min={0.1} max={FLOOR_SIZE} step={0.1} value={w} onChange={(e) => setW(e.target.value)} />
        </label>
        <label>
          <span>D (m)</span>
          <input type="number" min={0.1} max={FLOOR_SIZE} step={0.1} value={d} onChange={(e) => setD(e.target.value)} />
        </label>
        <label>
          <span>H (m)</span>
          <input type="number" min={0.1} max={MAX_CONTAINER_HEIGHT} step={0.1} value={h} onChange={(e) => setH(e.target.value)} />
        </label>
      </div>

      <label className="add-form__label">
        <span>Label</span>
        <input type="text" placeholder="optional" value={label} maxLength={24} onChange={(e) => setLabel(e.target.value)} />
      </label>

      <button type="submit" className="btn btn--primary">
        + Add to warehouse
      </button>

      <div className="add-form__presets">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="chip"
            title={`${p.w} × ${p.d} × ${p.h} m`}
            onClick={() => {
              setW(String(p.w));
              setD(String(p.d));
              setH(String(p.h));
              submit(String(p.w), String(p.d), String(p.h));
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      {error && <div className="add-form__error">{error}</div>}
    </form>
  );
}
