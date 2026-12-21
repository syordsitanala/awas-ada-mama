import { ROOM_TEXT } from '../../content/room';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../engine/canvas';
import { BLUE, CREAM, INK, PAJAMA, RED, TRIM, WHITE, WOOD, YELLOW } from './palette';
import type { ChibiPen } from './pen';

/** Everything that never moves. Painted once into a sprite. */
export function paintRoom(p: ChibiPen): void {
  paintWall(p);
  paintFloor(p);
  paintWindow(p);
  paintCalendar(p);
  paintSchoolBag(p);
  paintPlant(p);
  paintSideboard(p);
  p.box(918, 262, 9, 148, 4, '#e3ebf5', INK, 2.6);
  p.oval(922, 412, 30, 9, BLUE, INK, 3);
  paintRugAndKnees(p);
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, 'rgba(52,34,92,.2)');
}

function paintWall(p: ChibiPen): void {
  const wall = p.ctx.createLinearGradient(0, 0, 0, 320);
  wall.addColorStop(0, '#4f8a8f');
  wall.addColorStop(1, '#8cc4b2');
  p.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT, wall);
  for (let row = 0; row < 7; row++) {
    for (let i = 0; i < 17; i++) p.sparkle(20 + i * 60 + (row % 2) * 30, 24 + row * 46, 8, 'rgba(255,255,255,.16)');
  }
  p.rect(0, 316, STAGE_WIDTH, 90, '#4a7d7c');
  for (let i = 0; i < 25; i++) p.rect(i * 40, 320, 3, 78, 'rgba(59,36,64,.18)');
  p.box(-10, 306, STAGE_WIDTH + 20, 12, 3, TRIM, INK, 2.6);
  p.box(-10, 396, STAGE_WIDTH + 20, 12, 3, TRIM, INK, 2.6);
}

/** Checkered tiles that run towards a vanishing point above the kid. */
function paintFloor(p: ChibiPen): void {
  const rows = [406, 428, 457, 494, 546];
  for (let row = 0; row < rows.length - 1; row++) {
    const top = rows[row];
    const bottom = rows[row + 1];
    const near = (92 * (top - 210)) / 330;
    const far = (92 * (bottom - 210)) / 330;
    for (let i = -13; i < 13; i++) {
      const tile = [480 + i * near, top, 480 + (i + 1) * near, top, 480 + (i + 1) * far, bottom, 480 + i * far, bottom];
      p.poly(tile, (i + row) & 1 ? '#f3d3a3' : '#e2a878');
    }
  }
  p.rect(0, 406, STAGE_WIDTH, 6, 'rgba(59,36,64,.25)');
}

function paintWindow(p: ChibiPen): void {
  p.box(386, 84, 164, 114, 12, TRIM, INK, 3.2);
  const sky = p.ctx.createLinearGradient(0, 94, 0, 188);
  sky.addColorStop(0, '#2c3c7e');
  sky.addColorStop(1, '#8a7fd0');
  p.box(396, 94, 144, 94, 6, sky);
  p.oval(500, 122, 13, 13, '#fff3c0');
  p.oval(496, 119, 2.6, 2.6, 'rgba(230,190,110,.7)');
  p.oval(504, 127, 3.4, 3.4, 'rgba(230,190,110,.7)');
  p.sparkle(436, 112, 6, WHITE);
  p.sparkle(458, 136, 4.6, WHITE);
  p.sparkle(480, 106, 4, WHITE);
  p.sparkle(424, 140, 4, WHITE);
  p.poly([396, 188, 396, 170, 422, 152, 448, 170, 448, 188], '#3a3566');
  p.poly([448, 188, 448, 176, 476, 160, 506, 176, 506, 188], '#4a427e');
  p.poly([506, 188, 506, 170, 526, 158, 540, 168, 540, 188], '#3a3566');
  p.rect(416, 170, 9, 9, YELLOW);
  p.rect(472, 174, 8, 8, YELLOW);
  p.box(396, 94, 144, 94, 6, null, INK, 2.6);
  p.line([468, 95, 468, 187], INK, 8);
  p.line([468, 95, 468, 187], TRIM, 3.6);

  const curtain = (edge: number, inner: number, hem: number, tail: number) =>
    p.path(
      (c) => {
        c.moveTo(edge, 80);
        c.lineTo(inner, 80);
        c.quadraticCurveTo(hem, 140, tail, 202);
        c.lineTo(tail + (edge < inner ? -16 : 16), 202);
        c.closePath();
      },
      '#ff9db0',
      INK,
      3,
    );
  curtain(378, 438, 422, 388);
  curtain(558, 498, 514, 548);
  p.line([394, 86, 384, 190], 'rgba(190,50,90,.35)', 3);
  p.line([542, 86, 552, 190], 'rgba(190,50,90,.35)', 3);
  p.box(364, 72, 208, 11, 5, WOOD, INK, 3);
}

