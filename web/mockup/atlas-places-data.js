// The Places catalogue (catalog.js): one item per record of window.PLACES, built at load time so the catalogue and the
// feature articles cannot drift, plus the places the Atlas index and the Lucky Strike page name without a record.
(function () {
  const KIND_NAMES = {
    wreck: ["Wrecks", "wreck"], reef: ["Reefs", "reef"], seamount: ["Sharks at a seamount", "seamount"], migration: ["Migrations", "migration"],
    range: ["Home ranges", "home range"], vent: ["Vent fields", "vent field"], deep: ["The deepest place", "deep place"], water: ["Two seas meeting", "strait"],
    now: ["The ocean now", "event"], instrument: ["Instruments at work", "instrument"], ashore: ["Organizations ashore", "place on land"],
    ridge: ["Ridges", "ridge"], sea: ["Seas", "sea"],
  };
  const ARTICLES = window.ARTICLES || {};
  const credits = {};
  // Catalogue pictures are read relative to img/assets/; the place records give paths from the mockup's root.
  const photo = (id, p) => {
    if (!p.photo || p.photoKey) return;
    const [src, caption, credit] = p.photo;
    const cut = credit.lastIndexOf(" · ");
    credits[id] = { file: src.replace(/^img\//, "../"), author_or_credit: `${caption} · ${credit.slice(0, cut)}`, licence: credit.slice(cut + 3), source_page_url: "" };
  };
  const items = Object.entries(window.PLACES).map(([id, p]) => {
    photo(id, p);
    const where = p.facts.some(([k]) => k === "Where") ? [] : [["Where", p.where]];
    return {
      id, name: p.name, kind: p.kind, type: window.PLACE_KINDS[p.kind].label, pic: p.photoKey, v: !p.sample, sample: p.sample,
      curio: p.curio, lede: p.lede, about: [p.lede, p.why, p.sensitive].filter(Boolean),
      specs: [...p.facts.slice(0, 2), ...where, ...p.facts.slice(2)],
      articles: ARTICLES[id] ? [[id, ARTICLES[id].title]] : [],
      links: (p.sources || []).map(([label, url]) => [label, url, "source"]),
    };
  });
  // Named on atlas.html and place.html only: no record, so little to say and nothing checked.
  const named = (id, name, kind, type, curio, specs) => ({ id, name, kind, type, v: false, curio, lede: "No entry has been written for this place yet.", specs, links: [] });
  items.push(
    named("great-barrier-reef", "Great Barrier Reef", "reef", "Reef system", "A reef system in the Pacific.", [["Depth", "0–100 m"], ["Ocean", "Pacific"]]),
    named("azores-ridge", "Mid-Atlantic Ridge, Azores segment", "ridge", "Ridge", "A stretch of the Mid-Atlantic Ridge in the North Atlantic.", [["Depth", "800–3,000 m"], ["Ocean", "North Atlantic"]]),
    named("sargasso-sea", "Sargasso Sea", "sea", "Sea", "A sea in the North Atlantic.", [["Depth", "surface"], ["Ocean", "North Atlantic"]]),
    named("menez-gwen", "Menez Gwen vent field", "vent", "Vent field", "Named beside Lucky Strike.", []),
    named("rainbow", "Rainbow vent field", "vent", "Vent field", "Named beside Lucky Strike.", []),
  );
  const order = [...Object.keys(window.PLACE_KINDS), "ridge", "sea"];
  // The blocks that come from data, not from the file (they were drawn on the place page that folded into this panel).
  // "today" rows are answered at run time; a row whose source is not read yet is absent (D19).
  const lucky = items.find((x) => x.id === "lucky");
  if (lucky) {
    lucky.today = [["Surface anomaly", "+0.4 °C", "as of 22 Dec 2026 · OISST v2.1", "sample"], ["Protected", "Inside a marine protected area", "to verify", "flag"]];
    lucky.records = ["Records nearby", "none yet", "No dataset of sightings covers this field"];
    lucky.timeline = [["1992", "Found during a French and American expedition on the ridge."], ["1994", "First dives with a crewed submersible.", "sample"], ["2010", "A seafloor observatory begins continuous monitoring.", "sample"]];
  }
  window.PLACE_ITEMS = items;
  window.PLACE_ITEM_KINDS = Object.fromEntries(order.map((k) => {
    const [name, one] = KIND_NAMES[k] || [window.PLACE_KINDS[k].label, window.PLACE_KINDS[k].label.toLowerCase()];
    return [k, { name, one }];
  }));
  window.PLACE_CREDITS = credits;
  const pin = '<path d="M24 6a12 12 0 0 1 12 12c0 9-12 24-12 24S12 27 12 18A12 12 0 0 1 24 6z"/><circle cx="24" cy="18" r="4"/>';
  window.PLACE_ICONS = Object.fromEntries(order.map((k) => [k, pin]));
})();
