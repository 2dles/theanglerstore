import { Prose, Section } from "@/components/Prose";

export const metadata = {
  title: "Contact",
  description: "Questions about gear or an order, how to reach TheAnglerStore.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Prose
      title="Contact"
      intro="Real replies from the person who runs the store, usually within one business day."
    >
      <Section heading="Email">
        <p>
          <a href="mailto:help@theanglerstore.com" className="text-tide hover:text-teal">
            help@theanglerstore.com
          </a>{" "}
          for orders, returns, shipping, and anything that has gone wrong.
        </p>
        <p>
          The same address for what to buy, what to pair it with, and whether
          a product is right for the water you fish. We would rather talk you
          out of the wrong purchase than process the return.
        </p>
      </Section>

      <Section heading="Include this and we will be faster">
        <ul className="space-y-2 text-ink-dim">
          <li>▸ Your order number, if it is about an order</li>
          <li>▸ Where you fish, it changes almost every gear recommendation</li>
          <li>▸ Photos, for anything damaged or defective</li>
        </ul>
      </Section>

      <Section heading="Who you are dealing with">
        <p>
          {/* Full address since 17 Dec 2026, the owner's decision: Google
              Merchant Center expects the address on the site to match the one
              in the account. If it changes, change it in three places: here,
              the JSON-LD in layout.tsx, and Merchant Center > Business info. */}
          <strong className="text-ink">Augustus Muse</strong>, sole proprietor,
          trading as TheAnglerStore under a fictitious business name filed in
          Sonoma County, California.
          <br />
          8892 Cider Springs Rd, Sebastopol, CA 95472, United States
          <br />
          California seller&rsquo;s permit 215727328
        </p>
        <p>
          We are a reseller: orders ship direct from our US distributors&rsquo;
          warehouses, not from this address. The store is online only, so
          there is no shop to visit. For a return, email us first.{" "}
          <a href="/about" className="text-tide hover:text-teal">How an order works</a>.
        </p>
        <p>
          <a href="tel:+17075087118" className="text-tide hover:text-teal">
            (707) 508-7118
          </a>{" "}
          is one person and one phone. If it rings out, leave a message or
          send an email; email gets the faster answer.
        </p>
      </Section>

      <Section heading="Hours">
        <p>
          Monday to Friday, 9am–5pm Pacific. Messages sent over a weekend get
          answered Monday morning, which is also when we are least likely to be
          fishing.
        </p>
      </Section>
    </Prose>
  );
}
