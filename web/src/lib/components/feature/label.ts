import { feature } from '#lib/strings/index.ts';
import type { Credit, Prose } from './types.ts';

// A caption that names our illustration itself is not labelled a second time.
export const wordsOf = (of: Prose): string =>
	typeof of === 'string' ? of : of.map((part) => part.text).join('');

export const ownLabel = (caption: Prose, label: string): string =>
	wordsOf(caption).includes(feature.illustration) ? '' : label;

// A caption that already gives a photograph's author and licence is not followed by them again.
export function credited(caption: string, { author, licence }: Credit): boolean {
	const plain = (text: string) => text.replaceAll('’', "'");
	return [author.split(' / ')[0], licence].every((part) => plain(caption).includes(plain(part)));
}
