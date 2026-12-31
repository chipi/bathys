// What the rift floor is built with, handed over by the viewer. These files import no code of their
// own that loads the 3D engine: they are a piece a page fetches only for a scene with a rift.
import type { Kit } from './kit.ts';

export let T: Kit;
export const hold = (kit: Kit) => (T = kit);
