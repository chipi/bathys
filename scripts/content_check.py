"""Check the curated files: python scripts/content_check.py [--no-source-check] [--content DIR]
[--research DIR]. The folders are those of scripts/roots.py."""

import argparse
import json
import os
import re
import sys
from collections import Counter
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

sys.path.insert(0, str(Path(__file__).resolve().parent))
import content_store  # noqa: E402
import roots  # noqa: E402
import standing  # noqa: E402

SINGLE_FILES = (
    "glossary",
    "pictures",
    "graphics",
    "order",
    "lens",
    "data-views",
    "science",
    "lists",
    "standing",
)
RESERVED = "all-rights-reserved"
IDENTIFICATION = "identification-thumbnail"
INLINE_LINK = re.compile(r"\[[^\]]+\]\(([^)]*)\)")
MARKER = re.compile(r"\{ev:([^}]*)\}")
# The counts a craft model's disclosure may ask the build to fill in.
COUNTED = {"modelled", "measured", "maker", "drawn", "seen", "eye", "unknown"}
PLACEHOLDER = re.compile(r"\{([^}]*)\}")
# A page of a source, which a part's card names among its sources and not in the material.
PAGE_REFERENCE = re.compile(r"\bpp?\.\s?\d|\bFig\.")
# A string of a craft model that names a file of ours: everything in the model reaches the browser.
OWN_FILE = re.compile(r"\.md\b|refs/|shots/| L\d|(?:^|[\s(])\.{1,2}/|/(?:Users|home)/")
# The set phrases by which a text promises a piece that is not there yet, as the content uses them.
PROMISES = ("still to come",)
# The written kinds that a sentence can name by title; a science article may be only planned.
TITLED = ("science-article", "story", "feature-article")
# A figure written in digits, and a depth or a span of depths written with its unit.
NUMBER = r"\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?"
DEPTH = re.compile(
    rf"({NUMBER})(?:\s*±\s*(?:{NUMBER}))?"
    rf"(?:\s*(?:to more than|to about|to|and|–|-)\s*({NUMBER}))?"
    r"\s*(km|kilometres|metres|m)\b"
)
LENGTH = re.compile(rf"({NUMBER})\s*(km|kilometres|metres|m|feet|foot|ft)\b")
# A year, or a day of a month, in a sentence about the years.
DATED = re.compile(
    r"\b(?:19|20)\d\ds?\b|\b\d{1,2}(?= (?:January|February|March|April|May|June|July|"
    r"August|September|October|November|December)\b)"
)
# A time of day as the figure and its sources write it: 13:06, 1:10 p.m. or "1306 hours".
CLOCK = re.compile(
    r"\b(?:([0-2]?\d):([0-5]\d)(?:\s*([ap])\.m\.)?|([0-2]\d)([0-5]\d)(?=\s+hours))(?!\d)"
)
SENTENCE_END = re.compile(r"(?<=[.!?])[\"”’')]*\s+")
QUOTES = ("\"'“‘", "\"'”’")
SOURCED_VALUES = ("start_year", "end_year", "position", "scientific_name")
NAMING_SOURCES = (*SOURCED_VALUES, "end_year_unknown")
GROUPS = (
    ("schema", "schema"),
    ("relation", "reference"),
    ("fact", "facts with no source"),
    ("source", "entries with no source"),
    ("sample", "sample marks"),
    ("value", "values with no source"),
    ("where", "places with no 'where'"),
    ("position", "missing positions"),
    ("years", "missing years"),
    ("name", "missing scientific names"),
    ("review", "pieces not reviewed"),
    ("piece", "pieces with no source"),
    ("licence", "missing picture licence fields"),
    ("store", "stored file faults"),
    ("check", "declared facts not held"),
    ("promise", "promises already kept"),
    ("figure", "figures that do not hold"),
)
# The facts that are true of one body of content and not of every valid one: its checks.json
# declares them. `web` is read by the web tests.
CHECKS = (
    "minimum",
    "pins",
    "story_verdicts",
    "feature_articles_with_size",
    "figures_asked",
    "pictures_exempt",
    "records_complete",
    "web",
)
# The "See it now" labels a route serves, and the figure each asks for.
MEASURED = roots.REPO / "web/src/lib/components/science/measured.json"


def load(path, faults, where):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        faults.append(f"{where}: cannot be read: {error}")
        return None


def validators(schema_dir):
    schemas = {
        path.name.removesuffix(".schema.json"): json.loads(path.read_text(encoding="utf-8"))
        for path in sorted(schema_dir.glob("*.schema.json"))
    }
    registry = Registry().with_resources(
        (s["$id"], Resource.from_contents(s)) for s in schemas.values()
    )
    return {name: Draft202012Validator(s, registry=registry) for name, s in schemas.items()}


def schema_faults(validator, document):
    errors = sorted(validator.iter_errors(document), key=lambda e: list(map(str, e.path)))
    # A failing shared schema drops what it had evaluated, so every field then also reads as
    # unexpected.
    shown = [e for e in errors if e.validator != "unevaluatedProperties"] or errors
    for error in shown:
        at = "/".join(map(str, error.path)) or "(root)"
        message = error.message if len(error.message) < 160 else f"fails '{error.validator}'"
        yield f"schema: {at}: {message}"


def repeats(values):
    return sorted(value for value, n in Counter(values).items() if n > 1)


def strings(node):
    if isinstance(node, str):
        yield node
    elif isinstance(node, dict):
        for value in node.values():
            yield from strings(value)
    elif isinstance(node, list):
        for value in node:
            yield from strings(value)


def prose(node):
    """Every string of a document except a source's label, which names a work and says nothing."""
    if isinstance(node, str):
        yield node
    elif isinstance(node, dict):
        for key, value in node.items():
            if key == "sources" and isinstance(value, list):
                value = [
                    (
                        {k: v for k, v in item.items() if k != "label"}
                        if isinstance(item, dict)
                        else item
                    )
                    for item in value
                ]
            yield from prose(value)
    elif isinstance(node, list):
        for value in node:
            yield from prose(value)


def sentences(text):
    """The sentences of a text; a full stop inside curly quotation marks ends none."""
    masked = re.sub("\u201c[^\u201d]*\u201d", lambda m: re.sub("[.!?]", "_", m[0]), text)
    start = 0
    for end in SENTENCE_END.finditer(masked):
        yield text[start : end.end()].strip()
        start = end.end()
    yield text[start:].strip()


def named_in(sentence, title):
    """Whether the sentence holds the title in quotation marks."""
    opening, closing = QUOTES
    found = f"[{opening}]{re.escape(title)}[,.]?[{closing}]"
    return re.search(found, sentence, re.IGNORECASE) is not None


def folded(text):
    """Text as names are compared: no case, and one apostrophe."""
    return text.replace("\u2019", "'").casefold()


def figures(text):
    return {float(found.replace(",", "")) for found in re.findall(NUMBER, text)}


def depths(quoted):
    """The depths in metres that the words give, each as one end or both ends of a span."""
    for text in quoted:
        for first, second, unit in DEPTH.findall(text):
            scale = 1000 if unit.startswith("k") else 1
            low = float(first.replace(",", "")) * scale
            yield low, float(second.replace(",", "")) * scale if second else low


def placed_as_said(depth, placed, quoted):
    """Whether a depth on a figure is one the quoted words give, placed as the file says."""
    spans = list(depths(quoted))
    if placed == "deeper":
        found = [high for low, high in spans if high > low]
    elif placed == "middle":
        found = [(low + high) / 2 for low, high in spans if high > low]
    else:
        found = [end for span in spans for end in span]
    return any(abs(depth - value) < 1e-6 for value in found)


# The fields of a piece whose words a page shows. A figure is quoted from these and from nothing
# else: an address, an id or a source's label says nothing about the sea.
TEXT_FIELDS = frozenset(
    "about caption cases curio dek depthNote h head kicker label lede line list name note ps q "
    "quote sensitive short text title value when where why years".split()
)


def shown_text(node, key=None):
    if isinstance(node, str):
        if key in TEXT_FIELDS:
            yield node
    elif isinstance(node, dict):
        for name, value in node.items():
            if name != "sources":
                yield from shown_text(value, name)
    elif isinstance(node, list):
        for value in node:
            yield from shown_text(value, key)


def holds(text, words):
    """Whether the words stand whole in the text: not the tail of a longer figure or word."""
    before = r"(?<![^\W_])(?<!\d[.,])" if words[:1].isalnum() else ""
    after = r"(?![^\W_])(?![.,]\d)" if words[-1:].isalnum() else ""
    return re.search(before + re.escape(words) + after, text) is not None


def measured(text):
    """Where each figure of length starts in the text, with its value in metres and its unit."""
    found = {}
    for pattern in (DEPTH, LENGTH):
        for match in pattern.finditer(text):
            unit = match.group(match.lastindex)
            name = "km" if unit.startswith("k") else "ft" if unit.startswith("f") else "m"
            scale = {"km": 1000, "ft": 0.3048, "m": 1}[name]
            for group in range(1, match.lastindex):
                if match.group(group):
                    value = float(match.group(group).replace(",", "")) * scale
                    found[match.start(group)] = value, name
    return found


def lengths(quoted):
    return {value for text in quoted for value, _ in measured(text).values()}


