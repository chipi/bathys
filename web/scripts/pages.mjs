// The built pages as a search engine and a link preview read them: what their heads must hold, the
// sitemap and the robots file (RFC-020).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { DESCRIPTION } from './share-facts.mjs';

const ENTITIES = { amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'" };
const plain = (/** @type {string} */ text) =>
	text.replace(
		/&(amp|quot|lt|gt|#39);/g,
		(_, /** @type {keyof typeof ENTITIES} */ name) => ENTITIES[name]
	);

const tags = (/** @type {string} */ head, /** @type {string} */ name) =>
	[...head.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'g'))].map(([, inside]) =>
		Object.fromEntries(
			[...inside.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, plain(value)])
		)
	);

/**
 * What the head of one built page says.
 * @param {string} html
 */
export function headOfPage(html) {
	const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';
	const metas = tags(head, 'meta');
	const said = (/** @type {string} */ name) =>
		metas.filter((m) => (m.name ?? m.property) === name).map((m) => m.content ?? '');
	return {
		titles: [...head.matchAll(/<title>([\s\S]*?)<\/title>/g)].map(([, title]) => plain(title)),
		descriptions: said('description'),
		noindex: said('robots').some((content) => content.includes('noindex')),
		canonicals: tags(head, 'link')
			.filter((link) => link.rel === 'canonical')
			.map((link) => link.href),
		urls: said('og:url'),
		images: said('og:image'),
		otherImages: said('twitter:image'),
		width: said('og:image:width')[0],
		height: said('og:image:height')[0]
	};
}

/**
 * The pages of a build, each with its own path. 404.html is not one: it is the empty shell the
 * web server answers an unknown address with.
 * @param {string} build
 */
export function readPages(build) {
	return readdirSync(build, { recursive: true, encoding: 'utf8' })
		.map((file) => file.split(sep).join('/'))
		.filter((file) => file.endsWith('.html') && file !== '404.html')
		.sort()
		.map((file) => ({
			file,
			path: `/${file.replace(/(^|\/)index\.html$|\.html$/, '')}`,
			...headOfPage(readFileSync(join(build, file), 'utf8'))
		}));
}

/**
 * Width and height of a PNG or a JPEG, or null for another kind of file.
 * @param {Buffer} bytes
 */
export function imageSize(bytes) {
	if (bytes.toString('latin1', 1, 4) === 'PNG') {
		return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
	}
	if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
	// A JPEG is a row of marked blocks; the one that opens the frame holds the size.
	for (let at = 2; at + 9 < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
		const marker = bytes[at + 1];
		if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
			return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
		}
	}
	return null;
}

/**
 * @param {ReturnType<typeof readPages>[number]} page
 * @param {string} site
 * @param {string} build
 */
function imageFaults(page, site, build) {
	const [address] = page.images;
	if (page.images.length !== 1 || !address.startsWith(`${site}/`)) {
		return ['not one share picture of this site'];
	}
	const file = join(build, decodeURIComponent(new URL(address).pathname));
	if (!existsSync(file)) return [`share picture ${address} is not in the build`];
	const size = imageSize(readFileSync(file));
	if (!size || !page.width) return [];
	const said = `${page.width}x${page.height}`;
	// A camera's picture may be stored on its side.
	if (said !== size.join('x') && said !== [...size].reverse().join('x')) {
		return [`share picture ${address} is ${size.join('x')}, the page says ${said}`];
	}
	return [];
}

/**
 * One line for each thing a head has wrong; an empty list is a build that may be published.
 * @param {ReturnType<typeof readPages>} pages
 * @param {string} site the origin, or '' where none is set
 * @param {string} build
 */
export function headFaults(pages, site, build) {
	/** @type {string[]} */
	const faults = [];
	for (const page of pages) {
		const fault = (/** @type {string} */ what) => faults.push(`${page.file}: ${what}`);
		if (page.titles.length !== 1 || !page.titles[0].trim()) fault('not one title');
		const [description = ''] = page.descriptions;
		const { min, max } = DESCRIPTION;
		if (page.descriptions.length !== 1 || description.length < min || description.length > max) {
			fault(`not one description of ${min} to ${max} characters`);
		}
		const own = site && !page.noindex ? [new URL(page.path, site).href] : [];
		if (page.canonicals.join(' ') !== own.join(' ')) {
			fault(`canonical '${page.canonicals.join(' ')}', expected '${own.join(' ')}'`);
		}
		if (page.urls.join(' ') !== own.join(' ')) fault('og:url is not the canonical address');
		if (site) imageFaults(page, site, build).forEach(fault);
		else if (page.images.length || page.otherImages.length) {
			fault('a share picture with no address set');
		}
	}
	return faults;
}

const xml = (/** @type {string} */ text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

/**
 * No lastmod: no record holds the day a page last changed, and a guessed one misleads.
 * @param {ReturnType<typeof readPages>} pages
 * @param {string} site
 */
export function sitemap(pages, site) {
	const urls = pages
		.filter((page) => !page.noindex)
		.map((page) => `<url><loc>${xml(new URL(page.path, site).href)}</loc></url>\n`);
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`;
}

/** A site that asks not to be indexed (a stage) names no sitemap and keeps every robot out. */
export const robots = (/** @type {string} */ site, hidden = false) =>
	hidden
		? 'User-agent: *\nDisallow: /\n'
		: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;
