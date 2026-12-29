// The first sentence of a text, for a caption. A full stop after an initial or a title ends nothing.
const ABBREVIATION = /(?:^|[\s(])(?:[A-Z]|Dr|Mr|Mrs|Ms|St|Lt|Lieut|Capt|Cmdr|Prof|No|p|pp|ca)\.$/;

export function firstSentence(text: string): string {
	for (const end of text.matchAll(/[.!?][”"’)]?(?=\s+[A-Z“"‘(]|\s*$)/g)) {
		const sentence = text.slice(0, end.index + end[0].length);
		if (!ABBREVIATION.test(sentence)) return sentence;
	}
	return text;
}
