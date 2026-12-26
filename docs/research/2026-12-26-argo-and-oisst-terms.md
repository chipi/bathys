# Argo and OISST v2.1: terms of use, as read on 26 December 2026

Quotations are copied from the pages' text; runs of spaces and line breaks are collapsed. "Reading" marks my interpretation. This is not legal advice.

## Part 1. Argo

### 1.1 Acknowledgement text: two official pages differ

**A. Argo programme, "Acknowledging Argo"**
URL: <https://argo.ucsd.edu/data/acknowledging-argo/>

> "Argo data are freely available without restriction. However, to track uptake and impact, we ask that where Argo data are used in a publication or product, an acknowledgement be given. One way to do that is to cite an Argo data paper which describes the status of first 20 years of Argo data:"

<!-- a separate quotation -->

> "Wong, A. P. S., et al. (2020), Argo Data 1999–2019: Two Million Temperature-Salinity Profiles and Subsurface Velocity Observations From a Global Array of Profiling Floats, Frontiers in Marine Science, 7(700), doi: <https://doi.org/10.3389/fmars.2020.00700>"

<!-- a separate quotation -->

> "To acknowledge Argo, please use the following sentence and the appropriate Argo DOI afterwards as described below."

<!-- a separate quotation -->

> "“ These data were collected and made freely available by the International Argo Program and the national programs that contribute to it. (<https://argo.ucsd.edu>, <https://www.ocean-ops.org>). The Argo Program is part of the Global Ocean Observing System. “"

