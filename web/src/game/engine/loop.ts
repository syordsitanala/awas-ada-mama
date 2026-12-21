/** After a stall the game slows down instead of jumping ahead. */
const LONGEST_FRAME = 0.05;

export interface Loop {
  start(): void;
  stop(): void;
}

/** Calls `frame` once per screen refresh with the seconds since the last one and a running clock. */
export function createLoop(frame: (dt: number, time: number) => void): Loop {
  let request = 0;
  let last = 0;

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const dt = Math.min(Math.max((now - last) / 1000, 0), LONGEST_FRAME);
    last = now;
    frame(dt, now / 1000);
  };

  return {
    start() {
      if (request !== 0) return;
      last = performance.now();
      request = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(request);
      request = 0;
    },
  };
}
