import { lensNotes } from '../list.server.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

// Fetched only once a reader turns the Lens on.
export const GET: RequestHandler = () => Response.json(lensNotes());