function paintCalendar(p: ChibiPen): void {
  p.box(292, 130, 64, 80, 7, CREAM, INK, 2.8);
  p.box(292, 130, 64, 22, 7, '#ff6b6b', INK, 2.8);
  p.text(ROOM_TEXT.calendar.day, 324, 147, 14, WHITE);
  p.text(ROOM_TEXT.calendar.date, 324, 185, 34, INK);
  p.text(ROOM_TEXT.calendar.note, 324, 202, 13, RED);
}

function paintSchoolBag(p: ChibiPen): void {
  p.arc(320, 352, 11, Math.PI, 0, INK, 4.4);
  p.box(291, 350, 58, 60, 20, '#5a8ff0', INK, 3.2);
  p.box(300, 377, 40, 27, 8, '#8fbaff', INK, 2.6);
  p.star(320, 391, 8, YELLOW, INK, 2);
}

function paintPlant(p: ChibiPen): void {
  for (let i = -2; i <= 2; i++) {
    p.at(
      43 + i * 6,
      376,
      () =>
        p.path(
          (c) => {
            c.moveTo(-7, 0);
            c.quadraticCurveTo(-11, -50, 0, -92 + Math.abs(i) * 12);
            c.quadraticCurveTo(11, -50, 7, 0);
            c.closePath();
          },
          i % 2 ? '#5fb56c' : '#86d684',
          INK,
          2.6,
        ),
      i * 0.17,
    );
  }
  p.poly([20, 370, 66, 370, 59, 410, 27, 410], '#e58a5a', INK, 3);
  p.box(16, 364, 54, 10, 4, '#f2a273', INK, 2.8);
}

/** The biscuit tin holds rice crackers, as in every home. */
function paintSideboard(p: ChibiPen): void {
  p.box(604, 348, 280, 78, 12, '#c9793f', INK, 3.4);
  p.box(618, 364, 252, 52, 8, '#7a4330', INK, 2.8);
  p.box(634, 376, 72, 38, 8, '#e8425a', INK, 2.6);
  p.box(630, 371, 80, 10, 4, YELLOW, INK, 2.4);
  p.text(ROOM_TEXT.tin.label, 670, 396, 13, WHITE);
  p.text(ROOM_TEXT.tin.truth, 670, 409, 10.5, '#ffe9a8');
  p.box(722, 380, 13, 34, 2, BLUE, INK, 2.2);
  p.box(736, 374, 13, 40, 2, YELLOW, INK, 2.2);
  p.box(750, 382, 13, 32, 2, '#86d684', INK, 2.2);
  p.box(782, 388, 72, 26, 11, '#b3a6dd', INK, 2.6);
  p.oval(800, 401, 5, 5, '#5b3a63');
  p.oval(834, 398, 3.6, 3.6, '#ff6f8f');
  p.oval(842, 405, 3.6, 3.6, YELLOW);
}

function paintRugAndKnees(p: ChibiPen): void {
  p.oval(470, 462, 216, 44, '#ff9db0', INK, 3.2);
  p.oval(470, 462, 197, 36, null, '#fff2dc', 3);
  p.oval(470, 462, 180, 30, '#ffbccb');
  p.oval(470, 453, 86, 15, '#7cc8e8', INK, 3);
  p.oval(432, 440, 38, 15, PAJAMA, INK, 3);
  p.oval(508, 440, 38, 15, PAJAMA, INK, 3);
}
