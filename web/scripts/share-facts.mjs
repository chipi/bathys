// What the head of a page (src/lib/head.ts) and the check of the built pages (pages.mjs) both hold.

// A shorter description says nothing. The longest a writer's line runs today is under 300: a search
// result and a link preview cut what they have no room for, and the line stays whole here.
export const DESCRIPTION = { min: 20, max: 300 };

// The card of a page that has no picture it may offer. share-card.mjs draws it into the build.
export const CARD = { path: '/share/default.png', width: 1200, height: 630 };
