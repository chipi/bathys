// A route is asked only in the browser: 'before' is what a prerendered page shows.
export type Asked<T> = { phase: 'before' | 'asking' | 'failed' } | { phase: 'answered'; answer: T };

export function ask<T>(
	call: (leave: AbortSignal) => Promise<T>,
	tell: (next: Asked<T>) => void
): () => void {
	const leave = new AbortController();
	tell({ phase: 'asking' });
	call(leave.signal).then(
		(answer) => {
			if (!leave.signal.aborted) tell({ phase: 'answered', answer });
		},
		() => {
			if (!leave.signal.aborted) tell({ phase: 'failed' });
		}
	);
	return () => leave.abort();
}
