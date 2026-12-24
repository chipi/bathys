# RFC-008 — Guided tours: narrated episodes that drive the interface

> **Status** · Draft v0.1
> **TA anchor** · TA §components/web-app · TA §constraints/no-browser-storage · TA §constraints/no-machine-made-text · TA §constraints/rtl-from-day-one
> **Related** · BA-02 §5 (audio tours), BA-05 §8 (story player), RFC-007 (provenance manifests), the mockup's Stories and Globe pages
> **Closes into** · ADR-NNN (pending): the episode and stage format and the player; ADR-NNN (pending): who writes and who voices the narration
> **Closing slice** · The first slice that ships a narrated episode (provisional)
> **Why this is an RFC** · BA-02 fixes what a tour is; how episodes are stored, timed and played on a phone, how a listener resumes without browser storage, and who writes and voices the narration are open, and the last one collides with a locked constraint.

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
cannot use a cookie. It has a locked constraint against machine-made
text (TA §constraints/no-machine-made-text), so machine-drafted scripts
and machine translation need a decision. And it is a mobile app later,
so lock-screen controls, background audio and offline playback matter
from the start. The question is the format, the player, and the
production rules that satisfy all three.

## Use cases

- A first-time visitor presses "Take the tour" on Home and is walked
  through the Globe, Pulse, a place and a story in about ten minutes.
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
- **No machine-made text** (TA §constraints/no-machine-made-text): no
  machine summaries or translations. Locked; a change needs an ADR.
- **Own origin only** (TA §constraints/own-origin-only): audio and
  captions are files served from Bathys's origin; text-to-speech runs
  at build time, never from the browser.
- **Right-to-left from day one** (TA §constraints/rtl-from-day-one): the
  player uses logical properties; Arabic captions read right to left.
- **Mobile first**: every control reachable with a thumb at 390 px.

## Proposed approach

### 1. Episodes, tours and stages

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
summary. Candidate tours from BA-02: *The Curator Tour* of Bathys, a
habitats tour, a Cousteau tour.

A **stage** is `{ at, action, hook, params, note }`: `at` in seconds
from the start of the audio (decimals allowed), `hook` a name from the
page's `data-tour` attributes. The vocabulary:

| Action | What it does |
|---|---|
| `cue` | shows a short directive line ("Look at the warm band on the surface") |
| `flash` | pulses one hooked element |
| `scroll` | scrolls a hooked element into view |
| `open` | opens an Atlas entry in its side panel (`id`) |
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

### 2. The player

- **Desktop**: a 360 px panel at the inline end of the page, beside the
  scene, never covering the Globe's centre.
- **Phone**: a bottom sheet (about 60 % of the height, expandable),
  collapsing to a pill (title, play, episode N of M, time) that sits
  above the tab bar with the safe-area inset.
- **Controls**: play and pause, previous and next episode, a scrubber,
  speed (0.75 to 1.5), captions on or off, transcript, stop the tour.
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

### 3. Resume and sharing without storage

The player keeps its state in the address as it plays:
`?tour=curator&ep=gibraltar-outflow&t=100`. A bookmark, a reload or a
shared link resumes there; nothing is written to the browser. The
mobile app may keep the position in its own app storage; that is the
app's, not the web's, and is a separate decision.

### 4. Who writes and who voices

- **Scripts**: written by a person (the owner or a named contributor),
  in English first. A text-to-speech voice reads the person's script;
  a synthetic voice is not machine-made text, and is disclosed.
- **Voices**: a provider-neutral interface with a voices map per
  locale; the provider, voice and model are recorded per episode;
  a cost ledger with a soft and a hard monthly cap stops generation
  before an overrun.
- **Languages**: English only until the site is stable (BA-04 §12), then
  the fourteen locales, Serbian in Cyrillic. Whether scripts are
  translated by the owner's translation service, with the glossary as
  fixed terms and a reader's review, is open question 1: it needs the
  owner's decision against the no-machine-made-text constraint.

### 5. Transcripts and provenance

Every episode has a transcript page under Stories, with its sources
and its authorship. The audio manifest (RFC-007) records per episode:
`id`, `locale`, `authorship` (written by, reviewed by), `provider`,
`voice`, `model`, the files and their hashes, `duration`, `chars`,
`generated_at`. The player's footer names the voice provider and the
script's author; the Colophon lists every episode.

### 6. Offline and the app

Hash-named files are cached for good by the service worker and the
app; a tour can be downloaded before a dive trip. Audio is AAC first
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
- **Machine-drafted scripts, disclosed, as in Orrery.** Ruled out unless
  the owner changes the no-machine-made-text constraint by ADR.

## Trade-offs

- Forced alignment adds a build step and a tool per language.
- The address-based resume does not survive the visitor closing the tab
  without the address; that is the price of no storage.
- Lock-screen control and background audio need testing on real
  iPhones and Androids (BA-04 §21, OQ-56).
- Person-written scripts are slower to produce than drafted ones.

## Open questions

1. Translation of scripts and captions: the owner's local translation
   service with the glossary and a reader's review, which needs an ADR
   that changes the no-machine-made-text constraint for translation, or
   human translators.
2. Whether a language model may draft a script that a person then
   rewrites (as Orrery's "human-edited draft"), and how that is disclosed.
3. Which voice provider, and whether one voice per register (tour, site
   story, data story) as Orrery has personas.
4. Whether tour start, completion and drop-off are measured (the
   analytics RFC).
5. Where the "Take the tour" entry sits on a phone, where the tab bar is
   already full.

## Closing evidence

At the gate of the first slice that ships a narrated episode: one
episode with script, audio, aligned captions, transcript and stages;
the build fails on a missing hook and on an out-of-order stage; the
episode plays on the owner's iPhone with the screen locked and resumes
from a shared link at its time; captions turn on under reduced motion.

## How this closes

- ADR: the episode, stage and tour format, the player and the address
  resume.
- ADR: authorship and voices, including the owner's decision on
  translation and drafted scripts (open questions 1 and 2), which may
  supersede part of TA §constraints/no-machine-made-text.

## Links

- BA-02 §5 (audio tours), BA-05 §8 (story player)
- RFC-007 (provenance manifests)
- Orrery: PRD-016, RFC-019, ADR-075, `src/lib/audio-tour.ts`,
  `content/episodes/README.md`, `docs/guides/audio-pipeline-setup.md`

## Changelog

- v0.1 · 2026-12-24 · Drafted from the owner's request to bring Orrery's
  guided tours to Bathys, after a study of Orrery's tours.
