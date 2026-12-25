<script lang="ts">
	import { stories } from '#lib/strings/index.ts';
	import type { Link } from './types';

	let { follow }: { follow: Record<'atlas' | 'science' | 'data', Link[]> } = $props();

	const groups = ['atlas', 'science', 'data'] as const;
</script>

<div class="s-follow">
	{#each groups as group (group)}
		{#if follow[group].length}
			<section>
				<h3 class="label">{stories.follow[group]}</h3>
				<ul>
					{#each follow[group] as link (link.label)}
						<li>
							{#if link.href}<a href={link.href}>{link.label}</a>{:else}{link.label}{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}
</div>
