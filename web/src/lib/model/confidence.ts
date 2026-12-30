// One colour for each confidence word: the tint of the model and the mark beside a part's name.
import type { Confidence } from './types.ts';

export const CONFIDENCE_COLOURS: Record<Confidence, string> = {
	measured: '#2fbf9f',
	maker: '#9b7bea',
	drawn: '#5b86f5',
	seen: '#f2b12e',
	eye: '#f07a3c',
	unknown: '#e2468f'
};
