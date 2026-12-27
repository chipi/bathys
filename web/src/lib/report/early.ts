// What stands in the first chunk: two listeners and a short queue. The library is fetched at the
// first fault, and what came before it arrived is handed over (ADR-021).
const QUEUE = 10;

type Send = (error: unknown) => void;

export function reporter(target: Window, load: () => Promise<Send>): Send {
	const waiting: unknown[] = [];
	let send: Send | undefined;
	let loading = false;

	function caught(error: unknown) {
		if (send) return send(error);
		if (waiting.length < QUEUE) waiting.push(error);
		if (loading) return;
		loading = true;
		load().then(
			(ready) => {
				send = ready;
				for (const one of waiting.splice(0)) ready(one);
			},
			// A report that cannot be made is dropped: it must not be a fault of its own.
			() => {}
		);
	}

	target.addEventListener('error', (e) =>
		caught((e as ErrorEvent).error ?? (e as ErrorEvent).message)
	);
	target.addEventListener('unhandledrejection', (e) => caught((e as PromiseRejectionEvent).reason));
	return caught;
}
