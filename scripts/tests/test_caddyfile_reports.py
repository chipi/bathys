"""A fault report reaches the collector without its sender's address (ADR-023).

Behind Cloudflare a request carries the visitor's address in more headers than X-Forwarded-For, and
the collector takes it from any of them (BATHYS-WEB-PROD-2, v1.2.0's first prod week). The visit
counter keeps them: it needs the country (ADR-023).
"""

import re
from pathlib import Path

CADDYFILE = Path(__file__).resolve().parent.parent.parent / "stack" / "Caddyfile"

#: Every header a proxy in front may put the visitor's address or place in.
ADDRESS = (
    "X-Forwarded-For",
    "X-Real-IP",
    "True-Client-IP",
    "Forwarded",
    "CF-Connecting-IP",
    "CF-Connecting-IPv6",
    "CF-IPCountry",
)


def block(name):
    text = CADDYFILE.read_text()
    start = text.index(f"handle {name} {{")
    depth = 0
    for at in range(start, len(text)):
        if text[at] == "{":
            depth += 1
        elif text[at] == "}":
            depth -= 1
            if depth == 0:
                return text[start : at + 1]
    raise ValueError(f"handle {name} does not close")


def removed(section):
    names = re.findall(r"header_up\s+-(\S+)", section)
    return lambda header: any(
        header.lower() == name.lower()
        or (name.endswith("*") and header.lower().startswith(name[:-1].lower()))
        for name in names
    )


def test_a_fault_report_is_forwarded_without_any_address_of_its_sender():
    gone = removed(block("/e/"))
    kept = [header for header in ADDRESS if not gone(header)]
    assert kept == [], f"/e/ forwards {', '.join(kept)} to the collector"


def test_the_visit_counter_keeps_the_address_it_reads_the_country_from():
    assert not removed(block("/s/api/send"))("CF-Connecting-IP")
