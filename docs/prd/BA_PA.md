# BA_PA — Product reference

> **Status** · v0.12 · 2027-01-01  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-01 Vision, BA-02 Project Concept, the owner's decisions of 2026-12-23 to 2026-12-25, ADR-002,
> the mock-up (`web/mockup/`)

PA holds what is true about the product across every PRD: who Bathys
serves, what it promises them, and how it decides when a choice is
hard. A PRD names its audiences, promises and principles by anchor
(for example `PA §promises/evidence-on-every-claim`) and links here
instead of restating them. When a PRD finds a new audience, promise or
principle, amend this document first.

Each item below is a heading. Its name is the last part of its anchor.

The first release is V1: what the mock-up shows, one release built in
three parts (owner, 2026-12-24; D20). It goes public in English (D1),
without guided tours (D18). Where this document names something the
mock-up does not show, it says so. D-numbers label the owner's answered
decisions, O-numbers the open questions.

## audiences

Four audiences, each real and each distinct (BA-01 "Who Bathys is
for"). None is primary for the site as a whole; each surface serves the
ones it is for. None needs an account.

### curious-non-specialist

Someone who watched a nature documentary and wanted to go deeper, who
dives for pleasure, or who met coral bleaching or deep-sea mining and
wanted the full picture. Bathys meets them at the globe and takes them
as far as they want to go. A twelve-year-old doing a school project is
inside this audience.

### diver

Recreational, technical and freediver. They want the science behind
the dive made beautiful: the physics of light, pressure, sound and gas,
and the wrecks, reefs and animals they dive among. Bathys is not a dive
planning tool and never says it is. BA-02 adds a decompression
simulator on published algorithms and the top 100 dive sites; the
mock-up shows neither, and both come after V1 (D4). The Lab, where the
simulator lives, returns with it; in V1 the two instruments on light and
pressure are part of Science (D44).

### student-researcher

Someone in marine biology or oceanography who wants a reference that is
rigorous and navigable. Every claim cited, every dataset sourced,
every algorithm traceable to primary literature. The Credits and
Library pages are a serious academic resource for them.

### developer-data-user

Someone who wants to know where the numbers come from (owner,
2026-12-23; the anchor keeps its earlier name). Bathys is not an API
hub: it lists each source, its licence, its credit line and a link to
the provider's own download. Charts and pages can be cited and shared;
raw data comes from the providers.

## promises

What Bathys commits to deliver to the person. Each opens with one
sentence a visitor can hold the site to.

### evidence-on-every-claim

**Every number, claim and picture on Bathys says where it comes from.**
A measurement opens to its dataset, product version, variable, time and
area, and says how old it is; curated text opens to its cited paper,
report or page; a picture carries its author, licence and source, and
an illustration says it is Bathys's own. (BA-01 "Every story has its
evidence"; BA-06 §1.)

### only-sourced-entries

**An Atlas entry is on the site only when every fact in it has a
source.** One source of any kind is enough, Wikipedia included, and a
primary source is preferred where one exists (D11). A fact without a
source stops the site from being built: the entry is not dropped, it is
given its source. Nothing is published with a "to verify" mark. The
mock-up's "to verify" and "sample" marks belong to the mock-up. A figure,
layer or chart with no real source yet is absent until it has one, and
never stands in with sample data (D19).

### a-way-down

**You can start with the whole planet and go below the surface.** The
descent runs from the globe into the seafloor and the water, from one
connected system down to one place, and every other surface is
reachable from the globe. (BA-01 "The globe is the entry point" and
"Built in three dimensions"; BA-02 §3.)

### the-ocean-today

**You can see what the ocean is doing now, against its record since
2020, with the date on every number.** The longer record comes after V1
(D93). A single event is a moment in a
long story, not an isolated alarm, and each event says whether it is
confirmed, detected or retracted. Each block of data also carries its date and says
where it is unavailable (D35; the mock-up does not draw this), and
a heatwave figure names the baseline it is measured against (D37). (BA-01
"The ocean is changing"; BA-02 §4.)

### science-you-can-check

**What Bathys calculates, you can check, and what it gets wrong, you can
see corrected.** A method is stated with its thresholds, and a
correction or retraction of an event stays visible. No page says when
it was checked, and an Atlas entry carries no list of corrections on the page;
the history is in the public repository (D42). V1 has no way to report an
error from a page (D9). A decompression calculation runs published
algorithms and appears only once its engine is validated, after V1, when
the Lab returns (D4, D44). (BA-01 "Science is primary"; BA-06 §1; the
mock-up's Science and event pages.)

### exploration-has-people

**Behind the exploration you can find who did it, with what, from many
countries.** The history of going underwater is told through the people,
vessels, instruments, missions and organizations that made it possible.
People are named inside entries and articles; V1 has no catalogue of them
(D6). Ocean science is not anonymous. (BA-01 "Exploration is human" and "The
ocean is global"; BA-02 §5.)

### open-data-with-terms

**For every dataset you can see its provider, its licence, its credit
and where to get it.** Bathys shows where every number comes from
(owner, 2026-12-23; the anchor keeps its earlier name) and
offers no public API and no dataset downloads; a page receives a provider's values only where that dataset's terms
allow it (D95).
The routes its own pages read are limited by design and are not offered
to others (D13): they cannot be made private, so what they limit is how
much anyone gets and how fast. A source whose terms are not read or do
not allow showing it is not shown, and what it would have fed is absent
until then (D19). (BA-01 "The person who wants to know where the numbers come
from"; BA-04 §16.)

### open-to-everyone

**Everything on Bathys is open without an account, and nothing is stored
in your browser.** There are no sign-ins, no paid tiers, no private
workspaces, no cookies and no notifications. The words a visitor types into
search are never sent anywhere (D50). The one thing the browser keeps is how far
the open tab is scrolled, and it forgets that when the tab closes (D141). A reader who asks not to be counted has
that one choice kept too, until they take it back, and while it is kept no fault report is sent either (D190, D238;
ADR-023). (BA-02 §1, §11; owner,
2026-12-23, 2026-12-24 and 2026-12-26; TA §constraints/no-browser-storage.)

### drafting-is-disclosed

**Bathys says that it is made with AI, once, on the Colophon.** No other
page carries a line about how its text was drafted or reviewed. Drafted prose
passes an independent scientific review before it ships, as an internal check,
and every such text records how it was made and with what. Claims and numbers about the ocean are never taken
from a model. (ADR-002, ADR-018, ADR-032.)

### in-your-language

**Bathys reads in English first, and in thirteen more languages once it
is stable:** Spanish, French, German, Brazilian Portuguese, Italian,
Dutch, Serbian in Cyrillic, Simplified Chinese, Japanese, Korean, Hindi,
Arabic and Russian, with Arabic right to left. English is the source, and
V1 is public in English (BA-04 §12; D1). V1 has no language button; it
appears when the first translated language goes live (D26). Stable means
one month public with no change beyond corrections, and each other language
has its own addresses under `/{locale}/`, English staying unprefixed (D52).
Names are translated where an established one exists; the scientific name
always stands beside an animal's, and ship and expedition names are never
translated. A language may go public before someone who reads it has
checked it, and then says so on each page (D53).

### works-for-everyone

**Bathys works on your phone, and you can use it without seeing colour,
using a mouse or enduring motion.** It works on every current phone and
browser, mobile first, and meets WCAG 2.1 AA contrast, keyboard use,
screen readers, reduced motion and colour never alone. A visitor without
WebGL 2.0 still gets every surface in a 2D form. (Owner, 2026-12-23;
BA-04 §10; BA-05 §9, §10.)

## principles

How decisions are made when they are hard. Each is a tie-breaker, not
a slogan.

### science-is-primary

Beauty is the delivery mechanism for rigour, never a substitute for
it. No chart exists as decoration. When beauty and accuracy pull
apart, accuracy wins. (BA-01 "Science is primary"; BA-05 §1.2.)

### evidence-is-part-of-the-design

Evidence is designed in with the same care as the illustrations: the
drawer, the freshness stamp, the method block. A number without a
stamp is a bug. (BA-05 §1.2, §8.)

### curated-not-bulk

A large open source is a pool to pick from, not a feed to load whole.
Bathys starts with the most prominent items and widens over time (owner,
2026-12-24). Species are curated cards: one for each species an article,
place or story names, written and reviewed, with no bulk cards. One
exception is named: NOAA Ocean Exploration's ocean facts and lessons are
taken whole (owner, 2026-12-24).

### wonder-not-alarm

Bathys informs through wonder, not advocacy and not alarm. Pulse is a
calm instrument panel, not a news feed and not an alerting service;
it sends no notifications and makes no promise of timeliness. The
30x30 progress bar is a fact, not a call to action. (BA-01; BA-02 §11;
BA-05 §6.3.)

### rights-are-never-assumed

Open access to read is not permission to redistribute. A rights
statement that is missing is "rights to verify", never open. A picture,
model or record licensed for non-commercial use is shown, marked with its
licence and recorded, so that all of them can be removed in one pass if
Bathys ever takes money (D16). Videos under a non-commercial licence, and
pictures whose licence forbids derivatives, are shown like any other: a
crop for layout is treated as display (D48). (BA-06 §1, §4.2; BA-04 §9.)

### no-machine-made-claims

Numbers come from data by code, and every claim about the ocean is
backed by a record or a cited source. No claim, entity, event or number
is extracted from text by a model. Translation and drafted prose are
allowed, reviewed and disclosed. (ADR-002; BA-04 §15, §17.)

### depth-is-literal

The interface shifts register as content goes deeper, so a reader
feels where they are. The shift is a descent, not a page change.
(BA-01 "Depth changes everything"; BA-05 §1.2, §4.4.)

### honest-about-limits

Bathys says what it is not: not dive planning software, not an
encyclopaedia, not an academic journal, not news. It marks
preliminary data as preliminary and estimated seafloor as estimated. A
control with nothing to draw at a place or a depth says so, a layer with
no source at all is absent (D19), and neither shows a stand-in. (BA-02 §11; BA-04 §14.3.1; BA-05 §5.3; the mock-up's Globe.)

## Changelog

- v0.12 · 2027-01-01 · No reader page says that data is late: a block carries its date (owner).
- v0.11 · 2026-12-31 · §promises/drafting-is-disclosed: said once, on the Colophon; reviews are internal. No page
  says when it was checked.
- v0.10 · 2026-12-28 · §promises/open-to-everyone: the one choice stops fault reports too (D238; ADR-023).
- v0.9 · 2026-12-27 · §promises/open-to-everyone: the opt-out flag of the visit counter (D190; ADR-021).
- v0.8 · 2026-12-26 · §promises/open-to-everyone says what the one stored thing is: the open tab's scroll position
  (D141).
- v0.7 · 2026-12-25 · Drafted prose passes an independent scientific review before it ships; the owner's review of each
  piece is not required (D102, ADR-018). No downloads and no public API; values reach a page only where a
  dataset's terms allow it (D95).
- v0.6 · 2026-12-25 · The record in V1 starts in 2020 (D93).
- v0.5 · 2026-12-25 · The Lab after V1, its instruments in Science (D44); the state of each data block (D35) and the
  named baseline (D37); the checked date on an entry and no list of corrections (D42); search words never sent (D50);
  no language button, addresses by language, names and the unreviewed notice (D26, D52, D53); videos and no-derivative
  pictures shown (D48). Anchors unchanged.
- v0.4 · 2026-12-25 · Brought to the owner's decisions: English first (D1); the simulator after V1 (D4); people without
  a catalogue (D6); no error report (D9); one source of any kind, primary preferred, and nothing dropped (D11); the
  routes limited by design and not offered to others (D13); non-commercial material shown, marked and recorded (D16);
  no guided tours (D18); unsourced things absent (D19); one release in three parts (D20). Anchors unchanged.
- v0.3 · 2026-12-24 · Owner decisions written in: only sourced entries, curated not bulk, species as curated cards,
  fourteen languages, drafted and translated text disclosed (ADR-002), V1 is what the mock-up shows. New promises
  only-sourced-entries, open-to-everyone, drafting-is-disclosed and in-your-language; new principle curated-not-bulk;
  every promise opens with one checkable sentence; no-machine-made-claims brought into line with ADR-002.
- v0.2 · 2026-12-23 · Owner decision: Bathys is not an API hub. The fourth audience and the open-data promise are reworded.
- v0.1 · 2026-12-23 · Created from BA-01 and BA-02. Audiences,
  promises and principles are drafted from the concept package; no PRD
  exists yet to test them against.
