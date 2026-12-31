// A species' scientific name as its record holds it may carry who named it and when, and an earlier
// name. Only the Latin names are set in italics: this marks them with asterisks, as `Latin.svelte`
// reads them.

// A genus, then a species and a subspecies where they stand. "sp." and an author's "van" or "de" are
// no part of a name.
const NAME =
	'[A-Z][a-z]+(?: (?!(?:sp|spp|cf|aff|van|von|de|den|der|du|da|del|di|la|le)\\b)[a-z][a-z-]+){0,2}';
// The name a value opens with, and one it gives as an earlier name.
const NAMES = new RegExp(`(^|\\bknown as )(${NAME})`, 'g');

export const markLatin = (value: string): string => value.replace(NAMES, '$1*$2*');
