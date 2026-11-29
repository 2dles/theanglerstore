import { getProduct } from "@/lib/products";

/**
 * Small-order rule (AJ approved, 28 Nov 2026).
 *
 * Every order is shipped to the customer by one of our distributors, and they
 * charge us for that leg: CWR $9.95, Burch $8.62 for a small packet and $16.58
 * from about 5 lb up (measured 26 Nov). A $5 hook pack on its own takes in
 * $5 plus $6.95 shipping and costs more than that to send, so a cart made
 * only of small items has to reach a minimum before it can check out.
 *
 * The rule is deliberately simple and stated wherever it applies (product
 * page, cart, shipping page): if nothing in the cart costs $15 or more, the
 * cart needs $25 of goods. Any one item at $15+ lifts it entirely.
 *
 * Shared by the cart (to explain it) and /api/checkout (to enforce it), so the
 * two can never disagree.
 */
export const SMALL_ITEM_UNDER = 15;
export const SMALL_ORDER_MINIMUM = 25;

export function isSmallItem(price: number): boolean {
  return price < SMALL_ITEM_UNDER;
}

/**
 * How much more a small-items-only cart needs before it can check out, in
 * dollars; 0 when the cart can check out. `subtotal` is the goods total the
 * customer pays (after any kit discount), before shipping and tax.
 */
export function smallOrderShortfall(
  lines: readonly { key: string; qty: number }[],
  subtotal: number,
): number {
  if (lines.length === 0) return 0;
  const hasFullSizeItem = lines.some(
    (l) => l.qty > 0 && !isSmallItem(getProduct(l.key)?.price ?? 0),
  );
  if (hasFullSizeItem) return 0;
  return Math.max(0, Math.round((SMALL_ORDER_MINIMUM - subtotal) * 100) / 100);
}
