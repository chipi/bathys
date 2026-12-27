#!/usr/bin/env bash
# Document checklist for docs/: gating sentences, anchors, required sections,
# index-versus-map agreement and voice rules. Run from anywhere; it changes to
# the repository root. Exit status 0 when every check that applies passes.
#
# Every check is a grep, find or shell command. A check for a type of document
# is skipped, with a line saying so, when no document of that type exists yet.
# AGENTS.md explains each rule.

set -u

cd "$(dirname "$0")/.." || exit 2

fails=0
checks=0
skips=0

pass() { checks=$((checks + 1)); }
fail() { checks=$((checks + 1)); fails=$((fails + 1)); echo "FAIL  $1"; }
warn() { echo "WARN  $1"; }
skip() { skips=$((skips + 1)); echo "SKIP  $1"; }

# have_files GLOB: true when the glob matches at least one file.
have_files() { compgen -G "$1" > /dev/null; }

# require_all LABEL PATTERN GLOB: every file of GLOB must match PATTERN (basic
# regular expression); each file that does not is reported.
require_all() {
  local label=$1 pattern=$2 glob=$3 f
  for f in $glob; do
    if grep -q -- "$pattern" "$f"; then pass; else fail "$f: missing $label"; fi
  done
}

# forbid_all LABEL PATTERN GLOB: no file of GLOB may match PATTERN (extended).
forbid_all() {
  local label=$1 pattern=$2 glob=$3 f
  for f in $glob; do
    if grep -qE -- "$pattern" "$f"; then fail "$f: $label"; else pass; fi
  done
}

# map_ids FILE PREFIX: identifiers (PREFIX-nnn) at the start of table rows in
# the "## map" section of FILE.
map_ids() {
  local file=$1 prefix=$2
  awk -v heading="## map" '
    $0 == heading { inmap = 1; next }
    /^## / && inmap { inmap = 0 }
    inmap { print }
  ' "$file" | grep -oE "^\| *\[?${prefix}-[0-9]+" | grep -oE "${prefix}-[0-9]+" | sort -u
}

index_ids() {
  local file=$1 prefix=$2
  grep -oE "^\| *\[?${prefix}-[0-9]+" "$file" | grep -oE "${prefix}-[0-9]+" | sort -u
}

echo "== Templates carry their gating sentences"
if [ -f docs/prd/PRD_TEMPLATE.md ]; then
  require_all '"Why this is a PRD"' "Why this is a PRD" docs/prd/PRD_TEMPLATE.md
else skip "PRD template absent"; fi
if [ -f docs/rfc/RFC_TEMPLATE.md ]; then
  require_all '"Why this is an RFC"' "Why this is an RFC" docs/rfc/RFC_TEMPLATE.md
  require_all '"Closing evidence"' "Closing evidence" docs/rfc/RFC_TEMPLATE.md
  require_all '"Closing slice"' "Closing slice" docs/rfc/RFC_TEMPLATE.md
else skip "RFC template absent"; fi
if [ -f docs/uxs/UXS_TEMPLATE.md ]; then
  require_all '"Visual fidelity"' "Visual fidelity" docs/uxs/UXS_TEMPLATE.md
  require_all '"Why this UXS exists"' "Why this UXS exists" docs/uxs/UXS_TEMPLATE.md
else skip "UXS template absent"; fi
if [ -f docs/adr/ADR_TEMPLATE.md ]; then
  require_all '"Alternatives considered"' "Alternatives considered" docs/adr/ADR_TEMPLATE.md
  require_all 'a TA anchor' "TA anchor" docs/adr/ADR_TEMPLATE.md
else skip "ADR template absent"; fi

