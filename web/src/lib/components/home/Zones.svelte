<script lang="ts">
	import { pageHref } from '#lib/components/shell/links.ts';
	import { home as words, science } from '#lib/strings/index.ts';
</script>

<section class="h-down" aria-labelledby="down-h">
	<h2 id="down-h">{words.goDown}</h2>
	<ol class="zones">
		{#each science.zones as zone, k (zone.id)}
			{@const href = pageHref('/science', false)}
			<li data-reg={k + 1}>
				<a href={href && `${href}#${zone.id}`}>
					<span class="z-name">{zone.name}</span>
					<span class="z-d num">{zone.depth}</span>
					<span class="z-what">{words.zoneLines[zone.id]}</span>
				</a>
			</li>
		{/each}
	</ol>
</section>
