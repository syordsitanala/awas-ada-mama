import { paintHair, shineBetween, type Strand } from '../hair';

export function paintBob(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#1c0f0a';
  ctx.beginPath();
  ctx.moveTo(-52, 48);
  ctx.bezierCurveTo(-78, 46, -82, -10, -74, -44);
  ctx.bezierCurveTo(-64, -80, -34, -92, 0, -90);
  ctx.bezierCurveTo(34, -92, 64, -80, 74, -44);
  ctx.bezierCurveTo(82, -10, 78, 46, 52, 48);
  ctx.bezierCurveTo(56, 20, 52, -6, 46, -23);
  ctx.bezierCurveTo(24, -28, -24, -28, -46, -23);
  ctx.bezierCurveTo(-52, -6, -56, 20, -52, 48);
  ctx.fill();
  const shine = shineBetween(ctx, -92, 50, [
    [0, '#3a241a'],
    [0.2, '#5c3c2b'],
    [0.32, '#a97a58'],
    [0.42, '#5a3a29'],
    [0.7, '#4a2d1f'],
    [1, '#24140d'],
  ]);
  const strand = (u: number, loose: number): Strand => {
    const x = u * 2 - 1;
    const far = Math.abs(x);
    if (far > 0.6) {
      const side = Math.sign(x);
      const out = (far - 0.6) / 0.4;
      return [
        side * 8,
        -88,
        side * (52 + out * 20),
        -88,
        side * (54 + out * 30),
        -20,
        side * (50 + out * 14) + loose * 2,
        46,
      ];
    }
    return [x * 14, -88, x * 62, -92, x * 82 + loose, -56, x * 74 + loose * 1.6, -25 + loose * 1.8];
  };
  paintHair(ctx, { strand, count: 760, dark: '#160b07', shine }, 53);
}

export function paintBald(ctx: CanvasRenderingContext2D): void {
  // The cap is not even the right colour.
  const skin = ctx.createRadialGradient(-20, -54, 4, 0, -34, 62);
  skin.addColorStop(0, '#fff0e2');
  skin.addColorStop(0.3, '#f6c9a6');
  skin.addColorStop(1, '#c98a62');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-59, -18);
  ctx.bezierCurveTo(-62, -56, -36, -70, 0, -70);
  ctx.bezierCurveTo(36, -70, 62, -56, 59, -18);
  ctx.bezierCurveTo(34, -30, -34, -30, -59, -18);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(120,66,38,.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-57, -18);
  ctx.bezierCurveTo(-34, -29, 34, -29, 57, -18);
  for (const y of [-38, -46]) {
    ctx.moveTo(-20, y);
    ctx.quadraticCurveTo(0, y - 5, 22, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath();
  ctx.ellipse(-22, -57, 11, 4.4, -0.42, 0, Math.PI * 2);
  ctx.fill();
  const shine = shineBetween(ctx, -40, 22, [
    [0, '#5a5a62'],
    [0.5, '#2c2c33'],
    [1, '#15151a'],
  ]);
  for (const side of [-1, 1]) {
    const strand = (u: number, loose: number): Strand => {
      const y = -34 + u * 44;
      return [side * 52, y - 4, side * 62, y - 10, side * 72, y + loose * 3, side * (68 + loose * 6), y + 12];
    };
    paintHair(ctx, { strand, count: 190, dark: '#101014', shine, width: 1.1 }, 54);
  }
}

export function paintMoustache(ctx: CanvasRenderingContext2D): void {
  const shine = shineBetween(ctx, 12, 32, [
    [0, '#4a4a52'],
    [1, '#141418'],
  ]);
  for (const side of [-1, 1]) {
    const strand = (u: number, loose: number): Strand => [
      ...([side * (1 + u * 6), 15 + loose * 2] as const),
      ...([side * (8 + u * 6), 13 + loose * 2] as const),
      ...([side * (18 + u * 4), 20 + loose * 3] as const),
      ...([side * (22 + u * 9), 29 + loose * 2 - u * 4] as const),
    ];
    paintHair(ctx, { strand, count: 210, dark: '#0c0c10', shine, width: 1.3 }, 55);
  }
}

export function paintTopknot(ctx: CanvasRenderingContext2D): void {
  const shine = shineBetween(ctx, -118, -12, [
    [0, '#2c3040'],
    [0.4, '#6c7a96'],
    [0.6, '#30343f'],
    [1, '#0c0c12'],
  ]);
  ctx.fillStyle = '#0b0b10';
  ctx.beginPath();
  ctx.ellipse(0, -96, 17, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  const knot = (u: number, loose: number): Strand => [
    ...([-14 + u * 28, -84] as const),
    ...([-26 + u * 50, -100 + loose * 3] as const),
    ...([-10 + u * 20, -118] as const),
    ...([(u - 0.5) * 12, -112 + loose * 3] as const),
  ];
  paintHair(ctx, { strand: knot, count: 150, dark: '#08080c', shine }, 56);
  // Parted in the middle.
  ctx.fillStyle = '#0b0b10';
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.bezierCurveTo(-26, -34, -50, -24, -62, 0);
  ctx.bezierCurveTo(-76, -40, -58, -82, 0, -82);
  ctx.bezierCurveTo(58, -82, 76, -40, 62, 0);
  ctx.bezierCurveTo(50, -24, 26, -34, 0, -42);
  ctx.fill();
  const front = (u: number, loose: number): Strand => {
    const side = loose > 0 ? 1 : -1;
    return [
      side * u * 6,
      -80 + u * 38,
      side * 30,
      -80 + u * 40,
      side * 62,
      -62 + u * 34,
      side * (64 - u * 3),
      -8 + u * 8,
    ];
  };
  paintHair(ctx, { strand: front, count: 520, dark: '#08080c', shine }, 57);
  ctx.strokeStyle = '#d7342b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-61, -30);
  ctx.quadraticCurveTo(0, -48, 61, -30);
  ctx.stroke();
}

/** Streams to the left. */
export function paintMane(ctx: CanvasRenderingContext2D): void {
  const shine = ctx.createLinearGradient(0, 0, -190, 60);
  shine.addColorStop(0, '#15161d');
  shine.addColorStop(0.35, '#6c7a96');
  shine.addColorStop(0.55, '#2a2d38');
  shine.addColorStop(1, '#0c0c12');
  const strand = (u: number, loose: number): Strand => [
    ...([-10, -50 + u * 64] as const),
    ...([-70, -66 + u * 70] as const),
    ...([-110, 20 + u * 54 + loose * 6] as const),
    ...([-150 - loose * 34, -18 + u * 92 + loose * 14] as const),
  ];
  paintHair(ctx, { strand, count: 900, dark: '#0a0a0f', shine, width: 1.5 }, 58);
}
