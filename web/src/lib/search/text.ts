// Letters that carry their mark in one piece and so do not decompose.
const WHOLE: Record<string, string> = {
	đ: 'd',
	ø: 'o',
	ł: 'l',
	æ: 'ae',
	œ: 'oe',
	ß: 'ss',
	ð: 'd',
	þ: 'th'
};

export function fold(text: string): string {
	return (
		text
			.toLowerCase()
			.normalize('NFD')
			// A comma only reaches a word as a thousands separator, and an okina is typed by few.
			.replace(/[\u0300-\u036f,\u02bb\u02bc]/g, '')
			.replace(/[đøłæœßðþ]/g, (letter) => WHOLE[letter])
	);
}

export interface Token {
	word: string;
	start: number;
	end: number;
}

const WORD = /(?:[\p{L}\p{N}\p{M}]|(?<=\p{N}),(?=\p{N}{3}(?!\p{N})))+/gu;

export function tokens(text: string): Token[] {
	return [...text.matchAll(WORD)].flatMap((found) => {
		const word = fold(found[0]);
		return word ? { word, start: found.index, end: found.index + found[0].length } : [];
	});
}

export const words = (text: string): string[] => tokens(text).map((token) => token.word);
