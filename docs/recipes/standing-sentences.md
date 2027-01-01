# Sentences that are true only for now

"A little under 29 per cent is mapped so far" was true the day it was written. Nothing in the text says when it stops
being true. This recipe keeps such sentences few, lists every one, and says when each is looked at again.

## Which way to write it

1. **With its date.** "In April 2026 the project reported 28.7 per cent." A dated fact stays true and needs no entry.
   This is the way for nearly every number.
2. **Live.** What Bathys measures itself is shown by the page and not by the sentence: a row of "See it now" on a
   science article, or a figure whose sentences name what its data bear out (`{years}`, `{year}`).
3. **For now, and listed.** "We found no report that it has been done." This way is taken only where the sentence is
   worth it and no date makes it a plain fact.

## The list

`content/standing.json` holds every sentence of ours that speaks of now, word for word:

```json
[
  {
    "piece": "asset/mir",
    "says": "We found no report that it has been done.",
    "again": "2027-07-01",
    "look": "news of the institute on the Mirs"
  },
  {
    "piece": "science-article/tides",
    "says": "The latest high water of the day is the lower one.",
    "always": "a definition"
  }
]
```

`piece` is the file below `content/`, without its ending. An entry has either a day to look again and where to look, or
the reason why it holds for good.

## What the checks do

- `make content-check` refuses a sentence that speaks of now and is not listed, and a listed one that its piece no
  longer says. The words it goes by are `NOW` in `scripts/standing.py`: "so far", "not yet", "latest", "is still", "we
  found no", a plan for a year to come. Quotations are left out.
- `make standing` prints the list's state and every sentence that is due or comes due within 60 days. It ends with 1
  when one is due. Run it before a release. A day that passes fails no other check, so no unrelated change is held up.

## Looking again

1. Run `make standing` and take the sentences that are due.
2. Look where the entry says.
3. Still so: move `again` on. No longer so: correct the sentence and its source, then the entry. Better with a date:
   write it so, and delete the entry.
