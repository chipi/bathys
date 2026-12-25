# Bathys — Vision

## BA-01 · Vision

> v0.6 · Draft · December 2026
> What changed in v0.6 (2026-12-26): what Bathys passes on (D95).
> What changed in v0.5 (2026-12-25): V1 holds data from 2020; the long
> record is V2 (D93).
>
> Updated: scope narrowed to the ocean. No news, no incidents taken
> from text, no text corpus; events come from measured data. MCP is
> deferred to the end. Open-data audience reworded: Bathys is not an
> API hub (owner, 2026-12-23). Earlier in v0.3: Bathys runs on a platform that
> holds ocean data under a narrative interface built the way the orrery
> was, with the living ocean, evidence behind every claim, and credited
> sources. Written before prototypes.

---

## Why Bathys exists

The ocean covers 71% of the Earth's surface. About half of Earth's oxygen comes from it. It has taken up more than 90% of the excess heat in the climate system, and it regulates the climate of every place on land. It is the origin of life, the highway of human civilisation, and the last great frontier of scientific exploration.

It is also almost completely invisible to most people.

*(Every figure in this vision is traced in BA-03 Appendix A, "Figures in BA-01"; Bathys's rule that every number is traced applies to its own vision too.)*

Less than a third of the ocean floor has been mapped to modern standards. Of an estimated 700,000 to one million marine species, only about 226,000 had been formally described when that estimate was made; most of the ocean's life is still unnamed. The deepest point on Earth, the Challenger Deep, had been reached by 27 people by mid-2022: about twice the twelve who walked on the Moon, and still a few dozen in all of history.

Bathys exists to change that relationship. Not through advocacy, and not through alarm — through wonder.

The name comes from the Greek *bathys*: deep. It is the root of bathyscaphe, bathymetry, the bathypelagic zone. It is what you become when you go below.

---

## What Bathys is

Bathys is a learning laboratory for the ocean — a place where anyone, from a child doing a school project to a technical diver planning a trimix dive to a researcher tracing the history of deep-sea exploration, can find something true and beautiful and surprising.

Bathys is the orrery of the ocean, and it is an ocean data platform. Neither half is decoration for the other.

It has two halves. Underneath is a platform that collects the ocean's measured record every day — temperature since 1981, floats, species sightings, protected areas, storm tracks, live expeditions, research vessel positions — and keeps every number tied to its source. On top is an interface that tells stories with that record: guided tours, timelines, essays, a globe you can scrub through forty years of ocean, a page for every place, species, vessel and person.

The forty years are where Bathys is going. V1 is an MVP on real data from 2020 only, and the long record is V2 (D93 of the [owner's decisions](../wip/2026-12-24-owner-decisions.md)).

It is built around nine ideas:

**The globe is the entry point.** The ocean is one connected system. You begin with the whole planet, see the bathymetric topology of the seafloor rendered in real data, watch the great current systems move, and zoom in to any point of interest from there. Every other section of Bathys is reachable from the globe.

**Built in three dimensions.** The ocean is a volume, not a map. Bathys is graphically intense on purpose. Its 3D is the ocean itself: from the globe you go down into the sea and explore it like a map of the world, but below the surface, with ridges, valleys, trenches and shelves built from real depth soundings, and the water's temperature and currents at every depth above them. Later, chosen places get richer: wrecks and sites in detail, then the vessels, submersibles and habitats that took people down, and the animals at their true scale. The data is drawn into the same scenes — forty years of temperature wrapped around the globe, a float's profile standing in the water column. If the orrery made space feel near, Bathys should make the deep feel walkable.

**Depth changes everything.** The visual language of Bathys shifts as you go deeper — from sunlit turquoise at the surface, through rich blue-green at reef depth, into deep indigo at the mesopelagic, and near-black in the abyss. The interface is tuned to the depth context of what you are looking at. Science feels different from diving, and the deep sea feels different from the coral triangle. This is intentional.

**Science is primary, beauty is the delivery mechanism.** Every number in Bathys traces back to a paper, a dataset, or a primary source. The decompression simulator runs real Bühlmann ZHL-16 computations. The species data comes from OBIS and the IUCN Red List. The MPA polygons are WDPA data, refreshed by the platform. But the way all of this is presented — the custom illustrations, the interactive depth cross-sections, the animated current flows — is designed to make rigour feel like discovery, not homework.

**Exploration is human.** The history of going underwater is one of the great stories of the 20th century. Cousteau and Calypso. Walsh and Piccard in the Trieste. Ballard and the Titanic. Cameron alone at Challenger Deep. Ballesta in his illuminated deep. These stories live in Bathys not as footnotes but as chapters — with photographs, with context, with the vessels and instruments and people who made them possible. Ocean science is not anonymous.

**The ocean is global.** The science comes from JAMSTEC, IFREMER, AWI, MBARI and Shirshov as much as from Scripps and Woods Hole. The explorers come from France, Russia, Japan, Colombia, Sri Lanka, Australia and Germany as much as from the United States. The biodiversity is centred in Indonesia and the Eastern Pacific, not the Caribbean. Bathys reflects the ocean as it actually is.

**The ocean is changing, and Bathys watches it.** The ocean of 2026 is not the ocean of 1981. Marine heatwaves, bleaching alerts, record temperatures, storms: Bathys detects them in the data as they happen and places each one in the long record, so a single event becomes a moment in a forty-year story rather than an isolated alarm. Events carry their evidence and an honest status — confirmed, detected or retracted — and say which authority or which method stands behind them.

**Every story has its evidence.** A story in Bathys is built from records, not from memory. Each claim links to the dataset, the variable, the date and the area it was measured in, or to the paper or report that Bathys cites for it. Papers and reports are cited sources, not ingested content. You can always open the drawer and see where a sentence came from.

**Protection is part of the story.** About 15,000 marine protected areas (WDPA, count as of its monthly release) cover roughly 8% of the ocean. The target is 30% by 2030. The gap between those two numbers is one of the most consequential facts in ocean science. Bathys shows where every protected area is, what it protects, and how effective that protection actually is. This is not a conservation campaign — it is an honest account.

---

## Who Bathys is for

Bathys has four audiences, each real and each distinct:

**The curious non-specialist.** Someone who watched a Blue Planet episode and wanted to go deeper. Someone who dives recreationally and wants to understand what they are seeing. Someone who came across coral bleaching or deep-sea mining and wanted the full picture. Bathys meets them at the globe and takes them as far as they want to go.

**The diver.** Recreational, technical, freediver. After V1 (owner, 2026-12-24, D4), the Lab gives them a decompression simulator built on real published algorithms — Bühlmann ZHL-16, VPM-B, RGBM — that explains the physics of what is happening in their tissues on every dive. The world's top 100 dive sites, mapped, with galleries and species lists. The physics of light, pressure, sound, and gas at depth explained with the specificity a diver needs. This is not a dive planning tool — it is the science behind the dive, made beautiful.

**The student and researcher.** Someone doing marine biology or oceanography who wants a reference that is both scientifically rigorous and genuinely navigable. Every claim cited, every dataset sourced, every algorithm traceable to primary literature. The Credits and Library pages are a serious academic resource, not an afterthought.

**The person who wants to know where the numbers come from.** Someone who wants the record itself, not only the story. Bathys is not an API hub (owner, 2026-12-23): it offers no downloads and no public data API, and passes a provider's values to its own pages only where that dataset's terms allow it (D95; ADR-016). the Sources and credits page lists each source, its licence, its credit line and a link to the provider's own download. Charts and pages can be cited and shared; raw data comes from the providers. Tools that AI assistants can call (MCP) come later and explain, with citations and links; they do not hand out data.

---

## What makes Bathys different

There are ocean education websites. There are dive planning apps. There are scientific data portals. There are natural history museum exhibits about marine life.

Bathys is none of these things, and all of them at once.

The combination that does not currently exist — leading-edge interactive technology, genuine scientific rigour, a living record of the ocean that updates every day, evidence behind every sentence, global perspective, personal photographic content from a working underwater photographer, and a design sensibility serious enough to make complex science feel like the best magazine you have ever read — is the combination Bathys is built to be.

Ocean data portals have the record but no story. Documentaries have the story but no record. Bathys puts the two in the same place.

The orrery proved the model works: a single-person project, built carefully, can produce something that feels like it came from a major institution. Bathys applies that same rigour to the ocean, which is a bigger subject, a broader audience, and a more urgent story.

---

## The design soul

The orrery was space: dark, precise, amber and gold, the aesthetic of an instrument.

Bathys is water: alive, layered, shifting. Light through the surface at noon. The blue-black at 200 metres. The total dark below 1000 metres interrupted only by bioluminescence. The visual register of the interface responds to depth — not as a gimmick but as a way of making the user feel where they are.

The typography is clean and editorial. The illustrations are custom, not stock. The photography is real — not curated from agencies but from the ocean floor itself, shot by the person who built the project. This is a place that has been to the places it is describing.

---

## What success looks like

After V1, a technical diver runs the decompression simulator and recognises the Bühlmann compartment curves from their own dive computer.

A marine biology student uses the species pages in the Atlas as a reference and finds the citations accurate and the OBIS data current.

A twelve-year-old arrives at the globe, zooms into Raja Ampat, and spends forty minutes reading about coral.

A researcher at IFREMER finds their institution credited accurately and their data properly attributed.

Someone who has never dived in their life watches the animated thermohaline conveyor belt and understands, for the first time, why the Atlantic stays warm.

A reader hears about a marine heatwave in the Mediterranean, opens Bathys, and finds it on the globe — with the temperature record behind it, the last ten years of heatwaves in the same sea, and the bleaching alerts that followed.

A teacher cites a Bathys chart in a lesson, follows its source link to the provider's own download, and every number still carries its source.

Jacques Cousteau's granddaughter, if she ever sees it, recognises the spirit that drove Calypso.

---

## Changelog

- v0.6 · 2026-12-26 · "Redistributes no provider data" corrected to what D95 and ADR-016 allow.

*Bathys — BA-01 Vision · v0.6 · December 2026*
