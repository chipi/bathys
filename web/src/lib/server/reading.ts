const WORDS_A_MINUTE = 200;

// A link is read as its words and an evidence marker not at all.
const said = (text: string) =>
	text.replace(/\{ev:[^}]*\}/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

export function minutes(texts: string[]): number {
	const words = texts.flatMap((text) => said(text).split(/\s+/).filter(Boolean)).length;
	return Math.max(1, Math.ceil(words / WORDS_A_MINUTE));
}
