# Rights check: data and image sources marked "to verify" in BA-03

All pages read on 2026-12-23. This note records what each provider's official terms say. It
is evidence for BA-03 (`docs/concept/BA-03-data-catalog.md`); it does not change that file,
and it is not legal advice.

## How to read this note

- **Redistribution** means: may Bathys publish the data, or a derived product, in its open
  data releases and on the site (BA-04 section 16.3). Values are yes, no or conditional.
- **Commercial** means: may the data be used where Bathys or a downstream user earns money.
  The owner has not stated whether Bathys will ever be commercial, so a source that bars
  commercial use is flagged even if it is fine for a free site today.
- **Quote confidence.** "Raw" means the text was extracted from the provider page or PDF
  and the quote was copied from it. "Tool" means the quote came back from a page-summarising
  fetch tool and was not checked against the raw page; treat the wording as close, not exact.
- **Unverified** means the terms page could not be opened or the page did not state terms.
  No terms are assumed for these sources.

## Summary table

| Source (BA-03 section) | Licence found | Redistribution | Commercial | Attribution wording | Flag |
|---|---|---|---|---|---|
| NOAA OISST (1.3) | NOAA CDR Use Agreement: "no restrictions are placed upon their use" | Yes | Yes | Cite dataset; acknowledgement example | no |
| NOAA IBTrACS (new, storm tracks) | No licence named; usage follows WDC policy; WMO Resolution 40 "as the guide for commercial use" | Conditional (unclear) | Unclear | Cite both papers and dataset | ambiguous |
| NASA Ocean Colour (1.4) | Unverified (Earthdata page returned 403) | Unverified | Unverified | Unverified | unverified |
| Argo GDAC (1.5) | "freely available without restriction" (acknowledgement requested) | Yes (not addressed explicitly) | Not addressed | "These data were collected and made freely available by the International Argo Program ..." + DOI | ambiguous |
| GHRSST (1.6) | Only the website terms were read (no commercial use of site content without licence). Dataset licence not found | Unverified | Unverified | n/a | ambiguous |
| Sentinel / Copernicus imagery (1.7) | EU legal notice: free, full and open | Yes | Yes | "Copernicus Sentinel data [Year]"; "Contains modified Copernicus Sentinel data [Year]" if adapted | no |
| EMODnet Chemistry (1.8) | Unverified (EMODnet terms pages 403/404) | Unverified | Unverified | Unverified | unverified |
| NOAA/NSIDC Sea Ice Index (1.9) | Unverified (NSIDC terms page 404) | Unverified | Unverified | Unverified | unverified |
| ESA CCI products (1.9) | CCI Data Policy: "freely available without any restrictions on use" | Yes, unless a third-party licence prevents onward distribution | Yes | "Data from ESA Climate Change Initiative <ECV> project, <acronym>, are provided via the <data provider name>" | no (check per product) |
| NOAA ERDDAP OSCAR / WW3 (1.9) | Not read | Unverified | Unverified | Unverified | unverified |
| NOAA NDBC buoys (1.9) | Unverified (NDBC disclaimer 403) | Unverified | Unverified | Unverified | unverified |
| NOAA WOA23 and WOD23 (1.9) | "available for public use without restriction" (WOD page); WOA "free of charge" | Yes | Yes | NCEI citation | no |
| SOCAT (1.9) | Unverified (site did not answer) | Unverified | Unverified | Unverified | unverified |
| HadSST4 (1.9) | Open Government Licence v3, Crown copyright | Yes | Yes | Citations plus the Met Office acknowledgement line | no |
| Open-Meteo Marine (1.9) | Unverified (licence page returned no text) | Unverified | Unverified | Unverified | unverified |
| Global Fishing Watch (1.10) | CC BY-NC 4.0 for site content and data products; Apache 2.0 for code | Conditional (non-commercial only) | No | Attribution and the GFW citation format | NC |
| AIS vendors (1.10) | No provider named; not read | Unverified | Unverified | n/a | unverified |
| FAO fisheries statistics (1.10) | CC BY 4.0 plus additional terms of use | Yes, with the additional terms | Conditional | "FAO. [YYYY]. [Database: dataset]. [Accessed on ...]. [URL] Licence: CC-BY-4.0." | conditional |
| WDPA / Protected Planet (2.1) | UNEP-WCMC WDPCA terms of use (bespoke) | No | No (written permission needed) | "UNEP-WCMC and IUCN (year), Protected Planet: ..." | NC, no redistribution |
| MPA Atlas (2.2) | "Our data is intended for non-commercial use." Full Data Use and Terms page not found | No or unclear | No (on request) | Unverified | NC |
| NOAA World Port Index (2.4) | Publisher is NGA, not NOAA; page returned 503 | Unverified | Unverified | Unverified | unverified |
| Allen Coral Atlas (2.5) | No licence stated on the pages found | Unverified | Unverified | "Data Attribution" page exists; terms not found | unverified |
| OBIS (3.1) | "Most OBIS data" CC BY 4.0; some datasets CC BY-NC, CC BY-NC-ND, CC BY-SA | Conditional (per dataset) | Conditional (per dataset) | Cite original sources and OBIS; DOIs provided | NC, SA, per-dataset |
| GBIF (3.2) | Unverified (gbif.org blocked the request) | Unverified | Unverified | Unverified | unverified |
| IUCN Red List (3.3) | Unverified (terms page behind a bot check) | Unverified | Unverified | Unverified | unverified |
| WoRMS (3.4) | Text CC BY; images CC BY-NC-SA; no redistribution of the whole database | Conditional | Conditional | "cited as requested on the WoRMS webpages" | NC, SA, restriction |
| FishBase (3.5) | Unverified (disclaimer and licence pages not found) | Unverified | Unverified | Unverified | unverified |
| SeaLifeBase (3.6) | Unverified (same) | Unverified | Unverified | Unverified | unverified |
| NOAA Ocean Exploration (4.4.1, 7.3) | Only a site disclaimer was found; no reuse statement | Unverified | Unverified | Unverified | unverified |
| Schmidt Ocean Institute (4.4.2, 7.2) | Terms of service: SOI owns its photos and videos; "may not be used for commercial purposes" | No (without written consent) | No | n/a | NC, contradicts the v0.2 "CC-BY" note |
| Ocean Exploration Trust (4.4.3) | Unverified (terms page 404) | Unverified | Unverified | Unverified | unverified |
| Research vessel positions (4.4.4) | No provider named | Unverified | Unverified | n/a | unverified |
| NASA imagery (1.13, 7.2) | NASA Images and Media Usage Guidelines: "generally are not subject to copyright in the United States" | Yes, with credit and no implied endorsement | Conditional (see quote) | "NASA should be acknowledged as the source" | conditional |
| USGS imagery (7.2) | "most USGS websites is in the U.S. Public Domain, not all" | Conditional (check each image) | Conditional | Credit USGS | per-image |
| MBARI, Wikimedia Commons, NOAA Photo Library (7.2) | Pages not found or blocked | Unverified | Unverified | Unverified | unverified |
| IFREMER image library "Oceanotheque" (7.3) | Creative Commons per image: CC-BY, CC-BY-NC-SA, CC-BY-NC-ND, CC0, CC-BY-NC, some undefined | Conditional (per image) | Conditional (per image) | "Name / first name / date / title of the image / Ifremer / Licence" | NC, ND, SA, per-image |
| JAMSTEC (7.3) | Data policy: free for "scientific and educational" use; industrial use "subject to be charged". J-EDI image terms not opened | Unverified | No, not for free | Unverified | NC-like, unverified |
| FIU / Aquarius (6.4), DEEP (6.3), Cousteau (6.2) | Not read (enquiry-based; BA-03 already says no or negotiate) | No | No | n/a | unchanged |

