import { glossaryLetters, scienceTree } from '../views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => ({ letters: glossaryLetters(), tree: scienceTree() });
