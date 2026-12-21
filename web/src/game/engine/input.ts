import type { PlayerAction } from '../core/systems/channels';

export interface InputHandlers {
  isPlaying(): boolean;
  onAction(action: PlayerAction): void;
  onPauseKey(): void;
}

const ARROWS: Record<string, PlayerAction> = {
  ArrowRight: { type: 'next' },
  ArrowLeft: { type: 'previous' },
};

/** Tap or Space: next channel. Arrows: previous and next. 1-5: that channel. P or Esc: pause. */
export function bindInput(canvas: HTMLCanvasElement, handlers: InputHandlers): void {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (handlers.isPlaying()) handlers.onAction({ type: 'next' });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      handlers.onPauseKey();
      return;
    }
    if (!handlers.isPlaying()) return;
    const action = actionForKey(event.key);
    if (!action) return;
    event.preventDefault();
    if (!event.repeat || event.key !== ' ') handlers.onAction(action);
  });
}

function actionForKey(key: string): PlayerAction | undefined {
  if (key === ' ') return { type: 'next' };
  if (/^[1-5]$/.test(key)) return { type: 'select', channel: Number(key) - 1 };
  return ARROWS[key];
}
