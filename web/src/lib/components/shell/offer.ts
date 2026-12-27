// What a press on the share control does (RFC-020).

export type Offered = 'shared' | 'copied' | 'dismissed' | 'failed';

export async function offer(
	url: string,
	title: string,
	can: { share?: Navigator['share']; clipboard?: Clipboard }
): Promise<Offered> {
	if (can.share) {
		try {
			await can.share.call(can, { url, title });
			return 'shared';
		} catch (error) {
			// The reader closed the sheet: that is an answer, and nothing is copied over it.
			if ((error as Error).name === 'AbortError') return 'dismissed';
		}
	}
	// A page read over plain HTTP from another machine has neither.
	if (!can.clipboard) return 'failed';
	try {
		await can.clipboard.writeText(url);
		return 'copied';
	} catch {
		return 'failed';
	}
}
