# Bathys drawings against their reference pictures (26 December 2026)

A factual side-by-side comparison, by eye. It is not legal advice.

## Result

- 55 drawings in `content/graphics.json`. CLOSE TO THE PHOTOGRAPH: 0. Third-party picture given as input: 0.
- SIMILAR POSE: 13. INDEPENDENT: 42 (26 of them had no picture to compare with, only a text brief).
- The two non-public-domain references named in the records (sardine shoal, CC BY 2.5; marine iguana, CC BY-SA 3.0) share no angle, pose or framing with any drawing checked against them.

## Input images: what the evidence shows

- **The repository records** (`docs/recipes/house-graphics-records.json`) have no input-image field. They show a text brief per drawing, and for six drawings a note that the earlier drawing was edited. They do not by themselves prove that no picture was attached.
- **The image service's own job parameters** (read-only history, 200 most recent image jobs, holding every job id in the records) do show it:
  - 49 drawings: `medias: []` and `reference_elements: []`. Text only.
  - 6 drawings (`plate-gray`, `plate-orca`, `sil-orca`, `sketch-southern-residents`, `sketch-blue-whales`, `sketch-marine-iguanas`): an uploaded image at the start of the correction chain. I opened each upload beside the earlier job's result: it is our own earlier drawing, cropped. The earlier job was text only.
  - 3 enlargements (southern residents, blue whales, marine iguanas): input is our own job result.
  - Other jobs in the same history do list uploaded pictures, so the empty field is informative. None of them is a recorded job of these 55 drawings.
- **The published files match the recorded jobs:** 40 JPG files by pixel difference (three are cropped vertically, confirmed by eye); 15 PNG cut-outs by trimmed pixel difference or, for four with a high score caused by the background trim, by eye.

## Reference pictures opened

Author and licence as the Wikimedia Commons file page data gives them.

| Picture | Author | Licence |
|---|---|---|
| `Megaptera novaeangliae NOAA.jpg` | US National Marine Fisheries Service | Public domain |
| `Balaenoptera musculus NOAA.jpg` | NOAA / NMFS | Public domain |
| `Eschrichtius robustus NOAA.jpg` | US National Marine Fisheries Service | Public domain |
| `Orcinus orca NOAA 2.jpg` | NOAA / NMFS | Public domain |
| `Scalloped hammerhead (Duane Raver).png` | Duane Raver, US FWS | Public domain |
| `Pacific sardine (Sardinops sagax) 01.jpg` | Tewy | CC BY 2.5 |
| `Alvin (DSV-2) aboard support ship Lulu 1971.jpg` | author field empty (NOAA per research pack) | Public domain |
| Marine iguana, male, Fernandina; male, Genovesa; male, Española | D. Gordon E. Robertson | CC BY-SA 3.0 |
| `Marine Iguana head.jpg` | Brian Gratwicke | CC BY 2.0 (the record puts CC BY-SA 3.0 on the group) |
| Iguana underwater feeding, Fernandina | Sodacan | CC BY-SA 4.0 |
| Iguana foraging under water | Derek Keats | CC BY 2.0 |
| Iguana swimming, Punta Espinosa | putneymark | CC BY-SA 2.0 |
| `Marineiguanas.JPG` | Kjersti Holmang | CC BY-SA 3.0 |

For the machine and habitat drawings the record names a text description, not a picture. I compared them with the pictures the research packs list:

| Picture | Author | Licence |
|---|---|---|
| Trieste: dive day, hoisted (2), NH 96807 redrawing | US Navy; RalphSutherland | Public domain |
| Challenger: 1872 engraving, Whymper 1887, Mitchell | unidentified engraver; F. Whymper; W. F. Mitchell (pack) | Public domain |
| Deepsea Challenger, Cité de la Mer | Raimond Spekking | CC BY-SA 4.0 |
| Deepsea Challenger top; side diagram | Z22; Kgbkgbkgb | CC BY-SA 4.0; 3.0 |
| Alvin 1978; Knorr 2012 | NOAA; Masur | Public domain; CC0 |
| Deep Discoverer on deck; Seirios; launch | NOAA Research; NOAA OER | CC BY-SA 4.0; public domain |
| Conshelf II ink drawings (starfish house, garage) | Martin Henke | CC BY-SA 4.0 |
| Vanguard: three pictures on deep.com | DEEP, no per-image credit on the page | Rights reserved; DEEP press terms bar commercial use (research pack) |

## Comparison by drawing

### Animal silhouettes and plates

