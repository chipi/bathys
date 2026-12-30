// The words of a film's controls; a film's own words are in its site's file.
export const film = {
	choose: 'How to see the village',
	seconds: (n: number) => `${n} s`,
	walk: 'Walk through',
	loading: 'Loading the film…',
	failed: 'The film did not load.',
	pause: 'Pause',
	play: 'Play',
	goOn: 'Go on',
	previous: 'Previous shot',
	next: 'Next shot',
	shot: (n: number, all: number) => `Shot ${n} of ${all}`,
	time: (at: number, all: number) => {
		const clock = (s: number) =>
			`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
		return `${clock(at)} / ${clock(all)}`;
	},
	ticks: 'Shots of the film',
	leave: 'Leave the film',
	again: 'Watch again',
	soundOn: 'Sound on',
	soundOff: 'Sound off',
	soundNote: 'Sounds we made. Not recordings from 1963.',
	depth: (metres: number) => `Depth ${metres} m (${Math.round(metres * 3.281)} ft)`,
	status: { told: 'As told', likely: 'Likely', ours: 'Our own' },
	words: 'in words and pictures'
};
