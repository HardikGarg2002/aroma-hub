/**
 * Catalogue data, part two: Occasion and Season tags, a Gourmand family and
 * four curated collections. Follows catalogue_tags_and_collections.sql.
 *
 * DATA, NOT SCHEMA. Assignments are drafted from each product's "Inspired by"
 * original, because the products have no notes yet. Everything stays editable
 * in Admin > Tags / Collections / Products.
 *
 *   node --env-file=.env.local supabase/seed/occasions_seasons_edits.mjs           # dry run
 *   node --env-file=.env.local supabase/seed/occasions_seasons_edits.mjs --apply
 *
 * RUNS ONCE: stops if any of these tags or collections already exist, so it
 * can't undo later admin edits. If a step fails, the rows it created are removed.
 */
import { createClient } from "@supabase/supabase-js";

const GROUPS = [
  {
    name: "Occasion",
    slug: "occasion",
    sort_order: 40,
    tags: [
      { name: "Everyday & office", slug: "everyday", description: "Easy to wear and easy to be around, from the morning commute to the weekend." },
      { name: "Date night", slug: "date-night", description: "Warmer, closer scents that are made to be noticed up close." },
      { name: "Special occasions", slug: "special-occasions", description: "Statement fragrances for weddings, celebrations and dressed-up evenings." },
    ],
  },
  {
    name: "Season",
    slug: "season",
    sort_order: 50,
    tags: [
      { name: "Spring & summer", slug: "spring-summer", description: "Bright, airy and fresh: scents that suit warm days." },
      { name: "Fall & winter", slug: "fall-winter", description: "Rich, deep and warm: scents that come alive in the cold." },
    ],
  },
];

const GOURMAND = {
  name: "Gourmand",
  slug: "gourmand",
  sort_order: 50,
  description: "Edible and comforting: vanilla, caramel, coffee and other sweet notes.",
};
const GOURMAND_CODES = "AH04 AH45 AH48 AH50 AH53 AH57 AH60".split(" ");

/** Filled in only where the tag has no description yet. */
const FAMILY_DESCRIPTIONS = {
  floral: "Built around flowers, from soft rose and peony to rich white florals.",
  woody: "Dry, grounded and elegant: cedar, sandalwood, vetiver and oud.",
  amber: "Warm, resinous and a little sweet, with spice and vanilla.",
  fresh: "Citrus, herbs and sea air: clean, bright and uplifting.",
};

const COLLECTIONS = [
  {
    name: "Oud & Leather",
    slug: "oud-leather",
    description: "Smoky, resinous and unmistakable. Our deepest fragrances, for evenings and cold weather.",
    codes: "AH17 AH24 AH25 AH39 AH51 AH62 AH63",
  },
  {
    name: "Blue Fragrances",
    slug: "blue-fragrances",
    description: "Clean, crisp and endlessly wearable: the fresh style people call \u201cblue\u201d.",
    codes: "AH01 AH05 AH09 AH11 AH13 AH21 AH42 AH54 AH61 AH64",
  },
  {
    name: "Gifts for Her",
    slug: "gifts-for-her",
    description: "Well-loved florals and warm, sweet scents that are easy to give.",
    codes: "AH03 AH04 AH08 AH18 AH28 AH35 AH45 AH48",
  },
  {
    name: "Gifts for Him",
    slug: "gifts-for-him",
    description: "Familiar favourites, from crisp and fresh to warm and spicy.",
    codes: "AH01 AH09 AH12 AH15 AH21 AH30 AH42 AH53",
  },
];

// Occasions: e = everyday, d = date night, s = special occasions.
// Seasons:   w = warm (spring & summer), c = cold (fall & winter).
const OCCASION = { e: "everyday", d: "date-night", s: "special-occasions" };
const SEASON = { w: "spring-summer", c: "fall-winter" };
const MAP = `
AH01 ed wc | AH02 d  w  | AH03 es w  | AH04 ds c  | AH05 ed w  | AH06 e  w  | AH07 d  wc | AH08 e  w
AH09 es wc | AH10 ds c  | AH11 e  w  | AH12 d  c  | AH13 e  w  | AH14 ds c  | AH15 es wc | AH16 e  w
AH17 s  c  | AH18 s  wc | AH19 e  wc | AH20 d  c  | AH21 e  wc | AH22 d  c  | AH23 e  w  | AH24 ds c
AH25 s  c  | AH26 e  w  | AH27 e  w  | AH28 e  w  | AH29 e  w  | AH30 d  c  | AH31 e  w  | AH34 e  w
AH35 ds w  | AH36 d  c  | AH37 e  wc | AH38 e  c  | AH39 d  c  | AH40 ed wc | AH41 e  wc | AH42 e  w
AH43 s  c  | AH44 d  wc | AH45 d  c  | AH46 ed w  | AH47 es w  | AH48 d  c  | AH49 e  wc | AH50 d  c
AH51 ds c  | AH52 d  c  | AH53 d  c  | AH54 e  w  | AH55 d  c  | AH56 e  wc | AH57 e  c  | AH58 ed wc
AH59 e  wc | AH60 d  c  | AH61 e  w  | AH62 ds c  | AH63 ds c  | AH64 e  w  | AH65 d  c  | AH66 e  w
`
  .split(/[|\n]/)
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => s.split(/\s+/));

