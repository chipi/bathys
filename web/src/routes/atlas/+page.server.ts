import { atlasFront, placesByDepth } from './views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => ({ front: atlasFront(), ...placesByDepth() });
