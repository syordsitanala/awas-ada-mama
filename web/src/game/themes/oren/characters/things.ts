import { createRng } from '../../../engine/rng';
import { paintPart, type Part } from '../parts';
import { DARK, LIGHT, spot } from '../soft';

export type ThingParts = {
  /** Big enough to hide in. The rim is at y 0. */
  readonly box: Part;
  readonly remote: Part;
  readonly pencil: Part;
  /** The rubber sandal every mother throws. Held at the heel. */
  readonly sandal: Part;
};

export function paintThings(density: number): ThingParts {
  return {
    box: paintPart([-118, -32, 236, 152], density, paintBox),
    remote: paintPart([-14, -34, 28, 62], density, paintRemote),
    pencil: paintPart([-6, -46, 12, 66], density, paintPencil),
    sandal: paintPart([-26, -84, 52, 100], density, paintSandal),
  };
}

function paintBox(ctx: CanvasRenderingContext2D): void {
  const flap = (side: number) => {
    const card = ctx.createLinearGradient(side * 78, 0, side * 114, -20);
    card.addColorStop(0, '#a9713a');
    card.addColorStop(1, '#dba869');
    ctx.fillStyle = card;
    ctx.beginPath();
    ctx.moveTo(side * 80, 1);
    ctx.lineTo(side * 114, -22);
    ctx.lineTo(side * 108, 12);
    ctx.lineTo(side * 82, 44);
    ctx.fill();
  };
  flap(-1);
  flap(1);
  const front = ctx.createLinearGradient(-60, 0, 60, 120);
  front.addColorStop(0, '#dba566');
  front.addColorStop(0.6, '#c48a4c');
  front.addColorStop(1, '#8f5d2c');
  ctx.fillStyle = front;
  ctx.fillRect(-84, 0, 168, 118);
  // Corrugated paper, brown tape, and somebody's claws.
  const rng = createRng(91);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,232,190,.1)' : 'rgba(80,40,10,.1)';
    ctx.fillRect(-84 + rng() * 160, rng() * 118, 3 + rng() * 14, 0.7);
  }
  ctx.fillStyle = 'rgba(120,72,30,.5)';
  ctx.fillRect(-14, 0, 28, 118);
  ctx.fillStyle = 'rgba(255,240,210,.22)';
  ctx.fillRect(-14, 0, 4, 118);
  ctx.strokeStyle = 'rgba(255,236,204,.75)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(38 + i * 8, 24 + (i % 2) * 5);
    ctx.quadraticCurveTo(35 + i * 8, 50, 28 + i * 8, 74 - (i % 3) * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70,38,14,.75)';
  ctx.lineWidth = 2.4;
  // This side up.
  for (const x of [-60, -40]) {
    ctx.beginPath();
    ctx.moveTo(x, 62);
    ctx.lineTo(x, 34);
    ctx.moveTo(x - 7, 42);
    ctx.lineTo(x, 33);
    ctx.lineTo(x + 7, 42);
    ctx.stroke();
  }
  ctx.fillStyle = '#f0c78c';
  ctx.fillRect(-84, 0, 168, 3);
  spot(ctx, 0, 120, 130, 34, DARK, 0.4);
  spot(ctx, -50, 20, 50, 30, LIGHT, 0.16);
}

function paintRemote(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath();
  ctx.roundRect(-9, -29, 22, 54, 7);
  ctx.fill();
  const shell = ctx.createLinearGradient(-11, 0, 11, 0);
  shell.addColorStop(0, '#5a6570');
  shell.addColorStop(0.3, '#39424c');
  shell.addColorStop(1, '#171c22');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.roundRect(-11, -31, 22, 54, 7);
  ctx.fill();
  ctx.fillStyle = '#ff5a48';
  ctx.beginPath();
  ctx.arc(0, -23, 3.6, 0, Math.PI * 2);
  ctx.fill();
  for (let row = 0; row < 4; row++) {
    for (const x of [-5.4, 0, 5.4]) {
      ctx.fillStyle = row === 3 ? '#8fd0c4' : '#d9e2e6';
      ctx.beginPath();
      ctx.roundRect(x - 1.9, -14 + row * 7.6, 3.8, 4.2, 1.4);
      ctx.fill();
    }
  }
}

function paintPencil(ctx: CanvasRenderingContext2D): void {
  const wood = ctx.createLinearGradient(-4, 0, 4, 0);
  wood.addColorStop(0, '#ffd75c');
  wood.addColorStop(0.45, '#f4b32c');
  wood.addColorStop(1, '#a86a10');
  ctx.fillStyle = wood;
  ctx.fillRect(-3.6, -34, 7.2, 42);
  ctx.fillStyle = '#c9d2d2';
  ctx.fillRect(-3.8, -38, 7.6, 5);
  ctx.fillStyle = '#ef8d8d';
  ctx.beginPath();
  ctx.roundRect(-3.6, -45, 7.2, 8, 2.6);
  ctx.fill();
  ctx.fillStyle = '#f3d6a8';
  ctx.beginPath();
  ctx.moveTo(-3.6, 8);
  ctx.lineTo(3.6, 8);
  ctx.lineTo(0, 18);
  ctx.fill();
  ctx.fillStyle = '#2c2c30';
  ctx.beginPath();
  ctx.moveTo(-1.3, 14.4);
  ctx.lineTo(1.3, 14.4);
  ctx.lineTo(0, 18);
  ctx.fill();
}

function paintSandal(ctx: CanvasRenderingContext2D): void {
  const sole = (grow: number) => {
    ctx.beginPath();
    ctx.moveTo(-12 - grow, 6);
    ctx.bezierCurveTo(-13 - grow, -18, -17 - grow, -34, -19 - grow, -54);
    ctx.bezierCurveTo(-20 - grow, -74 - grow, -8, -80 - grow, 1, -80 - grow);
    ctx.bezierCurveTo(14, -80 - grow, 21 + grow, -70, 19 + grow, -52);
    ctx.bezierCurveTo(17 + grow, -34, 13 + grow, -18, 12 + grow, 6);
    ctx.bezierCurveTo(8, 14 + grow, -8, 14 + grow, -12 - grow, 6);
  };
  sole(2.6);
  ctx.fillStyle = '#1f5fae';
  ctx.fill();
  sole(0);
  const foam = ctx.createLinearGradient(-16, -60, 16, 0);
  foam.addColorStop(0, '#ffffff');
  foam.addColorStop(0.6, '#e4ecf2');
  foam.addColorStop(1, '#b5c6d6');
  ctx.fillStyle = foam;
  ctx.fill();
  spot(ctx, 0, -56, 14, 18, '110,130,150', 0.3);
  spot(ctx, 0, -2, 9, 10, '110,130,150', 0.3);
  ctx.lineCap = 'round';
  for (const [width, color] of [
    [7.6, '#184a8a'],
    [5, '#2f7fdc'],
    [1.6, '#8ec4ff'],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-15, -26);
    ctx.quadraticCurveTo(-12, -46, 1, -62);
    ctx.quadraticCurveTo(12, -46, 15, -26);
    ctx.stroke();
  }
}
