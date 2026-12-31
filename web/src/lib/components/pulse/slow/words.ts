// The sentences the Slow changes view makes from its numbers.
import { slow as words } from '#lib/strings/pulse-slow.ts';
import type { LayerName, Point } from './slow.ts';

export const whole = (n: number) => Math.round(n).toLocaleString('en-US');

/** A depth as it is said: to 10 m above 300 m, to 50 m below. */
export const depthSaid = (m: number) =>
	whole(m < 300 ? Math.round(m / 10) * 10 : Math.round(m / 50) * 50);

export const whereSaid = ([lat, lon]: Point) => words.position(lat, lon);

export function oxygenWord(value: number): string {
	const w = words.oxygen;
	if (value < 20) return w.almostNone;
	if (value < 60) return w.tooLittle;
	if (value < 120) return w.little;
	return value < 200 ? w.enough : w.rich;
}

/** The nearest named part of a whole. */
export function nearest(value: number, names: [number, string][]): string {
	return names.reduce((best, one) =>
		Math.abs(one[0] - value) < Math.abs(best[0] - value) ? one : best
	)[1];
}

export interface Extreme {
	value: number;
	depth: number;
	point: Point;
	/** The water's temperature there, where the colour is a difference. */
	temperature?: number;
	/** Where it is, where a position on the line would not say it rightly. */
	where?: string;
}

/** What was found in a cut: the sea's lowest and highest value, or none where none is held. */
export interface Found {
	km: number;
	deepest: number;
	land: number;
	low: Extreme | null;
	high: Extreme | null;
}

export function cutSentence(
	layer: LayerName,
	found: Found,
	upper: boolean,
	month: { name: string; long: string }
): string {
	const a = words.about;
	const km = Math.round(found.km / 10) * 10;
	const miles = Math.round((found.km * 0.621371) / 10) * 10;
	const deep = depthSaid(found.deepest);
	const short = found.km < 10;
	const long = upper
		? short
			? a.shortTop
			: a.top(whole(km), whole(miles))
		: short
			? a.short(deep)
			: a.long(whole(km), whole(miles), deep);
	if (found.land > 0.97) return a.allLand;
	const said = [long];
	const at = (e: Extreme, digits = 1) =>
		[Math.abs(e.value).toFixed(digits), depthSaid(e.depth), e.where ?? whereSaid(e.point)] as const;
	const { low, high } = found;
	const there = (text: string, e: Extreme) =>
		e.temperature === undefined ? text : a.there(text, e.temperature.toFixed(0));
	if (!low || !high) said.push(a.unmeasured);
	else if (layer === 'oxygen') {
		said.push(a.oxygen(depthSaid(low.depth), whereSaid(low.point), oxygenWord(low.value)));
	} else if (layer === 'temperature') {
		said.push(a.temperature(low.value.toFixed(0), high.value.toFixed(0)));
	} else if (layer === 'salt') said.push(a.salt(low.value.toFixed(1), high.value.toFixed(1)));
	else {
		// Half a degree either way is no change worth naming.
		const warm = high.value >= 0.5;
		const cool = low.value <= -0.5;
		if (layer === 'change') {
			if (warm && cool) said.push(a.and(a.warmed(...at(high)), a.cooled(...at(low))));
			else if (warm) said.push(`${a.warmed(...at(high))}.`);
			else if (cool) said.push(`${a.onlyCooled(...at(low))}.`);
			else said.push(a.steady);
		} else {
			const hot = () => {
				const [value, depth, where] = at(high);
				return a.warmer(month.long, value, month.name, depth, where);
			};
			const cold = () => {
				const [value, depth, where] = at(low);
				return a.onlyCooler(month.long, value, month.name, depth, where);
			};
			if (warm && cool) said.push(a.and(there(hot(), high), a.cooler(...at(low))));
			else if (warm) said.push(`${there(hot(), high)}.`);
			else if (cool) said.push(`${there(cold(), low)}.`);
			else said.push(a.asUsual(month.long, month.name));
		}
	}
	if (found.land > 0.04) said.push(a.land(Math.round(found.land * 100)));
	return said.join(' ');
}

/** The headline over the newest month: what the cut shows below the surface, or only its name. */
export function monthHeadline(found: Found | null, month: string): string {
	const h = words.monthHeadline;
	const below = (e: Extreme | null | undefined) => e && e.depth >= 50;
	if (below(found?.high) && found!.high!.value >= 3) return h.warmer(month);
	if (below(found?.low) && found!.low!.value <= -3) return h.cooler(month);
	return h.plain(month);
}

/** Whether a newer month should be out: one appears about ten days after its end, and a fortnight
 * and more past that it is late. */
export function isLate(year: number, month: number, now: number): boolean {
	// The month after the newest one held ends with the first day of the one after it.
	return now > Date.UTC(year, month + 1, 26);
}
