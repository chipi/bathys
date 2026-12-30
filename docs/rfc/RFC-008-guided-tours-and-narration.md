# RFC-008 — Guided tours: narrated episodes that drive the interface

> **Status** · Draft v0.7
> **TA anchor** · TA §components/web-app · TA §contracts/curated-files · TA §constraints/no-browser-storage · TA §constraints/own-origin-only · TA §constraints/no-machine-made-text · TA §constraints/rtl-from-day-one
> **Related** · BA-02 §5 (audio tours), BA-05 §8 (story player), PRD-003, ADR-002, ADR-013, ADR-004, ADR-012, RFC-007 (provenance manifests), IA §url-structure, the mock-up's Stories pages and Globe tour
> **Closes into** · ADR-NNN (pending): the episode and stage format and the player; ADR-NNN (pending): who writes and who voices the narration
> **Closing slice** · After V1
> **Why this is an RFC** · BA-02 fixes what a tour is; how episodes are stored, timed and played on a phone, how a listener resumes without browser storage, and whether the narration is a recorded voice are open.

**Guided tours are not in V1** (D18: "No guided tours in V1"). V1 ships no
tour, no narration, no voice and no transcript; its stories are the written
stories. What follows is the design as drafted, kept for the part after V1.

## The question

BA-02 §5 settles the idea: a tour is an ordered list of narrated
episodes, each with timed stages that act on the interface through
stable named hooks; a stage that finds no target does nothing; the
listener can pause, skip or take the controls. BA-05 names Orrery's
player as the model.

Orrery built it: two tours (21 and 31 episodes), 33 episodes tied to
screens, stages hand-timed against captions, one overlay that is a right
panel on desktop and a bottom sheet with a compact pill on phones, a
transcript index, captions turned on by accessibility signals, a cost
ledger for text-to-speech, and a tour position kept in a cookie. Its
scripts are drafted by a language model and voiced by text-to-speech,
labelled as such.

Bathys takes the concepts and changes three things. It may not store
anything in the browser (TA §constraints/no-browser-storage), so resume
cannot use a cookie. Its drafted scripts and translations are allowed
only as disclosed text that passed an independent scientific review, with no
claim taken from a model (ADR-002, ADR-018). And it is a mobile app later, so lock-screen controls,
background audio and offline playback matter from the start. The question
is the format, the player, and the production rules that satisfy all
three.

**What the mock-up showed when this was drafted.** The tour player comes out
of the mock-up and the V1 documents (D18). "Take the tour" on the Globe
started the Curator Tour: six episodes (the Thistlegorm, Lucky Strike, Gibraltar,
Cocos Island, the hammerhead corridor, the Challenger Deep), each a few
caption lines on a fixed clock, with one stage that turns the Globe and
opens that stop. The player had previous, play and next, a scrubber,
captions, a transcript in the player, a compact form and stop. There was no
recorded voice: a Voice button had the browser read the captions. The
position was in the address, and a shared address opened paused. The
Stories pages drew an index, one story with chapters, and a player under
the story that did not run.

## Use cases

- A first-time visitor presses "Take the tour" on the Globe, and the
  planet turns and opens six stops while captions say what they are.
- A diver on a phone listens to the Thistlegorm site story with the
  screen locked, and the next episode starts on its own.
- A reader opens a shared link that starts the Gibraltar outflow
  episode at 1:40.
- A deaf visitor follows the same episode with captions and the
  transcript.
- The owner adds a new episode in English; later the same episode
  ships in Serbian (Cyrillic) and the other locales.

## Goals

1. One format for episodes and tours that the web app and the mobile
   app both play.
2. Stages as data, not code, with a small action vocabulary for the
   ocean (the Globe, depth, layers, time).
3. A player that works one-handed on a phone and leaves the scene
   visible, with lock-screen controls.
4. Resume and sharing through the address, since nothing is stored in
   the browser.
5. Captions and transcripts for every episode, timed to the audio
   itself.
6. Every script and voice recorded with its authorship and provider
   (RFC-007), disclosed in the player and on the Colophon.

## Constraints

- **No browser storage** (TA §constraints/no-browser-storage): no
  cookie, no localStorage. Locked by the owner.
- **No claims from a model** (TA §constraints/no-machine-made-text):
  scripts may be drafted and translated, disclosed and reviewed by the
  owner (ADR-002); numbers come from data by code and every claim is
  backed by a record or a cited source.
- **Own origin only** (TA §constraints/own-origin-only): audio and
  captions are files served from Bathys's origin; text-to-speech runs
  at build time, never from the browser.
- **Right-to-left from day one** (TA §constraints/rtl-from-day-one): the
  player uses logical properties; Arabic captions read right to left.
- **Mobile first**: every control reachable with a thumb at 390 px.

## Proposed approach

### 1. Stories

