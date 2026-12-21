import { ROOM_TEXT } from '../../content/room';
import { TAU } from '../../render/math';
import { drawTvPicture } from './tv';
import { CREAM, INK, WHITE, WOOD, YELLOW } from './palette';
import type { ChibiPen } from './pen';

export function drawFan(p: ChibiPen, t: number): void {
  p.oval(922, 236, 33, 33, CREAM, INK, 3.2);
  for (let i = 1; i <= 3; i++) p.at(922, 236, () => p.oval(0, -15, 9, 14, '#7fd1ec'), t * 9 + (i * TAU) / 3);
  p.path(
    (c) => {
      for (let i = 0; i < 10; i++) {
        const angle = (i * TAU) / 10;
        c.moveTo(922, 236);
        c.lineTo(922 + Math.cos(angle) * 32, 236 + Math.sin(angle) * 32);
      }
    },
    null,
    'rgba(59,36,64,.28)',
    1.6,
  );
  p.oval(922, 236, 8, 8, '#ff9db0', INK, 2.6);
}

export interface TvSet {
  readonly channelId: string;
  /** Position in the lineup. Turns the dial. */
  readonly channel: number;
  readonly hot: boolean;
  /** 1 right after a channel change, then fades. */
  readonly noise: number;
}

/** A TV with a face, antennas and feet. It stands on the sideboard. */
export function drawTvSet(p: ChibiPen, t: number, { channelId, channel, hot, noise }: TvSet): void {
  const sway = Math.sin(t * 1.8) * 2;
  const metal = '#e3ebf5';
  p.line([722, 146, 690 + sway, 82], INK, 8);
  p.line([722, 146, 690 + sway, 82], metal, 3.6);
  p.line([764, 146, 804 - sway, 86], INK, 8);
  p.line([764, 146, 804 - sway, 86], metal, 3.6);
  p.star(690 + sway, 80, 12, YELLOW, INK, 2.8, t * 0.6);
  p.star(804 - sway, 84, 12, YELLOW, INK, 2.8, -t * 0.6);
  p.box(638, 344, 28, 16, 6, '#a8402f', INK, 3);
  p.box(820, 344, 28, 16, 6, '#a8402f', INK, 3);
  p.box(600, 140, 286, 212, 36, '#ff8a73', INK, 4);
  p.box(626, 144, 234, 6, 3, 'rgba(255,255,255,.5)');
  p.box(611, 153, 230, 164, 24, '#5b3a63', INK, 3.2);
  p.at(620, 160, () => drawTvPicture(p, channelId, t, hot, noise));

  const dial = channel * 1.1 - 2.2;
  p.oval(863, 184, 12, 12, YELLOW, INK, 2.8);
  p.line([863, 184, 863 + Math.cos(dial) * 8, 184 + Math.sin(dial) * 8], INK, 3);
  p.oval(863, 218, 12, 12, '#7fd1ec', INK, 2.8);
  p.line([863, 218, 863, 210], INK, 3);
  for (let i = 0; i < 5; i++) p.box(853, 242 + i * 11, 20, 5, 2.5, '#c95443');

  p.oval(704, 333, 4.2, 5, INK);
  p.oval(748, 333, 4.2, 5, INK);
  p.oval(705.4, 331, 1.4, 1.6, WHITE);
  p.oval(749.4, 331, 1.4, 1.6, WHITE);
  p.arc(726, 332, 6, Math.PI * 0.12, Math.PI * 0.88, INK, 2.6);
  p.oval(691, 339, 7, 4, 'rgba(255,70,100,.45)');
  p.oval(761, 339, 7, 4, 'rgba(255,70,100,.45)');
}

/** Low table with the homework book and a glass of iced tea. */
export function drawTable(p: ChibiPen): void {
  p.box(378, 428, 14, 36, 5, '#c9793f', INK, 3);
  p.box(548, 428, 14, 36, 5, '#c9793f', INK, 3);
  p.poly([392, 392, 548, 392, 578, 419, 362, 419], '#f6bf78', INK, 3.2);
  p.box(358, 417, 224, 14, 6, WOOD, INK, 3.2);
  p.poly([402, 397, 450, 397, 446, 415, 390, 415], WHITE, INK, 2.2);
  p.poly([450, 397, 498, 397, 506, 415, 446, 415], WHITE, INK, 2.2);
  p.line([408, 403, 442, 403], '#8fb8e6', 1.8);
  p.line([404, 409, 440, 409], '#8fb8e6', 1.8);
  p.text(ROOM_TEXT.book, 476, 412, 14, '#d92f4c');
  p.line([540, 380, 547, 360], INK, 5);
  p.line([540, 380, 547, 360], '#ff6f8f', 2.4);
  p.box(526, 376, 23, 34, 5, '#dd8a35', INK, 2.6);
  p.box(530, 380, 8, 8, 2, 'rgba(255,255,255,.65)');
  p.box(538, 387, 7, 7, 2, 'rgba(255,255,255,.5)');
}
