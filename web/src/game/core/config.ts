/** Everything that changes from night to night. Durations are in seconds, chances from 0 to 1. */
export interface NightConfig {
  /** 19:00 to 21:00 on the clock. */
  readonly length: number;
  /** From the first footstep until the door opens. */
  readonly warning: number;
  /** How long Mama looks into the room. */
  readonly peek: number;
  readonly gapMin: number;
  readonly gapMax: number;
  /** Footsteps that turn around before the door. */
  readonly fakeChance: number;
  /** Footsteps without sound. Only the foot shadows show. */
  readonly silentChance: number;
  /** Mama stays in the doorway for longer. */
  readonly stayChance: number;
  /** Percent of homework per second on the study channel. */
  readonly homeworkRate: number;
  /** Percent of fun per second on the fun channel, before multipliers. */
  readonly funRate: number;
  readonly combo2At: number;
  readonly combo3At: number;
}

/** Balance that is the same every night. */
export const RULES = {
  hearts: 3,
  fillersPerNight: 3,
  caught: { funLoss: 18, inputLock: 0.55, leave: 1.3 },
  visit: { firstDelay: 1.2, stayMin: 3.4, stayMax: 5.6, leave: 0.6, silentFactor: 0.78 },
  fakeVisit: { leave: 0.6, gapMinFactor: 0.45, gapMaxFactor: 0.5 },
  footstep: { slowest: 0.3, fastest: 0.17 },
  /** Watching makes Mama come sooner: at full suspicion the gap shrinks by `hurry`. */
  suspicion: { rise: 0.17, fall: 0.26, hurry: 0.42 },
  hotScene: { firstMin: 7, firstMax: 10, gapMin: 9, gapMax: 13, lengthMin: 4.5, lengthMax: 6, soon: 3, factor: 2 },
  /** Leaving the fun channel this close to the door opening counts as a near miss. */
  nearMissWindow: 0.45,
  praiseChance: 0.34,
  points: { perSecond: 10, nearMiss: 60, praise: 25, perFun: 12, perStar: 250, perHeart: 120 },
  /** Fun needed for one, two and three stars. */
  starsAt: [32, 65, 98],
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function nightConfig(night: number): NightConfig {
  const n = night - 1;
  const length = Math.max(58, 96 - n * 4);
  return {
    length,
    warning: Math.max(380, 1550 - n * 135) / 1000,
    peek: Math.max(0.7, 1.35 - n * 0.055),
    gapMin: Math.max(2.1, 5.2 - n * 0.34),
    gapMax: Math.max(3.8, 9.2 - n * 0.62),
    fakeChance: clamp((night - 2) * 0.085, 0, 0.34),
    silentChance: clamp((night - 3) * 0.095, 0, 0.4),
    stayChance: clamp((night - 2) * 0.065, 0, 0.28),
    homeworkRate: 100 / (length * 0.52),
    funRate: 100 / (length * 0.9),
    combo2At: Math.max(1.4, 2.5 - n * 0.12),
    combo3At: Math.max(3.2, 6 - n * 0.3),
  };
}
