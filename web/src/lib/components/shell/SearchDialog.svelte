<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		if (open && dialog && !dialog.open) dialog.showModal();
	});

	function onKey(e: KeyboardEvent) {
		const command = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
		const slash = e.key === '/' && !(e.target as Element).closest('input, textarea, select');
		if (!command && !slash) return;
		e.preventDefault();
		open = true;
	}

	function onBackdrop(e: MouseEvent) {
		if (e.target === dialog) dialog?.close();
	}
</script>

<svelte:document onkeydown={onKey} />

<dialog
	class="gsearch"
	aria-label={shell.search.name}
	bind:this={dialog}
	onclose={() => (open = false)}
	onclick={onBackdrop}
>
	<form method="dialog" class="gs-box" role="search">
		<label class="vh" for="gs-q">{shell.search.name}</label>
		<input id="gs-q" type="search" placeholder={shell.search.placeholder} disabled />
		<button type="submit" aria-label={shell.search.close}>
			<kbd class="gs-esc">{shell.search.escape}</kbd>
		</button>
	</form>
	<div class="gs-results">
		<p class="gs-empty">{shell.search.unbuilt}</p>
	</div>
</dialog>

<style>
	button {
		min-width: 44px;
		min-height: 44px;
		margin: -9px -8px -9px 0;
		padding: 0;
		background: none;
		border: 0;
		cursor: pointer;
	}
</style>
