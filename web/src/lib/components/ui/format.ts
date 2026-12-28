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

export function percent(value: number, digits = 1): string {
	const text = new Intl.NumberFormat('en-GB', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
		signDisplay: 'negative'
	}).format(value);
	return `${text.replace('-', '−')}%`;
}

export function wholeNumber(value: number): string {
	return new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(value);
}

export function squareKm(value: number): string {
	const whole = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 4 }).format(value);
	return `${whole} km²`;
}

export function position(lat: number, lon: number): string {
	const one = (value: number, plus: string, minus: string) =>
		`${Math.abs(value).toFixed(1)}° ${value < 0 ? minus : plus}`;
	return `${one(lat, 'N', 'S')}, ${one(lon, 'E', 'W')}`;
}

export const years = (period: string) => period.replace('-', '–');
