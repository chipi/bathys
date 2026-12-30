// Each sentence and the condition under which it is said. A sentence whose facts are missing is left
// out; none is filled with a guess.
import { countWords, longDay, shareWords, shortDay } from '#lib/components/pulse/front/front.ts';
import { degrees, percent } from '#lib/components/ui/format.ts';
import { reefs as reefWords } from '#lib/strings/pulse-reefs.ts';
import { watch as words } from '#lib/strings/watch.ts';
import type { Today } from './types.ts';

const fahrenheit = (celsius: number) => (celsius * 1.8).toFixed(1);
// Under this, a difference is none that two decimals would not overstate.
const NONE = 0.05;

export const factOf = (a: Today, key: string): number | null => {
	const value = a.facts.find((one) => one.key === key)?.value;
	return typeof value === 'number' ? value : null;
};
const dayOf = (a: Today, key: string): string | null => {
	const value = a.facts.find((one) => one.key === key)?.value;
	return typeof value === 'string' ? value : null;
};

// "1.2 °C above usual", "0.4 °C below usual", "about as warm as usual".
const fromUsual = (value: number, both = false) => {
	const size = Math.abs(value);
	if (size < NONE) return 'about as warm as usual';
	const figure = both
		? `${degrees(size, 1, false)} (${fahrenheit(size)} °F)`
		: degrees(size, 1, false);
	return `${figure} ${value > 0 ? 'above' : 'below'} usual`;
};

export function temperatureSentences(a: Today): string[] {
	const day = shortDay(a.day);
	const out: string[] = [];
	const anomaly = factOf(a, 'anomaly');
	if (anomaly !== null) {
		const size = Math.abs(anomaly);
		out.push(
			size < NONE
				? `The sea’s surface is about as warm as usual for ${day}, by 1971 to 2000.`
				: `The sea’s surface is ${degrees(size, 2, false)} (${fahrenheit(size)} °F) ${anomaly > 0 ? 'warmer' : 'colder'} than usual for ${day}, by 1971 to 2000.`
		);
	}
	// The longer record is said where the product holds it, and then only that.
	if (factOf(a, 'rank-since-1982') === 1) {
		out.push(`No ${day} since 1982, in the comparison record, was warmer.`);
	} else if (factOf(a, 'rank-since-2020') === 1 && (factOf(a, 'rank-of') ?? 0) > 1) {
		out.push(`No ${day} since 2020 was warmer.`);
	}
	const change = factOf(a, 'change-week');
	if (change !== null) {
		out.push(
			Math.abs(change) < NONE
				? 'It has hardly changed in a week.'
				: `It is ${degrees(Math.abs(change), 2, false)} ${change > 0 ? 'up' : 'down'} on a week before.`
		);
	}
	return out;
}

export function heatwaveSentences(a: Today): string[] {
	const out = [
		`${shareWords(a.value)} the ocean was in a marine heatwave on ${shortDay(a.day)}: warmer than on nine days in ten of that season in 1982 to 2011, for five days or more.`
	];
	const strengths = ['moderate', 'strong', 'severe', 'extreme'].map((key) => factOf(a, key));
	if (strengths.every((one) => one !== null)) {
		const [moderate, strong, severe, extreme] = strengths.map((one) => percent(one!));
		out.push(
			`${moderate} was in a moderate one, ${strong} strong, ${severe} severe and ${extreme} extreme.`
		);
	}
	return out;
}

// A reef's name from its id, where the list of those that take "the" holds none.
export const reefName = (id: string) =>
	id
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

// As the Reefs view of Pulse says it: the count, the level and the day; then each reef at it.
// As the Reefs view of Pulse says it: the count, the level and the day; then each reef at it.
export function reefSentences(a: Today): string[] {
	const hot = a.facts
		.filter((one) => one.key === 'reef-at-eight')
		.map((one, i) => ({
			name: reefWords.named[one.subject!] ?? reefName(one.subject!),
			// The unit is said with the first; the others are the same.
			weeks: `${Number(one.value).toFixed(1)}${i ? '' : ' heat weeks'}`
		}))
		.map((one) => `${one.name} (${one.weeks})`);
	const out = [
		`${a.value} of our ${a.of} reefs ${a.value === 1 ? 'is' : 'are'} at eight heat weeks or more, where sensitive corals are likely to die, on ${shortDay(a.day)}.`
	];
	if (hot.length) {
		const list = hot.length > 1 ? `${hot.slice(0, -1).join(', ')} and ${hot.at(-1)}` : hot[0];
		out.push(`${hot.length > 1 ? 'They are' : 'It is'} ${list}.`);
	}
	return out;
}

