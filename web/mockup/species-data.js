// The Species catalogue (catalog.js): one item per animal the feature articles are about. Curios, figures and sources are
// read from window.PLACES at load time; the overview sentences and the other figures are copied from articles-data.js and,
// for the hammerhead, from the earlier single species page.
(function () {
  const PLACES = window.PLACES, ARTICLES = window.ARTICLES || {};
  const credits = {};
  // A fact of the animal's place record, by its label; a label that is gone drops its row.
  const fact = (place, label, as) => { const f = ((PLACES[place] || {}).facts || []).find(([k]) => k === label); return f ? [[as || label, f[1]]] : []; };
  function species(id, name, kind, type, place, plate, about, specs, more = {}) {
    const p = PLACES[place] || {};
    // The plate is our drawing; its path is read relative to img/assets/, like every catalogue picture.
    credits[id] = { file: `../graphics/plate-${plate}.png`, author_or_credit: "Bathys illustration", licence: "CC BY 4.0", source_page_url: "" };
    const gallery = [];
    if (p.photo) {
      const [src, caption, credit] = p.photo, cut = credit.lastIndexOf(" · ");
      credits[`${id}-photo`] = { file: src.replace(/^img\//, "../"), caption, author_or_credit: credit.slice(0, cut), licence: credit.slice(cut + 3), source_page_url: "" };
      gallery.push(`${id}-photo`);
    }
    return {
      id, name, kind, type, v: true, curio: p.curio || "", lede: about[0], about, specs, gallery,
      articles: ARTICLES[place] ? [[place, ARTICLES[place].title]] : [],
      links: (p.sources || []).map(([label, url]) => [label, url, "source"]),
      ...more,
    };
  }
  window.SPECIES_ITEMS = [
    species("sardine", "Sardine", "fish", "Fish", "sardine-run", "sardine",
      ["The fish is Sardinops sagax, known in South Africa as the pilchard: blue-green on the back, silver below, with a row of dark spots along each side.",
        "They feed on tiny animals strained from the water, mainly copepods, and on fish eggs."],
      [["Run fish", "17.4 cm on average"], ["Age", "mostly 1 to 3 years"], ["Water", "13 to 22 °C"], ["Scientific name", "Sardinops sagax"], ...fact("sardine-run", "Share that goes", "Share on the run")]),
    species("blue-whale", "Blue whale", "whale", "Whale", "blue-whales", "blue",
      ["Blue whales of the Northern Hemisphere can reach about 27 metres, by the US fisheries agency's figures; physiologists work with 23 metres and about 70 tonnes for an average adult.",
        "A blue whale eats krill and almost nothing else. The whale feeds by lunging: it swims at a swarm with its mouth open, and its tongue forces the water out through the baleen."],
      [["Length", "to about 27 m"], ["Average adult", "23 m, about 70 t"], ["Food", "krill"], ...fact("blue-whales", "Status"), ...fact("blue-whales", "Whales", "Eastern North Pacific"), ...fact("blue-whales", "Song")]),
    species("gray-whale", "Gray whale", "whale", "Whale", "gray-whales", "gray",
      ["A gray whale reaches about 15 metres and some 41 tonnes; females are slightly larger than males. It is mottled gray, crusted with barnacles and whale lice. It has no dorsal fin, only a low hump followed by six to twelve bumps like knuckles.",
        "No other baleen whale feeds mainly on the seafloor. The gray whale rolls onto its side, swims slowly along the bottom and sucks in sediment, straining out small animals."],
      [["Length", "about 15 m"], ["Weight", "about 41 t"], ...fact("gray-whales", "Round trip"), ...fact("gray-whales", "Whales", "Eastern North Pacific"), ...fact("gray-whales", "Calves"), ["Calf at birth", "about 4.5 m"]]),
    species("orca", "Killer whale", "whale", "Whale", "southern-residents", "orca",
      ["The Southern Residents are fish-eaters, and above all eaters of Chinook salmon. Each whale is known by the shape of its dorsal fin and the grey saddle patch behind it.",
        "They have a home range that shifts with the salmon runs, from the inland waters of Washington and British Columbia out along the open coast."],
      [...fact("southern-residents", "Whales", "Southern Residents"), ...fact("southern-residents", "Diet"), ...fact("southern-residents", "Pods"), ...fact("southern-residents", "Status")]),
    species("scalloped-hammerhead", "Scalloped hammerhead", "shark", "Shark", "galapagos-hammerheads", "hammer",
      ["All nine hammerheads are known by their flattened heads. The scalloped hammerhead is named for the notches along the front edge of its own.",
        "By day adults school in hundreds over a few seamounts and island slopes; at night they hunt alone."],
      [["Length", "to about 4 m"], ["IUCN", "Critically Endangered"], ["Depth", "0–275 m"], ["Scientific name", "Sphyrna lewini (Griffith & Smith, 1834)"], ["Eats", "Fish, squid, octopus, rays"],
        ["Young", "15 to 31 a litter"], ["Range", "Warm temperate and tropical coasts, worldwide"], ["Taxonomy", "Chondrichthyes › Carcharhiniformes › Sphyrnidae › Sphyrna"], ["CITES", "Appendix II since 2013"]],
      { gallery: ["scalloped-hammerhead-photo", "scalloped-hammerhead-owner"] }),
    species("humpback-whale", "Humpback whale", "whale", "Whale", "humpbacks-polynesia", "humpback",
      ["An adult humpback is about 15 metres long and weighs up to 40 tonnes; females are slightly larger than males.",
        "The scientific name, Megaptera, means big-winged, and the wings are the pectoral fins, which can reach 25 to 30 percent of the animal's length."],
      [["Adult", "about 15 m, up to 40 t"], ...fact("humpbacks-polynesia", "Status"), ["Calf at birth", "4 to 5 m"], ...fact("humpbacks-polynesia", "Oceania whales"), ["Food", "Antarctic krill"]]),
    species("marine-iguana", "Marine iguana", "reptile", "Lizard", "marine-iguanas", "iguana",
      ["A marine iguana is a heavy, long-bodied lizard with a short, blunt head, a crest of spines down its back and a tail flattened from side to side. Of about 7,850 kinds of lizard alive today, this is the only one that feeds in the sea.",
        "Eating seaweed means swallowing salt, and the iguana has large glands that take it out of the blood. The salt leaves through the nostrils in sneeze-like bursts and dries white on the head."],
      [...fact("marine-iguanas", "Lives"), ...fact("marine-iguanas", "Eats"), ...fact("marine-iguanas", "Dives"), ...fact("marine-iguanas", "Largest males"), ...fact("marine-iguanas", "Status"), ...fact("marine-iguanas", "Numbers"), ["Scientific name", "Amblyrhynchus cristatus"]]),
  ];
  credits["scalloped-hammerhead-owner"] = { file: "../p02.jpg", caption: "A scalloped hammerhead turns towards the camera", author_or_credit: "Photo © Marko Dragoljevic", licence: "CC BY 4.0", source_page_url: "https://markodragoljevic.com" };
  window.SPECIES_KINDS = { fish: { name: "Fish", one: "fish" }, shark: { name: "Sharks", one: "shark" }, whale: { name: "Whales", one: "whale" }, reptile: { name: "Reptiles", one: "reptile" } };
  window.SPECIES_CREDITS = credits;
  window.SPECIES_ICONS = {
    fish: '<path d="M6 24c8-12 22-12 30 0-8 12-22 12-30 0z M36 24l8-7v14z"/><circle cx="14" cy="22" r="2"/>',
    shark: '<path d="M4 28c10-10 24-10 34-2l6-8v18l-6-6c-10 8-24 8-34-2z M20 20l6-10 4 11"/>',
    whale: '<path d="M6 26c0-14 30-14 30 0l8-10v8l-8 6c-6 10-30 10-30-4z"/><circle cx="14" cy="26" r="2"/>',
    reptile: '<path d="M4 30c4-8 14-10 22-8l6-6 4 2-4 6c6 1 10 4 12 8-8-3-16-2-22 0l-4 6-3-1 2-6c-5 0-9 1-13-1z"/><circle cx="32" cy="20" r="1.5"/>',
  };
})();
