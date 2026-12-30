// A page of Pulse whose body is fetched after it opens is too short when the browser puts a reader
// back: this keeps the place and what was open, and goes there once the page has its height again.
import { tick } from 'svelte';
import { snapshot } from '$app/navigation';

// Called as a route's component starts. `id` names the page's own kept state.
export function keptPlace<T>(id: string, read: () => T, write: (kept: T) => void) {
	let wanted = $state<number | null>(null);
	// There is a place to keep only in a browser.
	if (typeof document !== 'undefined') {
		snapshot<{ y: number; kept: T }>({
			id,
			capture: () => ({ y: scrollY, kept: read() }),
			restore: (value) => {
				write(value.kept);
				wanted = value.y;
			}
		});
	}
	return {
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
