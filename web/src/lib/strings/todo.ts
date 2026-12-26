// What is not finished. The words are in todo.json, which scripts/todo_list.py also reads.
import words from './todo.json' with { type: 'json' };

export type TodoKey = keyof typeof words.notes;

// The sentence a catalogue file holds where its text should be.
export const NO_ENTRY: string = words.noEntry;

export function todoLine(key: TodoKey, values: Record<string, string> = {}) {
	const { category, action } = words.notes[key];
	const filled = action.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
	return { category, line: `${words.marker} · ${category}: ${filled}` };
}
