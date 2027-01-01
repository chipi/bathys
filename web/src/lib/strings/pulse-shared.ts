// What two views of Pulse or more say in the same words.
// The one line under every view's figures: how far the data reaches, that its newest values may
// still change, and what "usual" means there.
export const stateLine = (reaches: string, usual: string) =>
	`${reaches}. The newest values are preliminary. Usual: ${usual}.`;
export const averageOf = (first: number, last: number) => `the average of ${first} to ${last}`;
export const onward = { article: 'Science', story: 'Story' } as const;
