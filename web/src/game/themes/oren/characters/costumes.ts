import { paintPart, type Part } from '../parts';
import { paintArm, paintSleeve, type Sleeve } from './arms';
import { paintTop, TORSO } from './clothes';
import { paintBald, paintBob, paintMane, paintMoustache, paintTopknot } from './hairpieces';
import { paintGlasses, paintMask, paintShroud, paintTiara, paintVeil } from './headwear';
import { DENIM, KHAKI, paintDots, paintJacket, paintLace, paintRobe, paintUniform, SILK } from './outfits';

/** The props department of a very small TV station. */
export type CostumeParts = {
  readonly bob: Part;
  /** Bald cap with a wreath of hair. */
  readonly bald: Part;
  readonly glasses: Part;
  readonly moustache: Part;
  readonly mask: Part;
  /** Hair for sword fights, and what the fan does to it. */
  readonly topknot: Part;
  readonly mane: Part;
  readonly veil: Part;
  readonly tiara: Part;
  readonly shroud: Part;
  readonly uniform: Part;
  readonly uniformArm: Part;
  readonly robe: Part;
  readonly robeArm: Part;
  readonly dress: Part;
  readonly dressArm: Part;
  readonly blouse: Part;
  readonly blouseArm: Part;
  /** Denim, open at the front. */
  readonly jacket: Part;
  readonly jacketArm: Part;
  /** Nobody in it. */
  readonly jacketSleeve: Part;
};

const BLOUSE = '#3f9c8f';
const SATIN = '#fff4e6';

export function paintCostumes(density: number, bareArm: Part): CostumeParts {
  const paint = (box: Part['box'], draw: (ctx: CanvasRenderingContext2D) => void) => paintPart(box, density, draw);
  const arm = (sleeve: Sleeve) => paintArm(density, bareArm, sleeve);
  return {
    bob: paint([-84, -98, 168, 156], paintBob),
    bald: paint([-84, -78, 168, 104], paintBald),
    glasses: paint([-52, -28, 104, 44], paintGlasses),
    moustache: paint([-34, 8, 68, 26], paintMoustache),
    mask: paint([-96, -36, 192, 54], paintMask),
    topknot: paint([-78, -122, 156, 112], paintTopknot),
    mane: paint([-200, -80, 220, 190], paintMane),
    veil: paint([-96, -86, 192, 240], paintVeil),
    tiara: paint([-70, -92, 150, 158], paintTiara),
    shroud: paint([-90, -122, 180, 330], paintShroud),
    uniform: paint(TORSO, paintUniform),
    uniformArm: arm({ color: KHAKI, cuff: 36 }),
    robe: paint(TORSO, paintRobe),
    robeArm: arm({ color: SILK, cuff: 48, flare: 22, pale: true }),
    dress: paint(TORSO, (ctx) => paintTop(ctx, SATIN, paintLace)),
    dressArm: arm({ color: SATIN, pattern: paintLace, cuff: 50, pale: true }),
    blouse: paint(TORSO, (ctx) => paintTop(ctx, BLOUSE, paintDots)),
    blouseArm: arm({ color: BLOUSE, pattern: paintDots, cuff: 15, flare: 19, trim: '#e6f1dc' }),
    jacket: paint(TORSO, paintJacket),
    jacketArm: arm({ color: DENIM, cuff: 50 }),
    jacketSleeve: paint([-27, -18, 54, 78], (ctx) => paintSleeve(ctx, { color: DENIM, cuff: 50 })),
  };
}
