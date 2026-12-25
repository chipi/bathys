<script lang="ts">
	import { shell } from '#lib/strings/index.ts';
	import { pageHref } from './links.ts';

	let { lensOn }: { lensOn: boolean } = $props();
</script>

<footer class="site-footer">
	<p class="footer-line">{shell.footer.line}</p>
	<p class="footer-small">
		{shell.footer.licences}
		<a href={pageHref('/data', lensOn)}>{shell.footer.sources}</a>
	</p>
	<p class="footer-small footer-prov">
		<a href={pageHref('/credits', lensOn)}>{shell.footer.credits}</a> ·
		<a href={pageHref('/colophon', lensOn)}>{shell.footer.colophon}</a> ·
		<a href={pageHref('/library', lensOn)}>{shell.footer.library}</a>
	</p>
</footer>

<style>
	/* A page not built yet has no address; it keeps the look of the footer's links. */
	a:not([href]) {
		text-decoration: underline;
	}
</style>
