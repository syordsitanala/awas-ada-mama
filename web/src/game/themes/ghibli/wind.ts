/** One wind for the whole picture: curtain, hair, leaves, steam and rain. It blows to the left. */
export class Wind {
  /** 0 is still air, 1 is the storm of Adegan Seru. */
  value = 0.2;

  advance(dt: number, t: number, storm: boolean): void {
    const breeze = 0.2 + 0.1 * Math.sin(t * 0.37) + 0.05 * Math.sin(t * 0.91 + 1);
    const target = storm ? 1 : breeze;
    this.value += (target - this.value) * (1 - Math.exp(-dt * (storm ? 5 : 1.6)));
  }

  /** How far something light is pushed now. Things with another `phase` flutter at another moment. */
  push(t: number, phase = 0): number {
    const flutter = Math.sin(t * (1.3 + this.value * 7) + phase);
    return this.value * (1 + 0.45 * flutter) + 0.06 * flutter;
  }
}
