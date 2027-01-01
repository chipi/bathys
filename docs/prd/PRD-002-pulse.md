# PRD-002 — Pulse

> **Status** · Draft v0.9 · 2027-01-01  
> **Sources** · BA-02 §4, ADR-011, the owner's decisions D5, D6, D9, D19, D33 to D37, D93, D94, the mock-up
> (`web/mockup/pulse.html`, `event.html`), the [heatwave baseline research](../research/2026-12-25-heatwave-baselines.md)  
> **Audiences** · curious-non-specialist, diver, student-researcher, developer-data-user (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher, PA §audiences/developer-data-user)  
> **Promises** · the-ocean-today, evidence-on-every-claim, science-you-can-check (PA §promises/the-ocean-today, PA §promises/evidence-on-every-claim, PA §promises/science-you-can-check)  
> **Principles** · wonder-not-alarm, evidence-is-part-of-the-design, no-machine-made-claims (PA §principles/wonder-not-alarm, PA §principles/evidence-is-part-of-the-design, PA §principles/no-machine-made-claims)  
> **Why this is a PRD** · A person who hears that the sea is unusually warm can see for themselves how unusual, where, since when and on whose word.

Jonas has heard at breakfast that the Atlantic is "boiling". He opens Pulse. In the middle of the screen is the
planet, washed with colour where the sea surface is warmer or cooler than its long-term average. Beside it stand a few
numbers, each with its change since last week or against its average, and under each a date and a source. Below is a
short table of what is going on. One line reads: marine heatwave, Sargasso Sea, since 9 December, category 2,
detected.

## The problem

News about the ocean arrives as a single alarming sentence. It rarely says against what the number is measured, how
long it has lasted, whether anyone independent has confirmed it, or what happens when it turns out to be wrong. The
data that answers all four questions is public and is published for specialists. A reader is left to choose between
believing the sentence and ignoring it.

## The experience

Pulse is one calm page. It shows the ocean now, set beside every year since 1982.

At the top is a map of the day's marine heatwaves over the sea floor, each in its own shape and strength, under a
headline made from the day's numbers. A display beside it answers one question at a time: how strong, in which season,
at which latitude, in which ocean, and how El Niño stands. Below, every year since 1982 is a line of its own with this
year's marked, and then come El Niño's year sea by sea and under the surface, the day's strong heatwaves as they grew, where they are, and
one chart to look closer with. The two figures at the heart of the page are the global mean anomaly and the share of
the ocean in a marine heatwave. A figure stands only when its source is real and its terms are read; until then it is
absent, with no empty box and no sample number. Each carries its own "as of" date, so a figure that is a day older
than its neighbour says so, and data that cannot be had says so. No page says that
data is late: the date says how old a figure is.

A heatwave is water unusually warm compared with what was usual for that place at that time of year, and "usual" has
to be worked out from some span of past years, called the baseline. Jonas can choose which: 1982 to 2011, or the later
1991 to 2020. The choice is on Pulse and on each event's page. The sea has warmed, so the same day can count as more
of a heatwave against the earlier years than against the later ones, and every figure says which years it was measured
against. What Jonas can compare a day with and what he can look back over are not the same: the baselines say how
unusual a day is, while the events Pulse shows start in 2020. It cannot say that a heatwave is the longest or the
strongest ever, only what has happened since 2020, and one that was already running when 2020 began has no true start
to show. The coloured map is a different thing: it shows each place against 1971 to 2000, the period its provider
uses, and says so.

Under the planet is the table of events: what happened, where, since when, how severe and what its status is. The
kinds drawn are marine heatwaves, coral bleaching alerts and tropical cyclones; heatwaves are Bathys's own
detection, and the other two appear as their sources are cleared. The status is one of three words.
**Confirmed** means an authority publishes the event itself. **Detected** means Bathys's own method found it in a
provider's data. **Retracted** means it was withdrawn, and the line stays in the table, marked. A place in the table
leads to that place in the Atlas.

A strip headed "This month in the ocean" follows: expeditions now at sea and their latest dives, species newly
described, changes to the Red List, new or changed protected areas, and where the research ships are. Those, with
Coral Reef Watch's bleaching alerts above, are its six sources, and each line joins the page when its source's terms
are read. Then comes "How this is made", folded until asked for: what the page
shows, why it matters, how it was made with its thresholds in numbers, and how robust the data is, rated part by part with
the reason for each rating.

Jonas presses the heatwave. The event has a page of its own with its own address, so he can send it to someone, and
the link arrives with a picture of that event. It
opens on the name, how many days it has run, its category and its status badge; then the day it began, its peak
anomaly, its area, and a plain sentence: detected by Bathys, not yet confirmed. The peak opens to the observation
behind it: product, version, day and the box of sea it was measured in, and there, not beside the headline number, the
provider's own estimate of its error. A chart shows the days, with the threshold it
had to cross drawn as a dashed line. "How it was detected" says what the method is and what it is not: not a forecast,
and not yet confirmed by an independent source. Beside this, a short history records when Bathys detected the event
and whether an authority has spoken since, and a corrections box says what has been changed, or that nothing has.
From here he goes to the Sargasso Sea, back to all open events, or to the event on the Globe.

On a phone, Pulse is the second button of the bottom bar. With the Science Lens on, words such as heatwave or anomaly
are marked, and a note says what each means and leads to the science article that explains it.