export function ninoSentences(a: Today): string[] {
	const out: string[] = [];
	const underWay = factOf(a, 'under-way');
	const since = dayOf(a, 'since');
	if (underWay === 1 && since) {
		out.push(
			`Yes. By our count an El Niño has been under way since ${longDay(since)}, the first day our thirteen-week average reached 0.5 °C.`
		);
	} else if (underWay === 0) out.push('By our count no El Niño is under way.');
	out.push(`The sea off Peru is ${fromUsual(a.value, true)} on ${shortDay(a.day)}.`);
	const equator = factOf(a, 'equator');
	if (equator !== null)
		out.push(`On the Equator, in the Niño 3.4 box, it is ${fromUsual(equator)}.`);
	return out;
}

export function seaSentences(a: Today): string[] {
	const day = shortDay(a.day);
	const of = (key: string) => factOf(a, key);
	const [carib, med, ocean] = [of('carib'), of('med'), of('ocean')];
	const out: string[] = [];
	if (carib !== null && med !== null) {
		const seas = [
			{ name: 'the Caribbean', value: carib },
			{ name: 'the Mediterranean', value: med }
		].sort((one, other) => Math.abs(other.value) - Math.abs(one.value));
		const [first, second] = seas;
		out.push(
			`${first.name.replace('the', 'The')} is ${fromUsual(first.value, true)} on ${day}, ${second.name} ${fromUsual(second.value)}.`
		);
	}
	if (ocean !== null) out.push(`The ocean from 60° S to 60° N is ${fromUsual(ocean)}.`);
	return out;
}

export const whole = (n: number) => n.toLocaleString('en-GB');

export function placeSentences(a: Today): string[] {
	const out = [
		`${whole(a.value)} of our ${whole(a.of ?? 0)} places were in a marine heatwave on ${shortDay(a.day)}.`
	];
	const left = factOf(a, 'not-worked-out');
	if (left === 1) out.push('One more has no sea square near it, so it is not counted.');
	else if (left)
		out.push(`${whole(left)} more have no sea square near them, so they are not counted.`);
	return out;
}

export function floatSentences(a: Today): string[] {
	const out = [
		`${whole(a.value)} Argo floats measured the sea in the 30 days to ${shortDay(a.day)}.`
	];
	const left = factOf(a, 'without-position');
	if (left) out.push(`${whole(left)} of them gave no position and are not on the map.`);
	const older = factOf(a, 'older-position');
	if (older) {
		out.push(
			`${whole(older)} more gave none in their newest report; their dot is an earlier position.`
		);
	}
	return out;
}

export function sentences(a: Today): string[] {
	if (a.id === 'places-today') return placeSentences(a);
	if (a.id === 'ocean-floats') return floatSentences(a);
	if (a.id === 'ocean-temperature') return temperatureSentences(a);
	if (a.id === 'marine-heatwaves') return heatwaveSentences(a);
	if (a.id === 'el-nino') return ninoSentences(a);
	if (a.id === 'seas') return seaSentences(a);
	return reefSentences(a);
}

export function headline(a: Today): { value: string; unit: string } {
	if (a.id === 'places-today') {
		return { value: `${whole(a.value)} of ${whole(a.of ?? 0)}`, unit: 'places' };
	}
	if (a.id === 'ocean-floats') return { value: whole(a.value), unit: 'floats' };
	if (a.id === 'ocean-temperature') {
		return { value: degrees(a.value, 2, false), unit: `(${(a.value * 1.8 + 32).toFixed(1)} °F)` };
	}
	if (a.id === 'marine-heatwaves') return { value: percent(a.value), unit: 'of the ocean' };
	if (a.id === 'el-nino') return { value: degrees(a.value, 1, true), unit: 'off Peru' };
	if (a.id === 'seas') {
		return { value: degrees(a.value, 1, true), unit: a.subject.replace(/^The /, '') };
	}
	return { value: `${a.value} of ${a.of}`, unit: 'reefs' };
}

// Said once on a page: how far the value reaches, whether it is late, and what late means.
export function stateSaid(a: Today): string {
	const day = shortDay(a.day);
	const newest = shortDay(a.newest_input_day);
	const late = a.state === 'late';
	const parts: string[] = [];
	if (a.lag_days > 0 && late) {
		parts.push(words.shownBehindLate(day, newest, a.provider, countWords(a.provider_delay_days)));
	} else if (a.lag_days > 0) {
		parts.push(words.shownBehind(day, newest));
	} else {
		parts.push(late ? words.late(day) : words.newest(day));
	}
	if (late && a.lag_days === 0) {
		const loaded = a.last_loaded ? shortDay(a.last_loaded) : null;
		parts.push(words.arrives(a.provider, countWords(a.provider_delay_days), loaded));
	}
	if (a.id === 'ocean-floats') parts.push(words.canRise);
	else if (a.preliminary && a.lag_days === 0) {
		parts.push(`The newest days are ${words.preliminary}.`);
	}
	if (a.id === 'reef-heat') parts.push(words.notBleaching);
	return parts.join(' ');
}