def unquoted(said, quoted):
    """The figures said that the quoted words do not give; a length is compared with its unit."""
    held, long = figures(" ".join(quoted)), lengths(quoted)
    for text in said:
        units = measured(text)
        for match in re.finditer(NUMBER, text):
            value = float(match[0].replace(",", ""))
            # A digit of a name, as in ETOPO1, is no figure.
            if text[: match.start()][-1:].isalpha():
                continue
            if match.start() in units:
                metres, unit = units[match.start()]
                if metres not in long:
                    yield f"{value:g} {unit}" if value in held else f"{value:g}"
            elif value not in held:
                yield f"{value:g}"


# Metric first (AGENTS.md, "Voice"): in a text the site shows, an imperial or nautical figure
# stands only in brackets right after its metric figure.
_WORD = (
    r"(?:(?:half |quarter of )?an?(?: few| couple of)?|few|several|"
    r"(?:tens|dozens|hundreds|thousands) of|one|two|three|four|five|six|seven|eight|nine|ten|"
    r"eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|"
    r"forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)"
)
_AMOUNT = (
    rf"(?:(?:{NUMBER}|\b{_WORD}\b(?:[\s-](?:hundred|thousand|million|billion))?)"
    r"(?:\s+and\s+a\s+(?:half|quarter))?)"
)
_JOINT = r"(?:\s*[–-]\s*|\s+(?:to|and|or)\s+)"
_SIZE = r"(?:(?:million|thousand|billion)[\s-]+)?"
# Each kind of measure: what is refused alone, and the metric units that may stand before it.
MEASURES = {
    "length": (
        r"feet|foot|ft|inches|inch|yards?|yd|nautical[\s-]+miles?|nmi|miles?|fathoms?|"
        r"in(?=\)|[.,;]?$|\s+(?:long|wide|high|tall|thick|deep|across)(?:\)|[.,;]|$))",
        r"mm|cm|m(?![²³])|km(?![²³/])|millimetres?|centimetres?|metres?|kilometres?",
    ),
    "speed": (
        r"knots?|kn|mph|miles?\s+(?:an|per)\s+hour",
        r"km/h|m/s|(?:km|(?:kilo)?metres?)\s+(?:an|a|per)\s+(?:hour|minute|second)",
    ),
    "weight": (
        r"(?:pounds?(?![\s-]+(?:of\s+force\s+)?(?:\w+\s+){0,3}square\s+inch)|lbs?|ounces?|oz|"
        r"(?:long|short)[\s-]+tons?|tons?)",
        r"mg|g|kg|t|grams?|kilograms?|kilos?|tonnes?",
    ),
    "heat": (r"°\s?F|degrees?\s+Fahrenheit|Fahrenheit", r"°\s?C|degrees?\s+Celsius"),
    "pressure": (
        r"psi|pounds(?:[\s-]+of\s+force)?\s+(?:per|a|to\s+the|on\s+(?:every|each))\s+square\s+inch",
        r"bar|kPa|MPa|atmospheres?",
    ),
    "volume": (
        r"gallons?|gal|pints?|(?:cubic|cu)[\s-]+(?:feet|foot|ft|yards?|inches)",
        r"ml|l|litres?|m³|cubic\s+(?:centi|kilo)?metres?",
    ),
    "power": (r"horsepower|hp", r"W|kW|MW|kilowatts?|watts?"),
    "area": (
        r"acres?|(?:square|sq)[\s-]+(?:nautical[\s-]+)?(?:feet|foot|ft|miles?|yards?|inches)",
        r"ha|hectares?|m²|km²|cm²|square\s+(?:centi|kilo)?metres?",
    ),
}
IMPERIAL = {
    kind: re.compile(
        rf"(?<![\w.,])(?P<amount>{_AMOUNT}(?P<range>{_JOINT}{_AMOUNT})?)[\s -]*"
        rf"{_SIZE}(?P<unit>{theirs})(?!\w)",
        re.I,
    )
    for kind, (theirs, _) in MEASURES.items()
}
# A metric figure, or range, at the very end of what stands before a bracket.
TWIN = {
    kind: re.compile(
        rf"(?<![\w.,])(?:{_AMOUNT}(?:\s*(?:{ours})(?:\s+and\s+a\s+(?:half|quarter))?)?"
        rf"(?P<range>{_JOINT}{_AMOUNT}))?"
        rf"(?(range)|{_AMOUNT})[\s -]*{_SIZE}(?:{ours})(?:\s+or\s+(?:so|more))?\s*$",
        re.I,
    )
    for kind, (_, ours) in MEASURES.items()
}
QUOTATION = re.compile(r"“[^”]*”|\"[^\"]*\"|(?<!\w)‘.*?’(?!\w)")
BRACKETS = re.compile(r"\(([^()]*)\)")
# Fields that hold another's words, a source's name, or nothing a page shows.
NOT_OURS = frozenset("quoted quote sources source-names citations url id page reviewed".split())
# Of the records of pictures and drawings only these are words a page shows about the subject.
RECORD_WORDS = frozenset("alt caption name look note".split())
NOT_SHOWN = frozenset("checks.json lens.json order.json pictures.exempt.json standing.json".split())


def imperial_alone(text):
    """The imperial figures of a text that do not stand in brackets after their metric figure."""
    # Blanked, not cut: every place in the text stays where it was.
    text = QUOTATION.sub(lambda m: " " * len(m[0]), text)
    brackets = [(m.start(), m.end(), text[: m.start()]) for m in BRACKETS.finditer(text)]
    found = {}
    for kind, pattern in IMPERIAL.items():
        for match in pattern.finditer(text):
            amount, unit = match["amount"], match["unit"]
            # A name, as Fifty Fathoms or Half Mile Down, keeps its own.
            if amount[0].isupper() and unit[0].isupper():
                continue
            # A shipyard and the foot of a thing are no measure.
            if re.fullmatch(r"(?i)an?", amount) and re.match(
                r"(?i)yards?(?!\s+(?:square|long|wide|high|deep))|foot\s+of\b",
                text[match.start("unit") :],
            ):
                continue
            beside = any(
                start < match.start() < end
                and (twin := TWIN[kind].search(before))
                and (twin["range"] or not match["range"])
                for start, end, before in brackets
            )
            if not beside:
                found.setdefault(match.start(), match[0].strip())
    return [found[at] for at in sorted(found)]


def shown_strings(node, path=(), record=False):
    """Each string of ours that a page shows, with the field that holds it."""
    if isinstance(node, dict):
        if node.get("type") == "quote":
            return
        for key, value in node.items():
            if key not in NOT_OURS:
                yield from shown_strings(value, (*path, key), record)
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from shown_strings(value, (*path, str(index)), record)
    elif isinstance(node, str):
        # A slug is a name in the files, not words.
        if re.fullmatch(r"[a-z0-9_-]+", node):
            return
        if record and not RECORD_WORDS & set(path):
            return
        yield ".".join(path), re.sub(r"<[^>]+>", " ", node)


def imperial_faults(name, document):
    """Each shown text of a file with a figure that is not metric first: field, figure, sentence."""
    if name in NOT_SHOWN:
        return
    record = name in ("pictures.json", "graphics.json")
    # A work's own title on the two lists keeps its units.
    for field, text in shown_strings(document, record=record):
        if name == "lists.json" and field.endswith(".title"):
            continue
        for sentence in sentences(text):
            for figure in imperial_alone(sentence):
                yield field, figure, sentence


def clocks(text):
    """The times of day in the text, in minutes after midnight."""
    found = set()
    for hour, minute, half, long_hour, long_minute in CLOCK.findall(text):
        h = int(hour or long_hour)
        if half == "p" and h < 12:
            h += 12
        found.add(h * 60 + int(minute or long_minute))
    return found


def pressure(rule, feet):
    """The pressure at a depth in bar: 1 at the surface and the round rule below, a little more as
    deep water grows denser where the rule says how much; rounded to 5 from 100."""
    metres = feet * 0.3048
    value = 1 + metres / rule["metres-per-bar"]
    if "deepest" in rule:
        straight = rule["deepest"]["m"] / rule["metres-per-bar"]
        share = (rule["deepest"]["bar"] - 1 - straight) / straight
        value += metres / rule["metres-per-bar"] * share * metres / rule["deepest"]["m"]
    return round(value) if value < 100 else 5 * round(value / 5)


# What stands between the two ends of a range.
TO = r"(?:\s*[–-]\s*|\s+to\s+)"
# A metric range and, in brackets right after it, the same range in the account's own unit.
RANGE_DEGREES = re.compile(
    rf"({NUMBER}){TO}({NUMBER})\s*°C(?=\s*\(({NUMBER}){TO}({NUMBER})\s*°F\))"
)
RANGE_LENGTHS = re.compile(
    rf"({NUMBER}){TO}({NUMBER})\s*(m|cm)\b"
    rf"(?=\s*\(({NUMBER}){TO}({NUMBER})\s*(ft|feet|inches)\b)"
)


def converted(text, words):
    """The text without each Celsius figure that is a Fahrenheit figure of the words, rounded."""
    given = figures(" ".join(words))

    def drop_range(found):
        metric = [float(value.replace(",", "")) for value in found.group(1, 2)]
        theirs = [float(value.replace(",", "")) for value in found.group(3, 4)]
        same = all(a in given and round((a - 32) * 5 / 9) == c for c, a in zip(metric, theirs))
        return " " if same else found[0]

    text = RANGE_DEGREES.sub(drop_range, text)
    found = re.findall(rf"({NUMBER})\s*°F", " ".join([*words, text]))
    held = {round((float(value) - 32) * 5 / 9) for value in found}
    return re.sub(rf"({NUMBER})\s*°C", lambda m: " " if float(m[1]) in held else m[0], text)


