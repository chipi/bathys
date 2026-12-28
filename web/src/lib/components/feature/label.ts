import { feature } from '#lib/strings/index.ts';
import type { Credit } from './types.ts';

// A caption that names our illustration itself is not labelled a second time.
export const ownLabel = (caption: string, label: string): string =>
	caption.includes(feature.illustration) ? '' : label;

// A caption that already gives a photograph's author and licence is not followed by them again.
export function credited(caption: string, { author, licence }: Credit): boolean {
	const plain = (text: string) => text.replaceAll('’', "'");
	return [author.split(' / ')[0], licence].every((part) => plain(caption).includes(plain(part)));
}