echo "== PRDs"
if have_files 'docs/prd/PRD-*.md'; then
  g='docs/prd/PRD-*.md'
  require_all '"Why this is a PRD" gating sentence' "Why this is a PRD" "$g"
  require_all 'an anchor to PA ("PA §")' "PA §" "$g"
  require_all 'a "sharpest threat" section' "sharpest threat" "$g"
  require_all 'a Sources line' '^> \*\*Sources\*\*' "$g"
  forbid_all 'FR-style numbered requirements' '^### FR[0-9]|^### FR[0-9]\.[0-9]' "$g"
else skip "no PRD-*.md yet"; fi

echo "== RFCs"
if have_files 'docs/rfc/RFC-*.md'; then
  g='docs/rfc/RFC-*.md'
  require_all '"Why this is an RFC" gating sentence' "Why this is an RFC" "$g"
  require_all 'a TA anchor' "TA §\|TA anchor" "$g"
  require_all '"Alternatives considered"' "Alternatives considered" "$g"
  require_all '"Closes into" or "How this closes"' "Closes into\|How this closes" "$g"
  require_all '"Closing evidence"' "Closing evidence" "$g"
  require_all 'a "Closing slice"' "Closing slice" "$g"
else skip "no RFC-*.md yet"; fi

echo "== ADRs"
if have_files 'docs/adr/ADR-[0-9]*.md'; then
  g='docs/adr/ADR-[0-9]*.md'
  require_all 'a Status of Accepted or Superseded' "Status.*\(Accepted\|Superseded\)" "$g"
  require_all '"Alternatives considered"' "Alternatives considered" "$g"
  require_all 'a TA anchor' "BA_TA.md\|TA anchor\|TA §" "$g"
  forbid_all 'status Proposed (an ADR commits; a proposal is an RFC)' 'Status.*Proposed' "$g"
  for f in $g; do
    lines=$(wc -l < "$f")
    [ "$lines" -gt 100 ] && warn "$f: $lines lines (target: under 100)"
  done
else skip "no ADR-*.md yet"; fi

echo "== UXS documents"
if have_files 'docs/uxs/UXS-*.md'; then
  g='docs/uxs/UXS-*.md'
  require_all 'an IA anchor' "IA anchor" "$g"
  require_all 'a Visual fidelity field' "Visual fidelity" "$g"
  require_all '"Why this UXS exists"' "Why this UXS exists" "$g"
  require_all 'a Boundary note' "Boundary note" "$g"
  require_all 'acceptance criteria' "Acceptance criteria\|## Acceptance" "$g"
  for f in $g; do
    states=$(grep -oE "Default|Hover|Active|Focus|Disabled|Loading|Empty|Error" "$f" | sort -u | wc -l)
    if [ "$states" -lt 8 ]; then fail "$f: only $states of 8 component states"; else pass; fi
  done
else skip "no UXS-*.md yet"; fi

echo "== Reference documents"
check_reference() {
  local file=$1 name=$2; shift 2
  local s
  if [ ! -f "$file" ]; then skip "$name absent"; return; fi
  for s in "$@"; do
    if grep -q "^## $s\$" "$file"; then pass; else fail "$file: missing section \"$s\""; fi
  done
  last=$(grep -E '^## ' "$file" | tail -1)
  if [ "$last" = "## Changelog" ]; then pass; else fail "$file: the last section is not Changelog"; fi
}
check_reference docs/prd/BA_PA.md PA audiences promises principles
check_reference docs/uxs/BA_IA.md IA overview surfaces topbar-patterns navigation \
  url-structure shell-regions state-persistence entry-points surface-map shared-tokens
check_reference docs/adr/BA_TA.md TA components contracts constraints stack map

echo "== Indexes mirror the state board and the folders"
if [ -f docs/adr/BA_TA.md ]; then
  if [ -f docs/rfc/index.md ]; then
    a=$(map_ids docs/adr/BA_TA.md RFC); b=$(index_ids docs/rfc/index.md RFC)
    if [ "$a" = "$b" ]; then pass; else
      fail "rfc/index.md and TA map list different RFCs"; diff <(echo "$a") <(echo "$b"); fi
  else skip "rfc/index.md absent"; fi
  if [ -f docs/adr/index.md ]; then
    a=$(map_ids docs/adr/BA_TA.md ADR); b=$(index_ids docs/adr/index.md ADR)
    if [ "$a" = "$b" ]; then pass; else
      fail "adr/index.md and TA map list different ADRs"; diff <(echo "$a") <(echo "$b"); fi
  else skip "adr/index.md absent"; fi
