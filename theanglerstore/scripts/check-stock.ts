/**
 * Reconcile the catalogue against a Burch inventory file.
 *
 * Burch email a CSV every few weeks. Until now reading it was a manual job,
 * and the 2 Nov file showed why that does not scale: seven listings had gone
 * out of stock since 28 Sep and the site was still taking orders for all
 * seven. This turns that into one command.
 *
 *   npx tsx --conditions=react-server scripts/check-stock.ts "~/Downloads/Current Inventory as of 11-2-26.csv"
 *
 * It prints four things and changes nothing:
 *
 *   OUT      in the file with no quantity, and not yet in OUT_OF_STOCK
 *   BACK     has stock again, so its line can come out of OUT_OF_STOCK
 *   GONE     no longer in the file at all, which is a sourcing decision
 *   COST     dealer cost moved against what supplier.ts records
 *
 * It never edits anything. A cost change is the owner's call, and so is
 * dropping a product, so this reports and stops.
 *
 * "On Hand" is blank rather than 0 for an item with no stock: the 2 Nov file
 * had 8,029 blanks and not a single literal zero. Blank is treated as none.
 */
import { readFileSync } from "node:fs";
import { PRODUCTS, isSourced, OUT_OF_STOCK } from "../src/lib/products";
import { supplierFor, supplierIdOf } from "../src/lib/supplier";

const path = process.argv[2];
if (!path) {
  console.error('Usage: check-stock.ts "<path to Burch inventory .csv>"');
  process.exit(2);
}

/** Minimal RFC4180 reader. Burch's descriptions carry quoted newlines. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const rows = parseCsv(readFileSync(path, "utf8"));
const head = rows[0].map((h) => h.trim());
const col = (name: string) => {
  const i = head.indexOf(name);
  if (i < 0) throw new Error(`column "${name}" missing; found: ${head.join(", ")}`);
  return i;
};
const [cSku, cDesc, cQty, cCost] = [
  col("Name"), col("Description"), col("On Hand"), col("Wholesale Price"),
];

const feed = new Map<string, { qty: number; cost: number | null; desc: string }>();
for (const r of rows.slice(1)) {
  const sku = (r[cSku] ?? "").trim();
  if (!sku) continue;
  const n = (s: string) => {
    const v = Number((s ?? "").trim().replace(/,/g, ""));
    return Number.isFinite(v) ? v : null;
  };
  feed.set(sku, { qty: n(r[cQty]) ?? 0, cost: n(r[cCost]), desc: (r[cDesc] ?? "").trim() });
}

const out: string[] = [], back: string[] = [], gone: string[] = [], cost: string[] = [];
let checked = 0;

for (const p of PRODUCTS) {
  if (!isSourced(p) || supplierIdOf(p.key) !== "burch") continue;
  const s = supplierFor(p.key);
  if (!s) continue;
  checked++;
  const row = feed.get(s.sku);
  const marked = OUT_OF_STOCK.has(p.key);

  if (!row) { gone.push(`  GONE  ${p.key.padEnd(30)} ${s.sku}`); continue; }
  if (row.qty <= 0 && !marked) out.push(`  OUT   ${p.key.padEnd(30)} ${s.sku.padEnd(18)} add to OUT_OF_STOCK`);
  if (row.qty > 0 && marked) back.push(`  BACK  ${p.key.padEnd(30)} ${s.sku.padEnd(18)} ${row.qty} on hand, remove from OUT_OF_STOCK`);
  if (row.cost !== null && Math.abs(row.cost - s.cost) > 0.005) {
    const d = row.cost - s.cost;
    cost.push(`  COST  ${p.key.padEnd(30)} ${s.cost.toFixed(2)} -> ${row.cost.toFixed(2)} (${d > 0 ? "+" : ""}${d.toFixed(2)})  retail $${p.price.toFixed(2)}`);
  }
}

console.log(`${checked} sourced Burch listings checked against ${feed.size} SKUs in ${path}\n`);
for (const group of [out, back, gone, cost]) for (const l of group) console.log(l);
if (!out.length && !back.length && !gone.length && !cost.length) {
  console.log("  Nothing to do. Every listing is in stock at the recorded cost.");
}
console.log(
  `\n${out.length} newly out, ${back.length} back in stock, ${gone.length} dropped by the supplier, ${cost.length} cost changes.`,
);
// Cost and stock movement are findings for a human, not build failures.
