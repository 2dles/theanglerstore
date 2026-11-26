/**
 * SUPPLIER MAP — SERVER ONLY. Never import this from a client component.
 *
 * Maps our product keys to the CWR part number and our dealer cost. It lives
 * apart from products.ts deliberately: that file ships to the browser, and
 * cost is not something a customer should be able to read out of a bundle.
 *
 * The CWR part number is used two ways:
 *   · in the order email, so a supplier order is paste-and-go into CWR's
 *     "Quick Add (SKU/MFG #/UPC)" box rather than a search
 *   · in /admin, to show true margin per order
 *
 * (The part numbers are already discoverable from our public image URLs —
 * productimageserver.com/product/xl/<sku>XL.jpg — so putting them in our own
 * email costs no secrecy we still have. The COST is the part that must stay
 * server-side.)
 *
 * TWO SUPPLIERS now. CWR is a marine distributor (rod holders, nets, tools,
 * downrigger gear); Burch Fishing Tackle is a tackle house in Florence, AL
 * (rods, hooks, soft plastics, hard baits). Every entry carries a `supplier`
 * so the order email can be split into one paste block per house — a single
 * customer order can require two supplier orders.
 *
 * CWR costs generated from their export on 10 Aug 2026. Burch costs read from
 * their dealer storefront on 12 Aug 2026. Re-generate when costs move.
 */

// Enforced, not just documented. Dealer cost lives in this file; if anyone
// ever adds `"use client"` to a component that imports it, the build fails
// here rather than shipping our margins to the browser in a JS chunk.
import "server-only";

export type SupplierId = "cwr" | "burch";

export const SUPPLIERS: Record<
  SupplierId,
  {
    name: string;
    /** Where you go to place the order. */
    orderUrl: string;
    /**
     * Inbound freight we pay per supplier order, used for margin estimates.
     * CWR bills a flat inbound charge. Burch has no per-order fee and no
     * minimum (we paid a one-time $199 membership), but it DOES charge carrier
     * shipping on every order. This was modelled as $0 until 26 Nov 2026,
     * when their checkout was quoted to Sebastopol, CA (see burch below).
     */
    freight: number;
    /**
     * Every flat rate this supplier offers us, keyed by the MethodId the
     * storefront sells. `freight` above is the cheapest of these and remains
     * the figure used for margin estimates, because economy is what an order
     * ships on unless the customer pays to upgrade.
     *
     * These are DEALER COSTS and belong in this file, which is server-only.
     * What the customer pays lives in shipping-methods.ts, which is not.
     */
    freightByMethod?: Record<string, number>;
    howToOrder: string;
  }
> = {
  cwr: {
    name: "CWR Distribution",
    orderUrl: "https://www.cwrdistribution.com",
    freight: 9.95,
    // CWR's "Flat Rate Promotions" block, read off their order form. The
    // storefront charges each of these plus $3.00.
    freightByMethod: {
      economy: 9.95,
      standard: 13.95,
      "two-day": 24.95,
      overnight: 49.95,
    },
    howToOrder: 'Paste into Quick Add (SKU/MFG #/UPC).',
  },
  burch: {
    name: "Burch Fishing Tackle",
    orderUrl: "https://burchfishingtackle.com",
    // MEASURED 26 Nov 2026 from Burch's own checkout, shipping to Sebastopol,
    // CA (Burch ships from Florence, AL), cheapest option USPS Ground
    // Advantage, 5 business days: a 6-ct hook pack $8.62; a 20 ct pack of
    // 4 oz bank sinkers (5 lb), the 10 ft FT Surf rod (10 lb) and the 8 ft
    // D-Wave combo (20 lb) all $16.58. UPS Ground ran $11.09 to $39.36.
    // $16.58 is used as the per-order figure: almost everything we sell
    // from Burch is at or above the sinker pack's weight, and the West
    // Coast is the far end of their range, so this is the cautious number.
    freight: 16.58,
    howToOrder:
      "Order by SKU on their storefront. No minimum, no per-order fee; carrier shipping is charged at checkout (about $8.62 small, $16.58 for 5 lb and up, to CA).",
  },
};

export interface SupplierItem {
  /** CWR part number — paste straight into their Quick Add box. */
  sku: string;
  /** Manufacturer part number, for cross-checking against other suppliers. */
  mfgPart: string;
  /**
   * UPC-A, from CWR's own export. This is the identifier that lets a shopping
   * surface recognise our listing as the same spool of braid another merchant
   * sells — the one thing our slug-based sku can never do.
   *
   * CWR publish it; Burch do not, so Burch-sourced items have none and emit
   * no gtin at all rather than a guess.
   */
  upc?: string;
  /** Our dealer cost, USD. */
  cost: number;
  /** Which house it comes from. Absent means CWR, which was the only one. */
  supplier?: SupplierId;
}

