// What the head of a page (src/lib/head.ts) and the check of the built pages (pages.mjs) both hold.

// A shorter description says nothing. The longest a writer's line runs today is under 300: a search
// result and a link preview cut what they have no room for, and the line stays whole here.
export const DESCRIPTION = { min: 20, max: 300 };

// The card of a page that has no picture it may offer. share-card.mjs draws it into the build.
export const CARD = { path: '/share/default.png', width: 1200, height: 630 };

// The card of a picture, with its credit: share-cards.mjs makes `<id>.jpg` under this path.
export const PICTURE_CARDS = '/share/p/';

// Who made a drawing, which its record does not say, and the terms of one whose record gives none:
// the two halves of the line its pages print (src/lib/strings/atlas.ts, panel.ownCredit).
export const DRAWN = { author: 'Bathys illustration', licence: 'CC BY 4.0' };