else skip "TA absent, so no map to compare"; fi

index_lists_files() {
  local dir=$1 prefix=$2 f id
  for f in "$dir"/"$prefix"-[0-9]*.md; do
    [ -e "$f" ] || return 0
    id=$(basename "$f" | grep -oE "^${prefix}-[0-9]+")
    if grep -q "$id" "$dir/index.md"; then pass; else fail "$dir/index.md does not list $id"; fi
  done
}
have_files 'docs/prd/PRD-[0-9]*.md' && index_lists_files docs/prd PRD
have_files 'docs/rfc/RFC-[0-9]*.md' && index_lists_files docs/rfc RFC
have_files 'docs/uxs/UXS-[0-9]*.md' && index_lists_files docs/uxs UXS
have_files 'docs/adr/ADR-[0-9]*.md' && index_lists_files docs/adr ADR

echo "== Open questions"
oq=docs/concept/BA-04-technical-architecture.md
if [ -f "$oq" ]; then
  defined=$(grep -oE '^\| (OQ-[0-9]+) \|' "$oq" | grep -oE 'OQ-[0-9]+' | sort -u)
  used=$(grep -rhoE 'OQ-[0-9]+' docs README.md 2>/dev/null | sort -u)
  missing=$(comm -13 <(echo "$defined") <(echo "$used"))
  if [ -z "$missing" ]; then pass; else fail "OQ ids used but not listed in BA-04 section 21: $(echo $missing)"; fi
else skip "BA-04 absent"; fi

echo "== Voice spot-checks"
out=$(grep -rniE "the user shall" docs README.md 2>/dev/null)
if [ -n "$out" ]; then fail "\"the user shall\" found"; echo "$out"; else pass; fi
out=$(grep -rniE "in order to|it is worth noting|at this point in time" docs README.md 2>/dev/null)
if [ -n "$out" ]; then fail "filler phrase found"; echo "$out"; else pass; fi
# public_check NAME LABEL: one check of scripts/docs_public_check.py. Exit status 3 says that it
# had nothing to check against.
public_check() {
  local out status
  out=$(python3 scripts/docs_public_check.py "$1")
  status=$?
  case $status in
    0) pass ;;
    3) skip "$2: $out" ;;
    *) fail "$2"; echo "$out" ;;
  esac
}
public_check emoji "emoji or symbol in the definition documents or README"
echo "== Public-safe content"
if grep -rnE '/home/[a-z]|/Users/[a-z]|\.ts\.net' docs README.md AGENTS.md 2>/dev/null | grep -q .; then
  fail "local path or host name found"; grep -rnE '/home/[a-z]|/Users/[a-z]|\.ts\.net' docs README.md AGENTS.md
else pass; fi
public_check paths "local path in a tracked file"
public_check names "private repository name in a tracked file"
if command -v git > /dev/null && git rev-parse --git-dir > /dev/null 2>&1; then
  data=$(git ls-files | grep -E '\.(nc|nc4|grib2?|h5|hdf|zarr|tiff?|parquet|csv|pmtiles|mbtiles|glb|gltf|ktx2)$' || true)
  if [ -z "$data" ]; then pass; else fail "provider or derived data tracked in git:"; echo "$data"; fi
else skip "not a git checkout, tracked-data check skipped"; fi

echo
echo "docs_check: $checks checks, $fails failed, $skips skipped"
if [ "$fails" -eq 0 ]; then echo "DOCS CHECK: PASS"; exit 0; fi
echo "DOCS CHECK: FAIL"
exit 1