(The link behind "<https://www.ocean-ops.org>" points to <https://www.ocean-ops.org/board/?t=argo>.)

**B. SEANOE DOI landing page, "Utilisation"**
URL: <https://www.seanoe.org/data/00311/42182/>

> "A user of Argo data is expected to read and understand this manual and the documentation about the data contained in the "attributes" of the NetCDF data files, as these contain essential information about data quality and accuracy. A user should acknowledge use of Argo data in all publications and products where such data are used, preferably with the DOI and following standard sentence:"These data were collected and made freely available by the international Argo project and the national programs that contribute to it.""

Differences: B says "international Argo project", A says "International Argo Program". A adds two URLs and the GOOS sentence.

Reading: use A (the programme's own page, the fuller text, which contains B's content) and give the DOI after it, as A asks.

### 1.2 DOI

One DOI for the GDAC data: **10.17882/42182**.

From A:
> "The general Argo DOI is below."
> "Argo (2000). Argo float data and metadata from Global Data Assembly Centre (Argo GDAC). SEANOE. <https://doi.org/10.17882/42182>"
> "If you used data from a particular month, please add the month key to the end of the DOI url to make it reproducible. The key is comprised of the hashtag symbol (#) and then numbers. For example, the key for August 2020 is #76230. The citation would look like:"
> "Argo (2020). Argo float data and metadata from Global Data Assembly Centre (Argo GDAC) – Snapshot of Argo GDAC of August 2020. SEANOE. <https://doi.org/10.17882/42182#76230>"

From B, "How to cite" (the year differs from A):
> "Argo (2026). Argo float data and metadata from Global Data Assembly Centre (Argo GDAC). SEANOE. <https://doi.org/10.17882/42182>"

B lists these latest snapshots:

- Global GDAC, 2026-12-09: <https://doi.org/10.17882/42182#139379>
- BGC Sprof, 2026-12-09: <https://doi.org/10.17882/42182#139383>

SEANOE's policy page (<https://www.seanoe.org/html/argo-floats-example-of-doi-attribution-policy.htm>):
> "The citation of the whole data set is performed by citing the new DOI without parameters:"
> "The citation of a specific snapshot is done by adding the key preceded by the # character to the DOI:"

**Which DOI for the GDAC index:** no page I read names a DOI for the index file itself. The header of the live index (<https://data-argo.ifremer.fr/ar_index_global_prof.txt>, "Date of update : 20261226072416") has title, description, project, format version, date, FTP roots and GDAC node; no DOI, licence or acknowledgement in it. I read only the first 1,500 bytes.
Reading: positions taken from the live, daily-changing index are not a monthly snapshot, so cite the bare DOI and state the date of the index. Add a `#key` only if the data really come from that snapshot.

### 1.3 Licence

- B (<https://www.seanoe.org/data/00311/42182/>) has a "Licence" heading with the CC BY icon linking to <https://creativecommons.org/licenses/by/4.0/>. Its embedded metadata reads `"license":"https://creativecommons.org/licenses/by/4.0/"`.
- The DataCite record (<https://api.datacite.org/dois/10.17882/42182>) gives "Creative Commons Attribution 4.0 International", SPDX `cc-by-4.0`.
- SEANOE legal notices (<https://www.seanoe.org/html/mentionlegales.htm>): "Data are protected by intellectual property right. As such, your usage must respect the relevant Creative Commons license selected by Authors."
- A states no licence; it says "freely available without restriction".
- CC BY 4.0 deed (<https://creativecommons.org/licenses/by/4.0/>): "You must give appropriate credit, provide a link to the license, and indicate if changes were made."

Reading: show the acknowledgement, the DOI, a link to CC BY 4.0, and a note that positions are extracted or simplified from the GDAC index.

## Part 2. NOAA OISST v2.1 (AVHRR)

### 2.1 Bottom line

Nothing I read limits showing the data on a public site or redistributing derived files. I found no CC0 or other named licence attached to the OISST dataset record itself (DataCite `rightsList` is empty). The permission rests on the statements below. Conditions found: cite it; on the AWS route, do not imply NOAA endorsement and do not present modified data as original.

### 2.2 Permission statements

**a. CDR "Use Agreement" for OISST** (linked from the CDR page as the use agreement)
URL: <https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/UseAgreement_01B-09.pdf>
> "In line with these policies, the CDR data sets are non-proprietary, publicly available, and no restrictions are placed upon their use."
> "The software used to produce the CDRs may or may not be Government owned, and is outside of the scope of the Open Data policies, so permissions to re-use or modify the CDR production software should be sought from the software’s copyright owner identified within its source code."
> "The CDR Program urges anyone using a NOAA CDR to honor this guidance by properly recognizing the CDR scientist and CDR Program following the acknowledgement and citation examples below."

Caveat: this document is out of date. Its examples are for **Version 2** (Reynolds, doi:10.7289/V5SQ8XB5, "National Climatic Data Center"); the PDF metadata dates it to September 2014. It is still the agreement that the v2.1 record points to.

**b. AWS Registry of Open Data** (the NCEI dataset record links to it; it lists the OISST bucket `noaa-cdr-sea-surface-temp-optimum-interpolation-pds`)
URL: <https://registry.opendata.aws/noaa-cdr-oceanic/>
> "NOAA data disseminated through NODD are open to the public and can be used as desired."
> "NOAA makes data openly available to ensure maximum use of our data, and to spur and encourage exploration and innovation throughout the industry. NOAA requests attribution for the use or dissemination of unaltered NOAA data. However, it is not permissible to state or imply endorsement by or affiliation with NOAA. If you modify NOAA data, you may not state or imply that it is original, unaltered NOAA data."

**c. NCEI Open Data Policy**, NCEI-PD-10-2-02, 14 December 2022, section 4a
URL: <https://www.ncei.noaa.gov/sites/default/files/2023-12/NCEI%20PD-10-2-02%20-%20Open%20Data%20Policy%20Signed.pdf>
> "Environmental data and information produced by NOAA or any Federal agency are available fully and openly to data users unless explicitly exempt from release by Federal law, regulation or policy. These data are in the public domain in the United States. To serve our international partners and customers, NCEI will work to ensure a Creative Commons CC0 license is applied."

Note: "will work to ensure" is not a statement that CC0 has been applied. "Public domain" is stated for the United States only.

**d. CoastWatch ERDDAP copy of OISST v2.1** (a NOAA mirror, not the NCEI archive)
URLs: <https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.das> (attribute `license`) and <https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.fgdc> (`useconst`; `accconst` is "None.")
> "The data may be used and redistributed for free but is not intended for legal use, since it may contain inaccuracies. Neither the data Contributor, ERD, NOAA, nor the United States Government, nor any of their employees or contractors, makes any warranty, express or implied, including warranties of merchantability and fitness for a particular purpose, or assumes any legal liability for the accuracy, completeness, or usefulness, of this information."

This is the only statement naming redistribution explicitly for this data. It applies to that server's copy.

### 2.3 Dataset record (the DOI landing page)

<https://doi.org/10.25921/RE9P-PT57> redirects to <https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ncdc:C01606/html> ("Last Modified: 2026-04-13T15:46:05").

Use Constraints:
> "Cite as: [citation, see 2.5]"
> "See the Use Agreement for this CDR available on the CDR page."
> "Use liability: NOAA and NCEI cannot provide any warranty as to the accuracy, reliability, or completeness of furnished data. Users assume responsibility to determine the usability of these data. The user is responsible for the results of any application of this data for other than its intended purpose."

Access Constraints:
> "Distribution liability: NOAA and NCEI make no warranty, expressed or implied, regarding these data, nor does the fact of distribution constitute such a warranty. NOAA and NCEI cannot assume liability for any damages caused by any errors or omissions in these data. If appropriate, NCEI can only certify that the data it distributes are an authentic copy of the records that were accepted for inclusion in the NCEI archives."

Other useful text on the same page:
> "Preliminary product files are produced daily in near real-time (1-day latency) and can be updated in the first few days if critical input data become available after the initial production time. After two weeks, a complete or final product is generated and archived with no additional changes expected."

### 2.4 Product and CDR pages

- <https://www.ncei.noaa.gov/products/optimum-interpolation-sst> : I found no licence, use restriction or disclaimer text in the body; the footer links to <https://www.noaa.gov/disclaimer>.
- <https://www.ncei.noaa.gov/products/climate-data-records/sea-surface-temperature-optimum-interpolation> : "Cite dataset when used as a source. See the dataset's landing page for citation details at doi:10.25921/RE9P-PT57."

### 2.5 Requested citation

**Dataset** (DOI record, URL in 2.3):
> "Huang, Boyin; Liu, Chunying; Banzon, Viva F.; Freeman, Eric; Graham, Garrett; Hankins, William; Smith, Thomas M.; Zhang, Huai-Min. (2020): NOAA 0.25-degree Daily Optimum Interpolation Sea Surface Temperature (OISST), Version 2.1. [indicate subset used]. NOAA National Centers for Environmental Information. <https://doi.org/10.25921/RE9P-PT57>. Accessed [date]."

**Paper** (product page, "Data Citation"):
> "The two papers below are the most appropriate references for 1/4° Daily OISST. To cite the dataset, use the first paper."
> "Huang, B., C. Liu, V. Banzon, E. Freeman, G. Graham, B. Hankins, T. Smith, and H.-M. Zhang, 2020: Improvements of the Daily Optimum Interpolation Sea Surface Temperature (DOISST) Version 2.1, Journal of Climate, 34, 2923-2939. doi: 10.1175/JCLI-D-20-0166.1"

- The page's second paper: Banzon, V., Smith, T. M., Chin, T. M., Liu, C., and Hankins, W., 2016, Earth Syst. Sci. Data, 8, 165–176, doi:10.5194/essd-8-165-2016.
- Year: the page says 2020; Crossref (<https://api.crossref.org/works/10.1175/JCLI-D-20-0166.1>) gives the journal issue as April 2021, volume 34, issue 8. It is the same paper as "Huang et al. 2021".
- The product page and the CDR page differ on what to cite (paper versus dataset landing page). Reading: give both.

### 2.6 Disclaimer

No page I read says a disclaimer must accompany display or redistribution. The pages disclaim NOAA's own liability.
Reading (suggested, not required by any page): say "NOAA does not warrant these data; Bathys's maps and files are derived from NOAA OISST v2.1 and are not the original NOAA product; no NOAA endorsement", mark values newer than two weeks as preliminary, and do not use the NOAA logo.

## Not read or not found

- <https://www.noaa.gov/disclaimer> : HTTP 403 to my client. Not read, and not retried. This is the general NOAA statement the NCEI pages link to, so it is the main gap.
- <https://www.nodc.noaa.gov/about/datapolicy.html> : HTTP 503. Not read.
- <http://www.argodatamgt.org/Access-to-data/Argo-DOI-Digital-Object-Identifier> (a URL I guessed): HTTP 404. No Argo Data Management Team DOI page or Argo user's manual was read.
- The NOAA-wide directives the NCEI policy cites (NAO 212-15, Data Access Procedural Directive): not read.
- The netCDF global attributes of NCEI's own OISST files: not read (I read the CoastWatch mirror's attributes).
- A dataset-specific CC0 or other licence for OISST v2.1: not found.
- Any statement that specifically mentions derived products or re-encoded files for OISST: not found beyond the general ones in 2.2.
- Law outside the United States on US government works: not researched.
- Argo Data FAQ (<https://argo.ucsd.edu/data/data-faq/>) and Data from GDACs (<https://argo.ucsd.edu/data/data-from-gdacs/>): searched for licence and citation terms; both refer to the Acknowledging Argo page and I saw no different terms.
