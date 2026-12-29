// Runs after `npm run build`: draws the default share card, checks the head of every built page and,
// where the site's address is set, makes the card of every picture a page names and writes
// sitemap.xml and robots.txt into the build (RFC-020).

import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkModels } from './model-chunks.mjs';
import { checkFigures } from './figure-budget.mjs';
import { headFaults, readPages, robots, sitemap } from './pages.mjs';
import { contentDir } from './roots.mjs';
import { cardJobs, makeCards, readRecords } from './share-cards.mjs';
import { writeShareCard } from './share-card.mjs';
import { CARD } from './share-facts.mjs';
import { siteUrl } from './site-settings.mjs';

const build = fileURLToPath(new URL('../build', import.meta.url));
const site = siteUrl();
checkModels();
checkFigures();
writeShareCard(join(build, CARD.path));
const pages = readPages(build);
// With no address set no page names a card, and the build needs no Python.
if (site) {
	const media = process.env.BATHYS_MEDIA_DIR || join(build, 'media');
	makeCards(cardJobs(pages, site, readRecords(contentDir()), media, build));
}

const faults = headFaults(pages, site, build);
if (faults.length) {
	console.error(`share: ${faults.length} faults in the heads of the built pages:`);
	console.error(faults.slice(0, 40).join('\n'));
	process.exit(1);
}

for (const file of ['sitemap.xml', 'robots.txt']) rmSync(join(build, file), { force: true });
if (site) {
	writeFileSync(join(build, 'sitemap.xml'), sitemap(pages, site));
	writeFileSync(join(build, 'robots.txt'), robots(site));
	const listed = pages.filter((page) => !page.noindex).length;
	console.log(`share: ${pages.length} pages, ${listed} in sitemap.xml, for ${site}`);
} else {
	console.log(
		`share: ${pages.length} pages; no site address (PUBLIC_BATHYS_SITE_URL), so no canonical links, share addresses, sitemap.xml or robots.txt`
	);
}
