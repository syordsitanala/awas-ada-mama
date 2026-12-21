import { TAU } from '../../render/math';
import { AMBER, CREAM } from './palette';
import type { CelPen } from './pen';

const CAGES = 8;
const PANELS = ['#c98a4a', '#5f8f8a', '#b8785a', '#7c86ab'];

/** The Ferris wheel of the travelling fair. `spin` turns the rim; the cages stay upright. */
export function drawWheel(p: CelPen, x: number, y: number, r: number, spin: number, lit = 1): void {
  const { ctx } = p;
  const frame = lit > 0 ? '#c6b28e' : '#3d4866';
  const thin = Math.max(0.5, r * 0.022);
  p.at(x, y, () => {
    ctx.save();
    ctx.rotate(spin);
    for (let i = 0; i < CAGES; i++) {
      const angle = (i * TAU) / CAGES;
      const next = angle + TAU / CAGES;
      p.line([0, 0, Math.cos(angle) * r, Math.sin(angle) * r], frame, thin * 1.3);
      const half = [Math.cos(angle) * r * 0.55, Math.sin(angle) * r * 0.55] as const;
      p.line([...half, Math.cos(next) * r, Math.sin(next) * r], frame, thin * 0.8);
    }
    p.oval(0, 0, r, r, null, frame, thin * 1.7);
    p.oval(0, 0, r * 0.84, r * 0.84, null, frame, thin);
    p.oval(0, 0, r * 0.12, r * 0.12, lit > 0 ? AMBER : frame);
    if (lit > 0) {
      ctx.globalAlpha *= lit;
      const bulbs = CAGES * 4;
      for (let i = 0; i < bulbs; i++) {
        const angle = (i * TAU) / bulbs;
        const size = r * (i % 2 ? 0.03 : 0.042);
        p.oval(Math.cos(angle) * r * 0.92, Math.sin(angle) * r * 0.92, size, size, i % 2 ? CREAM : AMBER);
      }
    }
    ctx.restore();
    for (let i = 0; i < CAGES; i++) {
      const angle = spin + (i * TAU) / CAGES;
      drawCage(
        p,
        Math.cos(angle) * r,
        Math.sin(angle) * r,
        r * 0.17,
        lit > 0 ? PANELS[i % PANELS.length] : '#2c3654',
        lit,
      );
    }
  });
}

/** A small cage with a painted panel and a roof. */
function drawCage(p: CelPen, x: number, y: number, size: number, color: string, lit: number): void {
  const w = size;
  const h = size * 1.2;
  p.at(x, y, () => {
    p.poly([-w * 0.62, h * 0.18, 0, -h * 0.12, w * 0.62, h * 0.18], color);
    if (lit > 0) p.rect(-w * 0.44, h * 0.18, w * 0.88, h * 0.5, `rgba(255,214,130,${0.85 * lit})`);
    p.rect(-w * 0.5, h * 0.58, w, h * 0.42, color);
    p.rect(-w * 0.5, h * 0.58, w, h * 0.1, 'rgba(255,240,205,.45)');
  });
}
