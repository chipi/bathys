<!-- A picture's credit on the front of Stories: one quiet line. The names are cut where they run on,
and stand whole in the title; the link to the source is never cut. -->
<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import type { Shot } from './types.ts';

	let { picture }: { picture: Partial<Pick<Shot, 'credit' | 'own'>> } = $props();
	const names = $derived(
		picture.credit
			? `${picture.credit.author} · ${picture.credit.licence}`
			: picture.own
				? atlas.panel.ownCredit
				: ''
	);
</script>

{#if names}
	<p class="credit" title={names}>
		<span class="names">{names}</span>
		{#if picture.credit?.href}
			<span class="dot" aria-hidden="true">·</span>
			<a href={picture.credit.href} target="_blank" rel="noopener noreferrer external"
				>{picture.credit.from} ↗</a
			>
		{/if}
	</p>
{/if}

<style>
	.credit {
		display: flex;
		align-items: baseline;
		gap: 0.35em;
		margin: 5px 0 0;
		font: 0.75rem/1.35 var(--text-font);
		color: var(--muted);
		white-space: nowrap;
		min-width: 0;
	}
	.names {
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
	}
	/* Above the link that covers the whole card. */
	a {
		position: relative;
		z-index: 1;
		color: inherit;
		text-decoration: none;
	}
	a:hover,
	a:focus-visible {
		color: var(--link);
		text-decoration: underline;
	}
	/* Two to a row on a phone: the names take their own line, so that more than a word of them shows. */
	@media (max-width: 599px) {
		.credit {
			flex-wrap: wrap;
			row-gap: 0;
		}
		.names {
			flex: 0 0 100%;
		}
		.dot {
			display: none;
		}
	}
	@media (max-width: 959px) {
		a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
		.credit {
			align-items: center;
		}
	}
</style>