## Flagged for the owner

Items that restrict commercial use, require share-alike, need a token, or are ambiguous.

**Non-commercial (NC)**

- WDPA (2.1): written permission needed for any commercial use, and redistribution of the
  data or derivatives is barred. The v0.2 note "open with attribution" is wrong.
- MPA Atlas (2.2): "intended for non-commercial use"; commercial use only on request.
- Global Fishing Watch (1.10): CC BY-NC 4.0.
- Schmidt Ocean Institute photography (7.2): no commercial use, no modification, no
  republication without written consent. The v0.2 note "Schmidt CC-BY" is not supported by
  the terms page.
- IFREMER images: CC-BY-NC-SA, CC-BY-NC-ND and CC-BY-NC items exist; filter to CC-BY and CC0.
- JAMSTEC: industrial use is charged in principle.
- WoRMS images: CC BY-NC-SA by default.
- OBIS: some datasets are CC BY-NC, CC BY-NC-ND or CC BY-SA.
- FAO: the terms bar use "in conjunction with the promotion of a commercial enterprise".

**Share-alike (SA) or no-derivatives (ND)**

- WoRMS images (BY-NC-SA); OBIS datasets under CC BY-SA; IFREMER CC-BY-NC-SA and ND images.
  Per the owner's decision (OQ-53), show CC-BY-SA material unmodified.
