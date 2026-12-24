# Wave 3 findings: UXS-003, UXS-007, UXS-010

Writer: the second visual-contract writer of wave 3, 2026-12-24. G is a gap, D is drift between two sources, C is a
challenge. Everything comes from reading the mock-up's HTML, script and CSS. Nothing was opened in a browser, so every
statement about what a page looks like is a derivation from code, and widths given as estimates are estimates.

## UXS-003: the shell and the Science Lens

### Gaps: shell

- G1. Which things on a page the Lens marks has no owner. The mock-up matches fifteen text patterns against short
  elements. The build needs marks that are authored or generated from content. No RFC covers this.
- G2. No skip link to the page's content.
- G3. No loading or failed state for search, and no look for the full-screen phone dialog of RFC-012 §4. To draw: the
  dialog at 390px with a close button, "loading" and "search is unavailable".
- G4. RFC-012 says a group shows a few results and offers the rest. The mock-up lists every match and draws no "more".
- G5. The Lens marks nothing inside the Atlas entry panel, which stands outside `main` and above the note (z-index
  1001 against 140). PRD-005's own example, a reader in front of a ship, has nothing to press. To draw: a mark and a
  note inside the panel, the feature article and the Globe's card.
- G6. The evidence drawer was not in my list of shell parts. UXS-005 names it "the shell's", so UXS-003 specifies it.
- G7. Nothing draws the "More" sheet's close other than pressing outside or Escape. A phone has no Escape.

### Drift: shell

- D1. IA §topbar-patterns/mobile-bottom-bar says "More" opens no menu and that the way to Science and Lab is open. The
  mock-up draws the sheet (D10).
- D2. IA §overview, IA §shell-regions and PRD-001, PRD-005, PRD-006 say the Lens is not drawn. It is.
- D3. IA §url-structure has no query for the Lens. D5 and the mock-up carry `lens=on`.
- D4. The mock-up keeps the language in localStorage against TA §constraints/no-browser-storage. After V1 the language
  belongs in the address (RFC-013).
- D5. The footer has "Spot an error?" (not in V1, D9) and a mock-up sentence about samples.
- D6. The mock-up's search index includes the review pages (Event, Feature, Story, Place, Ships, Map uses and others)
  as "Pages". It calls journeys "Migration"; IA §navigation says journeys.
- D7. The mock-up's search stands on the desktop dialog at every width; RFC-012 §4 takes the whole screen on a phone.
- D8. PRD-005 says an article on a journey carries a box "The science"; that is separate from the Lens and is drawn in
  UXS-001's surface, not here.

### Challenges: shell

- C1. A mark swallows the press. With the Lens on, pressing a marked link, button, label or summary opens the note and
  does not do its own job. On Home the "Bleaching alert" link and the "Sunlit" zone name are marked; on the Atlas
  index the "Sunlit" depth filter is. A mode that silently disables navigation reads as a broken page. Proposal: only
  the numbered tag opens the note; the marked thing keeps its own action.
- C2. A mark can move what it marks. `.lens-mark` sets `position: relative` with a stronger selector than the pin
  label's `position: absolute`, so Home's "Heatwave · Sargasso Sea" label leaves its pin. The label also takes no
  pointer events, so its number cannot be pressed. A marked summary of a "How this is made" block gives up its chevron
  to the number, because both use `::after`.
- C3. The current mark looks exactly like keyboard focus (2px solid amber, 3px off). A sighted keyboard user cannot
  tell which is which. Amber is also the colour of every link underline on linked names and of every current item.
  Proposal: a tint behind the term, or a dotted rule under it, and no box.
- C4. Numbers follow the order of the pattern list, not the order on the page. "Next" can jump from the bottom of a
  page to the top, and "1" can be the last thing on screen.
- C5. A pattern marks the first element that says the word, whatever it means there: a filter pill, a table heading, a
  pin. One mark per subject then leaves the place where the reader is looking unmarked.
