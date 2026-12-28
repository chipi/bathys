import { feature } from '#lib/strings/index.ts';

// A caption that names our illustration itself is not labelled a second time.
export const ownLabel = (caption: string, label: string): string =>
	caption.includes(feature.illustration) ? '' : label;
