// Every internal link is built here so that a locale prefix can be added in one place (RFC-015 §1).
export function entryAddress(kind: string, id: string): string {
	return `/atlas/${kind}/${id}`;
}
