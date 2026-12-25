import { single } from './files';
import type { Ref } from './refs';

export interface Term {
	id: string;
	t: string;
	short?: string;
	d: string;
	see?: string[];
}

export interface LensTerm {
	term: string;
	match: string[];
	target?: Ref;
}

export function glossary(): Term[] {
	return single<{ terms: Term[] }>('glossary')?.terms ?? [];
}

export function lensTerms(): LensTerm[] {
	return single<LensTerm[]>('lens') ?? [];
}
