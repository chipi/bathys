# PRD-002 — Pulse

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §4, ADR-011, the mock-up (`web/mockup/pulse.html`, `event.html`)  
> **Audiences** · curious-non-specialist, diver, student-researcher, developer-data-user (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher, PA §audiences/developer-data-user)  
> **Promises** · the-ocean-today, evidence-on-every-claim, science-you-can-check (PA §promises/the-ocean-today, PA §promises/evidence-on-every-claim, PA §promises/science-you-can-check)  
> **Principles** · wonder-not-alarm, evidence-is-part-of-the-design, no-machine-made-claims (PA §principles/wonder-not-alarm, PA §principles/evidence-is-part-of-the-design, PA §principles/no-machine-made-claims)  
> **Why this is a PRD** · A person who hears that the sea is unusually warm can see for themselves how unusual, where, since when and on whose word.

Jonas has heard at breakfast that the Atlantic is "boiling". He opens Pulse. In the middle of the screen is the
planet, washed with colour where the sea surface is warmer or cooler than its long-term average. Around it stand four
numbers, each with its change since last week or against its average, and under each a date and a source. Below is a
short table of what is going on. One line reads: marine heatwave, Sargasso Sea, since 9 December, category 2,
detected.

## The problem

News about the ocean arrives as a single alarming sentence. It rarely says against what the number is measured, how
long it has lasted, whether anyone independent has confirmed it, or what happens when it turns out to be wrong. The
data that answers all four questions is public and is published for specialists. A reader is left to choose between
believing the sentence and ignoring it.

## The experience

Pulse is one calm page. Its title says what it is: the ocean now, set in its record since 1981.

At the top is the sea surface anomaly on a globe, with a legend in degrees and the average it is measured against
named beside it. A control moves the view from today to thirty days, a year or the whole record since 1981. The four
figures around the planet are the global mean anomaly, the share of the ocean in a marine heatwave, the number of
active bleaching alerts and the extent of Arctic sea ice. Each carries its own "as of" date, so a figure that is a day
older than its neighbour says so.

Under the planet is the table of events: what happened, where, since when, how severe and what its status is. The
kinds drawn are marine heatwaves, coral bleaching alerts and tropical cyclones. The status is one of three words.
**Confirmed** means an authority publishes the event itself. **Detected** means Bathys's own method found it in a
provider's data. **Retracted** means it was withdrawn, and the line stays in the table, marked. A place in the table
leads to that place in the Atlas.

A chart headed "This month in the ocean" follows, and then "How this is made", folded until asked for: what the page shows,
why it matters, how it was made with its thresholds in numbers, and how robust the data is, rated part by part with
the reason for each rating.

Jonas presses the heatwave. The event has a page of its own with its own address, so he can send it to someone. It
opens on the name, how many days it has run, its category and its status badge; then the day it began, its peak
anomaly, its area, and a plain sentence: detected by Bathys, not yet confirmed. The peak opens to the observation
behind it: product, version, day and the box of sea it was measured in. A chart shows the days, with the threshold it
had to cross drawn as a dashed line. "How it was detected" says what the method is and what it is not: not a forecast,
and not yet confirmed by an independent source. Beside this, a short history records when Bathys detected the event
and whether an authority has spoken since, and a corrections box says what has been changed, or that nothing has.
From here he goes to the Sargasso Sea, back to all open events, or to the event on the Globe, and at the foot he can
say that something is wrong.

On a phone, Pulse is the second button of the bottom bar. The Science Lens, the way from what is on screen to the
science behind it, is part of V1 and is not drawn yet.

## Why now

The promise that the ocean is alive on this site is kept or broken here. A catalogue and a globe are as true next
year as they are today; Pulse is the surface that shows the record is collected every day. It is also the surface
that shows Bathys's manner: a number with its date and its source, and a correction that stays on view.

## Success looks like

- A reader who arrives from a headline leaves knowing whether the event is confirmed, detected or retracted, and can
  say which average the number is measured against.
- A teacher sends an event's address to a class, and the class sees the same event with the same evidence.
- Someone who reads a retraction finds it where the original stood, with what changed.
- A diver planning a trip looks up a reef under a bleaching alert and reads how old the alert is.

## Out of scope

- News, incidents taken from text, spills and fisheries closures.
- Notifications, subscriptions, watchlists and any promise of timeliness. Pulse is not for safety decisions at sea.
- Forecasts and outlooks.
- A catalogue of past events in the Atlas. Events live on Pulse and on their own pages.
- Downloading the data behind a chart. Each source links to its provider.

## The sharpest threat

Pulse assumes that a reader reads "detected" as what it says: Bathys's method found this and nobody else has said so
yet. If readers take a Bathys detection as an official warning, one wrong detection, however plainly retracted, turns
the calm instrument panel into one more source of alarm, and every other number on the site is doubted with it.

## Open threads

- Which average the anomaly and the heatwave threshold are measured against. The mock-up draws two different periods;
  the question is with the science research (register O12).
- What the range control shows for thirty days, a year and the whole record.
- Whether "this month in the ocean" is the chart the mock-up draws or the strip of expeditions, new species, Red List
  changes, new protected areas and ship positions that BA-02 §4 names.
- Which storm and bleaching sources are cleared for display.
- How a report of an error is received (register O6).
- UXS-005 draws Pulse and the event page; RFC-001 covers the daily jobs and RFC-014 the sources.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-003](PRD-003-stories.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md) · [ADR-011](../adr/ADR-011-v1-scope.md)
