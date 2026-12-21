import { RULES } from '../config';
import type { GameEvent } from '../events';
import { range, type Rng } from '../random';
import { currentRole } from '../selectors';
import type { GameState, MomPhase, MomState } from '../state';
import { resetCombo } from './combo';
import { endGame } from './score';

export function updateSuspicion(state: GameState, dt: number): void {
  const { rise, fall } = RULES.suspicion;
  const change = currentRole(state) === 'fun' ? dt * rise : -dt * fall;
  state.suspicion = Math.min(Math.max(state.suspicion + change, 0), 1);
}

export function updateMom(state: GameState, dt: number, rng: Rng, events: GameEvent[]): void {
  const { mom, config } = state;
  mom.time += dt;

  switch (mom.phase) {
    case 'idle':
      if (mom.time >= mom.duration * (1 - state.suspicion * RULES.suspicion.hurry)) startWalking(state, rng);
      break;
    case 'approach':
      walk(mom, dt, events);
      if (mom.time < mom.duration) break;
      if (mom.fake) enter(mom, 'recede', RULES.fakeVisit.leave);
      else openDoor(state, rng, events);
      break;
    case 'recede':
      if (mom.time >= mom.duration) {
        const { gapMinFactor, gapMaxFactor } = RULES.fakeVisit;
        enter(mom, 'idle', range(rng, config.gapMin * gapMinFactor, config.gapMax * gapMaxFactor));
      }
      break;
    case 'peek':
      if (currentRole(state) === 'fun' && state.inputLock <= 0) catchPlayer(state, events);
      else if (mom.time >= mom.duration) enter(mom, 'leave', RULES.visit.leave);
      break;
    case 'leave':
      if (mom.time >= mom.duration) {
        mom.angry = false;
        enter(mom, 'idle', range(rng, config.gapMin, config.gapMax));
      }
      break;
  }
}

function enter(mom: MomState, phase: MomPhase, duration: number): void {
  mom.phase = phase;
  mom.time = 0;
  mom.duration = duration;
}

function startWalking({ mom, config }: GameState, rng: Rng): void {
  mom.fake = rng() < config.fakeChance;
  mom.silent = rng() < config.silentChance;
  mom.stay = !mom.fake && rng() < config.stayChance;
  mom.sinceStep = 0;
  enter(mom, 'approach', mom.silent ? config.warning * RULES.visit.silentFactor : config.warning);
}

/** Steps get quicker the closer she is. Silent visits make no sound. */
function walk(mom: MomState, dt: number, events: GameEvent[]): void {
  if (mom.silent) return;
  const { slowest, fastest } = RULES.footstep;
  mom.sinceStep += dt;
  if (mom.sinceStep < slowest + (fastest - slowest) * (mom.time / mom.duration)) return;
  mom.sinceStep = 0;
  events.push({ type: 'footstep' });
}

function openDoor(state: GameState, rng: Rng, events: GameEvent[]): void {
  const { mom, config } = state;
  const { stayMin, stayMax } = RULES.visit;
  enter(mom, 'peek', mom.stay ? range(rng, stayMin, stayMax) : config.peek);

  const role = currentRole(state);
  events.push({ type: 'doorOpened', channel: state.channel, role });
  if (role === 'fun') {
    catchPlayer(state, events);
  } else if (state.time - state.leftFunAt < RULES.nearMissWindow) {
    state.nearMisses += 1;
    state.nightScore += RULES.points.nearMiss;
    events.push({ type: 'nearMiss' });
  } else if (role === 'study' && rng() < RULES.praiseChance) {
    state.nightScore += RULES.points.praise;
    events.push({ type: 'praised' });
  }
}

function catchPlayer(state: GameState, events: GameEvent[]): void {
  state.hearts -= 1;
  state.fun = Math.max(0, state.fun - RULES.caught.funLoss);
  state.suspicion = 0;
  state.inputLock = RULES.caught.inputLock;
  resetCombo(state);
  state.mom.angry = true;
  enter(state.mom, 'leave', RULES.caught.leave);
  events.push({ type: 'caught', heartsLeft: state.hearts });
  if (state.hearts <= 0) endGame(state, 'caught', events);
}