- OpenStreetMap land polygons (already recorded in BA-03 1.14, ODbL share-alike).

**Token, account or access conditions**

- IUCN Red List: BA-03 says a token is required. Not verified here.
- GFW APIs need a token (BA-03 says access conditions vary). Not verified here beyond the terms.
- NOAA IBTrACS: no token. The page asks for optional registration only.

**Ambiguous**

- IBTrACS: names no licence. It says its policy follows the World Data Center for
  Meteorology and uses WMO Resolution 40 "as the guide for commercial use" without saying
  what that allows. The agency (RSMC) agreements are not published on the page. Resolution
  40 text was not read. The owner needs to decide whether to read it or write to NCEI before
  redistributing track data or using it commercially.
- Argo: says "freely available without restriction" but does not mention redistribution or
  commercial use in so many words.
- GHRSST: the only terms found are for the website; the dataset licence is not stated there.
- NASA media guidelines: "generally not subject to copyright" with carve-outs for
  third-party material; the commercial-use part needs the full text (see quote below).
- ESA CCI: "if third party licence conditions prevent the onward distribution" means each
  product must be checked.

**Could not be verified (blocked, 404 or no answer)**

NASA Ocean Colour, EMODnet Chemistry, NSIDC Sea Ice Index, NOAA OSCAR/WW3, NDBC, SOCAT,
Open-Meteo, NGA World Port Index, Allen Coral Atlas, GBIF, IUCN Red List, FishBase,
SeaLifeBase, NOAA Ocean Exploration reuse terms, Ocean Exploration Trust, MBARI, Wikimedia
Commons reuse page, NOAA Photo Library, JAMSTEC J-EDI image terms, AIS vendors, research
vessel positions. Next step: open these in a normal browser session or write to the provider.
Several sit behind Cloudflare or CloudFront bot checks that blocked automated reads.

## Per-source quotes

### NOAA OISST (BA-03 1.3)