- **Whales (8: `sil-` and `plate-` humpback, blue, gray, orca).** Reference: a black-and-white agency illustration, not a photograph. Shared: whole animal, exact side view, flat light, blank ground. Differences: drawings face left (blue and orca references face right); outlines, proportions and tail drawing differ; humpback, blue and orca drawings add a far-side flipper; gray mottling and barnacles sit in different places. The orca's eye patch, saddle and flank patch are species markings, and the hanging paddle flipper is the usual field-guide pose. SIMILAR POSE (generic side view). The references are public domain.
- **Hammerhead (`sil-hammer`, `plate-hammer`).** Reference: Raver's painting, side view facing left with the head twisted to show the hammer. The drawings use the same convention (the brief asked for a head turned toward the viewer). Head geometry, eye position, fin shapes, colour and shading differ. SIMILAR POSE. Public domain.
- **Sardine (`sil-sardine`, `plate-sardine`).** Reference: an underwater photograph of a shoal, fish diagonal, green water. Drawings: one fish, level, blank ground. INDEPENDENT.
- **Marine iguana (`sil-iguana`, `plate-iguana`).** References: close crops of lying or half-turned animals on rock, coral rubble, sand. Drawings: a whole animal standing, full side view, long straight tail, blank ground. No rock, pose, crop or skin patch carried over. INDEPENDENT.

### Diagrams

- **`sketch-humpbacks-polynesia`, `sketch-blue-whales`, `sketch-sardine-run`, `sketch-galapagos-hammerheads`, `sketch-southern-residents`.** Invented cross-section scenes. Each reference is a single animal or a shoal close-up; none of their compositions appears. INDEPENDENT.
- **`sketch-marine-iguanas`.** Compared with the basking colony, both underwater photographs and the surface swimmer. A pile of basking iguanas and a head-up surface swimmer are common to the drawing and those photographs, but the arrangement, direction, viewpoint (split above and below water) and every individual differ. INDEPENDENT.

### Machines, ships, habitats

- **`story-trieste`.** Vessel drawn as a side elevation with hoops, tower, sphere and end fin, as any side view of it shows (NH 96801 photograph, NH 96807 diagram); fin at the other end; the trench setting is new. SIMILAR POSE.
- **`story-challenger`.** Broadside ship portrait with three masts, funnel, bowsprit and ensign, the convention of the 1872 engraving (public domain). Calm sea, furled sails, sounding line and cutaway are new. SIMILAR POSE.
- **`story-conshelf`.** The hangar is a front view of an onion-shaped dome with ports on legs, as in Henke's ink drawing (CC BY-SA). The onion shape is the built object. Line work, ribbing, port layout, leg length, saucer, house and setting differ. SIMILAR POSE.
- **`story-deepsea`.** Small figure on a seabed, other viewpoint than the museum photograph (which looks up at it indoors); stabiliser on the other side. INDEPENDENT.
- **`story-vents`.** Alvin three-quarter view over a vent bed; the 1978 photograph is a head-on view in blue water. INDEPENDENT.
- **`story-titanic`.** Cutaway of ship, cable, sled and boiler. No listed picture has this scene. INDEPENDENT.
- **`story-ex2605`.** Robot and sled on a nodule field; the photographs are deck and launch shots. The chamfered sled cage is the object's shape. INDEPENDENT.
- **`draw-lulu`.** Aerial three-quarter view of the whole catamaran; the photograph is taken on deck. INDEPENDENT.
- **`draw-vanguard`.** Flat side elevation; DEEP's pictures are three-quarter views underwater and in a hangar. Capsule, lattice frame, porch and ladder are facts of the structure; no lettering. INDEPENDENT.

### No picture reference recorded

`diver`, the nine `kind-*`, eight `science-*-open`, `science-heatwaves-start`, `science-bioluminescence-defences`, six `story-*-open`. Text briefs only, no picture input, nothing to compare against. I viewed each and saw no lettering, signature or watermark at viewing size. "INDEPENDENT" here rests on how they were made, not on a comparison.

## Table

