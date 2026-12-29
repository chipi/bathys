# Plate charts

## Why this exists

Some facts about the sea are not maps: how a temperature has changed over forty years, how deep a seal dives, what
a trench looks like in a cut. These are drawn as charts in the same language as the [map plates](map-plates.md), so
that a chart and a map can sit on one page and look like work of one hand. This recipe fixes the three kinds in use:
the time series, the depth diagram and the section.

Like a map plate, each is drawn from a spec by a tool that is kept outside this repository.

## Quick reference

| Question | Answer |
|---|---|
| Ground, type, frame, title block | Exactly as a map plate: paper `#f5f0e4`, serif title, small red kicker, plain double frame, ticks and labels in the margin |
| Water | The plate's depth tints, by depth |
| Rock and sea floor | Warm paper-brown, shaded darker with depth, stippled, with fine lines that follow its surface |
| The subject | One red, `#c2452d` |
| Everything else | Sea blues and inks, the land's brown, grey for notes |
| Data | Named in the note with product, period and how it was worked out |
| Never | An unsourced figure; a chart whose scale is hidden; a second accent colour |

## Time series

**Year by year.** The months run along the bottom, January to December; the measure runs up the side. Each decade
is one band that holds every year of that decade, pale for the oldest and deeper for the newest, with a firmer line
through its middle. The few years the chart is about are drawn one by one over the bands: the latest in red, others
in brown, each named at its right-hand end. A legend under the chart names the decades.

**A long record.** The years run along the bottom. The measure is drawn as a filled area from its zero line: warm
steps above, cool below, and a darker red above a stated threshold. A fine dark line traces the top. Peaks are
named with their month and year, in bold serif, only where the value passes a stated mark; the note says what the
mark is.

Rules for both:

- The axis starts and ends where the data needs it and is labelled with its unit at each tick.
- A series worked out by Bathys says so in the note: from which product, which days, which area, weighted how.
- A record that is not consistent over its whole length is not drawn as one series. A sea-ice field whose source
  changed between decades is an example: it may be drawn within one year, not across forty.
- The text above the chart says what the reader will see, and claims nothing the chart does not show.

## Depth diagram

A tall column of water, banded in the plate's depth tints, with a line and a figure at each band's edge. Things are
placed at their depths with a short leader to a name in bold serif and one line of fact in small grey sans. Labels
alternate left and right so that none touches another.

- Three marks: a filled dot for an animal, an open ring for people and their craft, a diamond for a place on the sea
  floor. A key under the diagram names them. The deepest thing takes the red.
- When shallow things would crowd, the diagram has two columns: the first kilometre, and the whole way down, each
  to scale in itself, with the note saying that the two differ.
- Every figure is the one its Atlas entry gives. A range is drawn at its deeper end, or at its middle for a place,
  and the note says so.

## Section

A cut through the sea and its floor along a line.

1. **The water** is banded in fine steps of depth, with a soft line every 500 m and a firmer one every 1,000 m, a
   firm line at sea level and two fine swell lines under it. Above sea level, a pale sky.
2. **The floor** is the measured profile. It is filled with rock that darkens downward, stippled, and carries fine
   lines that follow its surface and smooth out with depth, like an engraving. Its top edge is a firm dark line with
   a light line under it.
3. **The ends** are marked A and B in red rings, with their compass points.
4. **The plan.** A small map plate, set in an empty part of the rock or sky, shows where the cut runs: the line in
   red, A and B on it. The plan reaches far enough past both ends that the letters sit wholly inside it, with room
   round them.
5. **True scale.** Under the section, a strip shows the same cut with no stretching, and says how many times the
   heights are stretched above.
6. **Labels.** A summit is named above it with a short leader; a body of rock is named inside it in spaced capitals;
   the zones of light are named at the side in italic. A thing that goes down (a dive, a line) is the red: a dotted
   line with ticks at its sourced moments.
7. **Scale objects** (a mountain's height measured down from the surface) are dotted lines with a plain sentence.

Rules:

- The profile is the data's, from a named grid. Where the grid smooths a summit or a narrow trench, the note says
  so, and a figure from a direct measurement is given beside the grid's.
- The vertical stretch is always stated, and the true-scale strip is never left out.
- Names of plates, platforms and zones are used only as the Atlas or a science article uses them.

## Make a chart or a section

1. **Gather what the writer supplies:** the chart's point in one sentence; every figure with its source; the title,
   the lines above, the note below, the caption and the text alternative (`alt`). For a series, the values and the
   script that worked them out, kept together with its output. For a section, the line of the cut, and as for a map
   the places it marks and every place withheld, each named, with a section that marks no point asked for it
   (`region_only`).
2. **Write them into the spec.** Specs, their values and scripts are kept with the tool's working files, outside this
   repository and outside the content folder.
3. **Draw it.** The tool gives back the picture, served and lossless, and its record, with `alt` and `caption`. A
   section is a map as well: its record has `map`, `marks` and, where it marks no point, `region_only`. A time series
   or a depth diagram is no map and has none of the three. A refusal or a failed check is put right in the spec.
4. **Look at it** at full size and at 390 px wide, and draw again until nothing collides or is cut off.
5. **Have it read** by someone who did not make it: every figure, name and sentence against its source, a series
   computed again, and on a section [what only a person can see](map-plates.md#what-only-a-person-can-see). The reader
   writes `{research}/YYYY-MM-DD-plates-<id>-review.md` and edits nothing.
6. **Place it.** Store and record it as a plate is ([put it on an entry](map-plates.md#put-it-on-an-entry)), then
   `make pictures-sizes`, `make content-check`, commit in each clone and `make content-push`. A section of a mission
   or a place is named on the entry as a map is. A time series or a depth diagram is named in no entry's `maps`. Its record has
   `chart: true`, so that the page links it at full size and Credits lists it under Bathys charts. A science article
   shows it as a figure; a story as a chapter's `figure` (`picture`, `alt`, `caption`).

## Verification

- One red thing.
- Every axis labelled with units; every stretch stated; every worked-out series described in the note.
- No label touches another; nothing is cut off by a frame or an inset.
- On a section: A and B wholly inside the plan; the true-scale strip present.
- The text above claims no more than the chart shows.

## Troubleshooting

| What is seen | What to do |
|---|---|
| Forty years of lines blur together | Draw decades as bands and only the years that matter as lines |
| A section looks like a school diagram | Add the engraved lines, the shading of the rock, the banded water, the plan and the true-scale strip |
| Shallow things pile up on a depth diagram | Split it into two columns at different scales, and say so |
| A series shows steps or gaps that are not real | The record is not consistent: do not draw it across the break |
| The plan hides a label | Move the plan to an empty part of the rock or the sky |
