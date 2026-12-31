// What two views of Pulse or more say in the same words.
export const dataLate = (day: string) => `The data is late: it ends on ${day}.`;
export const monthLate = (month: string) => `The data is late: it ends with ${month}.`;
// The one line under every view's figures: how far the data reaches, that its newest values may
// still change, what "usual" means there, and whether it is late.
export const stateLine = (reaches: string, usual: string, late = '') =>
	`${reaches}. The newest values are preliminary. Usual: ${usual}.${late ? ` ${late}` : ''}`;
export const averageOf = (first: number, last: number) => `the average of ${first} to ${last}`;
export const onward = { article: 'Science', story: 'Story' } as const;
