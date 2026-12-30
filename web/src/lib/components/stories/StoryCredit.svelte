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
		{said}
		{#if picture.credit?.href}
			<a
				href={picture.credit.href}
				aria-label={picture.credit.from}
				title={picture.credit.from}
				target="_blank"
				rel="noopener noreferrer external">↗</a
			>
		{/if}
	</p>
{/if}

<style>
	.credit {
		margin: 5px 0 0;
		font: 0.75rem/1.35 var(--text-font);
		color: var(--muted);
	}
	/* The arrow is the link: its pressable ground is 44px square and takes no room in the line. Above
	   the link that covers the whole card. */
	a {
		position: relative;
		z-index: 1;
		display: inline-block;
		padding: 13px 17px;
		margin: -13px -17px;
		color: inherit;
		text-decoration: none;
	}
	a:hover,
	a:focus-visible {
		color: var(--link);
	}
</style>
