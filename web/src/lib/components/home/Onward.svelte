<script lang="ts">
	import Latin from '#lib/components/model/Latin.svelte';
	import { markLatin } from '#lib/latin.ts';
	import { pageHref } from '#lib/components/shell/links.ts';
	import { home as words } from '#lib/strings/index.ts';
	import type { Piece, Way } from './types.ts';

	let { pieces, ways }: { pieces: Piece[]; ways: Way[] } = $props();
</script>

<section class="h-continue" aria-labelledby="cont-h">
	<h2 id="cont-h">{words.continue}</h2>
	<ul class="rows">
		{#each pieces as piece (piece.path)}
			<li>
				<a href={pageHref(piece.path.split('/').slice(0, 2).join('/'), false) && piece.path}>
					<span class="r-kind label">{piece.label}</span>
					<span class="r-title">
						{piece.title}{#if piece.latin}, <Latin text={markLatin(piece.latin)} />{/if}
					</span>
					<span class="r-meta">{piece.meta}</span>
				</a>
			</li>
		{/each}
	</ul>
	<nav aria-label={words.ways}>
		<ul class="ways">
			{#each ways as way (way.path)}
				<li>
					<a href={pageHref(way.path, false)}>
						<span>{way.name}</span>
						{#if way.count}<span class="mono">{way.count}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</section>

<style>
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}

	.ways a {
		display: flex;
		align-items: baseline;
		gap: 10px;
		min-height: 44px;
		padding: 10px 16px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 999px);
		background: rgba(230, 244, 247, 0.04);
		color: var(--ink);
		text-decoration: none;
	}

	.ways a[href]:hover {
		color: var(--accent);
	}

	.ways .mono {
		color: var(--muted);
		font-size: 0.85rem;
	}

	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
