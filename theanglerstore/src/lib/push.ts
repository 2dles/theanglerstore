/**
 * Phone push for new orders, via ntfy (https://ntfy.sh).
 *
 * Email is the full record of an order (address, supplier SKUs, margin), but
 * Gmail files it under Updates, which phones often don't buzz for. This sends
 * a short push the moment an order is paid so it gets shipped the same day.
 *
 * ntfy is free and needs no account: the ntfy phone app subscribes to a topic
 * name, and anyone who knows that name can read what's posted to it. So the
 * topic is a long random string kept in the NTFY_TOPIC env var (never in the
 * repo), and the push carries only what's needed to act: items, total and
 * city. The customer's name and street address stay in the email.
 *
 * Never throws: a push failure must not fail the webhook. Returns whether the
 * push was accepted so callers can report it.
 */

export function isPushConfigured(): boolean {
  return Boolean(process.env.NTFY_TOPIC);
}

export interface PushMessage {
  title: string;
  message: string;
  /** Opened when the notification is tapped. */
  click?: string;
  /** ntfy priority 1-5; 4 is "high" (pops up and makes a sound). */
  priority?: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
}

export async function sendPush(msg: PushMessage): Promise<boolean> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const server = process.env.NTFY_SERVER ?? "https://ntfy.sh";

  try {
    // JSON publishing (POST to the server root) keeps the title UTF-8 safe;
    // header-based publishing would need ASCII-only titles.
    // ntfy rate-limits anonymous publishing per IP, and Vercel's outbound IPs
    // are shared. An access token from a free ntfy account moves the limit to
    // that account instead, so set NTFY_TOKEN if test pushes ever go missing.
    const token = process.env.NTFY_TOKEN;
    const res = await fetch(server, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        topic,
        title: msg.title,
        message: msg.message,
        priority: msg.priority ?? 4,
        tags: msg.tags ?? [],
        ...(msg.click ? { click: msg.click } : {}),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error(`[push] ntfy returned ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "[push] ntfy request failed:",
      err instanceof Error ? err.message : String(err),
    );
    return false;
  }
}

const money = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

/** The push for a paid order: what to ship, where (city only), and the total. */
export function orderPush(order: {
  amountTotal: number;
  items: { description: string; quantity: number }[];
  address: { city?: string | null; state?: string | null; postal_code?: string | null } | null;
  emailSent: boolean;
}): PushMessage {
  const where = order.address
    ? [order.address.city, [order.address.state, order.address.postal_code].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", ")
    : "no shipping address on the order";
  const lines = order.items.map((i) => `${i.quantity} × ${i.description}`);
  return {
    title: `New order: ${money(order.amountTotal)}`,
    message: [
      ...lines,
      `Ship to ${where}`,
      order.emailSent
        ? "Full address and supplier SKUs are in your email."
        : "The order email FAILED to send. Open Stripe for the address.",
    ].join("\n"),
    click: "https://theanglerstore.com/admin",
    priority: order.emailSent ? 4 : 5,
    tags: ["fishing_pole_and_fish", "package"],
  };
}
