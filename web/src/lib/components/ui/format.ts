export function shortDay(iso: string): string {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	}).format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));
}

// Halves round away from zero, and a sign is written only for what does not round to zero: "−0.0"
// would claim a direction that the digits shown do not.
export function degrees(value: number, digits: number, signed: boolean): string {
	const text = new Intl.NumberFormat('en-GB', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
		signDisplay: signed ? 'exceptZero' : 'negative'
	}).format(value);
	return `${text.replace('-', '−')} °C`;
}

export const years = (period: string) => period.replace('-', '–');
