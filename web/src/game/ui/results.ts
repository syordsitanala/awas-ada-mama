import { CLEAR_REMARKS, LATE_REMARK, MOM_CATCHES } from '../content/dialogue';
import { formatNumber, UI } from '../content/ui';
import type { GameOverReason } from '../core/events';
import type { GameState } from '../core/state';
import { button, el } from './dom';
import { createOverlay } from './overlay';

export interface ResultCard<Args extends unknown[]> {
  readonly element: HTMLElement;
  show(...args: Args): void;
  hide(): void;
}

function stat(value: HTMLElement, label: string): HTMLElement {
  return el('div', '', value, el('span', '', label));
}

/** The night is over and the homework is done. */
export function createClearCard(onNext: () => void): ResultCard<[state: GameState]> {
  const { title, fun, nearMisses, score, next } = UI.clear;
  const heading = el('h2');
  const stars = el('div', 'stars');
  const remark = el('p', 'remark');
  const values = { fun: el('b'), nearMisses: el('b'), score: el('b') };
  const overlay = createOverlay(
    'clear',
    title(1),
    heading,
    stars,
    remark,
    el('div', 'stats', stat(values.fun, fun), stat(values.nearMisses, nearMisses), stat(values.score, score)),
    el('div', 'row', button(next, onNext)),
  );

  return {
    ...overlay,
    show(state) {
      heading.textContent = title(state.night);
      stars.replaceChildren('\u2605'.repeat(state.stars), el('span', 'dim', '\u2605'.repeat(3 - state.stars)));
      stars.setAttribute('aria-label', `${state.stars}/3`);
      remark.textContent = CLEAR_REMARKS[state.stars];
      values.fun.textContent = `${Math.round(state.fun)}%`;
      values.nearMisses.textContent = String(state.nearMisses);
      values.score.textContent = formatNumber(state.score);
      overlay.show();
    },
  };
}

export function createOverCard(
  onRetry: () => void,
  onMenu: () => void,
): ResultCard<[state: GameState, reason: GameOverReason, best: number]> {
  const { caught, late, night, score, best, retry, menu } = UI.over;
  const heading = el('h2');
  const remark = el('p', 'remark');
  const values = { night: el('b'), score: el('b'), best: el('b') };
  const overlay = createOverlay(
    'over',
    caught,
    heading,
    remark,
    el('div', 'stats', stat(values.night, night), stat(values.score, score), stat(values.best, best)),
    el('div', 'row', button(retry, onRetry), button(menu, onMenu, 'button ghost')),
  );

  return {
    ...overlay,
    show(state, reason, bestScore) {
      heading.textContent = reason === 'caught' ? caught : late;
      const angryLine = MOM_CATCHES[Math.floor(Math.random() * MOM_CATCHES.length)];
      remark.textContent = reason === 'caught' ? `"${angryLine}"` : LATE_REMARK;
      values.night.textContent = String(state.night);
      values.score.textContent = formatNumber(state.score);
      values.best.textContent = formatNumber(bestScore);
      overlay.show();
    },
  };
}
