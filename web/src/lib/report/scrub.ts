// An address inside any text: what follows "?" or "#" never leaves the page (ADR-021, D50).
const ADDRESS = /((?:\b[a-z][a-z0-9+.-]*:\/\/|(?<![\w.])\/)[^\s"'()<>?#]*)[?#][^\s"'()<>]*/gi;

export const cut = (text: string): string => text.replace(ADDRESS, '$1');

export function scrubbed<T>(value: T): T {
	if (typeof value === 'string') return cut(value) as T;
	if (Array.isArray(value)) return value.map(scrubbed) as T;
	if (!value || typeof value !== 'object') return value;
	return Object.fromEntries(
		Object.entries(value).map(([key, inner]) => [key, scrubbed(inner)])
	) as T;
}