const apply = process.argv.includes("--apply");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

const [products, groups, tags, collections] = await Promise.all([
  run(db.from("products").select("id, product_code, name, inspired_by, is_active")),
  run(db.from("tag_groups").select("id, slug, name")),
  run(db.from("tags").select("id, group_id, slug, name, description")),
  run(db.from("collections").select("id, slug, name")),
]);

const same = (a, b) => a.slug === b.slug || a.name.toLowerCase() === b.name.toLowerCase();
const family = groups.find((g) => g.slug === "family");
const byCode = new Map(products.map((p) => [p.product_code, p]));
const problems = [];

if (!family) problems.push('tag group "family" is missing');
for (const g of GROUPS) if (groups.some((x) => same(x, g))) problems.push(`tag group "${g.name}" already exists`);
for (const c of COLLECTIONS) if (collections.some((x) => same(x, c))) problems.push(`collection "${c.name}" already exists`);
if (family && tags.some((t) => t.group_id === family.id && same(t, GOURMAND))) problems.push('family tag "Gourmand" already exists');

const mapped = new Set(MAP.map(([code]) => code));
if (mapped.size !== MAP.length) problems.push("a product is mapped twice");
for (const code of new Set([...mapped, ...GOURMAND_CODES, ...COLLECTIONS.flatMap((c) => c.codes.split(" "))]))
  if (!byCode.has(code)) problems.push(`no product ${code}`);
for (const p of products) if (!mapped.has(p.product_code)) problems.push(`${p.product_code} ${p.name} is not mapped`);

const show = (codes) => codes.map((c) => `${byCode.get(c)?.name}${byCode.get(c)?.is_active ? "" : " (inactive)"}`).join(", ");
for (const [k, slug] of [...Object.entries(OCCASION), ...Object.entries(SEASON)])
  console.log(`${slug}: ${MAP.filter(([, o, s]) => (o + s).includes(k)).length}`);
console.log(`gourmand: ${show(GOURMAND_CODES)}`);
for (const c of COLLECTIONS) console.log(`${c.name}: ${show(c.codes.split(" "))}`);

if (problems.length) {
  console.error(`\nNothing written:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
if (!apply) {
  console.log("\nDry run, nothing written. Add --apply to write.");
  process.exit(0);
}

const created = [];
async function insert(table, row) {
  const saved = await run(db.from(table).insert(row).select("id").single());
  created.unshift([table, saved.id]);
  return saved.id;
}
const link = (table, column, id, codes) =>
  run(db.from(table).insert(codes.map((code) => ({ product_id: byCode.get(code).id, [column]: id }))));

try {
  for (const { tags: groupTags, ...group } of GROUPS) {
    const groupId = await insert("tag_groups", { ...group, selection: "multi" });
    const keys = group.slug === "occasion" ? OCCASION : SEASON;
    for (const [i, tag] of groupTags.entries()) {
      const id = await insert("tags", { ...tag, group_id: groupId, sort_order: (i + 1) * 10 });
      const key = Object.keys(keys).find((k) => keys[k] === tag.slug);
      const column = group.slug === "occasion" ? 1 : 2;
      await link("product_tags", "tag_id", id, MAP.filter((m) => m[column].includes(key)).map(([code]) => code));
    }
  }
  await link("product_tags", "tag_id", await insert("tags", { ...GOURMAND, group_id: family.id }), GOURMAND_CODES);
  for (const { codes, ...collection } of COLLECTIONS)
    await link("product_collections", "collection_id", await insert("collections", { ...collection, is_active: true }), codes.split(" "));
} catch (error) {
  // Memberships go with their tag or collection (on delete cascade).
  for (const [table, id] of created) await db.from(table).delete().eq("id", id);
  console.error(`\nFailed, new rows removed: ${error.message}`);
  process.exit(1);
}

for (const [slug, description] of Object.entries(FAMILY_DESCRIPTIONS))
  await run(db.from("tags").update({ description }).eq("group_id", family.id).eq("slug", slug).is("description", null));

console.log("\nApplied.");
