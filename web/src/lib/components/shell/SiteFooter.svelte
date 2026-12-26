<script lang="ts">
	import { data, shell, SOURCE_URL } from '#lib/strings/index.ts';
	import { pageHref } from './links.ts';

	let { lensOn }: { lensOn: boolean } = $props();
</script>

<footer class="site-footer">
	<p class="footer-line">{shell.footer.line}</p>
	<p class="footer-small">{shell.footer.licences}</p>
	<ul class="footer-links" role="list">
		<li><a href={pageHref('/data', lensOn)}>{shell.footer.sources}</a></li>
		<li><a href={pageHref('/credits', lensOn)}>{shell.footer.credits}</a></li>
		<li><a href={pageHref('/colophon', lensOn)}>{shell.footer.colophon}</a></li>
		<li><a href={pageHref('/library', lensOn)}>{shell.footer.library}</a></li>
	</ul>
	<ul class="footer-links" role="list">
		<li><a href={pageHref('/about', lensOn)}>{shell.footer.about}</a></li>
		<li><a href={pageHref('/privacy', lensOn)}>{shell.footer.privacy}</a></li>
		<li>
			<a
				href={SOURCE_URL}
				rel="noopener external"
				aria-label={data.leavesLabel(shell.footer.source)}>{shell.footer.source} {data.leaves}</a
			>
		</li>
	</ul>
</footer>

<style>
	/* A page not built yet has no address; it keeps the look of the footer's links. */
	a:not([href]) {
		text-decoration: underline;
	}
</style>
