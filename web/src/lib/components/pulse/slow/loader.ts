// Of several things asked for one after another, only the newest is put up: a slow answer that
// arrives after a later one is dropped, and so is its failure.
export function newest() {
	let asked = 0;
	return <T>(job: Promise<T>, done: (value: T) => void, failed: () => void): Promise<void> => {
		const mine = ++asked;
		return job.then(
			(value) => {
				if (mine === asked) done(value);
			},
			() => {
				if (mine === asked) failed();
			}
		);
	};
}
