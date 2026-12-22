import { paintPart, type Part } from '../parts';
import { paintSleeve, paintTop, TORSO } from './clothes';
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
  readonly uniformSleeve: Part;
  readonly robe: Part;
  readonly robeSleeve: Part;
  readonly dress: Part;
  readonly blouse: Part;
  readonly blouseSleeve: Part;
  /** Denim, open at the front. */
  readonly jacket: Part;
  readonly jacketSleeve: Part;
};

const BLOUSE = '#3f9c8f';

export function paintCostumes(density: number): CostumeParts {
  const paint = (box: Part['box'], draw: (ctx: CanvasRenderingContext2D) => void) => paintPart(box, density, draw);
  const sleeve = (color: string) => paint([-22, -16, 44, 56], (ctx) => paintSleeve(ctx, color));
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
    uniformSleeve: sleeve(KHAKI),
    robe: paint(TORSO, paintRobe),
    robeSleeve: sleeve(SILK),
    dress: paint(TORSO, (ctx) => paintTop(ctx, '#fff4e6', paintLace)),
    blouse: paint(TORSO, (ctx) => paintTop(ctx, BLOUSE, paintDots)),
    blouseSleeve: sleeve(BLOUSE),
    jacket: paint(TORSO, paintJacket),
    jacketSleeve: sleeve(DENIM),
  };
}