- C6. The note covers content. Desktop: 360px at the bottom right, over the Globe's place panel and the end of the time
  bar; the tour panel (z-index 900) covers the note in turn. Phone: full width above the bottom bar with no height
  limit and no way to fold it. By estimate it is 280 to 320px of an 844px screen, about half of a short one, and a
  Globe layer or table row under it can only be reached by turning the Lens off.
- C7. The Lens is unusable by screen reader and weak by keyboard: marks on headings and spans are not focusable, the
  panel takes no focus and announces nothing, and the number in `::after` is read as part of the word.
- C8. On a phone the button is a bare target sign. It reads as "locate me" on a site about maps. It has no hover or
  pressed look before it is on, and no word.
- C9. Small targets: the language button about 32px high, menu items about 37px, note close 32px, note foot 40px,
  footer links one line of 0.86rem.
- C10. Between 900px and about 1,050px the top bar does not fit: seven labels, the Lens, a search pill of at least
  200px and the language button add to about that width (an estimate). The labels do not wrap. Proposal: the search
  pill shrinks to its icon below 1,100px.
- C11. The search dialog on a phone has no close control: only the backdrop's 16px margin or the "Esc" sign, which is
  not a button. Its help line talks of arrows and Enter.
- C12. The footer is aligned to the gutter while pages are centred at 1240px, so on a wide screen they do not line up.

## UXS-007: Science

### Gaps: Science

- G1. An article reached by its address has no mark, so a reader from a Lens note sees four equal articles. To draw:
  the arrived article marked as the term is.
- G2. Five of the six words under the section lead to Light (register O62). The row says six topics exist.
- G3. No way back from the glossary, which is at the end of a long page, and no index of articles beyond the chapters.
- G4. The light picture has no source (D11 asks for one before release).
- G5. Two articles of thirteen have no picture; whether that stands is not said.

### Drift: Science

- D1. The page is marked register 2 and IA §shared-tokens/depth-register-tokens gives Science `#040e1b`. A later rule
  makes `.atlas` transparent, so it shows the Atlas's register 1 ground.
- D2. The glossary calls the abyssal zone 4,000 to 6,000 m and the hadal zone below; the section and Home draw one band
  to 10,935 m; the Atlas index draws two.
- D3. Glossary entries carry internal notes: the OISST entry names another product's internal state, and the eDNA,
  hydrothermal vent, endemic and IUCN entries say where the term is used inside Bathys.
- D4. The glossary states a 1971 to 2000 baseline for heatwaves; register O30 is open and proposes 1982 to 2011. The
  Lens shows these sentences on every page.
- D5. "sample", "source to cite" and "(to verify)" stand on the page (PRD-005 rules them out).
- D6. BA-02's six pillars against the mock-up's six words; IA §surfaces/science calls them pillars and asks which
  holds. D5 settles that the BA-02 pillars come after V1.

### Challenges: Science

- C1. The word row looks like tabs and behaves like one link six times.
- C2. Chapter titles and article titles are both third-level headings, so the outline is flat. UXS-007 asks for a step.
- C3. Diagram text is 8 units in a 240-unit box: under 9px in the 260px column.
- C4. The glossary's terms are built by script after load. A browser may not outline or even scroll to a fragment that
  did not exist on load; the product prerenders them.
- C5. The letter index is single letters in a row, hard to press.
- C6. The four zone bands are links that all go to "Light, 101". A reader pressing "Abyss" learns about colour.

## UXS-010: Home and the Atlas index

### Gaps: Home and Atlas

- G1. Home's search field does not search: it goes to the Globe and its button says "Open the globe". To draw: what
  the field gives back (RFC-012 opens a dialog; the mock-up has no link between the two).
- G2. The ocean and depth filters do nothing; no filtered or empty view is drawn.
- G3. No source is named for "Changed in the data" or for "Continue": who chooses the four rows, and from what.
- G4. No late or missing figure, and no layout for Home with two figures or none when sea ice has no source (D19).
- G5. "Expeditions over time" and "Records" have no source (D19): the page without them is not drawn.