# A metric figure and the figure of the account it was converted from, in brackets after it.
BRACKETED = re.compile(rf"({NUMBER})\s*(m|cm)\b(?=\s*\(({NUMBER}|a)\s*(ft|feet|foot|inches)\b)")


def metric_first(text, words):
    """The text without each metric figure that is the bracketed figure converted, to within 4 in
    100, where that figure is one the words give."""
    given = figures(" ".join(words))
    if any(re.search(r"\ba foot\b", w) for w in words):
        given.add(1.0)

    def drop(found):
        value = float(found[1].replace(",", ""))
        original = 1.0 if found[3] == "a" else float(found[3].replace(",", ""))
        metres = value / 100 if found[2] == "cm" else value
        exact = original * (0.0254 if found[4] == "inches" else 0.3048)
        return " " if original in given and abs(metres - exact) <= 0.04 * exact else found[0]

    def drop_range(found):
        scale, unit = 0.01 if found[3] == "cm" else 1, 0.0254 if found[6] == "inches" else 0.3048
        for metric, theirs in ((found[1], found[4]), (found[2], found[5])):
            original = float(theirs.replace(",", ""))
            exact = original * unit
            metres = float(metric.replace(",", "")) * scale
            if original not in given or abs(metres - exact) > 0.04 * exact:
                return found[0]
        return " "

    return BRACKETED.sub(drop, RANGE_LENGTHS.sub(drop_range, text))


def unclocked(text):
    return CLOCK.sub(" ", text)


def at_minute(timeline, minute):
    """The value of a line of [minute, value] points at a minute, straight between two."""
    for (before, low), (after, high) in zip(timeline, timeline[1:]):
        if before <= minute <= after:
            return (
                low
                if after == before
                else low + (high - low) * (minute - before) / (after - before)
            )
    return None


def within(depth, quoted):
    """Whether a depth is a length the words give, or lies inside a span they give."""
    return depth in lengths(quoted) or any(low <= depth <= high for low, high in depths(quoted))


def names(text, subject):
    """Whether the text names the subject as whole words, in one or many."""
    found = rf"(?<![^\W_]){re.escape(folded(subject))}(?:e?s)?(?![^\W_])"
    return len(subject) > 2 and re.search(found, folded(text)) is not None


def sources_faults(entry):
    known = {s["id"] for s in entry["sources"]}
    # A source named only by a single value (a position, a year) says nothing about the text.
    for_values = {
        i for field in NAMING_SOURCES for i in (entry.get(field) or {}).get("sources", [])
    }
    for_facts = {i for fact in entry["facts"] for i in fact["sources"]}
    if not (known - for_values) | (known & for_facts):
        yield "source", "the entry has no source for its text"
    for fact in entry["facts"]:
        if not fact["sources"]:
            yield "fact", f"fact '{fact['key']}' has no source"
    for video in entry.get("videos", []):
        if video.get("sample"):
            yield "sample", f"video '{video['title']}' is marked sample"


def release_faults(kind, entry):
    """What a catalogue entry may lack while it is being written, and not in a release."""
    if kind == "place":
        if "where" not in entry:
            yield "where", "the place does not say where it is"
        if not {"position", "geometry", "no_position"} & entry.keys():
            yield "position", "the place has no position or geometry"
    if kind in ("mission", "asset"):
        for field in ("start_year", "end_year"):
            if field not in entry and f"{field}_unknown" not in entry:
                yield "years", f"no {field}"
    if kind == "species" and "scientific_name" not in entry:
        yield "name", "no scientific_name"
    for field in SOURCED_VALUES:
        if entry.get(field) and not entry[field]["sources"]:
            yield "value", f"{field} has no source"


def review_faults(document):
    if not document.get("reviewed"):
        yield "review", "no review is recorded"


def piece_faults(kind, document):
    if kind == "science-article" and document["state"] == "planned":
        return
    if kind == "science-section" and "opener" not in document:
        return
    yield from review_faults(document)
    # A feature article has no list of its own: its sources are its place's.
    if kind != "feature-article" and not document.get("sources"):
        yield "piece", "no source is listed"


# Checked always, not only for a release: a wrong licence in a public file is wrong at once.
def terms_faults(ident, record):
    photograph = record.get("own") and record["author_or_credit"].startswith("Photo ©")
    reserved = record["licence_id"] == RESERVED
    if photograph and not (
        reserved and record["licence"] == "All rights reserved" and "licence_url" not in record
    ):
        yield "licence", f"{ident}: our own photograph is all rights reserved ({RESERVED})"
    if reserved and not photograph:
        yield "licence", f"{ident}: only our own photograph is shown with all rights reserved"


def picture_faults(ident, record):
    if record.get("own"):
        return
    if record["licence_id"].upper().startswith("CC-BY") and "licence_url" not in record:
        yield "licence", f"{ident}: the licence asks attribution and has no licence_url"
    if "sha256" not in record:
        yield "licence", f"{ident}: a picture by others has no sha256"
    if not record["source_page_url"]:
        yield "licence", f"{ident}: a picture by others has no source_page_url"


def map_faults(entry, record):
    """What a map lacks to be shown on this entry (ADR-026)."""
    if not record.get("map"):
        yield "is not recorded as a map (map)"
    if not record.get("own"):
        yield "is not our own work (own)"
    if "alt" not in record:
        yield "has no text alternative (alt)"
    if "caption" not in record:
        yield "has no caption to name its data"
    if "no_position" in entry and not record.get("region_only"):
        yield "may mark a point, and the place has no_position (region_only)"


def sources_of(document: dict) -> set[str]:
    return {source["id"] for source in document["sources"]}


