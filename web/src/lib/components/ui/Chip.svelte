<script module lang="ts">
	const DOTS = {
		place: 'k-place',
		species: 'k-species',
		asset: 'k-vessel',
		organization: 'k-vessel',
		person: 'k-vessel',
		mission: 'k-exp',
		event: 'k-exp'
	} as const;

	export type Kind = keyof typeof DOTS;
</script>

<script lang="ts">
	let { kind, href, label }: { kind: Kind; href: string; label: string } = $props();
</script>

<a class="chip {DOTS[kind]}" {href}>{label}</a>
