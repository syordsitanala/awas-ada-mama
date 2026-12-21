/** Characters move on twos: 12 poses a second. Light, wind and particles run at full frame rate. */
const POSES_PER_SECOND = 12;
const LONGEST_STEP = 1 / 120;

export function onTwos(t: number): number {
  return Math.floor(t * POSES_PER_SECOND) / POSES_PER_SECOND;
}

/** A value that winds up a little, overshoots its target and settles. */
export class Spring {
  value: number;
  private velocity = 0;
  private target: number;
  private readonly stiffness: number;
  private readonly damping: number;

  constructor(value: number, stiffness = 190, damping = 15) {
    this.value = value;
    this.target = value;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  aim(target: number): void {
    if (target === this.target) return;
    this.velocity -= (target - this.target) * 4;
    this.target = target;
  }

  snap(value: number): void {
    this.value = value;
    this.target = value;
    this.velocity = 0;
  }

  push(speed: number): void {
    this.velocity += speed;
  }

  advance(dt: number): void {
    for (let left = dt; left > 0; left -= LONGEST_STEP) {
      const step = Math.min(left, LONGEST_STEP);
      this.velocity += ((this.target - this.value) * this.stiffness - this.velocity * this.damping) * step;
      this.value += this.velocity * step;
    }
  }
}

/** The numbers that describe a pose, each on its own spring. What you read back changes on twos. */
export class PoseRig<Pose extends Record<string, number>> {
  /** The pose to draw now. */
  readonly pose: Pose;
  private readonly springs: Map<keyof Pose, Spring>;
  private beat = -1;

  constructor(rest: Pose) {
    this.pose = { ...rest };
    this.springs = new Map(Object.entries(rest).map(([key, value]) => [key, new Spring(value)]));
  }

  aim(target: Pose, snap = false): void {
    for (const [key, spring] of this.springs) {
      if (snap) spring.snap(target[key]);
      else spring.aim(target[key]);
    }
    if (snap) this.beat = -1;
  }

  push(key: keyof Pose, speed: number): void {
    this.springs.get(key)?.push(speed);
  }

  advance(dt: number, t: number): void {
    for (const spring of this.springs.values()) spring.advance(dt);
    const beat = Math.floor(t * POSES_PER_SECOND);
    if (beat === this.beat) return;
    this.beat = beat;
    for (const [key, spring] of this.springs) Object.assign(this.pose, { [key]: spring.value });
  }
}