| Drawing | Third-party input | Reference licence | Verdict | Reason |
|---|---|---|---|---|
| sil-humpback | no | PD | SIMILAR POSE | Field-guide side view |
| sil-blue | no | PD | SIMILAR POSE | Field-guide side view, mirrored |
| sil-gray | no | PD | SIMILAR POSE | Field-guide side view |
| sil-orca | no (own drawing) | PD | SIMILAR POSE | Field-guide side view, mirrored |
| sil-hammer | no | PD (painting) | SIMILAR POSE | Side view, head twisted toward viewer |
| sil-sardine | no | CC BY 2.5 | INDEPENDENT | One fish against a shoal photograph |
| sil-iguana | no | CC BY-SA 3.0 | INDEPENDENT | Standing profile against close crops |
| plate-humpback | no | PD | SIMILAR POSE | Field-guide side view |
| plate-blue | no | PD | SIMILAR POSE | Field-guide side view, mirrored |
| plate-gray | no (own drawing) | PD | SIMILAR POSE | Field-guide side view; other markings |
| plate-orca | no (own drawing) | PD | SIMILAR POSE | Field-guide side view, mirrored |
| plate-hammer | no | PD (painting) | SIMILAR POSE | Side view, head twisted toward viewer |
| plate-sardine | no | CC BY 2.5 | INDEPENDENT | One fish against a shoal photograph |
| plate-iguana | no | CC BY-SA 3.0 | INDEPENDENT | Standing profile against close crops |
| sketch-humpbacks-polynesia | no | PD | INDEPENDENT | Invented two-panel scene |
| sketch-sardine-run | no | CC BY 2.5 | INDEPENDENT | Coastal cross-section |
| sketch-galapagos-hammerheads | no | PD | INDEPENDENT | Day and night scene |
| sketch-southern-residents | no (own drawing) | PD | INDEPENDENT | Two-panel strait and coast |
| sketch-blue-whales | no (own drawing) | PD | INDEPENDENT | Upwelling dome scene |
| sketch-marine-iguanas | no (own drawing) | CC BY-SA 3.0 | INDEPENDENT | Own arrangement and split view |
| diver | no | none | INDEPENDENT | Brief only |
| story-trieste | no | PD | SIMILAR POSE | Side elevation of the vessel |
| story-challenger | no | PD | SIMILAR POSE | Broadside ship portrait |
| story-deepsea | no | CC BY-SA 3.0/4.0 | INDEPENDENT | Other viewpoint and setting |
| story-vents | no | PD | INDEPENDENT | Other viewpoint and setting |
| story-titanic | no | CC0 / PD | INDEPENDENT | New cutaway |
| story-ex2605 | no | CC BY-SA 4.0 / PD | INDEPENDENT | New seabed scene |
| story-conshelf | no | CC BY-SA 4.0 | SIMILAR POSE | Front view of the onion hangar |
| draw-vanguard | no | rights reserved | INDEPENDENT | Side elevation against three-quarter photos |
| draw-lulu | no | PD | INDEPENDENT | Aerial view against deck photo |
| kind-ship, kind-hov, kind-rov, kind-auv, kind-habitat, kind-tow, kind-exp, kind-prog, kind-org (9) | no | none | INDEPENDENT | Brief only, generic type |
| science-heatwaves-open, -bioluminescence-open, -sst-open, -how-sound-travels-open, -argo-open, -light-zones-open, -upwelling-open, -why-the-sea-is-salty-open (8) | no | none | INDEPENDENT | Brief only |
| science-heatwaves-start, science-bioluminescence-defences (2) | no | none | INDEPENDENT | Brief only |
| story-murres-open, -antarctic-ice-open, -sst-2023-open, -vents-open, -reef-2016-open, -sealab-open (6) | no | none | INDEPENDENT | Brief only |

## Needs the owner's attention

- CLOSE TO THE PHOTOGRAPH: none.
- Third-party input: none.
- Worth knowing, not a match: `story-conshelf` is the only SIMILAR POSE drawing whose comparison picture is share-alike (Henke, CC BY-SA 4.0).

Record gaps, if the records are to carry this finding:

- No record has an input field. The evidence above lives only in the image service's history.
- `sil-orca` has no brief and no reference in its making record, and `corrected_from_job_id` is null; the chain starts from job `6b5d19b6` (record `orca`).
- Many making records paraphrase the brief ("House blueprint style sentence, then ..."); the full text is only at the service.

## Not covered

- No reverse image search. A drawing could resemble a picture nobody named, including one the model learned from. I cannot check that.
- Not opened: the NOAA species-page illustrations and the Natural History Museum swimmer photograph used by the two corrected-drawing checks; the Trieste museum photo; Deepsea Challenger pilot sphere; Alvin 1966; Le Suroît; Titanic bow; the Okeanos Explorer ship photo; Henke's Deep Lab drawing; DEEP's two interior pictures and press page.
- I did not search every story and science source pack for pictures someone looked at while writing a brief.
- Comparison by eye on reduced copies (about 800 px wide per picture); no overlay, no tracing test, no crops at full size.
- Service job parameters are taken as the service reports them.
- Whether CC BY 4.0 can attach to generated images, and the service's terms, are outside this check.

Downloads and working sheets: `refphotos/` and `work/` beside this file. No repository file was changed.
