import { brandOf, inStock, indexed } from "@/lib/products";
import { mpnOf, upcOf } from "@/lib/supplier";
import { FEED_IMAGES } from "@/lib/feed-images";

/**
 * Google Merchant Center product feed (RSS 2.0 with the g: namespace).
 *
 * Merchant Center fetches this URL on a schedule, so free Shopping listings
 * always match the storefront: same catalogue, same prices, same stock. It is
 * built from the exact lists the site itself uses: indexed() (sourced
 * products, colour duplicates folded), inStock(), upcOf()/mpnOf() (UPCs are
 * check-digit validated; Burch items carry an MPN only).
 *
 * Shipping and returns are NOT stated per item. They are set once in Merchant
 * Center to match src/lib/stripe.ts ($6.95 economy, free over $60) and the
 * 30-day returns page, because a per-item shipping price cannot express a
 * basket threshold honestly.
 *
 * Products without supplier photography are left out: their only image is
 * our generated text card, and Merchant Center rejects images with text
 * overlays. Nothing here invents a field: no ratings, no sale prices, no
 * category beyond the store's own.
 *
 * A few supplier photos break Google's image rules (a printed caption, or
 * under 100 px on one side). For those the feed points at an edited copy in
 * /public/feed-images; see src/lib/feed-images.ts for what was changed and
 * why. The storefront itself keeps the supplier's photo.
 */
export const dynamic = "force-static";

const SITE = "https://theanglerstore.com";

function x(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET(): Response {
  const items = indexed()
    .filter((p) => p.image && p.price > 0)
    .map((p) => {
      const fixed = FEED_IMAGES[p.key];
      const src = fixed?.file ?? p.image!;
      const image = src.startsWith("http") ? src : `${SITE}${src}`;
      const description = fixed?.note ? `${p.blurb} ${fixed.note}` : p.blurb;
      const brand = brandOf(p);
      const gtin = upcOf(p.key);
      const mpn = mpnOf(p.key);
      const identified = Boolean(gtin || (brand && mpn));
      return [
        "<item>",
        `<g:id>${x(p.key)}</g:id>`,
        `<title>${x(p.name.slice(0, 150))}</title>`,
        `<description>${x(description.slice(0, 5000))}</description>`,
        `<link>${SITE}/products/${x(p.key)}</link>`,
        `<g:image_link>${x(image)}</g:image_link>`,
        `<g:availability>${inStock(p) ? "in_stock" : "out_of_stock"}</g:availability>`,
        `<g:price>${p.price.toFixed(2)} USD</g:price>`,
        `<g:condition>new</g:condition>`,
        brand ? `<g:brand>${x(brand)}</g:brand>` : "",
        gtin ? `<g:gtin>${gtin}</g:gtin>` : "",
        mpn ? `<g:mpn>${x(mpn)}</g:mpn>` : "",
        identified ? "" : "<g:identifier_exists>no</g:identifier_exists>",
        `<g:product_type>${x(p.category)}</g:product_type>`,
        "</item>",
      ]
        .filter(Boolean)
        .join("");
    });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>TheAnglerStore</title>
<link>${SITE}</link>
<description>Surf and inshore fishing tackle from TheAnglerStore</description>
${items.join("\n")}
</channel>
</rss>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
