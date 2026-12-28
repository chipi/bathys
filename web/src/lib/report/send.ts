// The error report itself, in a chunk of its own. No integration that records what the reader does,
// no session, no tracing and no replay is named here, so none is in the build. The library stores
// nothing with these; send.test.ts watches for it.
import {
	BrowserClient,
	captureException,
	dedupeIntegration,
	defaultStackParser,
	getCurrentScope,
	eventFiltersIntegration,
	linkedErrorsIntegration,
	makeFetchTransport
} from '@sentry/browser';
import { scrubbed } from './scrub.ts';

export interface Settings {
	environment: string;
	release: string;
	page?: () => string;
	agent?: () => string;
	allowed?: () => boolean;
}

export function start({
	environment,
	release,
	page = () => location.href,
	agent = () => navigator.userAgent,
	allowed = () => true
}: Settings): (error: unknown) => void {
	const client = new BrowserClient({
		// Names no collector and holds no key: the web server adds both (stack/Caddyfile).
		dsn: 'https://browser@errors.invalid/1',
		tunnel: '/e/',
		transport: makeFetchTransport,
		transportOptions: { fetchOptions: { credentials: 'omit', referrerPolicy: 'no-referrer' } },
		stackParser: defaultStackParser,
		integrations: [eventFiltersIntegration(), linkedErrorsIntegration(), dedupeIntegration()],
		environment,
		release,
		sampleRate: 1,
		sendClientReports: false,
		maxBreadcrumbs: 0,
		dataCollection: {
			userInfo: false,
			cookies: false,
			httpHeaders: false,
			httpBodies: [],
			urlQueryParams: false,
			frameContextLines: 0
		},
		ignoreErrors: [/ResizeObserver loop/, /AbortError/, /^Script error\.?$/],
		denyUrls: [/^(chrome|moz|safari|safari-web)-extension:/],
		// Only what is listed here leaves, whatever the library has added.
		beforeSend: (event) =>
			allowed()
				? scrubbed({
						type: undefined,
						event_id: event.event_id,
						timestamp: event.timestamp,
						platform: event.platform,
						level: event.level,
						environment: event.environment,
						release: event.release,
						sdk: event.sdk,
						exception: event.exception,
						request: { url: page(), headers: { 'User-Agent': agent() } }
					})
				: null
	});
	getCurrentScope().setClient(client);
	client.init();
	return (error) => void captureException(error);
}
