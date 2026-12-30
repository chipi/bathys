// A page of Pulse whose body is fetched after it opens is too short when the browser puts a reader
// back: this keeps the place and what was open, and goes there once the page has its height again.
import { tick } from 'svelte';

export function keptPlace<T>(read: () => T, write: (kept: T) => void) {
	let wanted = $state<number | null>(null);
	return {
		// What a route exports as its `snapshot`.
		snapshot: {
			capture: () => ({ y: scrollY, kept: read() }),
			restore: (value: { y: number; kept: T }) => {
				write(value.kept);
				wanted = value.y;
			}
		},
		// Called from an effect with whether the body stands.
		async arrive(ready: boolean) {
			if (!ready || wanted === null) return;
			const y = wanted;
			wanted = null;
			await tick();
			// The drawings measure their width in the next frame and take their height then.
			requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)));
		}
	};
}
