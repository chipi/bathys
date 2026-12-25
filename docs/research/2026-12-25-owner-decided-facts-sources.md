# The sources of the fourteen facts decided by the owner

> Source record for the catalogue facts of owner decision D106, gathered on 25 December 2026. An independent reviewer
> re-checks them before they are committed.

## Method

D106 decides a value for each fact that the sourcing records leave open, or removes the fact. Here, and only here, a
value changes. Each page is opened on 25 December 2026 and matched against its text: HTML stripped of markup, PDF files
through pdftotext, the CMS Word file through its XML. The paper by Anderson and others is read through the Europe PMC
full text (<https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9545296/fullTextXML>), because the PubMed Central
address answers this client with a browser check; the entry cites the PubMed Central address that the species review
names. The verdicts are: stated; derived, where the value is a conversion, shown in the table; removed.

## The facts

| Entry, fact key | Old value | New value | Source id and url | Exact passage | Date read | Verdict |
|---|---|---|---|---|---|---|
| `oceanxplorer` `beam` | 18 m | 21.4 m | s7 <https://www.datocms-assets.com/160225/1752243632-oceanxplorer-spec-sheet_external_7jul2025.pdf> | "Breadth Overall 21,40 m (70,21 ft)" | 2026-12-25 | stated |
| `falkor-too` `berths` | 70 | 98 | s7 <https://schmidtocean.org/schmidt-ocean-institute-launches-new-research-vessel/> | "the vessel is also outfitted with 98 berths" | 2026-12-25 | stated |
| `aquarius` `depth` | 19 m | 19 m | s2 <https://www.asc-csa.gc.ca/eng/missions/neemo/aquarius.asp><br>s4 <https://environment.fiu.edu/aquarius/missions-research/_assets/aquarius-user-manual.pdf> | s2: "Deployed 19 metres underwater"<br>s4: "Aquarius is located in a sand patch approximately 63 feet deep" | 2026-12-25 | stated (s2); derived (s4: 63 ft is 19.2 m) |
| `fiu` `founded` | 1965 | 1965 by state law; opened 1972 | s5 <https://president.fiu.edu/about/past-presidents/> | "The governor signed the bill into law in June 1965"<br>"On opening day, Sept. 14, 1972, FIU had 5,667 students" | 2026-12-25 | stated |
| `great-barrier-reef` `depth` | 0–100 m | to over 2,000 m | s2 <https://web.archive.org/web/20260102055706/https://whc.unesco.org/en/list/154> | "beyond the continental shelf to oceanic waters over 2,000 metres deep" | 2026-12-25 | stated |
| `sargasso-sea` `depth` | surface | none | - | - | 2026-12-25 | removed |
| `ribbon` `imagery` | Sentinel-2 | none | - | - | 2026-12-25 | removed |
| `ribbon` `seafloor` | GEBCO | none | - | - | 2026-12-25 | removed |
| `humpbacks-polynesia` `in_polynesia` | July to November | July to the end of October | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf> | "De juillet à fin octobre, les mégaptères arrivent en Polynésie et occupent progressivement le pourtour des îles" | 2026-12-25 | stated |
| `blue-whale` `length` | to about 27 m | to about 27 m in the north, 33.5 m in the Antarctic | s1 <https://www.fisheries.noaa.gov/species/blue-whale> | "in the North Atlantic and North Pacific, blue whales can grow up to about 90 feet and are over 100,000 pounds, but in the Antarctic, they can reach up to about 110 feet" | 2026-12-25 | derived: 90 ft is 27.4 m, 110 ft is 33.5 m |
| `humpback-whale` `food` | Antarctic krill | krill and small fish | s15 <https://www.fisheries.noaa.gov/species/humpback-whale> | "Humpback whales feed on shrimp-like crustaceans (krill) and small fish" | 2026-12-25 | stated |
| `scalloped-hammerhead` `depth` | 0–275 m | 0 to about 1,240 m | s14 <https://www.cms.int/sites/default/files/document/2025-11/cms_cop15_doc.30.2.14_listing-proposal-scalloped-hammerhead-shark_e.docx><br>s22 <https://pmc.ncbi.nlm.nih.gov/articles/PMC9545296/> | s14: "from the surface to depths of over 1200 m"<br>s22: "conducted a species record deep dive to 1240 m" | 2026-12-25 | stated: s14 gives the surface, s22 gives 1,240 m |
| `scalloped-hammerhead` `cites` | Appendix II since 2013 | Appendix II, in force since 2014 | s23 <https://news.un.org/en/story/2014/09/477342> | "The decision to list these species was taken by Parties on 14 March 2013, but the entry into effect was delayed until 14 September 2014" | 2026-12-25 | stated |

The fourteenth fact of D106 is the depth of the Azores ridge segment. That entry is removed as a whole in a separate
change and is not touched here.

Sources added: `aquarius` s4; `scalloped-hammerhead` s22 and s23. No label or url is corrected. Removed keys leave the
`card` list too: `sargasso-sea` now has no fact and an empty card; `ribbon` keeps the fact `reef`, alone on its card.

The paired entries (`blue-whales`, `humpbacks-polynesia`, `galapagos-hammerheads`) hold no fact under the changed
species keys, and the species entries none under `in_polynesia`.

## Other figures on the cited pages

- `fiu` s5 also says "Florida International University was founded in 1969 with Charles E. Perry as president".
- `humpbacks-polynesia` s2 also gives a window for authorised observation, "Du 20 juillet au 20 novembre inclus".
- `scalloped-hammerhead` s14 says both "In 2014 [...] the species was listed on Appendix II" and "listed on Appendix II
  of CITES at CoP16 in March 2013"; it is not cited on `cites`.
- `falkor-too` s3, the institute's FAQ, says "the ship has 70 berths"; it is not cited on `berths`.

## Not as decided

One, in part. `fiu` `founded`: the cited page states that the law is signed in June 1965 and that the university
opens in 1972, and it also says "founded in 1969"; it does not call 1965 a founding. Every other cited page states the
decided value, directly or by the unit conversion shown.

## To align

Text outside the fourteen facts that still carries the old value, or another one. None of it is edited here.

- `content/place/humpbacks-polynesia.json`, `lede`: "Humpbacks that feed in Antarctic waters through the southern
  summer swim north to breed and calve in the warm, clear lagoons of Moorea, Tahiti and Rurutu from about July to
  November."
- The same file, `months` and `phases`: June is "First arrivals at Rurutu", and November is "Leaving south".
- `content/graphics.json`: "French Polynesia · July to November".
- `content/feature-article/humpbacks-polynesia.json`: "The territory's season for watching them runs from 20 July to
  20 November." This is the observation window of the leaflet, not the whales' season.
- `content/organization/fiu.json`, `curio` and `about`: "60 feet down" (18 m), where the Aquarius entry says 19 m. The
  `years` value "1965–" and the `about` sentence on 1965 and 1972 agree with the new value.
- `content/species/blue-whale.json`, `lede` and `about`, and `content/feature-article/blue-whales.json`: about 27 m for
  the Northern Hemisphere. This agrees with the new value and names only the north.
- `content/place/ribbon.json`, `lede`: "Satellite imagery shows the reefs; the seafloor model shows the drop beside
  them." It speaks of the map layers that the two removed facts name.

The top-level `depth` and `depthNote` of `aquarius` (19, "on the seabed") and its `curio` agree with 19 m.
