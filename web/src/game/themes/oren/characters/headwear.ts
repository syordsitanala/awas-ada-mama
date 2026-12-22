import { LIGHT, spot } from '../soft';

export function paintGlasses(ctx: CanvasRenderingContext2D): void {
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#1a1210';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(side * 23 - 19, -22, 38, 32, 10);
    ctx.fillStyle = 'rgba(210,240,255,.16)';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath();
    ctx.moveTo(side * 23 - 11, -19);
    ctx.lineTo(side * 23 - 3, -19);
    ctx.lineTo(side * 23 - 12, 4);
    ctx.lineTo(side * 23 - 16, 0);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-5, -9);
  ctx.quadraticCurveTo(0, -13, 5, -9);
  ctx.stroke();
}

export function paintMask(ctx: CanvasRenderingContext2D): void {
  const cloth = ctx.createLinearGradient(0, -28, 0, 12);
  cloth.addColorStop(0, '#ff6a50');
  cloth.addColorStop(0.5, '#dd3324');
  cloth.addColorStop(1, '#8d1710');
  ctx.fillStyle = cloth;
  ctx.beginPath();
  // The knot is on the left.
  ctx.moveTo(-62, -12);
  ctx.lineTo(-92, -28);
  ctx.lineTo(-84, -10);
  ctx.lineTo(-94, 6);
  ctx.lineTo(-62, -2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-64, -20);
  ctx.bezierCurveTo(-40, -32, -14, -26, 0, -20);
  ctx.bezierCurveTo(14, -26, 40, -32, 64, -20);
  ctx.lineTo(66, 0);
  ctx.bezierCurveTo(44, 14, 16, 12, 0, 2);
  ctx.bezierCurveTo(-16, 12, -44, 14, -66, 0);
  ctx.fill();
  spot(ctx, -24, -24, 40, 9, LIGHT, 0.3);
  ctx.globalCompositeOperation = 'destination-out';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 23, -6.5, 16.5, 12.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function paintVeil(ctx: CanvasRenderingContext2D): void {
  const net = ctx.createLinearGradient(0, -80, 0, 150);
  net.addColorStop(0, 'rgba(255,255,255,.9)');
  net.addColorStop(1, 'rgba(255,240,246,.62)');
  ctx.fillStyle = net;
  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.bezierCurveTo(56, -82, 74, -40, 80, 30);
  ctx.bezierCurveTo(84, 90, 92, 120, 92, 150);
  ctx.lineTo(-92, 150);
  ctx.bezierCurveTo(-92, 120, -84, 90, -80, 30);
  ctx.bezierCurveTo(-74, -40, -56, -82, 0, -82);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,180,.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const x of [-72, -56, 56, 72]) {
    ctx.moveTo(x * 0.7, -50);
    ctx.quadraticCurveTo(x, 20, x * 1.15, 148);
  }
  ctx.stroke();
}

/** Gold, and strings of jasmine as Javanese brides wear them. */
export function paintTiara(ctx: CanvasRenderingContext2D): void {
  const gold = ctx.createLinearGradient(0, -86, 0, -28);
  gold.addColorStop(0, '#fff0a8');
  gold.addColorStop(0.5, '#e9b23e');
  gold.addColorStop(1, '#9a6414');
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-54, -28);
  ctx.quadraticCurveTo(0, -48, 54, -28);
  for (const [x, y] of [
    [46, -58],
    [32, -48],
    [22, -74],
    [10, -56],
    [0, -88],
    [-10, -56],
    [-22, -74],
    [-32, -48],
    [-46, -58],
  ]) {
    ctx.lineTo(x, y);
  }
  ctx.fill();
  const jasmine = (x: number, y: number, r: number) => {
    ctx.fillStyle = 'rgba(120,110,60,.4)';
    ctx.beginPath();
    ctx.arc(x + 0.8, y + 1.2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffdf2';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let i = -5; i <= 5; i++) jasmine(i * 10.4, -30 - 9 * (1 - (i / 5) ** 2), 4.8);
  for (let i = 0; i < 9; i++) jasmine(57 + Math.sin(i * 0.5) * 3, -20 + i * 9, 4.2);
  for (const x of [-22, 0, 22]) {
    ctx.fillStyle = '#e0392c';
    ctx.beginPath();
    ctx.arc(x, -56 - (x ? 0 : 6), 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Wrapped up like a sweet. Only the face looks out. */
export function paintShroud(ctx: CanvasRenderingContext2D): void {
  const cloth = ctx.createLinearGradient(-80, 0, 84, 0);
  cloth.addColorStop(0, '#cfd6da');
  cloth.addColorStop(0.3, '#fffdf6');
  cloth.addColorStop(1, '#8f9aa8');
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(-9, -92);
  ctx.lineTo(-22, -118);
  ctx.lineTo(-6, -110);
  ctx.lineTo(3, -120);
  ctx.lineTo(8, -109);
  ctx.lineTo(24, -116);
  ctx.lineTo(10, -92);
  ctx.bezierCurveTo(60, -84, 78, -40, 74, 10);
  ctx.bezierCurveTo(90, 60, 78, 130, 32, 184);
  ctx.lineTo(44, 204);
  ctx.lineTo(-44, 204);
  ctx.lineTo(-32, 184);
  ctx.bezierCurveTo(-78, 130, -90, 60, -74, 10);
  ctx.bezierCurveTo(-78, -40, -60, -84, -9, -92);
  ctx.fill();
  ctx.lineCap = 'round';
  for (const [y, half, bend] of [
    [70, 74, 14],
    [98, 71, 14],
    [150, 54, 10],
  ]) {
    ctx.strokeStyle = 'rgba(90,104,124,.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-half, y - 8);
    ctx.quadraticCurveTo(0, y + bend, half, y - 6);
    ctx.stroke();
  }
  for (const [y, half] of [
    [-94, 9],
    [84, 78],
    [184, 33],
  ]) {
    ctx.strokeStyle = '#b9a88a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.quadraticCurveTo(0, y + half * 0.16, half, y);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.ellipse(0, 4, 47, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(96,108,126,.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 4, 49, 44, 0, 0, Math.PI * 2);
  ctx.stroke();
}