Heat is one thing the sea tells by the day, and ice is another. A switch at the top of the page turns Pulse to the
sea ice of the Arctic and of Antarctica: the ice of the newest day in white over the sea floor, and in soft violet the
water where there is usually ice on that date and now there is none. Under it stand the day's extent against its
usual, every year since 1979 as a line, the smallest ice of each summer, and six seas through the year. The page says
"less than on any 29 December on record" on the days when that is so, and something else on the others. Antarctica's
ice held or grew for decades before it fell, so the page never tells its story decade by decade. The view has its own
address, so a class can be sent straight to it.

A third view is the reefs. A diver who has swum over one of them asks how it is, and the page answers with the one
thing a satellite can say: how long the water there has stayed too warm. A map of the day's heat with our reefs on
it, a sea anemone with a tentacle for each, and a thread for each reef since 1986 that swells in the bad years. It is
heat and not bleaching, and the page says so; what the corals did is seen under water. Each reef's line leads to its
page.

Some changes are too slow for a day or a year to show. A fourth view cuts the sea open, from the surface to the floor,
first around the world along the way of the deep water, then through each ocean, along the Equator, or along any line
a reader draws. The colour is oxygen, temperature, salt, the change since the 1950s, or the newest month against its
usual. Under it stand the heat in the sea, its level, its acidity and its oxygen over the years, and the map of where
there is too little to breathe. Every cut has an address. The four records can be explored: a finger reads one moment
in all of them, the years shown can be narrowed, and each opens to its finest measurements with a few figures and
what lies behind them.

## Why now

The promise that the ocean is alive on this site is kept or broken here. A catalogue and a globe are as true next
year as they are today; Pulse is the surface that shows the record is collected every day. It is also the surface
that shows Bathys's manner: a number with its date and its source, and a correction that stays on view.

## Success looks like

- A reader who arrives from a headline leaves knowing whether the event is confirmed, detected or retracted, and can
  say which average the number is measured against.
- A teacher sends an event's address to a class, and the class sees the same event with the same evidence.
- Someone who reads a retraction finds it where the original stood, with what changed.
- A diver planning a trip looks up a reef under an event and reads how old it is.

## Out of scope

- News, incidents taken from text, spills and fisheries closures.
- Notifications, subscriptions, watchlists and any promise of timeliness. Pulse is not for safety decisions at sea.
- Forecasts and outlooks.
- A catalogue of past events in the Atlas. Events live on Pulse and on their own pages.
- Downloading the data behind a chart. Each source links to its provider.
- A way to report an error from the page. It is not in V1.
- A figure or a kind of event without a cleared source.

## The sharpest threat

Pulse assumes that a reader reads "detected" as what it says: Bathys's method found this and nobody else has said so
yet. If readers take a Bathys detection as an official warning, one wrong detection, however plainly retracted, turns
the calm instrument panel into one more source of alarm, and every other number on the site is doubted with it. While
storms and alerts wait for their sources, most of what Pulse lists may be Bathys's own detection, which makes this
the threat that matters most.

## Open threads

- The strip, the state marks and the baseline switch are drawn in the mock-up; an event's share picture is not.
- The page opens on 1982-2011 (D59).
- An event's share picture and preview tags are made by Bathys's own extension, since the platform cannot (D79,
  [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)); none of it is built.
- The reading of the terms for the bleaching, storm and sea ice sources; RFC-014 records where each stands.
- The page with two figures is drawn; with three it is not.
- UXS-018 is the visual contract of the sea ice view. Its source is shown with the citation the
  provider asks (RFC-014).
- UXS-019 is the visual contract of the reefs view.
- UXS-020 is the visual contract of the view of slow changes. Three of its records name no licence, so each is shown
  only once its terms are accepted (RFC-014).
- UXS-005 is the visual contract of Pulse and the event page; RFC-001 covers the daily jobs and RFC-014 the sources.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-003](PRD-003-stories.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md) · [ADR-011](../adr/ADR-011-v1-scope.md)

## Changelog

- v0.9 · 2027-01-01 · A figure carries its date and no word about lateness (owner).
- v0.8 · 2026-12-30 · Three views beside the heat, sea ice, reefs and slow changes, with a switch and an address for
  each. El Niño's year also shows what is under the surface along the Equator.
- v0.7 · 2026-12-30 · Pulse as redrawn: the map of the day's heatwaves, the display, every year since 1982. Events
  still start in 2020.
- v0.6 · 2026-12-25 · Pulse looks back to 2020 (D93); heatwaves stay, detected from 2020 against the two baselines, and
  what that cannot say (D94, read by the coordinating session as the baseline years being read once; not confirmed by
  the owner).
- v0.5 · 2026-12-25 · Consolidation (D60): "science article" replaces "chapter".
- v0.4 · 2026-12-25 · The open thread on the share picture says who makes it (D79).
- v0.3 · 2026-12-25 · The whole record at release (D31); a share picture for an event's link (D33); the six-source
  strip (D34); the state of every data block (D35); the error estimate in the evidence only (D36); a reader's choice of
  heatwave baseline (D37); open threads replaced.
- v0.2 · 2026-12-25 · No report link (D9); figures and event kinds without a cleared source are absent, and what Pulse
  is with fewer of them (D19); the Science Lens as drawn (D5); events keep no catalogue (D6); open threads carry the
  register's numbers.
- v0.1 · 2026-12-24 · Created.
