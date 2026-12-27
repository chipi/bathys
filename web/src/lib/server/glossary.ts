import type { Source } from './content';
import { single } from './files';
import type { Ref } from './refs';

export interface Term {
	id: string;
	t: string;
	short?: string;
	d: string;
	see?: string[];
	// Ids in the glossary's own list of sources.
	sources?: string[];
}

export interface LensTerm {
	term: string;
	match: string[];
	target?: Ref;
}

export function glossary(): Term[] {
	return single<{ terms: Term[] }>('glossary')?.terms ?? [];
}

export function glossarySources(): Source[] {
	return single<{ sources: Source[] }>('glossary')?.sources ?? [];
}

export function lensTerms(): LensTerm[] {
	return single<LensTerm[]>('lens') ?? [];
}
