# UX contracts (UXS)

A UXS is the static visual contract of one surface: tokens, layout
rules, component states and accessibility targets. It does not specify
behaviour. Animation timing, debounce, transitions and keyboard
sequences belong in an RFC; a UXS section that starts to read like a
sequence of events is an RFC paragraph in disguise.

[BA_IA](BA_IA.md) is the UX reference: surfaces, navigation, URL
structure, shell regions and shared tokens. Every UXS anchors to it.
[UXS_TEMPLATE](UXS_TEMPLATE.md) is the skeleton; it carries a Visual
fidelity field that says whether the contract was drafted from text or
verified against a prototype.

To add a UXS, copy the template to `docs/uxs/UXS-NNN-slug.md`, add a row
below and update the surface map in BA_IA. A UXS drafted before the
clickable mock-up exists says so in its Visual fidelity field and is
realigned when the mock-up arrives. The mock-up does not exist yet, so
no UXS is drafted.

## UXS documents

None yet. One per surface is expected once the mock-up exists; the
surfaces are listed in the [surface map](BA_IA.md#surface-map).
