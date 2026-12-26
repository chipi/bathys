// Whether the globe can be drawn here, and the drawing of it. Every way it fails ends in words.
export type Problem = 'noWebgl' | 'failed' | 'lost';

export async function startGlobe<T>(
	canDraw: () => boolean,
	make: () => Promise<T>
): Promise<{ made: T } | { problem: 'noWebgl' | 'failed' }> {
	try {
		if (!canDraw()) return { problem: 'noWebgl' };
	} catch {
		return { problem: 'noWebgl' };
	}
	try {
		return { made: await make() };
	} catch (error) {
		console.warn(error);
		return { problem: 'failed' };
	}
}
