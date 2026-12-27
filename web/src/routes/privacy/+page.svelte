<script lang="ts">
	import PrivacyPage from '#lib/components/privacy/PrivacyPage.svelte';
	import VisitChoice from '#lib/components/privacy/VisitChoice.svelte';
	import { errors, stats } from '#lib/report/built.ts';
	import { privacy as text } from '#lib/strings/index.ts';
</script>

<svelte:head>
	<title>{text.title}</title>
	<meta name="description" content={text.line} />
</svelte:head>

<PrivacyPage on={{ errors, stats }} Choice={stats ? VisitChoice : undefined} />
