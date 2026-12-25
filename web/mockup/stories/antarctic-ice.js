// The story "When the southern ice turned". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {})["antarctic-ice"] = {
  id: "antarctic-ice",
  title: "When the southern ice turned",
  question: "Why did the sea ice around Antarctica stop growing and fall to record lows?",
  dek: "For more than three decades the ice grew a little while most climate models said it should shrink. Then it fell, came back for a while, and set records. Much of the trail leads into the ocean underneath, and it does not reach the end.",
  collection: "Data stories",
  published: "25 December 2026",
  reviewed: true,
  hero: ["img/stories/antarctic-ice-open.jpg", "A cut through the Southern Ocean in winter: broken sea ice on top, a deep cold layer, and slightly warmer water below it, with one float", "Winter, off the Weddell Sea side of Antarctica: cold, fresher water lies over warmer, saltier water. Not the sea of the story's opening, where the heat did not rise. Bathys illustration, not to scale"],
  evidence: {
    gohl: ["The leader of an expedition on the research ship Polarstern said he had never seen such an ice-free situation there.", "Karsten Gohl, on a seventh visit since 1994, speaking of the continental shelf around the Bellingshausen Sea in February 2023", "Alfred Wegener Institute release of 10 February 2023, as reprinted by ScienceDaily"],
    feb8: ["On 8 February 2023 the institute put Antarctic sea ice at 2.20 million square kilometres, already below the record of the year before.", "The institute's own satellite reading on that day, before the season's lowest point", "Alfred Wegener Institute release of 10 February 2023, as reprinted by ScienceDaily"],
    index: ["The average extent for a year rose to 12.73 million square kilometres in 2014 and fell to 9.89 million in 2023.", "Satellite record of the ocean with at least 15 percent ice; monthly values as published, our yearly averages of them, and our straight line through 1979 to 2014", "National Snow and Ice Data Center, Sea Ice Index, version 4"],
    century: ["The growth since 1979 appears to have no equal in the twentieth century. The same reconstructions show significant falls through much of the early and middle century.", "Reconstructions from weather records, which are estimates and carry their own uncertainty; the preprint was read", "Fogt and others 2022, Nature Climate Change"],
    lid: ["Averaged over the seasonally ice-covered ocean off the shelf, the cold layer separating the ice from warmer water thinned by a fifth between 2005 and 2015.", "About 110,000 temperature and salinity profiles from floats, ships, gliders and seals in the seasonally ice-covered ocean, off the shelf", "Spira and others 2026, Nature Climate Change"],
    weddell: ["In the western Weddell Sea the warm layer rose from about 400 metres to almost 200 between 2008 and 2016, and warmed, then settled near 300 metres.", "Floats profiling under the ice; winter coverage is thin in most other sectors", "Wilson and others 2026, PNAS"],
    model: ["In a model of one column of the Weddell Sea, extra rain and snow freshened the surface and favoured ice growth, against the pull of stronger upwelling.", "A one-column model that leaves out sideways flow and is not given the observed heat exchange with the air", "Wilson and others 2026, PNAS"],
    stir: ["In August 2015 the calculated heat carried up into the surface layer reached about 14 watts per square metre, against typically less than 6 in the winters of 2005 to 2010.", "Estimated from winds and measured profiles with a relation tested mostly in summer; the authors advise caution", "Spira and others 2026, Nature Climate Change"],
    salt: ["Satellites show the surface turning saltier from 2015, and floats show weaker layering.", "Surface salinity from a European satellite, 2011 to 2023, seen only where the water is free of ice, with float profiles", "Silvano and others 2025, PNAS"],
    upwell: ["Upwelling in the central Weddell Sea rose to almost three times its 2014 rate by 2016.", "Calculated from winds, ice motion and sea level", "Wilson and others 2026, PNAS"],
    sides: ["A model constrained by observations finds heat from below started the loss on the East Antarctic side, while on the West Antarctic side clouds and warm air also drove it.", "A state estimate of ocean and ice for 2013 to 2023", "Narayanan and others 2026, Science Advances"],
    plunge: ["In November and December 2016 the ice was 2.14 million square kilometres below normal, nearly twice the previous record shortfall.", "Against the 1979 to 2015 average; the previous lowest was in 1986", "Wang and others 2019, Nature Communications"],
    winds: ["A record east-west shift in tropical rainfall, then an early breakdown of the winds high over Antarctica, produced winds that cut back the ice.", "Satellite ice and weather reanalysis, with regression and forecast model checks; the tropical patterns explain about half of the early spring circulation", "Wang and others 2019, Nature Communications"],
    bounce: ["After earlier low years the ice recovered within a few seasons; after late 2016 it stayed below the average of the 2000s for at least seven seasons.", "Observed seasonal extent up to mid 2018", "Meehl and others 2019, Nature Communications"],
    cold: ["In a model, giving the ocean of 2015 a cold interior still produced about 90 percent of the record low of late 2016.", "A climate model held to the observed atmosphere; one model", "Zhang and others 2022, Communications Earth and Environment"],
    persist: ["In the same model work, warmth below the surface gave about half of the drop that lasted from 2017 to 2020.", "Ten-year forecasts started from the model's estimate of the ocean, compared with the satellite record", "Zhang and others 2022, Communications Earth and Environment"],
    loop: ["A second model finds that after 2018, less ice being carried offshore and melting left East Antarctic surface water saltier, which helps to hold the ice down.", "Salt budgets in a state estimate, 2013 to 2023", "Narayanan and others 2026, Science Advances"],
    memory: ["The summer ice varied about twice as much from 2007 to 2022 as before, and unusual seasons lasted longer.", "Statistics of the satellite record; the lead author says a human cause has yet to be formally proven", "Hobbs and others 2024, Journal of Climate, as reported by the Australian Antarctic Program Partnership"],
    edge: ["One model study finds warmer surface water north of the ice edge the main cause, with winds playing a part in summer.", "A global ice and ocean model driven by observed weather; only the abstract was read", "Kusahara and others 2025, Geophysical Research Letters"],
    pacific: ["Model experiments give swings in sea temperature, mainly the Pacific's, acting through the tropics, at least 40 percent of the decline; other models put outside forcing at about 12 percent.", "Coupled model experiments for 2013 to 2023", "Wu and others 2025, Nature Communications"],
    drift: ["Wind-driven sea ice may have carried about a fifth more fresh water north between 1982 and 2008, freshening the ocean.", "Satellite observations and reconstructions; the authors give the rise as 20 percent, give or take 10, and only the abstract and a release were read", "Haumann and others 2016, Nature"]
  },
  chapters: [
    { id: "shelf", h: "An ice-free shelf",
      ps: [
        "In early February 2023 the German research ship Polarstern was working in the Bellingshausen Sea, off West Antarctica. Its expedition leader, Karsten Gohl, was on his seventh visit since 1994. \"I have never seen such an extreme, ice-free situation here before,\" he said. The continental shelf there, an area the size of Germany, had no ice left on it. {ev:gohl}",
        "The ice around the whole continent was at a record low too. On 8 February it covered 2.20 million square kilometres by his institute's count, and the melt season was not over. {ev:feb8} Why did this happen to ice that had been slowly growing until 2014?"
      ],
      note: "Sea ice is frozen seawater. It grows through the southern autumn and winter, to a peak around September, and mostly melts by late February." },
    { id: "turn", h: "Up slowly, down fast",
      ps: [
        "Satellites have followed the ice since the late 1970s. Its extent, meaning the ocean with at least 15 percent ice cover, rose by about 0.2 million square kilometres a decade up to 2014. In that year the average reached 12.73 million. By 2023 it was 9.89 million. {ev:index}",
        "The winter peaks moved the same way. September 2014 was the largest September in the record, at 19.76 million square kilometres. September 2023 was the smallest, at 16.89 million. Summer told the same story: February 2023 averaged 1.98 million, where 3.07 had been usual from 1981 to 2010. {ev:index}",
        "The fall was not a straight line. The ice dropped abruptly in late 2016, climbed back close to its usual level in 2020 and 2021, then set new lows. {ev:index}",
        "The rise was a puzzle of its own. Most climate models said the ice should have been shrinking, and reconstructions from old weather records suggest that nothing like that growth happened earlier in the twentieth century. {ev:century} An explanation has to cover both halves: what let the ice grow while the planet warmed, and what took that away."
      ],
      exhibit: { type: "line", title: "Antarctic sea ice, year by year, 1979 to 2025", unit: "average extent over the year, million square kilometres; the axis starts at 9, not zero", min: 9, max: 13, mark: [11.6, "the mean of our 1981-2010 yearly figures, without 1987 and 1988"],
        rows: [["1979", 11.66], ["1980", 11.21], ["1981", 11.39], ["1982", 11.59], ["1983", 11.34], ["1984", 11.43], ["1985", 11.57], ["1986", 11.04], ["1987", null], ["1988", null], ["1989", 11.38], ["1990", 11.37], ["1991", "11.50"], ["1992", 11.37], ["1993", 11.37], ["1994", 11.73], ["1995", 11.75], ["1996", 11.74], ["1997", 11.34], ["1998", 11.69], ["1999", 11.71], ["2000", 11.72], ["2001", 11.63], ["2002", 11.18], ["2003", 11.92], ["2004", 11.94], ["2005", 11.65], ["2006", 11.41], ["2007", 11.64], ["2008", 12.21], ["2009", "12.00"], ["2010", 12.06], ["2011", 11.45], ["2012", 11.98], ["2013", 12.47], ["2014", 12.73], ["2015", 12.37], ["2016", 11.18], ["2017", "10.70"], ["2018", 10.95], ["2019", 10.83], ["2020", 11.58], ["2021", 11.53], ["2022", 10.68], ["2023", 9.89], ["2024", 10.44], ["2025", 10.58]],
        caption: "Our arithmetic on the National Snow and Ice Data Center's Sea Ice Index, version 4, monthly extent for the south, read 25 December 2026: the unweighted mean of the twelve months. The line breaks at 1987 and 1988: the record has no data from 3 December 1987 to 12 January 1988, so each year lacks a month. Extent is not thickness or volume, and one number for the whole ring hides regions that moved apart. The data set changed satellite sensor for its recent years.", source: "National Snow and Ice Data Center, Sea Ice Index, version 4 (doi:10.7265/a98x-0f50)" } },
    { id: "store", h: "Warmth under a lid",
      ps: [
        "The first idea starts in the growth years. Around Antarctica the warmer water lies below, not above. It is also saltier, and that makes it heavier. On top sits cold, fresher water, which in summer still holds a chilled layer left over from winter. While those layers stay apart, the warmth cannot reach the ice. The idea is that during the growth, heat piled up underneath.",
        "Theo Spira's team went looking in about 110,000 profiles of temperature and salt. Between 2005 and 2015 the cold layer thinned by a fifth on average, from below, probably because the warm water was rising. {ev:lid} Earle Wilson's team, using floats under the ice, saw the warm water rise in the western Weddell Sea, from about 400 metres around 2009 to almost 200 in 2016, before it settled near 300. {ev:weddell}",
        "Why, then, did the ice still grow? Wilson's team answer that it grew partly because extra rain and snow kept the top water fresh, and so light, and hard to mix. Their support is a model of one column of the Weddell Sea. {ev:model} Another proposal is that winds drove more ice north, where it melted and freshened the sea. {ev:drift}",
        "Two cautions. Melting ice freshens water too, so floats alone cannot say whether fresher water made more ice or more ice made fresher water. And the store is patchy: it did not build in the Amundsen and Bellingshausen Seas, where this story began, and it rose in some parts of the Weddell Sea and East Antarctica but not others. A heat store on one side of the continent cannot explain ice lost on the other."
      ],
      verdict: ["Holds", "Measured, this change, in much of the Weddell Sea and off parts of East Antarctica. Warm water moved closer to the ice while the ice grew. Open. That a fresher lid is why the ice grew: modelled in one sea and proposed elsewhere."] },
    { id: "stir", h: "The lid weakens",
      ps: [
        "A store of heat does nothing until something opens it, and the store had been filling for years while the ice grew. Spira's team point to the winter of 2015, when unusually strong winds churned a lid that had already grown thin. They calculate that far more heat than usual then reached the surface water, enough to slow the growth of the ice. {ev:stir}",
        "What followed shows partly from space. From 2015 satellites saw the surface of the Southern Ocean turn saltier, and floats saw its layers weaken, as mixing in deep water would do. {ev:salt} Wilson's team find upwelling in the Weddell Sea climbing steeply over the same years. {ev:upwell} In their model that steady lifting mattered more than the wind stirring Spira's team describe, though they say storms too brief for it to catch cannot be ruled out.",
        "Another model study, led by Aditya Narayanan, finds that strong winds did the stirring that began the loss in East Antarctica, the Weddell Sea included; in the West it gives clouds and warm air a part. {ev:sides} The hardest objection to heat from below is that another model study finds warmth near the surface, north of the ice edge, to be the main cause, which its authors tie to a warming atmosphere. {ev:edge} The floats show layers changing. They do not show how much ice any one source of heat melted."
      ],
      verdict: ["Holds", "Measured by floats and satellites, this change. From 2015 the upper ocean turned saltier and less layered over much of the ring. Open. That heat from below started the fall: calculated and modelled, and the model studies disagree."] },
    { id: "blow", h: "The blow of spring 2016",
      ps: [
        "Whatever the ocean was doing, the great plunge came a year later, and fast. In the last two months of 2016 the ice fell nearly twice as far below normal as in any earlier year of the satellite record. {ev:plunge} So the next idea looks up instead of down: the weather did it.",
        "Guomin Wang's team traced two blows, one after the other. Tropical rainstorms were shifted to a record degree, heavy over the eastern Indian Ocean and weak to either side, which sent waves that bent the winds. Then the high, cold whirl of wind over the continent broke down early, and in November and December the westerlies near the ice weakened more than in those months of any year since 1979. {ev:winds}",
        "Could it have been the ocean instead? Liping Zhang's team tried it in a model. They swapped the ocean of 2015 for one with a cold interior and ran the atmosphere as observed. Most of the record low still appeared. {ev:cold} In their reckoning the warmth below accounts for about a tenth of that one event.",
        "Then comes the part weather does not cover. After the low years of 2002, 2006 and 2011 the ice had bounced back within a few seasons, as Gerald Meehl's team point out. This time it did not. {ev:bounce} Zhang's team also ran forecasts from past states of the ocean. In these, warmth below the surface accounts for about half of the drop that lasted, and the rest came from what air and sea did at the time. {ev:persist} Started before the fall, the forecasts brought the ice down only to about average, not as low as it really went."
      ],
      verdict: ["Holds", "Observed winds and model experiments, this event. Unusual winds and weather drove the plunge of late 2016. Weakened. That weather alone explains the low years after: in one model, the ocean gave about half of the drop."] },
    { id: "held", h: "Why it has not come back",
      ps: [
        "If the weather struck once and the ice has mostly stayed down since, something may be holding it. The strongest version of this idea says Antarctic sea ice has moved into a new, low state.",
        "There is a way it could hold itself. Ice that forms near the coast drifts out and melts, leaving fresh water on top. With less ice, less fresh water arrives, the surface stays salty, and deep warmth keeps getting in. Narayanan's model shows this at work off East Antarctica after 2018. {ev:loop} The satellite record itself has changed character: the summer ice swung about twice as widely from 2007 to 2022 as before, and a bad season lingered. {ev:memory}",
        "But a changed pattern is not proof of a changed state. The team behind those figures read them as a sign of a shift, and say that without knowing the mechanism it is hard to be sure. Against a new state, the ice was near its usual level in 2020 and 2021, and in February 2026. The winter that followed was still among the lowest on record. Rain, snow and melting land ice can freshen the surface and rebuild the lid; Wilson's team expect the outcome to turn on a contest between that freshening and upwelling. January to November 2026 was still the fourth lowest such span on record. The record is too short to tell a new state from a long spell."
      ],
      verdict: ["Open", "Inferred from statistics and modelled, this change. A lasting low state is not yet shown: the low years are few and the mechanism is not agreed."] },
    { id: "others", h: "Further off",
      ps: [
        "Other suspects sit further off. One study gives swings in sea temperature over several years, mainly the Pacific's, a large part of the fall since 2013, acting through the winds, and greenhouse gases, ozone and other outside influences perhaps a small one. {ev:pacific} How much of this is our doing is not settled. Ozone loss and meltwater were tried in models as reasons for the growth: with ozone loss one model lost ice instead, and on meltwater the studies disagree. Storms have been proposed as part of the loss.",
        "Record summer lows followed in 2022 and 2023, and 2023 was the lowest year of all, but no chapter here tests them on their own. Climate models rarely produce a winter like 2023's, and more rarely still without warming (Diamond and others 2024)."
      ] },
    { id: "now", h: "Where it stood in 2026",
      ps: [
        "The year 2026 stayed low, though not evenly. February was close to the middle of the record. By October the ice was lower for that month than in every year but 2023."
      ],
      exhibit: { type: "table", title: "2026 against the record low year", head: ["Month", "1981–2010 average", "2023", "2026", "2026 rank, 1 = lowest"],
        rows: [
          ["February", "3.07", "1.98", "2.91", "21st of 48, tied"],
          ["July", "15.96", "13.57", "15.01", "5th of 48"],
          ["September", "18.49", "16.89", "17.32", "3rd of 48"],
          ["October", "18.10", "16.28", "16.34", "2nd of 48"],
          ["November", "15.90", "14.38", "14.56", "4th of 49"]
        ],
        caption: "Monthly average extent, million square kilometres, five of the eleven months of 2026. Left out, with their 2026 ranks: January 13th, March 13th, April 11th, May 8th, June 6th, August 3rd. The 1981-2010 averages and ranks are our calculations from National Snow and Ice Data Center, Sea Ice Index, version 4, read on 25 December 2026." } },
    { id: "settle", h: "What would settle it",
      ps: [
        "The missing observation is a long, year-round record of heat moving up through the water right under the ice, in every sector. Floats have begun to give it, but outside the Weddell Sea there are few winter profiles. Spira's team write that further work is urgently needed to say whether this is a lasting shift.",
        "What is known is that warm water had crept closer to the ice in two large regions, that the surface turned saltier in 2015, and that extraordinary weather struck in 2016. What is not known is how much each did, and whether the ice can rebuild its lid. A run of years back at the old level, with a fresh, layered ocean, would count against a new state."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["Heat collected under the ice", "Holds", "Measured, this change, in much of the Weddell Sea and off parts of East Antarctica. Warm water moved closer to the ice while the ice grew."],
          ["A fresh lid let the ice grow", "Open", "That a fresher lid is why the ice grew: modelled in one sea and proposed elsewhere."],
          ["The upper ocean turned saltier", "Holds", "Measured by floats and satellites, this change. From 2015 the upper ocean turned saltier and less layered over much of the ring."],
          ["Heat from below began the fall", "Open", "That heat from below started the fall: calculated and modelled, and the model studies disagree."],
          ["Weather drove the 2016 plunge", "Holds", "Observed winds and model experiments, this event. Unusual winds and weather drove the plunge of late 2016."],
          ["Weather alone kept it low", "Weakened", "That weather alone explains the low years after: in one model, the ocean gave about half of the drop."],
          ["The ocean now holds it low", "Open", "Inferred from statistics and modelled, this change. A lasting low state is not yet shown: the low years are few and the mechanism is not agreed."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["vessels.html?id=argo-float", "The Argo float"]],
    science: [["science-article.html?id=argo", "Argo floats"], ["science-article.html?id=sst", "Sea surface temperature and the anomaly"]],
    data: [["sources.html", "The Sea Ice Index, among the sources Bathys lists"]]
  },
  sources: [
    ["National Snow and Ice Data Center: Sea Ice Index, version 4", "https://doi.org/10.7265/a98x-0f50"],
    ["Alfred Wegener Institute, February 2023, in ScienceDaily: the record low", "https://www.sciencedaily.com/releases/2023/02/230210115551.htm"],
    ["Fogt and others 2022, Nature Climate Change: the twentieth century (preprint)", "https://www.researchsquare.com/article/rs-828060/v1"],
    ["Spira and others 2026, Nature Climate Change: the thinning cold layer", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13160833/"],
    ["Wilson and others 2026, PNAS: floats under the ice", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13056085/"],
    ["Silvano and others 2025, PNAS: salinity from space", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12260588/"],
    ["Narayanan and others 2026, Science Advances: East and West", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13155358/"],
    ["Wang and others 2019, Nature Communications: the winds of 2016", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6312885/"],
    ["Meehl and others 2019, Nature Communications: the tropics and the warmer ocean", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6312884/"],
    ["Zhang and others 2022, Communications Earth and Environment: atmosphere or ocean", "https://repository.library.noaa.gov/view/noaa/59134"],
    ["Kusahara and others 2025, Geophysical Research Letters: the ice edge (abstract)", "https://doi.org/10.1029/2025GL115256"],
    ["Australian Antarctic Program Partnership, February 2024: Hobbs on the changed record", "https://aappartnership.org.au/good-things-dont-come-in-threes-for-antarctic-sea-ice"],
    ["Hobbs and others 2024, Journal of Climate: the changed record (abstract)", "https://doi.org/10.1175/JCLI-D-23-0479.1"],
    ["Wu and others 2025, Nature Communications: the Pacific", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11982556/"],
    ["Diamond and others 2024, Geophysical Research Letters: the winter of 2023 (abstract)", "https://doi.org/10.1029/2024GL109265"],
    ["ETH Zurich, September 2016, in ScienceDaily: ice carrying fresh water north (Haumann and others)", "https://www.sciencedaily.com/releases/2016/09/160901102740.htm"],
    ["Haumann and others 2016, Nature (abstract)", "https://doi.org/10.1038/nature19101"],
    ["Sigmond and Fyfe 2010, Geophysical Research Letters: ozone loss and the ice (abstract)", "https://doi.org/10.1029/2010GL044301"],
    ["Swart and Fyfe 2013, Geophysical Research Letters: meltwater and the ice (abstract)", "https://doi.org/10.1002/grl.50820"]
  ]
};
