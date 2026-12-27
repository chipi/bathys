<script lang="ts">
	interface Props {
		name: string;
		choices: { href: string; label: string; chosen: boolean }[];
		// For a page the router cannot draw by itself, which the browser then loads.
		reload?: boolean;
	}

	let { name, choices, reload = false }: Props = $props();
</script>

<div class="choices" role="group" aria-label={name}>
	{#each choices as choice (choice.label)}
		<a
			href={choice.href}
			aria-current={choice.chosen ? 'true' : undefined}
			data-sveltekit-reload={reload ? '' : undefined}
			data-sveltekit-replacestate
			data-sveltekit-reset="false">{choice.label}</a
		>
	{/each}
</div>

<style>
	.choices {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-block-size: 36px;
		padding: 0 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 999px);
		font: 600 0.8rem var(--text-font);
		color: var(--muted);
		text-decoration: none;
	}
	a[aria-current] {
		color: var(--ink);
		border-color: var(--ink);
	}
	@media (max-width: 640px) {
		a {
			min-block-size: 44px;
		}
	}
</style>
