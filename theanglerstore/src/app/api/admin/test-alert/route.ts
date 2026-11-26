import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin-auth";
import { sendTestEmail } from "@/lib/notify";
import { isPushConfigured, sendPush } from "@/lib/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * "Send test alert" on /admin: fires the order email and the phone push with
 * a TEST label, so the whole alert chain can be checked without an order.
 */
export async function POST(req: Request) {
  const origin = new URL(req.url).origin;
  if (!(await isAuthed())) {
    return NextResponse.redirect(new URL("/admin/login", origin), { status: 303 });
  }

  let email = "ok";
  try {
    await sendTestEmail();
  } catch (err) {
    email = "failed";
    console.error(
      "[test-alert] email failed:",
      err instanceof Error ? err.message : String(err),
    );
  }

  const push = !isPushConfigured()
    ? "off"
    : (await sendPush({
          title: "TEST: order alert",
          message:
            "This is a test from theanglerstore.com/admin. No order was placed. Real orders will look like this, with the items and the city to ship to.",
          click: "https://theanglerstore.com/admin",
          priority: 4,
          tags: ["test_tube"],
        }))
      ? "ok"
      : "failed";

  return NextResponse.redirect(
    new URL(`/admin?alert_email=${email}&alert_push=${push}#alerts`, origin),
    { status: 303 },
  );
}