const SUPPLIER: Record<string, SupplierItem> = {
  "braided-line": { sku: "90822", mfgPart: "660-120CC", upc: "024777705371", cost: 24.02 },
  "fluoro-leader": { sku: "110924", mfgPart: "700-050F", upc: "024777151536", cost: 12.95 },
  "jig-assort": { sku: "101149", mfgPart: "VSJ300BLK", upc: "022677159713", cost: 16.43 },
  "landing-net": { sku: "103114", mfgPart: "12773-2", upc: "022697127730", cost: 10.79 },
  "pliers": { sku: "110902", mfgPart: "RSSSP8", upc: "022677368283", cost: 18.48 },
  "tackle-bag": { sku: "105698", mfgPart: "RV13BP", upc: "022677358918", cost: 45.28 },
  "cooler": { sku: "98875", mfgPart: "2158133", upc: "076501170702", cost: 34.22 },
  "braid-hivis": { sku: "90826", mfgPart: "660-120Y", upc: "024777675179", cost: 24.02 },
  "braid-light": { sku: "90752", mfgPart: "660-108GH", upc: "024777680265", cost: 24.02 },
  "stowaway-4pack": { sku: "110067", mfgPart: "PLASM374", upc: "024099017060", cost: 20.86 },
  "rapstack-tray": { sku: "101115", mfgPart: "RTT3700D", upc: "022677342542", cost: 14.90 },
  "tool-holder": { sku: "96776", mfgPart: "SMTH3", upc: "022677271842", cost: 21.86 },
  "net-handle": { sku: "34613", mfgPart: "833FS", upc: "703485120460", cost: 67.49 },
  "crab-net": { sku: "32955", mfgPart: "1822", upc: "703485318225", cost: 17.51 },
  "rod-rack": { sku: "77711", mfgPart: "325613-1", upc: "035514325714", cost: 11.88 },
  "jig-box": { sku: "90224", mfgPart: "PLASE341", upc: "024099019804", cost: 27.36 },
  "flasher": { sku: "110805", mfgPart: "5860-011-1757", upc: "049762649768", cost: 17.86 },
  "jig-mid": { sku: "105293", mfgPart: "KSJX220BL", upc: "022677355030", cost: 15.27 },
  "flush-mount-0": { sku: "108260", mfgPart: "53676", upc: "768296008512", cost: 29.99 },
  "flush-mount-70": { sku: "102565", mfgPart: "53676C", upc: "768296010317", cost: 98.05 },
  "flush-mount-ss": { sku: "30232", mfgPart: "53681SA", upc: "768296006037", cost: 123.55 },
  "track-holder": { sku: "104193", mfgPart: "325416-1", upc: "035514326315", cost: 23.00 },
  "three-pole-holder": { sku: "99422", mfgPart: "325034-1", upc: "035514330015", cost: 15.57 },
  "flush-mount-ss-top": { sku: "77702", mfgPart: "325168-1", upc: "035514326384", cost: 24.42 },
  "clamp-on-holder": { sku: "62246", mfgPart: "53710", upc: "768296009717", cost: 72.70 },
  "net-handle-5": { sku: "34612", mfgPart: "760FS", upc: "703485120484", cost: 59.61 },
  "curved-adapter": { sku: "32958", mfgPart: "102CH", upc: "703485101025", cost: 14.05 },
  "tool-holder-3": { sku: "88961", mfgPart: "MTH3", upc: "022677227900", cost: 21.86 },
  "cup-holder-box": { sku: "108208", mfgPart: "DH-2", upc: "819044008510", cost: 16.31 },
  "lead-core": { sku: "96824", mfgPart: "668-218MC", upc: "024777700840", cost: 22.59 },
  "braid-10": { sku: "90766", mfgPart: "660-110Y", upc: "024777675162", cost: 24.02 },
  "braid-15": { sku: "110908", mfgPart: "660-115FT", upc: "024777741591", cost: 24.02 },
  "fluoro-100": { sku: "110926", mfgPart: "700-100F", upc: "024777151550", cost: 22.85 },
  "xrap-magnum": { sku: "89811", mfgPart: "XRMAG15HPU", upc: "022677247618", cost: 17.41 },
  "side-mount-rack": { sku: "78045", mfgPart: "SM6", upc: "082687112108", cost: 27.00 },
  "rod-hanger": { sku: "45916", mfgPart: "F16-2751-1", upc: "630838030087", cost: 129.58 },
  "dock-light": { sku: "64976", mfgPart: "DM260G", upc: "814347002609", cost: 108.24 },
  "flood-light": { sku: "64987", mfgPart: "FL50", upc: "814347000513", cost: 124.71 },
  "xrap-30": { sku: "89851", mfgPart: "XRMAG30BNK", upc: "022677135823", cost: 20.74 },
  "xrap-20": { sku: "89835", mfgPart: "XRMAG20GGH", upc: "022677167084", cost: 18.68 },
  "xplode-170": { sku: "96763", mfgPart: "XRMAGXP170D", upc: "022677295749", cost: 22.12 },
  "tuna-catcher": { sku: "105346", mfgPart: "HSTC8MH", upc: "022677347325", cost: 23.90 },
  "edge-deep": { sku: "79717", mfgPart: "PLASE373", upc: "024099010429", cost: 28.93 },
  "edge-thin": { sku: "79715", mfgPart: "PLASE371", upc: "024099010399", cost: 25.71 },
  "angled-system": { sku: "66576", mfgPart: "787010", upc: "024099107877", cost: 80.43 },
  "side-mount-4": { sku: "78044", mfgPart: "SM4", upc: "082687112085", cost: 23.96 },
  "rod-hanger-single": { sku: "63719", mfgPart: "88544", upc: "661033885448", cost: 21.86 },
  "tool-holder-2": { sku: "88960", mfgPart: "MTH2", upc: "022677227894", cost: 16.53 },
  "mag-spring-pliers": { sku: "96773", mfgPart: "RMSPP4", upc: "022677285993", cost: 23.01 },
  "gripper-scale": { sku: "96767", mfgPart: "DFG50", upc: "022677227863", cost: 57.02 },
  "cull-tags": { sku: "85650", mfgPart: "RLGCT", upc: "022677306360", cost: 27.05 },
  "leader-spool-holder": { sku: "108209", mfgPart: "SK-3", upc: "819044009975", cost: 19.03 },
  "downrigger": { sku: "34281", mfgPart: "1060DPR", upc: "062017310602", cost: 195.27 },
  "weight-retriever": { sku: "35531", mfgPart: "3025", upc: "062017030258", cost: 16.80 },
  "pulley-kit": { sku: "99579", mfgPart: "1014", upc: "062017010144", cost: 19.79 },
  "downrigger-cable": { sku: "34299", mfgPart: "1000K", upc: "062017110004", cost: 22.85 },
  "aerator-floating": { sku: "66342", mfgPart: "RFLAERTR", upc: "022677258300", cost: 25.08 },
  "bait-bucket": { sku: "71462", mfgPart: "PMC4825", upc: "082271048257", cost: 24.10 },
  "aerator-110": { sku: "71480", mfgPart: "PMC14221", upc: "082271214225", cost: 28.55 },
  "dock-light-blue": { sku: "64977", mfgPart: "DM260B", upc: "814347002616", cost: 108.24 },
  "submersible-light": { sku: "86180", mfgPart: "HG1000G", upc: "814347005044", cost: 131.76 },
  "dipsy-small": { sku: "102261", mfgPart: "5560-030-2506", upc: "049762647818", cost: 7.23 },
  "jet-driver-20": { sku: "102252", mfgPart: "5540-020-2501", upc: "049762647603", cost: 7.86 },
  "jet-driver-30": { sku: "102255", mfgPart: "5540-030-1503", upc: "049762647634", cost: 7.74 },
  "tuna-catcher-5": { sku: "105318", mfgPart: "TCRX5CF", upc: "022677354835", cost: 9.21 },
  "dipsy-mid": { sku: "102268", mfgPart: "5560-000-2507", upc: "049762647887", cost: 12.60 },
  "big-game-catcher": { sku: "105314", mfgPart: "BGCX8SJ", upc: "022677352336", cost: 12.81 },
  "flasher-small": { sku: "110783", mfgPart: "5860-008-1751", upc: "049762649461", cost: 13.31 },
  "dipsy-large": { sku: "102274", mfgPart: "5560-001-2507", upc: "049762647948", cost: 14.06 },
  "jig-220-mack": { sku: "105297", mfgPart: "KSJX220MD", upc: "022677354187", cost: 15.27 },
  "jig-280-candy": { sku: "105304", mfgPart: "KSJX280CF", upc: "022677354255", cost: 17.39 },
  "xplode-130": { sku: "105359", mfgPart: "XRMAGXP130CLR", upc: "022677362656", cost: 16.98 },
  "xrap-20-hot": { sku: "89837", mfgPart: "XRMAG20HH", upc: "022677140605", cost: 18.68 },
  "attwood-2-in-1-non-adjustable-rod-holders-2-": { sku: "103109", mfgPart: "RH-4646", upc: "089065046468", cost: 20.00 },
  "attwood-cockpit-caddy": { sku: "52323", mfgPart: "11849-2", upc: "022697118493", cost: 8.07 },
  "attwood-fold-n-stow-fishing-net-small": { sku: "103113", mfgPart: "12772-2", upc: "022697127723", cost: 7.63 },
  "attwood-handheld-spotlight-400-lumens-12v": { sku: "50994", mfgPart: "11794-7", upc: "022697179470", cost: 22.94 },
  "attwood-heavy-duty-adjustable-rod-holder-w-c": { sku: "52282", mfgPart: "5009-4", upc: "022697500946", cost: 18.43 },
  "attwood-heavy-duty-adjustable-rod-holder-w-f": { sku: "52283", mfgPart: "5014-4", upc: "022697050144", cost: 18.21 },
  "attwood-rod-storage-holder": { sku: "52317", mfgPart: "12750-6", upc: "022697127501", cost: 9.36 },
  "attwood-standard-series-rod-holder-30-black-": { sku: "52300", mfgPart: "66362-7", upc: "022697663627", cost: 36.58 },
  "attwood-standard-series-rod-holder-0-black-i": { sku: "52304", mfgPart: "66364-7", upc: "022697663641", cost: 36.58 },
  "frabill-seine-net-4-x-12-mesh": { sku: "71555", mfgPart: "PMC2154", upc: "082271221544", cost: 19.73 },
  "luhr-jensen-20-jet-driver-purple-uv-moon-jel": { sku: "102249", mfgPart: "5540-020-1503", upc: "049762647573", cost: 7.86 },
  "luhr-jensen-20-jet-driver-blue-uv-moon-jelly": { sku: "102250", mfgPart: "5540-020-1507", upc: "049762647580", cost: 7.86 },
  "luhr-jensen-20-jet-driver-black-moon-jelly": { sku: "102251", mfgPart: "5540-020-2500", upc: "049762647597", cost: 7.86 },
  "luhr-jensen-20-jet-driver-silver-crush": { sku: "102253", mfgPart: "5540-020-2502", upc: "049762647610", cost: 7.86 },
  "luhr-jensen-3-1-4-dipsy-diver-black-black-bo": { sku: "102267", mfgPart: "5560-000-2506", upc: "049762647870", cost: 12.60 },
  "luhr-jensen-3-1-4-dipsy-diver-silver-silver-": { sku: "102269", mfgPart: "5560-000-2508", upc: "049762647894", cost: 12.60 },
  "luhr-jensen-3-1-4-dipsy-diver-chartreuse-sil": { sku: "102270", mfgPart: "5560-000-2509", upc: "049762647900", cost: 12.60 },
  "luhr-jensen-30-jet-driver-black-moon-jelly": { sku: "102257", mfgPart: "5540-030-2500", upc: "049762647658", cost: 7.74 },
  "luhr-jensen-30-jet-driver-clear-uv-moon-jell": { sku: "102258", mfgPart: "5540-030-2501", upc: "049762647665", cost: 8.35 },
  "luhr-jensen-30-jet-driver-silver-uv-crush": { sku: "102259", mfgPart: "5540-030-2502", upc: "049762647672", cost: 8.35 },
  "luhr-jensen-4-1-8-dipsy-diver-black-black-bo": { sku: "102273", mfgPart: "5560-001-2506", upc: "049762647931", cost: 14.06 },
  "luhr-jensen-4-1-8-dipsy-diver-fire-silver-bo": { sku: "102277", mfgPart: "5560-001-2510", upc: "049762647979", cost: 14.06 },
  "luhr-jensen-4-1-8-dipsy-diver-kelly-green-si": { sku: "102278", mfgPart: "5560-001-2511", upc: "049762647986", cost: 14.06 },
  "luhr-jensen-money-roll-flasher-8-1-4-blue-ka": { sku: "110782", mfgPart: "5860-008-1750", upc: "049762649454", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-chrome-": { sku: "110784", mfgPart: "5860-008-1752", upc: "049762649478", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-citrus-": { sku: "110786", mfgPart: "5860-008-1754", upc: "049762649492", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-glow-bl": { sku: "110787", mfgPart: "5860-008-1755", upc: "049762649508", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-rainbow": { sku: "110790", mfgPart: "5860-008-1757", upc: "049762649522", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-nuclear": { sku: "110792", mfgPart: "5860-008-1758", upc: "049762649539", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-razzle-": { sku: "110793", mfgPart: "5860-008-1759", upc: "049762649546", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-pearl-b": { sku: "110794", mfgPart: "5860-008-1760", upc: "049762649553", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-8-1-4-2-face-": { sku: "110795", mfgPart: "5860-008-1761", upc: "049762649560", cost: 13.31 },
  "luhr-jensen-money-roll-flasher-11-blue-kamik": { sku: "110796", mfgPart: "5860-011-1750", upc: "049762649690", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-brandon-s-": { sku: "110797", mfgPart: "5860-011-1751", upc: "049762649706", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-chrome-lad": { sku: "110798", mfgPart: "5860-011-1752", upc: "049762649713", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-chrome-sca": { sku: "110799", mfgPart: "5860-011-1753", upc: "049762649720", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-citrus-nug": { sku: "110800", mfgPart: "5860-011-1754", upc: "049762649737", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-glow-blue-": { sku: "110801", mfgPart: "5860-011-1755", upc: "049762649744", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-glow-bioha": { sku: "110804", mfgPart: "5860-011-1756", upc: "049762649751", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-nuclear-ca": { sku: "110806", mfgPart: "5860-011-1758", upc: "049762649775", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-razzle-daz": { sku: "110807", mfgPart: "5860-011-1759", upc: "049762649782", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-pearl-blue": { sku: "110808", mfgPart: "5860-011-1760", upc: "049762649799", cost: 17.86 },
  "luhr-jensen-money-roll-flasher-11-2-face-uv": { sku: "110809", mfgPart: "5860-011-1761", upc: "049762649805", cost: 17.86 },
  "plano-edge-3700-terminal": { sku: "79718", mfgPart: "PLASE400", upc: "024099010467", cost: 48.21 },
  "plano-edge-professional-3600-standard-stowaw": { sku: "79714", mfgPart: "PLASE360", upc: "024099010375", cost: 22.50 },
  "plano-prolatch-xl-stowaway-utility-box": { sku: "66603", mfgPart: "705001", upc: "024099207058", cost: 10.93 },
  "plano-stowaway-3700-thin-stow": { sku: "109932", mfgPart: "P000270", upc: "024099005319", cost: 9.83 },
  "plano-waterproof-stowaway-utility-box-3500-s": { sku: "66587", mfgPart: "354010", upc: "024099135405", cost: 7.71 },
  "plano-waterproof-stowaway-3500": { sku: "109119", mfgPart: "P000272", upc: "024099005333", cost: 11.79 },
  "plano-waterproof-stowaway-3700": { sku: "109117", mfgPart: "P000274", upc: "024099005357", cost: 13.10 },
  "plano-weekend-tackle-bag-3500-slate-plawknd3": { sku: "105273", mfgPart: "P000159", upc: "024099003650", cost: 30.36 },
  "rapala-50lb-high-contrast-digital-scale": { sku: "96772", mfgPart: "RHCDS50", upc: "022677286037", cost: 36.79 },
  "rapala-6-super-stainless-steel-pliers": { sku: "110901", mfgPart: "RSSSP6", upc: "022677368276", cost: 16.01 },
  "rapala-angler-s-pliers-6-1-2": { sku: "66347", mfgPart: "SACP6", upc: "022677271934", cost: 9.15 },
  "rapala-fisherman-s-tool-combo": { sku: "110904", mfgPart: "RFMTC", upc: "022677275482", cost: 33.45 },
  "rapala-floating-fish-gripper-6": { sku: "96769", mfgPart: "RFFG6", upc: "022677258348", cost: 9.76 },
  "rapala-floating-fish-gripper-scale-combo": { sku: "96771", mfgPart: "RFFGSC", upc: "022677275505", cost: 28.93 },
  "rapala-large-lure-wrap-3-pack": { sku: "88209", mfgPart: "RLWRL", upc: "022677257174", cost: 9.59 },
  "rapala-rapstack-3600-open-foam-tackle-tray": { sku: "101113", mfgPart: "RTT3600OF", upc: "022677342528", cost: 8.95 },
  "rapala-rapstack-3600-tackle-tray": { sku: "101112", mfgPart: "RTT3600", upc: "022677342511", cost: 8.95 },
  "shurhold-gopro-camera-adapter": { sku: "51144", mfgPart: "104", upc: "703485120842", cost: 8.54 },
  "shurhold-shur-lok-gaff-hook": { sku: "32953", mfgPart: "1804", upc: "703485318041", cost: 42.14 },
  "shurhold-shur-lok-landing-net-17-x-20-x-30": { sku: "32954", mfgPart: "1820", upc: "703485318201", cost: 28.68 },
  "shurhold-shur-lok-shrimp-shad-dip-net-17-x-2": { sku: "32956", mfgPart: "1825", upc: "703485318256", cost: 34.41 },
  "shurhold-shur-lok-threaded-adapter": { sku: "32957", mfgPart: "101", upc: "703485101018", cost: 6.03 },
  "sufix-832-advanced-lead-core-18lb-10-color-m": { sku: "96812", mfgPart: "658-118MC", upc: "024777674738", cost: 26.00 },
  "sufix-832-advanced-lead-core-27lb-10-color-m": { sku: "110915", mfgPart: "658-127MC", upc: "024777679740", cost: 27.74 },
  "sufix-832-braid-30lb-fire-tiger-300-yds": { sku: "110910", mfgPart: "660-130FT", upc: "024777741614", cost: 24.02 },
  "sufix-832-advanced-superline-braid-8lb-coast": { sku: "90744", mfgPart: "660-008CC", upc: "024777705210", cost: 12.80 },
  "sufix-832-advanced-superline-braid-8lb-low-v": { sku: "90745", mfgPart: "660-008G", upc: "024777680241", cost: 12.80 },
  "sufix-832-advanced-superline-braid-8lb-ghost": { sku: "90746", mfgPart: "660-008GH", upc: "024777680234", cost: 12.80 },
  "sufix-832-advanced-superline-braid-15lb-ghos": { sku: "90788", mfgPart: "660-015GH", upc: "024777676183", cost: 12.80 },
  "sufix-832-advanced-superline-braid-30lb-low-": { sku: "90847", mfgPart: "660-030G", upc: "024777662544", cost: 12.80 },
  "sufix-832-advanced-superline-braid-10lb-neon": { sku: "90765", mfgPart: "660-110L", upc: "024777662841", cost: 24.02 },
  "sufix-832-advanced-superline-braid-15lb-low-": { sku: "90793", mfgPart: "660-115G", upc: "024777676220", cost: 24.02 },
  "sufix-832-advanced-superline-braid-20lb-low-": { sku: "90823", mfgPart: "660-120G", upc: "024777662612", cost: 24.02 },
  "sufix-performance-lead-core-36lb-10-color-me": { sku: "96826", mfgPart: "668-236MC", upc: "024777700864", cost: 27.53 },
  "sufix-revolve-braid-14-lb-coastal-camo-200-y": { sku: "110921", mfgPart: "691-514CC", upc: "024777741713", cost: 15.20 },
  "vmc-titanium-leader-7-strand-15lb-12": { sku: "90980", mfgPart: "TLS1512", upc: "043193109211", cost: 10.95 },
  "vmc-titanium-leader-7-strand-30lb-12": { sku: "90982", mfgPart: "TLS3012", upc: "043193109235", cost: 10.95 },
  "vmc-titanium-leader-multi-strand-50lb-12": { sku: "90975", mfgPart: "TLM5012", upc: "043193109259", cost: 11.77 },
  "williamson-high-speed-tuna-catcher-rigged-7-": { sku: "105325", mfgPart: "HSTC7MC", upc: "022677347240", cost: 20.87 },
  "williamson-high-speed-tuna-catcher-rigged-8-": { sku: "105348", mfgPart: "HSTC8SJ", upc: "022677347349", cost: 23.90 },
  "williamson-kensaki-220-jig-6-75-7-3-4oz-hot-": { sku: "105296", mfgPart: "KSJX220HS", upc: "022677354170", cost: 15.27 },
  "williamson-kensaki-280-jig-7-25-9-7-8oz-char": { sku: "105303", mfgPart: "KSJX280CB", upc: "022677354248", cost: 17.39 },

  // Added 11 Aug 2026 — kayak, safety and trolling rigging.
  "mate-30-rod-cup-holder": { sku: "77189", mfgPart: "P1030DW", upc: "857515002377", cost: 13.70 },
  "scotty-245-rail-mount": { sku: "34348", mfgPart: "245", upc: "062017002453", cost: 12.88 },
  "scotty-405-orca-kit": { sku: "37812", mfgPart: "405-BK", upc: "062017004051", cost: 37.98 },
  "mate-15-rod-cup-holder-ss": { sku: "72502", mfgPart: "C1015D", upc: "857515002070", cost: 112.33 },
  "ce-smith-swivel-flush-mount-80": { sku: "30231", mfgPart: "53680SA", upc: "768296006020", cost: 123.55 },
  "mate-backing-plate": { sku: "103694", mfgPart: "CBPT", upc: "857515002292", cost: 16.44 },
  "scotty-1170-release": { sku: "34313", mfgPart: "1170", upc: "062017011707", cost: 8.76 },
  "scotty-370-snubber": { sku: "34297", mfgPart: "370", upc: "062017003702", cost: 9.03 },
  "scotty-1176-stacker": { sku: "35527", mfgPart: "1176", upc: "062017011769", cost: 10.05 },
  "scotty-1148-weight-hook": { sku: "39627", mfgPart: "1148", upc: "062017011486", cost: 9.83 },
  "scotty-377-sure-stop": { sku: "73732", mfgPart: "0377", upc: "062017003771", cost: 16.44 },
  "scotty-358-rodmaster-ii": { sku: "34373", mfgPart: "358", upc: "062017003580", cost: 20.63 },
  "taco-outrigger-clips": { sku: "60571", mfgPart: "COK-0001B-2", upc: "630838085049", cost: 19.21 },
  "harken-229f-block": { sku: "78687", mfgPart: "229F", upc: "097653285977", cost: 36.47 },
  "yakgear-drain-plug-kit": { sku: "101697", mfgPart: "DPK", upc: "890847002653", cost: 7.25 },
  "yakgear-paddle-leash": { sku: "101684", mfgPart: "CPL24", upc: "890847002844", cost: 8.08 },
  "yakgear-scupper-plugs": { sku: "101702", mfgPart: "SCUP4", upc: "890847002783", cost: 9.28 },
  "yakgear-grapnel-anchor": { sku: "101690", mfgPart: "AB3", upc: "890847002301", cost: 19.41 },
  "railblaza-rod-holder-ii": { sku: "105801", mfgPart: "08-0085-11", upc: "814162020826", cost: 24.96 },
  "scotty-276-anchor-lock": { sku: "35507", mfgPart: "276", upc: "062017002767", cost: 26.43 },
  "railblaza-hexx-mount": { sku: "102209", mfgPart: "11-4174-11", upc: "814162021793", cost: 47.89 },
  "orion-safety-whistle": { sku: "77049", mfgPart: "676", upc: "077403106769", cost: 7.05 },
  "orion-signal-mirror": { sku: "70981", mfgPart: "916", upc: "077403232567", cost: 11.25 },
  "acr-c-strobe-h2o": { sku: "59880", mfgPart: "3964.1", upc: "791659396414", cost: 20.98 },
  "mustang-throw-bag-75": { sku: "93013", mfgPart: "MRD075-0-0-215", upc: "062533025677", cost: 49.39 },
  "acr-rapidditch-express": { sku: "50058", mfgPart: "2279", upc: "791659022795", cost: 54.99 },

  // Added 12 Aug 2026 — Burch Fishing Tackle. Their SKU and manufacturer part
  // number are the same string on their storefront, so both columns match.
  "surf-rod": { sku: "FTS1002MFS", mfgPart: "FTS1002MFS", cost: 22.33, supplier: "burch" },
  "daiwa-ft-surf-9": { sku: "FTS902MFS", mfgPart: "FTS902MFS", cost: 22.33, supplier: "burch" },
  "daiwa-ft-surf-11": { sku: "FTS1102MFS", mfgPart: "FTS1102MFS", cost: 22.33, supplier: "burch" },
  "circle-hooks": { sku: "L197FH-4/0", mfgPart: "L197FH-4/0", cost: 11.25, supplier: "burch" },
  "gamakatsu-octopus-circle-3-0": { sku: "208413", mfgPart: "208413", cost: 3.41, supplier: "burch" },
  "gamakatsu-octopus-circle-1-0": { sku: "208411", mfgPart: "208411", cost: 3.41, supplier: "burch" },
  "gamakatsu-worm-hook-3-0": { sku: "01413", mfgPart: "01413", cost: 3.75, supplier: "burch" },
  "gamakatsu-worm-hook-2-0": { sku: "01412", mfgPart: "01412", cost: 3.75, supplier: "burch" },
  "gamakatsu-offset-worm-hook-1": { sku: "07110", mfgPart: "07110", cost: 3.75, supplier: "burch" },
  "mustad-barrel-swivel-4": { sku: "771046-4-9", mfgPart: "771046-4-9", cost: 4.75, supplier: "burch" },
  "mustad-barrel-swivel-2-0": { sku: "771046-2/0-4", mfgPart: "771046-2/0-4", cost: 5.08, supplier: "burch" },
  "mustad-snap-swivel-12": { sku: "77560-12-12", mfgPart: "77560-12-12", cost: 2.05, supplier: "burch" },
  "strike-king-tungsten-weight-18": { sku: "TGTW18-46", mfgPart: "TGTW18-46", cost: 5.36, supplier: "burch" },
  "mustad-tungsten-worm-weight": { sku: "MTW001-TX-3.5-4", mfgPart: "MTW001-TX-3.5-4", cost: 4.07, supplier: "burch" },
  "yamamoto-senko-gp": { sku: "YAM-9-10-913", mfgPart: "YAM-9-10-913", cost: 5.83, supplier: "burch" },
  "yamamoto-senko-smoke": { sku: "YAM-9-10-240", mfgPart: "YAM-9-10-240", cost: 5.83, supplier: "burch" },
  "zoom-trick-worm-wrt": { sku: "006-338", mfgPart: "006-338", cost: 4.88, supplier: "burch" },
  "zoom-trick-worm-pc": { sku: "006-015", mfgPart: "006-015", cost: 4.88, supplier: "burch" },
  "zoom-super-fluke-jr": { sku: "056-091", mfgPart: "056-091", cost: 3.71, supplier: "burch" },
  "zoom-fluke-smokin-shad": { sku: "015-109", mfgPart: "015-109", cost: 2.68, supplier: "burch" },
  "zoom-brush-hog-junebug": { sku: "145-005", mfgPart: "145-005", cost: 4.78, supplier: "burch" },
  "rage-bug": { sku: "RGBUG-875", mfgPart: "RGBUG-875", cost: 5.16, supplier: "burch" },
  "baby-rage-bug": { sku: "RGBBUG-2", mfgPart: "RGBBUG-2", cost: 5.16, supplier: "burch" },
  "zman-big-trd-gp": { sku: "TRD4-46PK6", mfgPart: "TRD4-46PK6", cost: 3.08, supplier: "burch" },
  "zman-big-trd-bb": { sku: "TRD4-02PK6", mfgPart: "TRD4-02PK6", cost: 3.08, supplier: "burch" },
  "powerbait-general": { sku: "PBMSTG5-GP", mfgPart: "PBMSTG5-GP", cost: 5.97, supplier: "burch" },
  "powerbait-chigger-craw": { sku: "PBMSCHC3-GP", mfgPart: "PBMSCHC3-GP", cost: 5.97, supplier: "burch" },
  "crappie-magnet-bw": { sku: "CM15-B/W", mfgPart: "CM15-B/W", cost: 1.51, supplier: "burch" },
  "kvd-squarebill-sexy-shad": { sku: "HCKVDS2.5-590", mfgPart: "HCKVDS2.5-590", cost: 5.73, supplier: "burch" },
  "kvd-squarebill-bbc": { sku: "HCKVDS2.5-535", mfgPart: "HCKVDS2.5-535", cost: 5.73, supplier: "burch" },
  "red-eye-shad-34": { sku: "REYESD34-538", mfgPart: "REYESD34-538", cost: 6.67, supplier: "burch" },
  "red-eye-shad-12": { sku: "REYESD12-401", mfgPart: "REYESD12-401", cost: 5.94, supplier: "burch" },
  "strike-king-3xd-wrc": { sku: "HC3XD-468", mfgPart: "HC3XD-468", cost: 5.64, supplier: "burch" },
  "strike-king-3xd-bbc": { sku: "HC3XD-535", mfgPart: "HC3XD-535", cost: 5.64, supplier: "burch" },
  "war-eagle-spinnerbait": { sku: "WE12PW43", mfgPart: "WE12PW43", cost: 5.91, supplier: "burch" },
  "sk-tour-grade-spinnerbait": { sku: "TGSB38CW-292", mfgPart: "TGSB38CW-292", cost: 6.89, supplier: "burch" },
  "booyah-super-shad": { sku: "BYSS38612", mfgPart: "BYSS38612", cost: 5.01, supplier: "burch" },
  "zman-finesse-shroomz": { sku: "FJH15-01PK5", mfgPart: "FJH15-01PK5", cost: 3.60, supplier: "burch" },
  "zman-shroomz-weedless": { sku: "FJHW16-01PK5", mfgPart: "FJHW16-01PK5", cost: 4.20, supplier: "burch" },
  "zman-nedlockz-ewg": { sku: "TTNL-3620", mfgPart: "TTNL-3620", cost: 5.09, supplier: "burch" },
  "crappie-magnet-minnow-heads": { sku: "CMEHMH18-WH", mfgPart: "CMEHMH18-WH", cost: 2.47, supplier: "burch" },

  // Added 12 Aug 2026 — rods, reels and combos from Burch.
  "daiwa-crossfire-lt-2000": { sku: "CRFLT2000", mfgPart: "CRFLT2000", cost: 25.14, supplier: "burch" },
  "daiwa-crossfire-lt-3000": { sku: "CRFLT3000-C", mfgPart: "CRFLT3000-C", cost: 25.14, supplier: "burch" },
  "abu-max-x-2500": { sku: "MAXXSP2500", mfgPart: "MAXXSP2500", cost: 26.84, supplier: "burch" },
  "abu-max-x-3000": { sku: "MAXXSP3000", mfgPart: "MAXXSP3000", cost: 26.84, supplier: "burch" },
  "daiwa-d-shock-combo-7mh": { sku: "DSK40-B/F702MH", mfgPart: "DSK40-B/F702MH", cost: 24.42, supplier: "burch" },
  "abu-max-x-combo": { sku: "MAXXSP2500/661ML", mfgPart: "MAXXSP2500/661ML", cost: 41.75, supplier: "burch" },
  // Daiwa D-Wave saltwater combos. SKUs and costs from Burch's own product
  // and collection JSON, 13 Aug 2026. All four in stock; the 11 ft is not
  // stocked and is deliberately absent.
  "dwave-combo-7": { sku: "DWB40-B/F702M", mfgPart: "DWB40-B/F702M", cost: 42.09, supplier: "burch" },
  "dwave-combo-8": { sku: "DWB40-B/F802M", mfgPart: "DWB40-B/F802M", cost: 42.09, supplier: "burch" },
  "dwave-combo-9": { sku: "DWB50-B/F902M", mfgPart: "DWB50-B/F902M", cost: 61.23, supplier: "burch" },
  "dwave-combo-10": { sku: "DWB50-B/F1002M", mfgPart: "DWB50-B/F1002M", cost: 61.23, supplier: "burch" },
  // MO's bank sinkers. Burch stocks the full surf range (1-8 oz) but only in
  // 5 lb boxes — there is no retail-pack option above 1 oz anywhere in their
  // thirteen sinker collections, and no pyramid or sputnik at all. Costs and
  // SKUs from Burch's collection JSON, 15 Aug 2026; all three confirmed
  // available. Burch publish no UPCs, so these carry mpn only.
  "bank-sinker-3oz": { sku: "MO-BS5-300", mfgPart: "MO-BS5-300", cost: 15.95, supplier: "burch" },
  "bank-sinker-4oz": { sku: "MO-BS5-400", mfgPart: "MO-BS5-400", cost: 15.95, supplier: "burch" },
  "bank-sinker-6oz": { sku: "MO-BS5-600", mfgPart: "MO-BS5-600", cost: 15.95, supplier: "burch" },
  "okuma-tundra-7": { sku: "OKTU-70", mfgPart: "OKTU-70", cost: 17.44, supplier: "burch" },
  "daiwa-laguna-ul": { sku: "LAG662ULFS", mfgPart: "LAG662ULFS", cost: 29.91, supplier: "burch" },

  // ── Added 23 Sep 2026. Burch Fishing Tackle, from their full product feed.
  // Burch charge no per-order FEE (shipping is extra, see SUPPLIERS.burch)
  // and their storefront prices ARE our dealer cost, verified by matching the Daiwa FT Surf 10' at $22.33 against
  // the figure already recorded above. SKU and manufacturer part are the same
  // string on their system, so both columns match.
  "sinker-slide-glow": { sku: "CC-SNKSLIDE", mfgPart: "CC-SNKSLIDE", cost: 1.06, supplier: "burch" },
  // Saltwater jig heads and a glow sabiki, from Burch's 2 Nov 2026 file.
  "jig-head-fish-1-8": { sku: "SWFH18-AST", mfgPart: "SWFH18-AST", cost: 3.4, supplier: "burch" },
  "jig-head-fish-1-4": { sku: "SWFH14-6", mfgPart: "SWFH14-6", cost: 4.4, supplier: "burch" },
  "jig-head-fish-3-8": { sku: "SWFH38-AST", mfgPart: "SWFH38-AST", cost: 6.39, supplier: "burch" },
  "sabiki-glow-6": { sku: "L946-6", mfgPart: "L946-6", cost: 1.68, supplier: "burch" },
  "sinker-slide-boss": { sku: "BKSS-5", mfgPart: "BKSS-5", cost: 2.27, supplier: "burch" },
  "circle-hook-6-0": { sku: "L2004GH-6/0", mfgPart: "L2004GH-6/0", cost: 5.26, supplier: "burch" },
  "circle-hook-7-0": { sku: "L2004GH-7/0", mfgPart: "L2004GH-7/0", cost: 5.26, supplier: "burch" },
  "circle-hook-8-0": { sku: "L2004GH-8/0", mfgPart: "L2004GH-8/0", cost: 5.26, supplier: "burch" },
  "oshaughnessy-8-0": { sku: "3407-DT-8/0-5", mfgPart: "3407-DT-8/0-5", cost: 1.43, supplier: "burch" },
  "bank-sinker-8oz": { sku: "MO-BS5-800", mfgPart: "MO-BS5-800", cost: 15.95, supplier: "burch" },
  "sabiki-4": { sku: "PMS-4", mfgPart: "PMS-4", cost: 1.27, supplier: "burch" },
  "sabiki-6": { sku: "PMS-6", mfgPart: "PMS-6", cost: 1.27, supplier: "burch" },
  "piscator-rig": { sku: "SPR5G-6", mfgPart: "SPR5G-6", cost: 1.49, supplier: "burch" },
  "vicious-mono-30": { sku: "VCL30-330", mfgPart: "VCL30-330", cost: 5.72, supplier: "burch" },
  "vicious-mono-25": { sku: "VCL25-330", mfgPart: "VCL25-330", cost: 5.72, supplier: "burch" },
  "vicious-mono-20": { sku: "VCL20-330", mfgPart: "VCL20-330", cost: 5.72, supplier: "burch" },
  "vicious-mono-lovis-25": { sku: "VGN25-330", mfgPart: "VGN25-330", cost: 5.72, supplier: "burch" },
  "stren-hivis-25": { sku: "STFS25-26", mfgPart: "STFS25-26", cost: 6.34, supplier: "burch" },
  "floroclear-20": { sku: "FCCF-20", mfgPart: "FCCF-20", cost: 9.48, supplier: "burch" },
  "floroclear-12": { sku: "FCCF-12", mfgPart: "FCCF-12", cost: 7.71, supplier: "burch" },
  "okuma-tundra-9": { sku: "TXP-S-902MH", mfgPart: "TXP-S-902MH", cost: 37.59, supplier: "burch" },
  "eagle-claw-glass-8": { sku: "CG8MHS2", mfgPart: "CG8MHS2", cost: 32.76, supplier: "burch" },
  "cat-claw-2-76": { sku: "ECCAT76S", mfgPart: "ECCAT76S", cost: 60.15, supplier: "burch" },
  "daiwa-sweepfire-3000": { sku: "SWF3000-2B", mfgPart: "SWF3000-2B", cost: 21.54, supplier: "burch" },
  "abu-max-pro-3000": { sku: "MAXPROSP3000H", mfgPart: "MAXPROSP3000H", cost: 53.69, supplier: "burch" },
  "pflueger-president-xt": { sku: "PRESXT20X", mfgPart: "PRESXT20X", cost: 66.91, supplier: "burch" },
  "pucci-sand-spike": { sku: "PU-400S", mfgPart: "PU-400S", cost: 2.17, supplier: "burch" },
  "fillet-knife-5": { sku: "FK2", mfgPart: "FK2", cost: 9.29, supplier: "burch" },
  "stringer-chain": { sku: "04300-005", mfgPart: "04300-005", cost: 2.53, supplier: "burch" },
  "cast-net-4": { sku: "BCM40", mfgPart: "BCM40", cost: 24.33, supplier: "burch" },
  "cast-net-5": { sku: "BCM50", mfgPart: "BCM50", cost: 32.33, supplier: "burch" },
  "sand-spike": { sku: "04100-002", mfgPart: "04100-002", cost: 4.77, supplier: "burch" },
};

export function supplierFor(key: string): SupplierItem | undefined {
  return SUPPLIER[key];
}

/**
 * Manufacturer part number, for Product schema.
 *
 * Our sku is the URL slug ("braided-line"), which means nothing to anyone but
 * us — no shopping surface can reconcile it with the same spool listed by
 * another merchant. The MPN can, and unlike cost it is not confidential: the
 * numbers are already legible in our own public image URLs.
 *
 * Returns undefined rather than a placeholder where we don't have one. An
 * invented identifier is worse than a missing one, because it will match
 * something that isn't this product.
 *
 * NOTE: we hold no UPC/EAN, so there is deliberately no gtinOf(). CWR's export
 * has a UPC column we did not import; adding it is the way to get gtin13.
 */
/**
 * UPC-A for Product.gtin12. Validated at build time by schema.test.ts — a
 * wrong identifier is worse than a missing one, because it resolves to
 * somebody else's product.
 */
export function upcOf(key: string): string | undefined {
  const u = SUPPLIER[key]?.upc?.trim();
  if (!u || !/^\d{12}$/.test(u)) return undefined;
  // Verify the check digit rather than trusting the feed. All 184 codes passed
  // when they were imported, but a typo in a future hand-edit would otherwise
  // ship an identifier that resolves to a different product entirely — which
  // is worse than having none, because it is confidently wrong.
  let sum = 0;
  for (let i = 0; i < 11; i++) sum += Number(u[i]) * (i % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(u[11]) ? u : undefined;
}

export function mpnOf(key: string): string | undefined {
  const part = SUPPLIER[key]?.mfgPart?.trim();
  return part ? part : undefined;
}

/** Which house a key comes from. Defaults to CWR for entries written before Burch existed. */
export function supplierIdOf(key: string): SupplierId | undefined {
  const s = SUPPLIER[key];
  return s ? (s.supplier ?? "cwr") : undefined;
}

type Line = { key?: string | null; quantity: number };

/**
 * Order lines grouped by the house that has to fill them.
 *
 * A cart can span both suppliers, in which case this returns two groups and
 * you place two orders. The customer only ever pays one shipping charge — we
 * decided to absorb the second inbound leg rather than show them a shipping
 * total that jumps for reasons they cannot see.
 */
export function bySupplier(
  items: Line[],
): { supplier: SupplierId; lines: string[] }[] {
  const groups = new Map<SupplierId, string[]>();
  for (const i of items) {
    const s = i.key ? supplierFor(i.key) : undefined;
    if (!s) continue;
    const id = s.supplier ?? "cwr";
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(`${s.sku} x ${i.quantity}`);
  }
  return [...groups.entries()].map(([supplier, lines]) => ({ supplier, lines }));
}

/** Flat paste lines, all suppliers. Kept for callers that don't care. */
export function quickAddLines(items: Line[]): string[] {
  return bySupplier(items).flatMap((g) => g.lines);
}

/** Total dealer cost of a set of lines, for margin display. */
export function supplierCost(items: Line[]): number {
  return items.reduce((sum, i) => {
    const s = i.key ? supplierFor(i.key) : undefined;
    return sum + (s ? s.cost * i.quantity : 0);
  }, 0);
}

/**
 * Inbound freight for an order — summed over the DISTINCT suppliers it touches,
 * not per line. Two CWR items cost one inbound leg; one CWR item and one Burch
 * item cost CWR's leg plus Burch's.
 */
export function inboundFreight(items: Line[]): number {
  return bySupplier(items).reduce(
    (sum, g) => sum + SUPPLIERS[g.supplier].freight,
    0,
  );
}

/**
 * Cheapest CWR inbound freight, per order.
 * @deprecated Use inboundFreight(items) — it knows about Burch.
 */
export const INBOUND_FREIGHT = 9.95;