- Licence: NOAA CDR Program Use Agreement. Read 2026-12-23. Raw.
- URL: <https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/UseAgreement_01B-09.pdf>
  (linked from the NCEI product page,
  <https://www.ncei.noaa.gov/products/optimum-interpolation-sst>, which itself states no licence).
- Use: "In line with these policies, the CDR data sets are non-proprietary, publicly
  available, and no restrictions are placed upon their use."
- Credit: "Acknowledgement Example: The OISST CDR used in this study was acquired from NOAA's
  National Climatic Data Center (<http://www.ncdc.noaa.gov>). This CDR was originally developed
  by Richard Reynolds and colleagues for NOAA's CDR Program." The NCEI metadata adds "Cite
  dataset when used as a source: Richard W. Reynolds, Viva F. Banzon, and NOAA CDR Program
  (2008): ... doi:10.7289/V5SQ8XB5 [access date]."
- Software: "The software used to produce the CDRs may or may not be Government owned, and is
  outside of the scope of the Open Data policies."
- Disclaimer: NCEI "cannot provide any warranty as to the accuracy, reliability, or
  completeness of furnished data."
- Verdict: redistribution yes; commercial use yes; credit as above. Slice 1 blocker cleared.

### NOAA IBTrACS (new; storm tracks, BA-03 4.1)

- Licence: none named. Read 2026-12-23. The Terms of Use text is from a fetch tool (Tool);
  the citation strings are Raw from the NCEI ISO metadata.
- URL: <https://www.ncei.noaa.gov/products/international-best-track-archive>
- Quotes (Tool): "IBTrACS was developed to support scientific research efforts." "The
  IBTrACS data usage policy follows the World Data Center for Meteorology (WDC)." "We have
  agreements from the Regional Specialized Meteorological Centers that provide track data."
  "We also use the World Meteorological Organization's Resolution 40 policy as the guide for
  commercial use of IBTrACS data." Resolution 40 is linked at
  <https://community.wmo.int/resolution-40> and was not read.
- Credit (Raw, NCEI metadata): "Cite as: Kenneth R. Knapp, Scott Applequist, Howard J.
  Diamond, James P. Kossin, Michael Kruk, and Carl Schreck (2010). NCDC International Best
  Track Archive for Climate Stewardship (IBTrACS) Project, Version 3. [indicate subset used].
  NOAA National Centers for Environmental Information. DOI:10.7289/V5NK3BZP [access date]."
  Also cite Knapp et al. 2010, BAMS 91, 363-376, doi:10.1175/2009BAMS2755.1.
- Verdict: redistribution conditional and unclear; commercial use unclear. Flagged.

### Argo GDAC (1.5)

- Licence: Argo data policy. Read 2026-12-23. Tool.
- URL: <https://argo.ucsd.edu/data/acknowledging-argo/>
- Quotes: "Argo data are freely available without restriction." "we ask that where Argo data
  are used in a publication or product, an acknowledgement be given." Wording: "These data
  were collected and made freely available by the International Argo Program ..." plus the
  Argo DOI <https://doi.org/10.17882/42182>.
- Verdict: redistribution yes (no restriction stated); commercial use not addressed. Flagged
  as ambiguous.

### GHRSST (1.6)

- URL read: <https://www.ghrsst.org/ghrsst-data-services/terms-of-use/> (the website terms,
  not a dataset licence). Tool.
- Quotes: "You must not use any part of the content on our site for commercial purposes
  without obtaining a licence." "Our status ... as the authors of content on our site must
  always be acknowledged."
- Verdict: dataset terms not found. Unverified. Each GHRSST product (for example from PO.DAAC
  or CMEMS) carries its own licence; read the one chosen.

### Sentinel and Copernicus imagery (1.7)

- Licence: Legal notice on the use of Copernicus Sentinel Data and Service Information. Raw.
- URL: <https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice>
- Quotes: "the law provides that users shall have a free, full and open access to Copernicus
  Sentinel Data and Service Information without any express or implied warranty." Free access
  for "(a) reproduction; (b) distribution; (c) communication to the public; (d) adaptation,
  modification and combination with other data and information". Credit: "'Copernicus
  Sentinel data [Year]'"; when adapted, "'Contains modified Copernicus Sentinel data [Year]'".
- Verdict: redistribution yes; commercial use yes (the notice sets no commercial limit).

### ESA CCI (1.9)

- Licence: CCI Data Policy, Issue 1 Revision 1, 12 July 2013 (status "Under review" on the
  document). Raw. URL: <https://climate.esa.int/media/documents/CCI_Data_Policy_v1.1.pdf>
- Quotes: "CCI data shall be made freely available without any restrictions on use." Free "if
  third party licence conditions prevent the onward distribution of the data." Acknowledge:
  "Data from ESA Climate Change Initiative <ECV> project, <acronym>, are provided via the
  <data provider name>." The OC-03 note "CC-BY" is not what this policy says; per-product
  dataset licences (CEDA catalogue) were not read.
- Verdict: yes with credit; check each product's own licence before use.

### NOAA World Ocean Atlas and World Ocean Database (1.9)

- URLs: <https://www.ncei.noaa.gov/products/world-ocean-atlas> (Tool),
  <https://www.ncei.noaa.gov/products/world-ocean-database> (Raw).
- Quotes: WOD page: "The World Ocean Database and World Ocean Atlas are available for public
  use without restriction." WOA page: "WOA data are available free of charge."
- Credit: "World Ocean Atlas 2023. NOAA National Centers for Environmental Information."
- Verdict: yes, yes.

### HadSST4 (1.9)

- Licence: Open Government Licence v3. Raw.
- URL: <https://www.metoffice.gov.uk/hadobs/hadsst4/terms_and_conditions.html>
- Quote: "HadSST.4.2.0.0 is subject to Crown copyright protection and is provided under the
  Open Government Licence v3." Acknowledgement: "HadSST.4.2.0.0 data were obtained from
  <http://www.metoffice.gov.uk/hadobs/hadsst4> on [date downloaded] and are (c) British Crown
  Copyright, Met Office [year of first publication], provided under an Open Government
  Licence, <https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>"
- Verdict: yes, yes (OGL v3 permits copying, publishing, adapting and commercial use with
  attribution; the OGL text itself was not read here).

### Global Fishing Watch (1.10)

- Licence: CC BY-NC 4.0. Raw. URL: <https://globalfishingwatch.org/terms-of-use/>
- Quotes: "The Site and the Services are provided for Non-Commercial use only in accordance
  with the CC BY-NC 4.0 license. If you would like to use the Site and/or the Services for
  commercial purposes, please contact us." "all of our publicly available images, screen
  shots, data products, or other content materials are provided for and subject to
  non-commercial use in accordance with the Creative Commons Attribution Non-Commercial 4.0
  license". Code: "Apache 2.0".
- Verdict: redistribution conditional (non-commercial, with attribution and the GFW citation
  format); commercial no. Flagged NC.

### FAO fisheries statistics (1.10)

- Licence: CC BY 4.0 plus additional terms. Raw.
  URL: <https://www.fao.org/contact-us/terms/db-terms-of-use/en/>
- Quotes: "all datasets disseminated through FAO corporate statistical databases ... are
  licensed under the Creative Commons Attribution-4.0 International licence (CC BY 4.0) ...
  as complemented by the Terms of Use". "Datasets shall not be used for or in conjunction with
  the promotion of a commercial enterprise and/or its product(s) or services (s), and/or in
  any way that suggests that FAO endorses any specific company". Third-party data "may not be
  redistributed or reused without the consent of the original data provider". Credit: "FAO.
  [YYYY (year of last update)]. [Name of database: Name of dataset OR Name of database].
  [Accessed on [DD Month YYYY]]. [URL] Licence: CC-BY-4.0."
- Verdict: redistribution yes with credit, except third-party series; commercial use
  conditional on the promotion clause. The owner decides whether that clause matters.

### WDPA / Protected Planet (2.1)

- Licence: Protected Planet terms of use (UNEP-WCMC). Tool.
  URL: <https://www.protectedplanet.net/en/legal>
- Quotes: data "may not be put to Commercial Use without the prior written permission of
  UNEP-WCMC." "You may not redistribute the WDPCA and GD-PAME Data contained in the WDPCA and
  GD-PAME in whole or in part." The data "may not be sub-licensed in whole or in part
  including within Derivative Works." Publishing is allowed only while "(a) the WDPCA and
  GD-PAME Data are not downloadable and (b) the proper attribution is clearly visible."
  Credit begins: "UNEP-WCMC and IUCN (year), Protected Planet:". The full template was not
  captured.
- Verdict: redistribution no (Bathys open data releases cannot carry WDPA shapes); display
  without download is conditional; commercial no without written permission. Flagged.

### MPA Atlas (2.2)

- URL: <https://marine-conservation.org/data-download/>. Tool.
- Quotes: "Our data is intended for non-commercial use." "We may share it for limited and
  specific commercial purposes upon request." Requesting data means agreeing to "the Data Use
  and Terms"; that page was not found (the <https://mpatlas.org/terms/> URL returns 404;
  there is an <https://mpatlas.org/attribution/> link that also returned 404).
- Verdict: redistribution unverified (assume no); commercial no. Flagged.

### OBIS (3.1)

- Licence: CC BY 4.0 for most datasets, others per dataset. Raw.
  URL: <https://obis.org/data/datapolicy>
- Quotes: "Most OBIS data are available under a Creative Commons Attribution (CC BY 4.0)
  License ... Some datasets follow particular licences, such as CC BY-NC, CC BY-NC-ND, or CC
  BY-SA. We recommend verifying the license agreement for each dataset before use." "Users
  must cite the original data sources and the OBIS database." OBIS "discourages ...
  Commercial exploitation without proper attribution. Unauthorized redistribution of data
  without citation."
- Verdict: conditional per dataset. The ingest must store each dataset's licence and drop NC
  datasets from open releases.

### WoRMS (3.4)

- Licence: CC BY for text, CC BY-NC-SA for images. Raw.
  URL: <https://www.marinespecies.org/about.php> (Terms of use section).
- Quotes: "The text on the WoRMS pages is open-access under the terms of the Creative Commons
  Attribution License (CC-BY). This License permits unrestricted use, provided it is cited as
  requested on the WoRMS webpages, unless stated otherwise on the individual pages." "Images
  are by default open-access under the terms of the CC BY-NC-SA license, unless stated
  otherwise." "Re-distribution of the entire database is not permitted, unless by prior
  written agreement."
- Verdict: taxonomic records and names yes with credit; no bulk copy of the database in
  Bathys open data; no WoRMS images in commercial or non-SA contexts. Flagged.

### NASA imagery (1.13, 7.2)

- Licence: NASA Images and Media Usage Guidelines. Raw.
  URL: <https://www.nasa.gov/nasa-brand-center/images-and-media/>
- Quotes: "NASA content ... generally are not subject to copyright in the United States. You
  may use this material for educational or informational purposes". "NASA content used in a
  factual manner that does not imply endorsement may be used without needing explicit
  permission. NASA should be acknowledged as the source of the material." The page has a
  separate "NON-COMMERCIAL USE" heading whose terms were not read in full.
- Verdict: yes with credit for informational use; commercial use needs the full text read.

### USGS imagery (7.2)

- URL: <https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits>. Raw.
- Quote: "While the content of most USGS websites is in the U.S. Public Domain, not all
  information, illustrations, or photographs on our site are."
- Verdict: per image.

### Schmidt Ocean Institute (4.4.2, 7.2)

- URL: <https://schmidtocean.org/privacy-terms-of-service/>. Tool.
- Quotes: SOI owns its photos, images and videos. "Material may not be used for commercial
  purposes." Material may not be "edited or otherwise modified" or "republished in any
  manner." Exceptions "may be granted with the prior written consent" (i<nfo@schmidtocean.org>).
  No Creative Commons licence was found on this page.
- Verdict: redistribution no; commercial no. The v0.2 "Schmidt CC-BY" note needs a per-image
  licence statement from SOI (some SOI media may carry one on a gallery page; not checked).

### NOAA Ocean Exploration (4.4.1, 7.3)

- URL: <https://oceanexplorer.noaa.gov/disclaimer/>. Raw.
- Found: a disclaimer on authorship, endorsement and links only. It states no reuse licence.
  The usual US-government public-domain statement was not found on the pages read.
- Verdict: unverified.

### IFREMER image library "Oceanotheque" (7.3; added 2026-12-23)

- Licence: Creative Commons, chosen per image by the contributor. Raw (terms PDF, in French).
- URLs: <https://image.ifremer.fr/> (library, 6,100 images listed at the time of reading);
  terms <https://image.ifremer.fr/html/cgu.pdf>, legal notice
  <https://image.ifremer.fr/html/mentions-legales.pdf>.
- Licence counts shown on the library page: CC-BY 5,038; CC-BY-NC-SA 851; CC-BY-NC-ND 141;
  CC0 39; CC-BY-NC 26; NOT-DEFINED 5.
- Quotes (CGU article 2 and 5, French): "Le contenu de l'Oceanotheque est accessible
  librement et a titre gratuit sur internet a tout Utilisateur qui pourra telecharger et
  utiliser les Images sous reserve des eventuelles restrictions d'utilisation identifiees pour
  chaque Image". "Il appartient a chaque Utilisateur de verifier et de respecter prealablement
  a l'utilisation d'une Image le type de licence qui lui est associee." "Le systeme de
  licences applique a l'ensemble des Images est par principe le systeme Creative Commons."
  Where no licence is attached: contact <image@ifremer.fr>; the user "s'interdit, a defaut
  d'obtention d'une telle autorisation, d'utiliser l'Image".
- Credit (mandatory form): "Nom / prenom / date / titre de l'Image / Ifremer / Licence".
  The terms add that the (c) symbol is not the right mark for these images.
- Verdict: per image. CC-BY and CC0 (about 5,077 of 6,100): redistribution yes, commercial
  yes, with the credit above. NC, ND and SA images: flagged; show unmodified, no commercial
  use. NOT-DEFINED: ask <image@ifremer.fr> first. The Bathys pipeline should record the licence
  per image and refuse images without one.

### JAMSTEC (7.3; added 2026-12-23)

- Licence: JAMSTEC "Basic Policies on the Handling of Data and Samples" (enacted 2007-05-16,
  revised 2023-04-01). Raw. URL: <https://www.jamstec.go.jp/e/database/data_policy.html>
- Quotes: "JAMSTEC will try to provide the Data and Samples for use by research
  organizations and researchers for scientific and educational purposes. JAMSTEC will also
  promote the industrial use of the Data and Samples". "The Data and Samples belonging to
  JAMSTEC will be available free of charge for scientific and educational uses in principle
  except for the actual providing costs. Industrial uses of Data and Samples will be subject
  to be charged appropriately in principle". Data covers "graphic images (including moving
  images, still images and photographs)". JAMSTEC may "restrict the publish or distribution
  of information".
- Not opened: the J-EDI / E-library image terms (<https://www.godac.jamstec.go.jp/jedi/e/>
  did not answer from this machine on any attempt) and any per-image credit wording.
- Verdict: policy is free for scientific and educational use and does not grant
  redistribution or commercial use. Treat JAMSTEC images as no redistribution, no commercial
  use until the image-specific terms are read or JAMSTEC grants permission in writing.
  Flagged. Unverified for the image library itself.

## What was not covered

- Every source listed under "Could not be verified" above. No terms are assumed for them.
- Licence texts that this note cites by name (CC BY 4.0, CC BY-NC 4.0, OGL v3, ODbL) were not
  re-read; only the providers' own statements were.
- Per-dataset and per-image licences (OBIS, ESA CCI, GHRSST, IFREMER, USGS): the verdict
  above is for the provider's general terms. Each ingested item needs its own licence recorded.
- WMO Resolution 40 (IBTrACS) and the NASA "non-commercial use" subsection.
- Quote reliability: items marked Tool came through a summarising fetch tool and need a
  second look at the raw page before they are copied into BA-03 as quotations.
