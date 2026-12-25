// node scripts/content_from_mockup.mjs
// Rewrites content/mission, content/asset and content/_schema/external-ids.json from the mock-up's data.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import vm from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const window = {};
const context = vm.createContext({ window });
for (const name of ["assets-data.js", "missions-data.js", "orgs-data.js"])
  vm.runInContext(readFileSync(join(root, "web/mockup", name), "utf8"), context, { filename: name });
const { ASSETS, MISSIONS, ORG_ITEMS } = window;

const slug = (text) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const loose = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// Nothing is dropped silently: a field of the mock-up that no rule below names stops the run.
function only(record, known) {
  const extra = Object.keys(record).filter((k) => !known.split(" ").includes(k));
  if (extra.length) throw new Error(`${record.id}: fields with no rule: ${extra.join(", ")}`);
  if (record.v !== true || record.sample) throw new Error(`${record.id}: unverified or sample entry has no rule`);
}

// The mock-up ties no link to a particular fact, so every fact starts with no source.
function facts(pairs) {
  const seen = {};
  return pairs.map(([label, value]) => {
    const base = slug(label);
    seen[base] = (seen[base] || 0) + 1;
    return { key: seen[base] > 1 ? `${base}_${seen[base]}` : base, label, value, sources: [] };
  });
}
const sources = (links) => links.map(([label, url, kind], i) => ({ id: `s${i + 1}`, label, url, kind }));
const pick = (record, names) => Object.fromEntries(names.split(" ").filter((n) => record[n] !== undefined).map((n) => [n, record[n]]));
const relation = (name, toKind, toId, note) => ({ relation: name, to_kind: toKind, to_id: toId, ...(note ? { note } : {}) });

const count = { assetRefs: 0, assetRefsUnresolved: [], names: 0, exact: 0, normalised: [], unmatched: [], added: [], aboard: 0, pic: 0, picUnresolved: [], orgRefs: 0, orgUnresolved: [] };
const pictureIds = Object.keys(JSON.parse(readFileSync(join(root, "web/mockup/img/assets/credits.json"), "utf8")));
const assetIds = new Set(ASSETS.map((a) => a.id));
const orgIds = new Set(ORG_ITEMS.map((o) => o.id));
const byName = new Map(MISSIONS.map((m) => [loose(m.name), m]));

function organisation(owner, id) {
  count.orgRefs++;
  if (!orgIds.has(id)) count.orgUnresolved.push(`${owner} -> ${id}`);
  return id;
}

const missions = new Map(MISSIONS.map((m) => {
  only(m, "id name kind type org orgs runBy status years v pic curio lede specs assets links story");
  const run = [...new Set([m.org, ...(m.orgs || [])])].map((id, i) => relation("run_by", "organization", organisation(m.id, id), i === 0 ? m.runBy : undefined));
  const used = m.assets.map((id) => {
    count.assetRefs++;
    if (!assetIds.has(id)) count.assetRefsUnresolved.push(`${m.id} -> ${id}`);
    return relation("used", "asset", id);
  });
  if (m.pic) {
    count.pic++;
    if (!pictureIds.includes(m.pic)) count.picUnresolved.push(`${m.id} -> ${m.pic}`);
  }
  const entry = { ...pick(m, "id name kind type status years curio lede pic") };
  entry.facts = facts(m.specs);
  entry.card = entry.facts.slice(0, 3).map((f) => f.key);
  if (m.story) {
    const [path, alt, credit] = m.story.art;
    entry.story = { art: { path, alt, credit }, beats: m.story.beats.map(([when, title, text]) => ({ when, title, text })), ...pick(m.story, "note") };
  }
  entry.sources = sources(m.links);
  entry.relations = [...run, ...used];
  return [m.id, entry];
}));

const assets = ASSETS.map((a) => {
  only(a, "id name kind type org status years v curio lede about specs depth depthNote dived service serviceLabel track aboard aboardNote gallery videos links missions");
  const relations = [relation("operated_by", "organization", organisation(a.id, a.org))];
  if (a.aboard) {
    count.aboard++;
    if (!assetIds.has(a.aboard)) count.assetRefsUnresolved.push(`${a.id} aboard -> ${a.aboard}`);
    relations.push(relation("carried_by", "asset", a.aboard, a.aboardNote));
  }
  const unmatched = [];
  for (const name of a.missions) {
    count.names++;
    const mission = byName.get(loose(name));
    if (!mission) {
      count.unmatched.push(`${a.id} -> ${name}`);
      unmatched.push(["Mission", name]);
      continue;
    }
    if (mission.name === name) count.exact++;
    else count.normalised.push(`${a.id} -> "${name}" is "${mission.name}"`);
    const target = missions.get(mission.id);
    if (!target.relations.some((r) => r.relation === "used" && r.to_id === a.id)) {
      count.added.push(`${mission.id} used ${a.id}`);
      target.relations.push(relation("used", "asset", a.id));
    }
  }
  const entry = { ...pick(a, "id name kind type status years curio lede about depth depthNote dived service serviceLabel track gallery videos") };
  const specs = facts(a.specs);
  entry.card = specs.filter((f) => f.key === "built").map((f) => f.key);
  entry.facts = facts([...a.specs, ...unmatched]).map((f, i) => (i < a.specs.length ? f : { ...f, key: `mission_${slug(f.value)}` }));
  entry.sources = sources(a.links);
  entry.relations = relations;
  return entry;
});

function write(folder, entries) {
  const dir = join(root, "content", folder);
  mkdirSync(dir, { recursive: true });
  for (const file of readdirSync(dir)) if (file.endsWith(".json")) rmSync(join(dir, file));
  for (const entry of entries) writeFileSync(join(dir, `${entry.id}.json`), JSON.stringify(entry, null, 2) + "\n");
  console.log(`content/${folder}: ${entries.length} files`);
}
write("mission", [...missions.values()]);
write("asset", assets);
mkdirSync(join(root, "content/_schema"), { recursive: true });
// Stands in for the organization files and the credit records, which are not converted yet.
writeFileSync(join(root, "content/_schema/external-ids.json"), JSON.stringify({ organization: [...orgIds].sort(), picture: [...pictureIds].sort() }, null, 2) + "\n");

const list = (title, items) => console.log(`${title}: ${items.length}${items.map((i) => `\n  ${i}`).join("")}`);
console.log(`files converted: ${missions.size + assets.length}`);
console.log(`missions name assets by id: ${count.assetRefs}`);
console.log(`assets name missions by title: ${count.names} (${new Set(ASSETS.flatMap((a) => a.missions)).size} distinct), resolved exactly: ${count.exact}`);
list("  resolved after ignoring punctuation and case", count.normalised);
list("  unresolved, kept as facts of the asset", count.unmatched);
list("  used relations added because only the asset named the mission", count.added);
console.log(`aboard links: ${count.aboard}; mission picture choices: ${count.pic}`);
list("asset ids that do not resolve (mission assets, aboard)", count.assetRefsUnresolved);
list("picture ids with no credit record", count.picUnresolved);
console.log(`organization references: ${count.orgRefs} to ${orgIds.size} known ids`);
list("organization ids that do not resolve", count.orgUnresolved);
const all = [...missions.values(), ...assets];
console.log(`facts: ${all.reduce((n, e) => n + e.facts.length, 0)}; source list entries: ${all.reduce((n, e) => n + e.sources.length, 0)}`);
list("entries with an empty source list", all.filter((e) => !e.sources.length).map((e) => e.id));
list("entries with no card fact", all.filter((e) => !e.card.length).map((e) => e.id));
