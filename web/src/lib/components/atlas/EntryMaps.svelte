<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { imageAttrs } from '#lib/pictures.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { MapPlate } from './types.ts';

	interface Props {
		maps: MapPlate[];
	}

	let { maps }: Props = $props();

	const words = atlas.panel;
	const uid = $props.id();
	// By address, so that a panel reused for another entry does not carry a failure over.
	let failed = $state<Record<string, true>>({});

	// The width under which the panel is as wide as the screen.
	const PHONE = '(max-width: 599px)';
	// A source cannot carry a text of its own, so the image's is changed with it.
	const phone = new MediaQuery(PHONE);

	// What a <source> takes of what an <img> says about its file.
	function source(src: string) {
		const { srcset = encodeURI(src), sizes, width, height } = imageAttrs(src, '100vw');
		return { srcset, sizes, width, height };
	}
</script>

{#each maps as map, index (`${map.src}|${map.alt}`)}
	<figure class="cp-map">
		{#if map.src && !failed[map.src]}
			<!-- Named by its own words and described by the alt, which runs to several sentences. -->
			<a
				href={map.src}
				target="_blank"
				rel="noopener external"
				aria-label={words.mapFull}
				aria-describedby="{uid}-{index}"
			>
				<picture>
					{#if map.narrow}
						<source media={PHONE} {...source(map.narrow.src)} />
					{/if}
					<img
						id="{uid}-{index}"
						{...imageAttrs(map.src, '(max-width: 599px) 100vw, 480px')}
						src={map.src}
						alt={(phone.current && map.narrow?.alt) || map.alt}
						onerror={() => (failed[map.src!] = true)}
					/>
				</picture>
				<span class="cp-map-full">{words.mapFull}</span>
			</a>
		{:else}
			<div class="cp-map-gone">
				<p>{words.mapGone}</p>
				<p>{map.alt}</p>
			</div>
		{/if}
		<figcaption class="stamp">
			{map.caption}<span class="cp-map-credit">{map.credit}</span>
		</figcaption>
	</figure>
{/each}

<style>
	.cp-map {
		margin: 4px 0 0;
		display: grid;
		gap: 6px;
	}
	a {
		display: grid;
		gap: 6px;
		text-decoration: none;
		background: rgba(10, 24, 38, 0.85);
	}
	a:hover .cp-map-full {
		text-decoration: underline;
	}
	/* The whole picture at its own shape: its title and labels reach its edges. */
	img {
		width: 100%;
		height: auto;
		display: block;
	}
	/* Without stored sizes the shape is not known until the file arrives. */
	img:not([width]) {
		min-height: 240px;
		object-fit: contain;
	}
	.cp-map-full {
		font: 0.72rem var(--mono-font);
		padding-bottom: 2px;
	}
	.cp-map-gone {
		display: grid;
		gap: 6px;
		border: 1px dashed var(--rule);
		border-radius: 10px;
		padding: 12px;
		font-size: 0.9rem;
		color: var(--muted);
	}
	.cp-map-gone p {
		margin: 0;
	}
	.cp-map-credit {
		display: block;
	}
	figcaption {
		overflow-wrap: anywhere;
	}
</style>
