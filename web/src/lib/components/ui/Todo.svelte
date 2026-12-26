<!-- A note to ourselves that something is not finished (UXS-003). A release prints none. -->
<script lang="ts">
	import { todoLine, type TodoKey } from '#lib/strings/todo.ts';
	import { released } from './release.ts';

	let { note, values }: { note: TodoKey; values?: Record<string, string> } = $props();

	const shown = $derived(todoLine(note, values));
</script>

{#if !released()}
	<span class="todo" data-todo={shown.category}>{shown.line}</span>
{/if}

<style>
	.todo {
		display: inline-block;
		max-inline-size: 100%;
		margin-block: 4px;
		padding: 3px 8px;
		border: 1px dashed currentColor;
		border-radius: 6px;
		color: var(--todo-ink, var(--muted));
		font: 400 0.8125rem/1.45 var(--mono-font);
		letter-spacing: 0;
		text-align: start;
		text-transform: none;
		overflow-wrap: anywhere;
	}
</style>
