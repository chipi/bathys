<!-- A picture's credit on a card of the front of Stories: who, under what licence, and the way to the
source. No word of it is cut. The whole credit stands on the story and on Credits. -->
<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import type { Shot } from './types.ts';

	let { picture }: { picture: Partial<Pick<Shot, 'credit' | 'own'>> } = $props();
	const said = $derived.by(() => {
		const credit = picture.credit;
		if (!credit) return picture.own ? atlas.panel.ownCredit : '';
		// A picture all rights are kept in says whose it is; the terms stand with the whole credit.
		const sign = credit.author.indexOf('©');
		if (sign >= 0 && credit.licence.startsWith('All rights reserved')) {
			return credit.author.slice(sign);
		}
		return `${credit.author} · ${credit.licence}`;
	});
</script>

{#if said}
	<p class="credit">
		{#if picture.credit?.href}
			<a
				href={picture.credit.href}
				title={picture.credit.from}
				target="_blank"
				rel="noopener noreferrer external">{said} ↗</a
			>
		{:else}
			{said}
		{/if}
	</p>
{/if}

<style>
	.credit {
		margin: 5px 0 0;
		font: 0.75rem/1.35 var(--text-font);
		color: var(--muted);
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
	@media (max-width: 959px) {
		a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
</style>
