<script lang="ts">
	import Profile from './Profile.svelte';
	import type { Table } from './profile.ts';

	let { alt, caption, table }: { alt: string; caption: string; table: Table | null } = $props();
</script>

<Profile name="columns" coldest={-2} {alt} {caption} {table} />
