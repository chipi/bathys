// What stands in the first chunk: two listeners and a short queue. The library is fetched at the
// first fault, and what came before it arrived is handed over (ADR-023).
const QUEUE = 10;

type Send = (error: unknown) => void;

/** A sender whose client is made by its first report, and by none that never comes. */
export function onFirstSend(make: () => Send): Send {
	let send: Send | undefined;
	return (error) => {
		try {
			(send ??= make())(error);
		} catch {
			// As below: a report that cannot be made is dropped.
		}
	};
}

export function reporter(
	target: Window,
	load: () => Promise<Send>,
	allowed: () => boolean = () => true
): Send {
	const waiting: unknown[] = [];
	let send: Send | undefined;
	let loading = false;

	function caught(error: unknown) {
		// Asked at each fault: the reader may choose at any time, in this tab or another.
		if (!allowed()) return void (waiting.length = 0);
		if (send) return send(error);
		if (waiting.length < QUEUE) waiting.push(error);
		if (loading) return;
		loading = true;
		load().then(
			(ready) => {
				send = ready;
				for (const one of waiting.splice(0)) if (allowed()) ready(one);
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