A story is authored files in the web repository, reviewed by commit,
prerendered and served from Bathys's own origin with no route (ADR-013,
ADR-004); its fields and a collection's are in
TA §contracts/curated-files. A story's address is `/stories/{id}`
(IA §url-structure, proposed). A story and a tour are two things: the
story is read, the tour drives the Globe. What the player under a story
plays, and whether its position has an address, is open.

### 2. Episodes, tours and stages

An **episode** is one narrated piece, tied to a page or an Atlas object,
playable alone. Its files, named by a content hash so a change makes a
new file and an unchanged one is never regenerated:

- `script.md`: front matter (`id`, `locale`, `title`, `route`, `kind`:
  tour, site story, data story; `duration_target_sec`; `authorship`;
  `sources`) and a body of SSML;
- `audio.{hash}.m4a` (AAC, loudness-normalised to −16 LUFS) and a
  fallback `.mp3`;
- `captions.{hash}.vtt`: WebVTT, word-timed by forced alignment of the
  script against the rendered audio (Orrery estimated timings from file
  size; Bathys aligns);
- `transcript.{hash}.txt`;
- `stages.json`: the stages, timed against the captions.

A **tour** is an ordered list of episode ids with a title and a
summary. The mock-up draws one, *The Curator Tour* of Bathys; BA-02 also
names a habitats tour and a Cousteau tour. What TA §contracts/curated-files
holds of a tour (its episodes' highlight, title and caption lines) is
what the mock-up's data has; the files above are what this RFC adds.

A **stage** is `{ at, action, hook, params, note }`: `at` in seconds
from the start of the audio (decimals allowed), `hook` a name from the
page's `data-tour` attributes. The vocabulary:

| Action | What it does |
|---|---|
| `cue` | shows a short directive line ("Look at the warm band on the surface") |
| `flash` | pulses one hooked element |
| `scroll` | scrolls a hooked element into view |
| `open` | opens a place's card or panel on the Globe (`id`) |
| `fly` | moves the Globe camera (`lon`, `lat`, `alt`, `heading`, `seconds`) |
| `layer` | turns a Globe layer on or off |
| `dive` | goes below the surface to a depth, or back up |
| `time` | moves the time scrubber to a date |
| `navigate` | goes to another page, carrying the tour in the address |

When the listener seeks or resumes, every earlier stage of the episode
is applied in order, so the page is in the state the narration
describes; an episode counter stops a late stage from acting on the
next episode. A stage whose hook is missing does nothing (BA-02). A test
fails the build when a stage names a hook that no page declares, when
stages are out of order, or when a stage lies past the audio's end.

The drafted tour used `open` with a turn of the Globe and nothing
else. `navigate` has no drawing, and IA §url-structure carries a tour's
position on the Globe only, so whether a tour leaves the Globe is open.

### 3. The player

- **Desktop**: a 360 px panel at the bottom, at the inline end, beside
  the scene (IA §shell-regions), never covering the Globe's centre.
- **Phone**: a bottom sheet above the phone bar with the safe-area inset,
  at most about half the height, collapsing to a small bar (play, episode
  N of M) that leaves the planet in view.
- **Controls**: play and pause, previous and next episode, a scrubber,
  captions on or off, transcript, the small form, stop the tour; a speed
  control (0.75 to 1.5) is proposed and not drawn.
  While a tour drives the page, the page says so and offers "take the
  controls", which pauses the tour.
- **Lock screen and background**: the Media Session API carries title,
  artwork (the episode's place) and play, pause, next and previous, so
  the phone's lock screen and headphones control the tour; audio keeps
  playing with the screen locked. Orrery does not do this; Bathys does.
- **Captions** turn on by themselves when the system asks for reduced
  motion, more contrast or forced colours, when the device is muted, or
  on a slow connection; the listener can switch them off. Camera moves
  of `fly` and `dive` are cut, not animated, under reduced motion.
- **No autoplay**: a tour starts with a press. A shared link opens the
  player paused at its time, with one press to play.

### 4. Resume and sharing without storage

The player keeps its state in the address as it plays
(IA §url-structure): `/globe?tour=curator&ep=gibraltar&t=100`. A bookmark, a reload or a
shared link resumes there; nothing is written to the browser. The
mobile app may keep the position in its own app storage; that is the
app's, not the web's, and is a separate decision.

### 5. Who writes and who voices

- **Scripts**: drafted with a language model or written by a person, in
  English first, and passed by an independent scientific review (ADR-018; the
  owner's review is not required, D102); the authorship is recorded and shown
  (ADR-002): the player says "Script drafted with AI, independently
  reviewed". Where there is recorded audio, a text-to-speech voice
  reads the script, disclosed.
- **Voices**: a provider-neutral interface with a voices map per
  locale; the provider, voice and model are recorded per episode;
  a cost ledger with a soft and a hard monthly cap stops generation
  before an overrun.
- **Languages**: English first (D1); the other thirteen locales
  follow, Serbian in Cyrillic, translated
  through the owner's own translation service with the glossary as fixed
  terms and no paid translation (ADR-002, ADR-012). Voices follow the same rule: the owner's
  own or free providers first, no new spend without the owner's go.

### 6. Transcripts and provenance

Every episode has a transcript, shown in the player, with its sources and
its authorship. A transcript page of its own is not drawn and has no
address in IA §url-structure. The audio manifest (RFC-007) records per episode:
`id`, `locale`, `authorship` (written by, reviewed by), `provider`,
`voice`, `model`, the files and their hashes, `duration`, `chars`,
`generated_at`. The player's footer names the voice provider and the
script's author; the Colophon lists every episode.

### 7. Offline and the app

Hash-named files are cached for good. Downloading a tour before a dive
trip belongs with the app. Audio is AAC first
for iOS and Android, MP3 as the fallback.

## Alternatives considered

- **A narrated video per tour.** Set aside: a video cannot show live
  data, cannot be scrubbed into the real interface, and is a separate
  thing to keep current; stages drive the real pages.
- **Stages in code, as in Orrery.** Set aside: Orrery's 1,900-line
  TypeScript file of stages is hard to edit and cannot be read by the
  mobile app; stages as JSON next to the episode can.
- **Captions timed from file size, as in Orrery.** Set aside: the cues
  drift by seconds; forced alignment is cheap at build time and makes
  stage timing reliable.
- **A cookie for resume, as in Orrery.** Ruled out by the owner's lock
  on browser storage; the address does the same work and is shareable.
- **Scripts written only by a person.** Set aside: ADR-002 allows a
  script drafted with a language model, independently reviewed and
  disclosed.

## Trade-offs

- Forced alignment adds a build step and a tool per language.
- The address-based resume does not survive the visitor closing the tab
  without the address; that is the price of no storage.
- Lock-screen control and background audio need testing on real
  iPhones and Androids (BA-04 §21, OQ-56).
- A drafted script waits for its independent review before it ships.

## Open questions

1. Whether a tour ships a recorded voice, or captions that the reader's
   browser reads, as first drawn. A browser's voice may be a network service of
   the browser's maker, which would send the caption off Bathys's origin;
   not tested.
2. Which voice provider, and whether one voice per register (tour, site
   story, data story) as Orrery has personas.
3. Whether tour start, completion and drop-off are measured (RFC-009).
4. Where the "Take the tour" entry sits on a phone and on Home; the
   mock-up puts it at the top of the Globe.
5. Whether a tour may leave the Globe, and what address it then carries.
6. What the player under a story plays.

## Closing evidence

After V1, at the gate of the part that takes tours up: one
episode with script, captions, transcript and stages, and audio with
aligned captions if the tour has a voice; the build fails on a missing hook
and on an out-of-order stage; the episode plays on the owner's iPhone,
with the screen locked where there is audio, and resumes from a shared
link at its time; captions are on under reduced motion.

## How this closes

- ADR: the episode, stage and tour format, the player and the address
  resume.
- ADR: authorship and voices (translation and drafting are settled by
  ADR-002).

## Links

- BA-02 §5 (audio tours), BA-05 §8 (story player), PRD-003, ADR-002
- The mock-up: `web/mockup/stories-index.html`, `stories.html`,
  `tour.js`
- RFC-007 (provenance manifests)
- Orrery: PRD-016, RFC-019, ADR-075, `src/lib/audio-tour.ts`,
  `content/episodes/README.md`, `docs/guides/audio-pipeline-setup.md`

## Changelog

- v0.7 · 2026-12-31 · [ADR-031](../adr/ADR-031-ai-made-is-disclosed-once-on-the-colophon.md) removes from this plan
  the line a tour player was to show about its script: disclosure stands on the Colophon alone.
- v0.6 · 2026-12-25 · The release gate for a drafted script is the independent scientific review (D102, ADR-018).
- v0.5 · 2026-12-25 · References repointed: ADR-013 supersedes ADR-003 (D79).
- v0.4 · 2026-12-24 · Guided tours are not in V1 (D18): stated at the top, the closing slice set to after V1, and the mock-up's player described in the past.
- v0.3 · 2026-12-24 · Checked against the mock-up and PRD-003: what the mock-up shows written in; stories as files on the own origin and the tour's address on the Globe; drafted scripts no longer treated as ruled out; V1 in English; no offline download in V1; recorded voice, a tour leaving the Globe and the story player listed as open.
- v0.2 · 2026-12-24 · Open questions 1 and 2 answered by ADR-002 (the owner: machine translation through the owner's service and AI-drafted scripts are allowed; no new spend).
- v0.1 · 2026-12-24 · Drafted from the owner's request to bring Orrery's
  guided tours to Bathys, after a study of Orrery's tours.