### Drift: Home and Atlas

- D1. The mock-up lists People (130) and Events (12 open) as kinds, and its head line names person. D6: neither has a
  catalogue. "Migrations" is listed beside kinds; IA says a journey is a place entry.
- D2. The "Places" pill is current and links to the index itself, not to the places catalogue; "People" links there
  too.
- D3. IA §surfaces/atlas says "kind tiles with counts"; the index has pills. The catalogues have the tiles.
- D4. IA §surfaces/home says Home's address is open and IA §entry-points says the root lands on the Globe; D2 and IA
  §url-structure give `/` to Home.
- D5. At 640px and below the mock-up hides every stamp under Home's figures, so no date and no source show. This
  breaks PA's evidence promise. UXS-010 keeps them.
- D6. At 640px and below the ocean today is moved above the headline by CSS order only, so the page's first heading
  comes after it for a screen reader and keyboard.
- D7. Home's "Vessel" label and "Vessel on station" pin use a word the Atlas replaced with research asset. The
  "Mid-Atlantic Ridge" chip opens the Lucky Strike page. Vessel and heatwave pins sit at sample positions.
- D8. The same figure looks different on two pages: Home sets it in the mono family at weight 200, Pulse in the display
  family at 300 (UXS-005). Home also rounds the anomaly to +0.6 where Pulse shows +0.61 (both marked sample).

### Challenges: Home and Atlas

- C1. The stamp under the view by depth is very likely invisible: the figure's only in-flow child is the caption, and
  the positioned bands with opaque grounds paint over it.
- C2. Each place in the view by depth gets two dots: the depth line's and the linked name's own.
- C3. The view by depth holds seven places in 720px and its scale is by hand. With the real catalogue it collides.
- C4. The globe on a phone is 260px and carries three always-on labels and a credit of several lines over its lower
  edge.
- C5. The Atlas index puts seven photographs, two filter rows and a view switch before the first place, and the filters
  act only on places, not on the journeys above them.
- C6. The index offers no way into species, ships or missions beyond a row of pills: its body is about places only.

## Proposed changes to IA §shared-tokens

- Add `--sheet-bg` `#0c1826` (the "More" sheet, the Lens note) or fold both into `--drawer-bg`; three near-identical
  grounds (`#071624`, `#0c1826`, `#071322`) serve one purpose.
- Add an "on accent" text colour: `--btn-ink` is `#03131c` and the Lens uses `#1a1206`; one value should do.
- Add `--label-ink` `#7fa2b2`, used by Home and Pulse.
- Add the fixed Atlas and Pulse page ground as a token, and state that it overrides the register on those pages.
- Add the four zone grounds, which Science, Home and the Atlas index draw in three different ways.
- `--bar-bg`: IA's `0.97` is right; note that it replaces the `0.92` earlier in the same stylesheet.

## Questions for the owner

1. With the Lens on, should a marked link or button still do its own job, with only the number opening the note?
2. On a phone, may the note fold to one line (the term) and open on press, so the page stays usable?
3. Should the Lens reach into the entry panel, the article and the Globe's card in V1? Without it the Lens says little
   about ships, wrecks and animals.
4. Do the five words Pressure to Life go from Science in V1, or do they lead to chapters?
5. Does Home's search field open search, or does it stay a door to the Globe?
6. On the Atlas index, is any kind current, or are the pills plain links?

## Not read or checked

- No page was opened in a browser; no screenshot, contrast tool or screen reader was used. Contrast figures were
  computed from the hex values of solid grounds only, not of gradients or washes.
- `catalog.js`, `gallery.js`, `tour.js` and `heroes.js` were searched, not read. The other pages were not read except
  for their `main` elements, so what the Lens marks on them was not traced.
- The notebook and open water flavours were not read.
- BA-02, BA-05, PA, TA, the ADRs and UXS-001, 004, 006 were not opened for this writing. RFC-012, RFC-013 and RFC-015
  were read in part.