class Check:
    def __init__(self, content, strict, research):
        self.content, self.strict, self.research = content, strict, research
        self.faults, self.counts = [], Counter()
        schema_dir = roots.schema_dir()
        self.schemas = validators(schema_dir)
        kinds = json.loads((schema_dir / "kinds.json").read_text(encoding="utf-8"))
        self.catalogue, self.written = kinds["catalogue"], kinds["written"]
        self.vocabulary = {
            r["name"]: r
            for r in json.loads((schema_dir / "relations.json").read_text(encoding="utf-8"))
        }
        # Every file that is there, and the ones that validate. A file counts as present even when
        # it does not load, so one fault does not cascade.
        self.entries, self.singles, self.files = {}, {}, 0
        self.links = self.facts = 0

    def fault(self, where, message, group=None):
        self.faults.append(f"{where}: {message}")
        if group:
            self.counts[group] += 1

    def read(self, path, schema, where):
        self.files += 1
        document = load(path, self.faults, where)
        if document is None:
            return None
        messages = list(schema_faults(self.schemas[schema], document))
        for message in messages:
            self.fault(where, message, "schema")
        return None if messages else document

    def read_all(self):
        folders = (p for p in self.content.iterdir() if p.is_dir())
        for folder in sorted(folders):
            if folder.name not in self.catalogue + self.written or folder.name not in self.schemas:
                self.fault(f"content/{folder.name}", "folder has no schema", "schema")
                continue
            for path in sorted(folder.glob("*.json")):
                where = f"content/{folder.name}/{path.name}"
                self.entries[folder.name, path.stem] = self.read(path, folder.name, where)
        for name in SINGLE_FILES:
            path = self.content / f"{name}.json"
            if path.is_file():
                self.singles[name] = self.read(path, name, f"content/{name}.json")

    def items(self, name):
        """The ids a single file holds."""
        document = self.singles.get(name)
        if document is None:
            return set()
        if name == "glossary":
            return {term["id"] for term in document["terms"]}
        if name == "data-views":
            return {view["id"] for view in document}
        return set(document)

    def exists(self, kind, ident):
        if kind == "picture":
            return ident in self.items("pictures")
        if kind == "graphic":
            return ident in self.items("graphics")
        if kind == "term":
            return ident in self.items("glossary")
        if kind == "view":
            return ident in self.items("data-views")
        return (kind, ident) in self.entries

    def need(self, where, kind, ident, what=None):
        if not self.exists(kind, ident):
            self.fault(where, f"{what or kind} -> {kind}/{ident}: no such record", "relation")

    def picture(self, where, ident, drawings):
        self.links += 1
        if self.exists("picture", ident) or (drawings and self.exists("graphic", ident)):
            return
        self.fault(where, f"picture '{ident}' has no credit record", "relation")

    def withheld(self, place):
        return "no_position" in (self.entries.get(("place", place)) or {})

    def withheld_by(self, mission):
        """The places with no position that a mission is related to, whichever side says so."""
        related = {r["to_id"] for r in mission["relations"] if r["to_kind"] == "place"}
        for ident, place in self.records("place").items():
            for relation in place["relations"]:
                if relation["to_kind"] == "mission" and relation["to_id"] == mission["id"]:
                    related.add(ident)
        return sorted(place for place in related if self.withheld(place))

    def marks(self, where, ident, record):
        """What a map record says it marks (ADR-026), whoever names the map."""
        if "marks" not in record:
            self.fault(where, f"map '{ident}' does not list what it marks (marks)", "relation")
            return
        if not record["marks"] and not record.get("region_only"):
            self.fault(where, f"map '{ident}' marks no place and is not region_only", "relation")
        for place in record["marks"]:
            self.links += 1
            self.need(where, "place", place, f"map '{ident}' marks")
            if self.withheld(place):
                message = f"map '{ident}' marks place/{place}, whose position is withheld"
                self.fault(where, message, "relation")

    def not_a_map(self, where, ident, field):
        """A frame that crops, or a share picture, is no place for a map."""
        record = (self.singles.get("pictures") or {}).get(ident, {})
        if record.get("map"):
            message = f"{field} names the map '{ident}'; only maps and a science figure may"
            self.fault(where, message, "relation")

    def posters(self, where, entry):
        """A video's tile shows a picture of ours, never a still of the video."""
        others = self.singles.get("pictures") or {}
        for video in entry.get("videos", []):
            ident = video.get("poster")
            if not ident:
                continue
            self.picture(where, ident, drawings=True)
            self.not_a_map(where, ident, "poster")
            if ident in others and not others[ident].get("own"):
                self.fault(where, f"video poster '{ident}' is no picture of ours", "relation")

    def maps(self, where, kind, entry):
        records = self.singles.get("pictures")
        near = self.withheld_by(entry) if kind == "mission" and "maps" in entry else []
        for ident in entry.get("maps", []):
            self.picture(where, ident, drawings=False)
            # A list that did not load is a fault already.
            if records and ident in records:
                for message in map_faults(entry, records[ident]):
                    self.fault(where, f"map '{ident}' {message}", "relation")
                if near and not records[ident].get("region_only"):
                    message = f"map '{ident}' is not region_only, and the mission is related to "
                    message += ", ".join(f"place/{place}" for place in near)
                    self.fault(where, f"{message}, whose position is withheld", "relation")

    def ref(self, where, ref):
        self.links += 1
        self.need(where, ref["kind"], ref["id"], "reference")

    def relations(self, where, kind, document):
        for relation in document.get("relations", []):
            self.links += 1
            name, to_kind, to_id = relation["relation"], relation["to_kind"], relation["to_id"]
            rule = self.vocabulary.get(name)
            if rule is None:
                self.fault(where, f"relation '{name}' is not in the vocabulary", "relation")
            elif not ({kind, "*"} & set(rule["from"]) and {to_kind, "*"} & set(rule["to"])):
                self.fault(
                    where, f"relation '{name}' does not join {kind} to {to_kind}", "relation"
                )
            if not self.exists(to_kind, to_id):
                self.fault(
                    where, f"relation '{name}' -> {to_kind}/{to_id}: no such record", "relation"
                )

    def repeated(self, where, what, values):
        for value in repeats(values):
            self.fault(where, f"{what} '{value}' repeats", "schema")

    def listed_sources(self, where, what, named, listed):
        for source in named:
            if source not in listed:
                self.fault(
                    where,
                    f"{what} names source '{source}', which the file does not list",
                    "relation",
                )

    def reviewed_file(self, where, document):
        review = document.get("reviewed")
        if review and not (self.research / review["file"]).is_file():
            self.fault(where, f"review file '{review['file']}' is not in docs/research", "relation")

    def inline(self, where, document):
        for text in strings(document):
            for target in INLINE_LINK.findall(text):
                self.links += 1
                kind, colon, ident = target.partition(":")
                if not colon or not self.exists(kind, ident):
                    self.fault(where, f"link ({target}): no such record", "relation")

    def release(self, where, found):
        if self.strict:
            for group, message in found:
                self.fault(where, message, group)

    def entry(self, where, kind, entry):
        self.repeated(where, "fact key", [f["key"] for f in entry["facts"]])
        self.repeated(where, "source id", [s["id"] for s in entry["sources"]])
        keys, listed = {f["key"] for f in entry["facts"]}, {s["id"] for s in entry["sources"]}
        self.facts += len(entry["facts"])
        for key in entry["card"]:
            if key not in keys:
                self.fault(
                    where, f"card names fact '{key}', which the entry does not have", "relation"
                )
        for fact in entry["facts"]:
            self.listed_sources(where, f"fact '{fact['key']}'", fact["sources"], listed)
        for field in NAMING_SOURCES:
            if entry.get(field):
                self.listed_sources(where, field, entry[field]["sources"], listed)
        for operator in entry.get("person_operators", []):
            what = f"operator '{operator['person']}'"
            self.listed_sources(where, what, operator["sources"], listed)
        if "pts" in entry and len(entry.get("labels", [])) != len(entry["pts"]):
            self.fault(where, "labels and pts differ in number", "relation")
        self.relations(where, kind, entry)
        if "model" in entry:
            self.links += 1
            self.need(where, "model", entry["model"])
            if entry["model"] != entry["id"]:
                self.fault(where, f"model '{entry['model']}' is not the asset's id", "relation")
        # A choice of picture is a link by id to a credit record, not a relation (RFC-004 §4).
        if "pic" in entry:
            self.picture(where, entry["pic"], drawings=True)
            self.not_a_map(where, entry["pic"], "pic")
        for picture in entry.get("gallery", []):
            self.picture(where, picture, drawings=kind == "species")
            self.not_a_map(where, picture, "gallery")
        if kind == "place" and "gallery" in entry:
            self.repeated(where, "picture", [entry.get("pic"), *entry["gallery"]])
        # An asset's own picture is the record under its id, named by no field.
        if kind == "asset":
            self.not_a_map(where, entry["id"], "the asset's id")
        self.maps(where, kind, entry)
        self.posters(where, entry)
        self.names_figure(where, entry)
        if self.strict:
            self.release(where, sources_faults(entry))
            self.release(where, release_faults(kind, entry))

    def piece(self, where, kind, document):
        listed = [s["id"] for s in document.get("sources", [])]
        self.repeated(where, "source id", listed)
        self.relations(where, kind, document)
        self.reviewed_file(where, document)
        self.inline(where, document)
        hero = document.get("hero")
        if hero:
            ident = hero if isinstance(hero, str) else hero["picture"]
            self.picture(where, ident, drawings=True)
            self.not_a_map(where, ident, "hero")
        getattr(self, kind.replace("-", "_"))(where, document, set(listed))
        self.release(where, piece_faults(kind, document))

    def science_section(self, where, section, listed):
        if section["id"] == "figures":
            self.fault(where, "'figures' is the address of the interactive figures", "relation")
        for article in section["articles"]:
            self.links += 1
            self.need(where, "science-article", article)
            found = self.entries.get(("science-article", article))
            if found and found["section"] != section["id"]:
                self.fault(where, f"article '{article}' names another section", "relation")

    def science_article(self, where, article, listed):
        self.links += 1
        self.need(where, "science-section", article["section"], "section")
        section = self.entries.get(("science-section", article["section"]))
        if section and article["id"] not in section["articles"]:
            self.fault(where, f"section '{section['id']}' does not list the article", "relation")
        for term in article.get("terms", []):
            self.links += 1
            self.need(where, "term", term)
        for other in article.get("more", []):
            self.links += 1
            self.need(where, "science-article", other, "more")
        for part in article.get("parts", []):
            if "interactive" in part:
                self.links += 1
                self.need(where, "interactive", part["interactive"])
        explainers = 0
        for figure in article.get("figs", {}).values():
            if "picture" in figure:
                self.picture(where, figure["picture"], drawings=True)
                drawing = (self.singles.get("graphics") or {}).get(figure["picture"])
                explainers += bool(drawing) and drawing.get("tool") != "drawn-by-code"
        # the third figure is for a chart or a map: a generated explainer is one of two (ADR-008)
        if explainers > 2:
            self.fault(where, f"{explainers} generated explainers, at most 2", "relation")
        for ref in article.get("live", {}).get("links", []):
            self.ref(where, ref)

    def names_figure(self, where, document):
        if "interactive" in document:
            self.links += 1
            self.need(where, "interactive", document["interactive"])

    def story(self, where, story, listed):
        self.names_figure(where, story)
        order = self.singles.get("order")
        if order is None or story["collection"] not in [c["id"] for c in order["collections"]]:
            self.fault(
                where, f"collection '{story['collection']}' is not in order.json", "relation"
            )
        self.repeated(where, "chapter id", [c["id"] for c in story["chapters"]])
        for chapter in story["chapters"]:
            if "figure" in chapter:
                self.picture(where, chapter["figure"]["picture"], drawings=True)
        for key, evidence in story["evidence"].items():
            self.listed_sources(where, f"evidence '{key}'", evidence["sources"], listed)
        marked = {key for text in strings(story["chapters"]) for key in MARKER.findall(text)}
        for key in sorted(marked - story["evidence"].keys()):
            self.fault(where, f"marker {{ev:{key}}} has no evidence", "relation")
        for key in sorted(story["evidence"].keys() - marked):
            self.fault(where, f"evidence '{key}' is marked nowhere", "relation")
        for refs in story["follow"].values():
            for ref in refs:
                self.ref(where, ref)

    def feature_article(self, where, article, listed):
        place = article["id"]
        self.need(where, "place", place)
        about = [
            (r["to_kind"], r["to_id"]) for r in article["relations"] if r["relation"] == "about"
        ]
        if ("place", place) not in about:
            self.fault(where, f"the article is not about place/{place}", "relation")
        for block in article["body"]:
            if "picture" in block:
                self.picture(where, block["picture"], drawings=True)

    def model(self, where, document, listed):
        """A craft model and its asset name each other, and every name inside it resolves."""
        ident = document["id"]
        self.links += 1
        self.need(where, "asset", ident)
        asset = self.entries.get(("asset", ident))
        if asset and asset.get("model") != ident:
            self.fault(where, f"asset/{ident} does not name this model", "relation")
        self.picture(where, document["still"], drawings=False)
        if "side" in document:
            self.picture(where, document["side"], drawings=False)
        if "scene" in document:
            self.scene(where, document["scene"], {part["id"] for part in document["parts"]})
        parts, groups = document["parts"], document["groups"]
        lineup = document.get("lineup")
        ids = {part["id"] for part in parts}
        self.repeated(where, "part id", [part["id"] for part in parts])
        self.repeated(where, "group id", [group["id"] for group in groups])
        self.repeated(where, "preset id", [preset["id"] for preset in document["presets"]])
        schemes = document.get("paint_schemes", {})
        shells = document.get("shells", {})
        finishes, colours = document["finishes"], document["colours"]

        def known(what, named, found):
            for name in named:
                if name not in found:
                    self.fault(where, f"{what} names '{name}', which is not there", "relation")

        def cited(what, citations):
            self.listed_sources(where, what, [c["key"] for c in citations], listed)

        if lineup:
            cited("lineup", lineup["citations"])
        for name, finish in finishes.items():
            cited(f"finish '{name}'", finish.get("citations", []))
            if "scheme" in finish:
                known(f"finish '{name}'", [finish["scheme"]], schemes)
        for name, scheme in schemes.items():
            known(f"paint scheme '{name}'", scheme["parts"], ids)
        for name, members in shells.items():
            known(f"shell '{name}'", members, ids)
        known("halves", document.get("halves", {}).get("parts", []), ids)
        known("the principal parts", document["principal"], ids)
        disclosure = document["disclosure"]
        for text in [*disclosure["about"], disclosure["counts"]]:
            for name in PLACEHOLDER.findall(text):
                if name not in COUNTED:
                    self.fault(where, f"the disclosure asks for no count: {{{name}}}", "schema")
        # The model page shows `about` and no count; `counts` stands with the sources.
        for text in disclosure["about"]:
            if PLACEHOLDER.search(text):
                self.fault(where, "a count belongs in the disclosure's counts", "schema")
        # What a preset frames has to be on the screen: a paint is, on what it covers, and a
        # fitting whose mount is not documented is not.
        drawn = {
            part["id"]
            for part in parts
            if part["modelled"]
            and "mount" not in part
            and (part["shape"] != "paint" or part.get("paint_targets"))
        }
        for preset in document["presets"]:
            known(f"preset '{preset['id']}'", preset.get("ids", []), ids)
            if "ids" in preset and not drawn & set(preset["ids"]):
                self.fault(where, f"preset '{preset['id']}' names no drawn part", "relation")
        for decal in document.get("decals", []):
            known(f"decal '{decal['id']}'", [decal["part"]], ids)
        above = ids | {group["id"] for group in groups}
        for group in groups:
            if group["parent"] is not None:
                known(f"group '{group['id']}'", [group["parent"]], above)
        for part in parts:
            what = f"part '{part['id']}'"
            cited(what, part["citations"])
            cited(what, part.get("does_citations", []))
            cited(what, part.get("material_citations", []))
            if PAGE_REFERENCE.search(part.get("material", "")):
                self.fault(where, f"{what} has a page in its material: cite it instead", "schema")
            if part["confidence"] != "unknown" and not part["citations"]:
                self.fault(where, f"{what} is not cited, and is not 'unknown'", "fact")
            if part["does_basis"] == "source" and not part.get("does_citations"):
                self.fault(where, f"{what} takes what it does from a source it lacks", "fact")
            known(what, [part["parent"]], above)
            known(what, [part["finish"]], finishes)
            known(what, [z["finish"] for z in part.get("finish_zones", [])], finishes)
            known(what, part.get("paint_targets", []), ids)
            if "hidden_inside" in part:
                known(what, [part["hidden_inside"]], shells)
            if "colour" in part:
                known(what, [part["colour"]], colours)
        # A source's address is not ours, and the review's file name reaches no page.
        shipped = {k: v for k, v in document.items() if k not in ("sources", "reviewed")}
        if "scene" in shipped:
            # As the model's own review record, the scene's does not reach the data file.
            shipped["scene"] = {k: v for k, v in shipped["scene"].items() if k != "reviewed"}
        for text in strings(shipped):
            if OWN_FILE.search(text):
                self.fault(where, f"a string names a file of ours: {text}", "schema")
        if "stops" in document.get("scene", {}):
            sources = {source["id"] for source in document["sources"]}
            self.own_stops(where, document["scene"]["stops"], sources)
        for floor in ("bottom", "rift"):
            seen = document.get("scene", {}).get(floor, {}).get("stops", {})
            for stop, shown in seen.items():
                for key in [c["key"] for c in shown["seen"]["citations"]] or [None]:
                    if key not in sources_of(document):
                        message = f"what '{stop}' shows cites '{key}', no source of the model"
                        self.fault(where, message, "source")
        for source in document["sources"]:
            for text in (source["short"], source["label"]):
                if OWN_FILE.search(text):
                    self.fault(where, f"a string names a file of ours: {text}", "schema")

    def site(self, where, document, listed):
        """A site and what it shows name each other, and every name inside it resolves."""
        self.picture(where, document["still"], drawings=False)
        then = document.get("then_now")
        if then:
            self.picture(where, then["then"], drawings=False)
            self.picture(where, then["now"], drawings=False)
        for kind, ident in (
            [(kind, document[kind]) for kind in ("mission", "place") if kind in document]
            + [("asset", one) for one in document["assets"]]
            + [("species", one) for one in document.get("species", [])]
        ):
            self.links += 1
            self.need(where, kind, ident)

        def known(what, names, found):
            for name in names:
                if name not in found:
                    self.fault(where, f"{what} names '{name}', which is not there", "relation")

        def cited(what, citations):
            self.listed_sources(where, what, [c["key"] for c in citations], listed)

        # A tour walks through one craft of the site, drawn from that craft's model.
        if "tour" in document:
            known("the tour", [document["tour"]], document["assets"])
            self.need(where, "model", document["tour"])

        parts, stops = document.get("parts", []), document["stops"]
        self.repeated(where, "part id", [part["id"] for part in parts])
        self.repeated(where, "stop id", [stop["id"] for stop in stops])
        finishes = document.get("finishes", {})
        known("a part's finish", {part["finish"] for part in parts}, finishes)
        known("glow", document.get("glow", {}), finishes)
        layers = {part["layer"] for part in parts if "layer" in part}
        # A building drawn from its model has the lid its model names.
        for building in document.get("buildings", []):
            self.links += 1
            self.need(where, "asset", building["model"])
            model = self.entries.get(("model", building["model"]))
            if model is None:
                message = f"the building '{building['model']}' has no model"
                self.fault(where, message, "relation")
                continue
            if "lid" in model.get("shells", {}):
                layers.add(f"{building['group']}-lid")
            if document["reviewed"] and not model["reviewed"]:
                message = f"a reviewed site draws '{building['model']}', which is not reviewed"
                self.fault(where, message, "relation")
        known(
            "a thing's stop",
            [t["stop"] for t in document.get("things", []) if "stop" in t],
            {stop["id"] for stop in stops},
        )
        for stop in stops:
            cited(f"stop '{stop['id']}'", stop["citations"])
            known(f"stop '{stop['id']}'", stop.get("hide", []), layers)
        for thing in document.get("things", []):
            cited(f"'{thing['name']}'", thing["citations"])
            if "asset" in thing:
                known("a thing", [thing["asset"]], document["assets"])
        if then:
            cited("then and now", then["citations"])
        for film in document.get("films", []):
            self.repeated(where, "shot id", [shot["id"] for shot in film["shots"]])
            self.repeated(where, "a film's thing", [thing["id"] for thing in film["things"]])
            for shot in film["shots"]:
                what = f"shot '{shot['id']}' of film '{film['id']}'"
                cited(what, shot["citations"])
                known(what, shot.get("hide", []), layers)
                if "stop" in shot:
                    known(what, [shot["stop"]], {stop["id"] for stop in stops})
                if "still" in shot:
                    self.picture(where, shot["still"], drawings=False)
        for name, finish in finishes.items():
            cited(f"finish '{name}'", finish.get("citations", []))

    def scene(self, where, scene, parts):
        """A craft's dive follows the stops of a figure that draws a section."""
        self.picture(where, scene["still"], drawings=False)
        self.reviewed_file(where, scene)
        self.release(where, review_faults(scene))
        for mission in scene["missions"]:
            self.need(where, "mission", mission)
        figure = None
        if "figure" in scene:
            figure = self.entries.get(("interactive", scene["figure"]))
            if figure is None or figure.get("type") != "section":
                message = f"the scene follows '{scene['figure']}', no figure of a section"
                self.fault(where, message, "relation")
        cabin = scene.get("cabin", {})
        named = [label["part"] for label in cabin.get("labels", [])] + cabin.get("parts", [])
        if "window" in scene:
            named.append(scene["window"]["part"])
        for name in named:
            if name not in parts:
                self.fault(where, f"the scene names '{name}', which is not there", "relation")
        stops = {stop["id"] for stop in scene.get("stops", (figure or {}).get("stops", []))}
        for stop in scene.get("moments", {}):
            if stop not in stops:
                message = f"the scene marks '{stop}', no stop of its figure or day"
                self.fault(where, message, "relation")
        self.bottom(where, scene.get("bottom"), stops)
        self.floors(where, scene, stops, figure)
        deeper = [feet for feet, _, _ in scene["water"]]
        if deeper != sorted(deeper):
            self.fault(where, "the scene's water is not listed from the surface down", "relation")

    def bottom(self, where, bottom, stops):
        """A drawn bottom names stops of the day, and has the one chimney that is broken."""
        if bottom is None:
            return
        named = [*bottom["stops"], bottom["broken_from"]]
        named += [thing[end] for thing in bottom["things"] for end in ("from", "until")]
        for stop in sorted(set(named) - stops):
            self.fault(where, f"the bottom names '{stop}', no stop of the day", "relation")
        if sum(chimney["breaks"] for chimney in bottom["chimneys"]) != 1:
            self.fault(where, "the bottom has not the one chimney that breaks", "relation")

    def floors(self, where, scene, stops, figure):
        """A rift or plain floor names stops of the day, each of them told from a source."""
        sights = scene.get("plain", {}).get("sights", {})
        rift = scene.get("rift", {}).get("stops", {})
        for floor, named in (("rift", rift), ("plain", sights)):
            for stop in sorted(set(named) - stops):
                self.fault(where, f"the {floor} names '{stop}', no stop of the day", "relation")
        # own_stops holds a scene's own stops, and what a rift stop shows holds that.
        if "stops" in scene or figure is None:
            return
        sources = {source["id"] for source in figure.get("sources", [])}
        for stop in figure.get("stops", []):
            told = any(
                (
                    held["source"] in sources
                    if "source" in held
                    else self.exists(held["ref"]["kind"], held["ref"]["id"])
                )
                for held in stop["held"]
            )
            if stop["id"] in sights and not told:
                message = f"the plain's '{stop['id']}' cites no source that is there"
                self.fault(where, message, "source")

    def own_stops(self, where, stops, sources):
        """A scene's own day: each stop cites the model's sources, and times are all or none."""
        ids = [stop["id"] for stop in stops]
        if len(ids) != len(set(ids)):
            self.fault(where, "two stops of the scene share an id", "relation")
        for stop in stops:
            cited = [citation["key"] for citation in stop["citations"]]
            if "quote" in stop:
                cited.append(stop["quote"]["source"])
            for key in cited or [None]:
                if key not in sources:
                    message = f"stop '{stop['id']}' cites no source of the model ({key})"
                    self.fault(where, message, "relation")
        timed = [key in stop for stop in stops for key in ("minute", "clock")]
        if any(timed) and not all(timed):
            self.fault(where, "the scene's stops give a time for some and not all", "relation")
        minutes = [stop.get("minute", 0) for stop in stops]
        if all(timed) and minutes != sorted(set(minutes)):
            self.fault(where, "the scene's stops are not in the order of their times", "relation")

    def interactive(self, where, document, listed):
        """Every figure on an interactive figure stands in the piece or source it comes from."""
        self.picture(where, document["still"], drawings=True)
        self.not_a_map(where, document["still"], "still")
        getattr(self, f"figure_{document['type']}")(where, document, listed)

    def pressure_at_depth(self, where, rule):
        """What the denser deep water adds is told in words the article holds."""
        deepest = rule.get("deepest")
        if not deepest:
            return
        self.quoted(where, "the pressure at depth", {**rule, "quoted": deepest["quoted"]})
        if deepest["bar"] not in figures(" ".join(deepest["quoted"])):
            self.fault(where, "the pressure at depth is not in its words", "figure")

    def figure_column(self, where, document, listed):
        self.pressure_at_depth(where, document["pressure"])
        rule = document["pressure"]
        self.quoted(where, "the pressure rule", rule, [rule.get("note", "")])
        if float(rule["metres-per-bar"]) not in figures(" ".join(rule["quoted"])):
            self.fault(where, "the pressure rule's metres-per-bar is not in its words", "figure")
        for zone in document["zones"]:
            what = f"the zone from {zone['from-m']} m"
            self.quoted(where, what, zone, [zone["text"], zone.get("note", "")])
            # The column begins at the surface, which no piece has to say.
            if zone["from-m"] and zone["from-m"] not in lengths(zone["quoted"]):
                self.depth_fault(where, what, zone["from-m"])
        for fact in document["facts"]:
            what = f"the fact at {fact['depth-m']} m"
            self.quoted(where, what, fact, [fact["text"]])
            if not within(fact["depth-m"], fact["quoted"]):
                self.depth_fault(where, what, fact["depth-m"])
            self.drawing(where, what, fact, fact["text"])
        floor = document["floor"]
        self.quoted(where, "the floor", floor, floor["text"])
        self.depth(where, "the floor", floor["depth-m"], None, floor["quoted"])
        self.repeated(where, "item name", [item["name"] for item in document["items"]])
        for item in document["items"]:
            what = f"item '{item['name']}'"
            self.quoted(where, what, item, [item["line"]])
            self.depth(where, what, item["depth-m"], item.get("placed"), item["quoted"])
            self.drawing(where, what, item, item["name"])

    def figure_years(self, where, document, listed):
        """A chart of the sea's years: every sentence on it is a claim the bundle's build proves,
        and it says no figure but a year or a date."""
        seas = document["seas"]
        self.repeated(where, "sea", [sea["id"] for sea in seas])
        for sea in seas:
            what = f"the sea '{sea['id']}'"
            if sea["low"] >= sea["high"] or any(
                not sea["low"] <= tick <= sea["high"] for tick in sea["ticks"]
            ):
                self.fault(where, f"{what}: a tick is off its axis", "figure")
            for said in sea["says"]:
                if said["claim"]["series"] != sea["id"]:
                    message = f"{what}: a claim is of another series"
                    self.fault(where, message, "figure")
                texts = [said["text"], *([said["otherwise"]] if "otherwise" in said else [])]
                for value in sorted(figures(DATED.sub(" ", " ".join(texts)))):
                    self.fault(where, f"{what}: {value:g} is said and no claim holds it", "figure")
                self.named_years(where, what, said["claim"], texts)

    def named_years(self, where, what, claim, texts):
        """A sentence of the sea's years names them from the bundle: it leaves their place, and its
        claim states what stands there on the figure's ``to``."""
        kind = claim["kind"]
        if kind == "highest-to-date":
            return
        key = "year" if kind == "latest-mostly-above" else "years"
        place = "{" + key + "}"
        if any(place not in text for text in texts):
            self.fault(where, f"{what}: a sentence has no place {place}", "figure")
        if key not in claim:
            self.fault(where, f"{what}: a claim states no {key}", "figure")
        elif kind == "warmest-years" and len(claim[key]) != claim.get("count"):
            self.fault(where, f"{what}: a claim states another count of years", "figure")
        if kind == "warmest-two-level" and len(texts) < 2:
            self.fault(where, f"{what}: no words for one year that stands alone", "figure")

    def figure_map(self, where, document, listed):
        """A map played week by week: a sentence says no figure but a year, a date or the one its
        claim holds, which the bundle's build proves."""
        editions = document["editions"]
        self.repeated(where, "edition", [edition["id"] for edition in editions])
        for edition in editions:
            what = f"the edition '{edition['id']}'"
            if edition["first"] > edition["last"]:
                self.fault(where, f"{what}: its years are the wrong way round", "figure")
            for said in edition["says"]:
                if "source" in said:
                    self.listed_sources(where, what, [said["source"]], listed)
                held = {said.get("claim", {}).get("value")}
                for value in sorted(figures(DATED.sub(" ", said["text"])) - held):
                    self.fault(where, f"{what}: {value:g} is said and no claim holds it", "figure")
        for side in ("under", "over"):
            self.picture(where, document[side], drawings=True)

    def figure_section(self, where, document, listed):
        """A dive on a section: each stop, level and note is held to a piece or a source."""
        path = self.research / document["source-pack"]
        pack = load(path, self.faults, where) if path.is_file() else None
        if pack is None:
            message = f"the source pack '{document['source-pack']}' is not in docs/research"
            self.fault(where, message, "figure")
        rule = document["pressure"]
        self.quoted(where, "the pressure rule", rule)
        if float(rule["metres-per-bar"]) not in figures(" ".join(rule["quoted"])):
            self.fault(where, "the pressure rule's metres-per-bar is not in its words", "figure")
        self.listed_sources(where, "a source's name", document["source-names"], listed)
        for source in sorted(listed & set(pack or {}) ^ set(pack or {})):
            self.fault(where, f"the source pack holds '{source}', which is not listed", "figure")
        stops = document["stops"]
        self.repeated(where, "stop id", [stop["id"] for stop in stops])
        minutes = [stop["minute"] for stop in stops]
        if minutes != sorted(minutes) or [p[0] for p in document["timeline"]] != sorted(
            p[0] for p in document["timeline"]
        ):
            self.fault(where, "the stops or the timeline are out of order", "figure")
        start = min(clocks(document["start"]))
        for stop in stops:
            what = f"stop '{stop['id']}'"
            words = self.backed(where, what, stop["held"], pack, listed)
            worked = stop.get("worked", [])
            said = [stop["title"], metric_first(converted(stop["text"], words), words)]
            words = [re.sub(r"\bmeters\b", "metres", w) for w in words]
            if any(mark in stop["text"] for mark in '"“”'):
                self.fault(where, f"{what}: a quotation stands outside its quote", "figure")
            times = set().union(*(clocks(w) for w in words))
            for text in said:
                for found in sorted(clocks(text) - times):
                    message = f"{what}: {found // 60:02}:{found % 60:02} is said and not quoted"
                    self.fault(where, message, "figure")
            for value in sorted(
                set(unquoted([unclocked(t) for t in said], list(map(unclocked, words))))
            ):
                self.fault(where, f"{what}: {value} is said and not quoted", "figure")
            if "clock" in stop:
                (clock,) = clocks(stop["clock"])
                if clock - start != stop["minute"]:
                    self.fault(where, f"{what}: {stop['clock']} is not its minute", "figure")
                if "clock" not in worked and clock not in times:
                    message = f"{what}: {stop['clock']} is not a time its words give"
                    self.fault(where, message, "figure")
            if "feet" in stop:
                feet = stop["feet"]
                held = {round(v / 0.3048, 3) for v in lengths(words)}
                if feet and "depth" not in worked and feet not in held:
                    message = f"{what}: {feet:g} ft is not a depth its words give"
                    self.fault(where, message, "figure")
                on = at_minute(document["timeline"], stop["minute"])
                if on is None or abs(on - feet) > 0.5:
                    self.fault(where, f"{what}: {feet:g} ft is not on the timeline", "figure")
            on = at_minute(document["timeline"], stop["minute"])
            if on is not None and stop["bar"] != pressure(document["pressure"], on):
                expected = pressure(document["pressure"], on)
                self.fault(where, f"{what}: the pressure there is {expected} bar", "figure")
            if "quote" in stop:
                quote = stop["quote"]
                self.listed_sources(where, what, [quote["source"]], listed)
                passages = (pack or {}).get(quote["source"], {}).get("excerpts", [])
                if not any(quote["text"] in passage for passage in passages):
                    message = f"{what}: the quotation is not in {quote['source']} word for word"
                    self.fault(where, message, "figure")
        for level in document["levels"]:
            what = f"the level '{level['name']}'"
            words = self.backed(where, what, level["held"], pack, listed)
            if level["value-m"] not in lengths(words):
                self.depth_fault(where, what, level["value-m"])
            said = set(unquoted([level["text"]], words)) - self.of_the_cut(document["profile"])
            for value in sorted(said):
                self.fault(where, f"{what}: {value} is said and not quoted", "figure")
        self.pressure_at_depth(where, rule)
        note_ = document["plate-note"]
        words = self.backed(where, "the note on the plate", note_["held"], pack, listed)
        for value in sorted(
            set(unquoted([note_["text"], note_["short"]], words))
            - self.of_the_cut(document["profile"])
        ):
            self.fault(where, f"the note on the plate: {value} is said and not quoted", "figure")
        gauge = next((v["value-m"] for v in document["levels"] if v["name"] == "gauge"), 0)
        at_floor = {f"{pressure(rule, gauge / 0.3048):g}"}
        for note in document["notes"]:
            what = f"the note '{note['h']}'"
            if "held" not in note:
                if figures(note["text"]):
                    self.fault(where, f"{what} says a figure and holds it to nothing", "figure")
                continue
            words = self.backed(where, what, note["held"], pack, listed)
            plain = converted(note["text"], words)
            said = unquoted([unclocked(plain)], list(map(unclocked, words)))
            for value in sorted(set(said) - self.of_the_cut(document["profile"]) - at_floor):
                self.fault(where, f"{what}: {value} is said and not quoted", "figure")
            times = set().union(*(clocks(w) for w in words))
            for worked_out in note.get("worked", []):
                times |= clocks(worked_out)
            for found in sorted(clocks(note["text"]) - times):
                message = f"{what}: {found // 60:02}:{found % 60:02} is said and not quoted"
                self.fault(where, message, "figure")
        self.profile(where, document["profile"])
        craft, plan = document["craft"], document["plan"]
        self.links += 1
        self.need(where, "graphic", craft["graphic"], "the craft")
        self.backed(where, "the craft's length", craft["length-held"], pack, listed)
        self.picture(where, plan["picture"], drawings=False)
        record = (self.singles.get("pictures") or {}).get(plan["picture"], {})
        if record and not record.get("map"):
            self.fault(where, f"the plan '{plan['picture']}' is not recorded as a map", "figure")

    def of_the_cut(self, profile):
        """The figures the cut itself gives, as a text may round them."""
        found = {profile["grid-landing-m"], profile["grid-deepest-m"], profile["km"]}
        found |= {profile["today-apart-km"]}
        rounded = {round(v, -2) for v in found if v > 1000} | {round(v) for v in found}
        return (
            {f"{v:g}" for v in found | rounded}
            | {f"{v:g} m" for v in rounded}
            | {f"{v:g} km" for v in rounded}
        )

    def profile(self, where, profile):
        points = profile["points"]
        along = [p[0] for p in points]
        if along != sorted(along) or not along[0] == 0 <= profile["landing-km"] <= along[-1]:
            self.fault(where, "the profile does not run from 0 past the landing", "figure")
            return
        at_landing = at_minute(points, profile["landing-km"])
        if abs(at_landing - profile["grid-landing-m"]) > 60:
            self.fault(where, "the grid's depth at the landing is not the profile's", "figure")
        if abs(max(p[1] for p in points) - profile["grid-deepest-m"]) > 1:
            self.fault(where, "the grid's deepest is not the profile's", "figure")

    def backed(self, where, what, held, pack, listed):
        """Each entry's quoted words are in its piece or its source's passages; gives them all."""
        words = []
        for part in held:
            if "ref" in part:
                self.quoted(where, what, part)
            else:
                source = part["source"]
                self.listed_sources(where, what, [source], listed)
                passages = (pack or {}).get(source, {}).get("excerpts", [])
                for text in part["quoted"]:
                    if not any(holds(passage, text) for passage in passages):
                        message = f"{what}: {source} does not hold '{text}'"
                        self.fault(where, message, "figure")
            words += part["quoted"]
        return words

    def quoted(self, where, what, part, said=()):
        """The words quoted are in the piece referred to, and every figure said is in them."""
        ref = part["ref"]
        self.ref(where, ref)
        if ref["kind"] not in self.catalogue + self.written:
            message = f"{what}: {ref['kind']}/{ref['id']} is no piece whose words can be quoted"
            self.fault(where, message, "figure")
        found = self.entries.get((ref["kind"], ref["id"]))
        if found is None:
            return
        text = list(shown_text(found))
        for words in part["quoted"]:
            if not any(holds(one, words) for one in text):
                message = f"{what}: {ref['kind']}/{ref['id']} does not hold '{words}'"
                self.fault(where, message, "figure")
        for value in sorted(set(unquoted(said, part["quoted"]))):
            self.fault(where, f"{what}: {value} is said and not quoted", "figure")
        withheld = not found.get("reviewed") or found.get("state") == "planned"
        if ref["kind"] in self.written and withheld:
            message = f"{what} quotes {ref['kind']}/{ref['id']}, which a release withholds"
            self.release(where, [("figure", message)])

    def depth_fault(self, where, what, depth, how=""):
        self.fault(where, f"{what}: {depth:g} m{how} is not what its words say", "figure")

    def depth(self, where, what, depth, placed, quoted):
        if not placed_as_said(depth, placed, quoted):
            self.depth_fault(where, what, depth, f", placed at the {placed}," if placed else "")

    def drawing(self, where, what, part, name):
        """A drawing is of the thing it stands beside: its record and the piece both name it."""
        drawing = part.get("drawing")
        if not drawing:
            return
        self.links += 1
        self.need(where, "graphic", drawing["graphic"], f"{what}: drawing")
        record = (self.singles.get("graphics") or {}).get(drawing["graphic"])
        found = self.entries.get((part["ref"]["kind"], part["ref"]["id"]))
        if record is None or found is None:
            return
        subject = drawing["subject"]
        kept = " ".join(record.get(key, "") for key in ("name", "sci", "note", "look"))
        if not names(kept, subject):
            message = f"{what}: the record of {drawing['graphic']} does not name its subject"
            self.fault(where, message, "figure")
        if not names(" ".join([name, *prose(found)]), subject):
            message = f"{what}: the piece does not name the drawing's subject"
            self.fault(where, message, "figure")
        scientific = (found.get("scientific_name") or {}).get("value")
        if part["ref"]["kind"] == "species" and scientific and "sci" in record:
            if not scientific.startswith(record["sci"]):
                message = f"{what}: {drawing['graphic']} draws {record['sci']}, not {scientific}"
                self.fault(where, message, "figure")

    def glossary(self, where, document):
        ids = [term["id"] for term in document["terms"]]
        self.repeated(where, "term id", ids)
        self.repeated(where, "source id", [s["id"] for s in document["sources"]])
        for term in document["terms"]:
            for other in term.get("see", []):
                self.links += 1
                self.need(where, "term", other, "see")
        self.reviewed_file(where, document)
        self.inline(where, document)
        self.release(where, review_faults(document))
        if not document["sources"]:
            self.release(where, [("piece", "no source is listed")])

    def science(self, where, document):
        self.reviewed_file(where, document)
        self.release(where, review_faults(document))

    def lists(self, where, document):
        for name in ("reading", "watching"):
            self.repeated(where, f"{name} section id", [s["id"] for s in document[name]])
            entries = [entry for section in document[name] for entry in section["entries"]]
            self.repeated(where, f"{name} entry id", [entry["id"] for entry in entries])
            for entry in entries:
                self.repeated(where, "source id", [s["id"] for s in entry["sources"]])
                if "cover" in entry:
                    self.cover(where, entry["cover"])
                for ref in entry.get("goes", []):
                    self.ref(where, ref)
        self.reviewed_file(where, document)
        self.release(where, review_faults(document))

    def cover(self, where, ident):
        self.picture(where, ident, drawings=False)
        record = (self.singles.get("pictures") or {}).get(ident)
        if record is None:
            return
        if record["licence_id"] != IDENTIFICATION or "taken" not in record:
            message = f"cover '{ident}' is recorded as {IDENTIFICATION}, with the day it was taken"
            self.fault(where, message, "licence")

    def pictures(self, where, document):
        for ident, record in document.items():
            for group, message in terms_faults(ident, record):
                self.fault(where, message, group)
            if "map" in record or "marks" in record:
                self.marks(where, ident, record)
            self.release(where, picture_faults(ident, record))

    def graphics(self, where, document):
        """Nothing here is refused by a release: the page shows a label's words, not a position."""

    def order(self, where, document):
        for section in document["sections"]:
            self.need(where, "science-section", section)
        self.need(where, "story", document["lead_story"], "lead_story")
        held = {collection["id"] for collection in document["collections"]}
        for collection in document["collections"]:
            if "row" in collection and collection["row"] not in held - {collection["id"]}:
                message = f"collection '{collection['id']}' joins the row of no other collection"
                self.fault(where, message, "relation")
        self.repeated(where, "collection id", [c["id"] for c in document["collections"]])
        for collection in document["collections"]:
            for story in collection["stories"]:
                self.need(where, "story", story)

    def lens(self, where, document):
        for item in document:
            self.links += 1
            self.need(where, "term", item["term"])
            if "target" in item:
                self.ref(where, item["target"])

    def data_views(self, where, document):
        self.repeated(where, "view id", [view["id"] for view in document])

    def metric_first(self, where, name, document):
        for field, figure, sentence in imperial_faults(name, document):
            message = f"{field}: '{figure}' has no metric figure before it: {sentence}"
            self.fault(where, message, "figure")

    def standing(self, where, document):
        """Held against the texts once all of them are read (``standing_sentences``)."""

    def standing_sentences(self):
        """The list of what is true only for now names each such sentence of ours and no other."""
        if self.singles.get("standing", []) is None:
            return
        documents = [(f"{kind}/{stem}", found) for (kind, stem), found in self.entries.items()]
        documents += list(self.singles.items())
        spoken = [
            (piece, sentence)
            for piece, document in documents
            if document is not None
            for sentence in standing.speaking_of_now(f"{piece.rpartition('/')[2]}.json", document)
        ]
        for message in standing.list_faults(self.singles.get("standing", []), spoken):
            self.fault("content/standing.json", message, "figure")

    def promises(self):
        """A text that says a piece is still to come, when that piece is there in full."""
        titles = {
            document["title"]
            for kind in TITLED
            for document in self.records(kind).values()
            if document.get("state", "full") == "full" and "title" in document
        }
        documents = [
            (f"content/{kind}/{stem}.json", document)
            for (kind, stem), document in self.entries.items()
        ] + [(f"content/{name}.json", document) for name, document in self.singles.items()]
        for where, document in documents:
            if document is None:
                continue
            for text in prose(document):
                for sentence in sentences(text):
                    if not any(phrase in sentence.lower() for phrase in PROMISES):
                        continue
                    # A title that matches no full piece is no fault here: it may name a piece
                    # that is planned or not written. The reference rules check ids, not prose.
                    for title in sorted(titles):
                        if named_in(sentence, title):
                            self.fault(where, f"'{title}' is there in full: {sentence}", "promise")

    def records(self, kind):
        return {i: d for (k, i), d in self.entries.items() if k == kind and d is not None}

    def held(self, message):
        self.fault("content/checks.json", message, "check")

    def declared(self):
        path = self.content / "checks.json"
        if not path.is_file():
            return
        checks = load(path, self.faults, "content/checks.json")
        if checks is None:
            return
        for name in sorted(set(checks) - set(CHECKS)):
            self.held(f"'{name}' is no check")
        for kind, least in checks.get("minimum", {}).items():
            if len(self.records(kind)) < least:
                self.held(f"{len(self.records(kind))} records of {kind}, fewer than {least}")
        for pin in checks.get("pins", []):
            self.pin(pin)
        if "story_verdicts" in checks:
            found = {
                ident: sum(len(c.get("verdicts", [])) for c in story["chapters"])
                for ident, story in self.records("story").items()
            }
            found = {ident: n for ident, n in found.items() if n}
            wanted = checks["story_verdicts"]
            for ident in sorted(found.keys() | wanted.keys()):
                if found.get(ident) != wanted.get(ident):
                    self.held(
                        f"story/{ident}: {found.get(ident, 0)} verdicts, "
                        f"declared {wanted.get(ident, 0)}"
                    )
        if "feature_articles_with_size" in checks:
            places = self.records("place")
            sized = sum("size" in places.get(i, {}) for i in self.records("feature-article"))
            if sized != checks["feature_articles_with_size"]:
                self.held(
                    f"{sized} feature articles have a length, "
                    f"declared {checks['feature_articles_with_size']}"
                )
        if checks.get("pictures_exempt") and not (self.content / content_store.EXEMPT).is_file():
            self.held(f"there is no {content_store.EXEMPT}")
        if checks.get("records_complete"):
            self.complete()
        if "figures_asked" in checks:
            measured = json.loads(MEASURED.read_text(encoding="utf-8"))
            articles = self.records("science-article")
            for figure, idents in checks["figures_asked"].items():
                for ident in idents:
                    rows = (articles.get(ident, {}).get("live") or {}).get("rows", [])
                    if figure not in {measured.get(row["label"]) for row in rows}:
                        self.held(f"science-article/{ident} asks for no '{figure}'")

    def complete(self):
        """Every picture and drawing record says what is stored, with or without the files."""
        for name in ("pictures", "graphics"):
            for ident, record in (self.singles.get(name) or {}).items():
                missing = [field for field in ("sha256", "bytes") if field not in record]
                if not {"master", "no_master"} & record.keys():
                    missing.append("master or no_master")
                for field in missing:
                    self.held(f"content/{name}.json: {ident} has no {field}")

    def pin(self, pin):
        kind, _, ident = pin["record"].partition("/")
        value = self.records(kind).get(ident)
        for step in pin["at"].split("."):
            value = value.get(step) if isinstance(value, dict) else None
        name = f"{pin['record']} {pin['at']}"
        if "is" in pin and value != pin["is"]:
            self.held(f"{name} is not {pin['is']!r}")
        if "holds" in pin and pin["holds"] not in (value or ""):
            self.held(f"{name} does not hold {pin['holds']!r}")

    def store(self, pictures):
        """The rules of the content store (RFC-019): records, stored files and their sizes."""
        content = self.content
        # A record file that did not load is a fault already, and nothing can be held against it.
        if any(self.singles.get(name, {}) is None for name in ("pictures", "graphics")):
            return
        if not content_store.has_store(content, pictures):
            print("store: not checked: no pictures", file=sys.stderr)
        for where, message in content_store.store_faults(content, pictures):
            self.fault(where, message, "store")

    def run(self):
        self.read_all()
        for (kind, stem), document in self.entries.items():
            if document is None:
                continue
            where = f"content/{kind}/{stem}.json"
            if document["id"] != stem:
                self.fault(where, f"id '{document['id']}' differs from the file name", "schema")
            if kind in self.catalogue:
                self.entry(where, kind, document)
            else:
                self.piece(where, kind, document)
            self.metric_first(where, f"{stem}.json", document)
        for name, document in self.singles.items():
            if document is not None:
                getattr(self, name.replace("-", "_"))(f"content/{name}.json", document)
                self.metric_first(f"content/{name}.json", f"{name}.json", document)
        self.promises()
        self.standing_sentences()
        self.declared()

    def summary(self):
        counts = ", ".join(f"{label} {self.counts[group]}" for group, label in GROUPS)
        return (
            f"{self.files} files, {self.facts} facts, {self.links} links by id; "
            f"faults: {len(self.faults)} ({counts}); source check {'on' if self.strict else 'off'}"
        )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-source-check", action="store_true")
    parser.add_argument("--content", type=Path, default=roots.content_dir())
    parser.add_argument("--research", type=Path, help="default: docs/research beside the content")
    args = parser.parse_args()

    content = args.content.resolve()
    # Unnamed, the source packs are the ones that stand beside the content.
    research = args.research or (
        roots.research_dir()
        if os.environ.get("BATHYS_RESEARCH_DIR")
        else content.parent / "docs" / "research"
    )
    research = research.resolve()
    roots.report(content=content, research=research)
    check = Check(content, strict=not args.no_source_check, research=research)
    check.run()
    check.store(roots.pictures_dir())
    for line in check.faults:
        print(line)
    print(check.summary())
    return 1 if check.faults else 0


if __name__ == "__main__":
    sys.exit(main())
