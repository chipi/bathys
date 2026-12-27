<!-- Offers the address of the page: in the top bar and in the head of an entry's panel (UXS-003). -->
<script lang="ts">
	import { page } from '$app/state';
	import { shell } from '#lib/strings/shell.ts';
	import { offer, type Offered } from './offer.ts';

	// How long "Link copied" stands; an address that could not be copied stays until dismissed.
	const STANDS = 4000;

	let busy = $state(false);
	let said = $state<Offered>();
	let address = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	function clear() {
		clearTimeout(timer);
		said = undefined;
	}

	// What was said of one page is not said of the next.
	$effect(() => {
		void page.url.href;
		clear();
	});

	async function press() {
		if (busy) return;
		busy = true;
		clear();
		address = location.href;
		const found = await offer(address, document.title, navigator);
		busy = false;
		said = found;
		if (found === 'copied') timer = setTimeout(clear, STANDS);
	}

	function onKey(e: KeyboardEvent) {
		if (e.key !== 'Escape' || said !== 'failed') return;
		// The panel under it stays open.
		e.preventDefault();
		clear();
	}
</script>

<svelte:document onkeydowncapture={onKey} />

<span class="share">
	<button
		class="share-btn"
		type="button"
		aria-label={shell.share.name}
		title={shell.share.name}
		aria-busy={busy}
		aria-disabled={busy}
		onclick={press}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M6 11H4.5v9.5h15V11H18" />
		</svg>
	</button>
	<span class="share-note" role="status"
		>{#if said === 'copied'}{shell.share.copied}{:else if said === 'failed'}{shell.share.failed}
			<span class="share-address">{address}</span>{/if}</span
	>
</span>

<style>
	.share {
		position: relative;
		display: inline-flex;
	}
	/* Half the bar's gap: with all of it the bar is wider than the screen at 900px. */
	:global(.site-header) .share {
		margin-left: -12px;
	}
	.share-btn {
		display: inline-grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 999px);
		color: var(--muted);
		cursor: pointer;
	}
	.share-btn:hover {
		color: var(--ink);
		border-color: var(--ink);
	}
	.share-btn:active {
		color: var(--accent);
		border-color: var(--accent);
	}
	.share-btn:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.share-btn[aria-disabled='true'] {
		opacity: 0.35;
		cursor: default;
	}
	svg {
		width: 18px;
		height: 18px;
		stroke: currentColor;
		fill: none;
		stroke-width: 1.6;
	}
	.share-note {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		z-index: 30;
		width: max-content;
		max-width: min(240px, 100vw - 32px);
		padding: 8px 12px;
		background: var(--drawer-bg, var(--bg));
		border: 1px solid var(--rule);
		border-radius: 10px;
		color: var(--ink);
		font-family: var(--text-font);
		font-size: 0.85rem;
		text-align: left;
		overflow-wrap: anywhere;
	}
	/* Empty it stays in the page, unseen: a region that appears with its words is not announced. */
	.share-note:empty {
		padding: 0;
		border: 0;
		background: none;
	}
	.share-address {
		display: block;
		margin-top: 4px;
		font-family: var(--mono-font);
		font-size: 0.75rem;
		user-select: all;
	}
	@media (max-width: 899px) {
		.share-btn {
			border: 0;
		}
	}
</style>
