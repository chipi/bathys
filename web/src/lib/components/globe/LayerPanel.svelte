<!-- The layer switches, in the Globe's toolbar. One layer at a time, none at start. -->
<script lang="ts">
	import type { Variable } from '#lib/dayfile/ramps.ts';
	import { globe } from '#lib/strings/index.ts';

	let { chosen, onchoose }: { chosen: Variable | null; onchoose: (next: Variable | null) => void } =
		$props();

	const words = globe.layers;
	const switches = [
		{ variable: 'sst', name: words.sst, more: words.source },
		{ variable: 'anom', name: words.anom, more: `${words.anomYears} · ${words.source}` }
	] as const;
</script>

<div class="layers" role="group" aria-label={words.heading}>
	{#each switches as { variable, name, more } (variable)}
		<label class={{ on: chosen === variable }}>
			<input
				type="checkbox"
				checked={chosen === variable}
				onchange={(e) => onchoose(e.currentTarget.checked ? variable : null)}
			/>
			<span>
				<span class="name">{name}</span>
				<span class="more mono">{more}</span>
			</span>
		</label>
	{/each}
</div>

<style>
	.layers {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 40px;
		padding: 3px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
	label.on {
		border-color: var(--accent);
	}
	input {
		width: 16px;
		height: 16px;
		margin: 0;
		accent-color: var(--accent);
	}
	.name {
		display: block;
		font-size: 0.8rem;
		line-height: 1.2;
		white-space: nowrap;
	}
	.more {
		display: block;
		font-size: 11px;
		line-height: 1.2;
		color: var(--muted);
		white-space: nowrap;
	}
	@media (max-width: 899px) {
		label {
			min-height: 44px;
		}
	}
</style>
