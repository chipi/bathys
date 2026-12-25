<script lang="ts">
	import Shot from './Shot.svelte';
	import type { Tile } from './types.ts';

	interface Props {
		tiles: Tile[];
		selected: string;
		label: string;
		onselect: (key: string) => void;
	}

	let { tiles, selected, label, onselect }: Props = $props();
</script>

<nav class="cat-tiles" aria-label={label}>
	{#each tiles as tile (tile.key)}
		<button
			type="button"
			class={['cat-tile', tile.key === selected && 'is-on']}
			aria-pressed={tile.key === selected}
			onclick={() => onselect(tile.key)}
		>
			{#if tile.mosaic?.length}
				<span class="ct-img ct-mosaic">
					{#each tile.mosaic as src (src)}<img {src} alt="" loading="lazy" />{/each}
				</span>
			{:else if tile.frame}
				<Shot frame={tile.frame} class="ct-img" colour={tile.dots?.[0]} silent />
			{/if}
			<span class="ct-name">{tile.name}</span>
			<span class="ct-n">
				{tile.count}
				{#if tile.dots}
					<span class="ct-dots" aria-hidden="true">
						{#each tile.dots as colour, index (index)}<i style:background={colour}></i>{/each}
					</span>
				{/if}
			</span>
		</button>
	{/each}
</nav>
