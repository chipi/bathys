// The kit, as the walk's files hold it once the viewer has handed it over.
import type { Kit } from './kit.ts';

export let K: Kit;

export const hold = (kit: Kit) => (K = kit);
