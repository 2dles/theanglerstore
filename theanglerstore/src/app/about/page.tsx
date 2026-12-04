import Link from "next/link";
import { Prose, Section } from "@/components/Prose";

export const metadata = {
  title: "About",
  description:
    "TheAnglerStore is a one-person online tackle shop in Sebastopol, California. We resell gear from two US distributors, who ship your order direct from their warehouses.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Prose
      title="About"
      intro="We are the gear half of a two-site project. USTideCharts tells you when to go. This is what you take with you."
    >
      <Section heading="Why this store exists">
        <p>
          USTideCharts started as a tool for one question: should I go fishing
          today, and when. It scores tide movement, time of day, moon phase,
          wind, and water temperature for every spot it covers, and tells you the
          best two-hour windows.
        </p>
        <p>
          The obvious next question is what to bring. That is this store. Every
          product page here connects back to conditions, what the gear is for,
          and when it earns its place in your bag.
        </p>
      </Section>

      <Section heading="How we pick products">
        <p>
          We are a small operation, so we do not pretend to carry everything.
          What we carry is chosen against a specific coastline: California surf
          and bays, where the fish are halibut, surfperch, corbina, calico, and
          spotted bay bass. Most of what we stock is chosen against that water.
          We also carry a freshwater bass and crappie range, and a Great Lakes
          trolling range, because our suppliers are strong there and plenty of
          you fish both, every product is tagged for the water it suits, so you
          can shop yours and ignore the rest.
        </p>
        <p>
          Every product page says whether the item suits salt water, fresh
          water or both. Where the manufacturer states a rating, that is what
          we use, and the spec table quotes it. Where they don&rsquo;t, we go
          by what the product is: surf rods and circle hooks are salt gear;
          line, tools and storage work in either. None of the reels we stock is
          labelled saltwater, because none of their makers rates them for it,
          and we won&rsquo;t imply a rating a manufacturer hasn&rsquo;t given.
        </p>
        <p>
          If we think a product is a bad buy, we say so on the page rather than
          quietly leaving it out. Most of the small items here carry a note
          telling you <em>not</em> to buy them on their own, they cost nearly as
          much to ship as they do to make, and they only earn their price riding
          along in a bigger box. And our{" "}
          <Link href="/collections/coolers" className="text-tide hover:text-teal">
            coolers page
          </Link>{" "}
          explains why we don&rsquo;t stock the big rotomolded hard coolers
          everyone else pushes: they cost more to freight than they do to make.
        </p>
      </Section>

      <Section heading="How an order actually works">
        <p>
          We are a reseller, not a manufacturer, and we don&rsquo;t keep a
          warehouse. Everything here is bought from one of two US wholesale
          distributors:{" "}
          <strong className="text-ink">CWR Wholesale Distribution</strong>, a
          marine distributor on the East Coast (braid, rod holders, nets,
          tools, trolling gear, tackle storage), and{" "}
          <strong className="text-ink">Burch Fishing Tackle</strong>, a tackle
          wholesaler in Florence, Alabama (rods, reels, hooks, sinkers, line,
          lures).
        </p>
        <p>
          When you order, we buy the items from that distributor and they ship
          the parcel straight from their warehouse to you. That is why delivery
          is quoted as 3&ndash;10 business days, and why an order with items
          from both distributors can arrive as two parcels. Product photographs
          are the manufacturers&rsquo; own, supplied through the distributor,
          and specifications come from the manufacturer. We set our own
          prices; we don&rsquo;t claim they are the lowest anywhere.
        </p>
        <p>
          Stock is checked against the distributors&rsquo; inventory files.
          When a distributor runs out, the product page says so and checkout
          won&rsquo;t take an order for it.
        </p>
      </Section>

      <Section heading="Who runs it">
        <p>
          TheAnglerStore is <strong className="text-ink">Augustus Muse</strong>,
          sole proprietor, trading under a fictitious business name filed in
          Sonoma County, California, from Sebastopol, California. California
          seller&rsquo;s permit 215727328. One person answers the email and the
          phone: (707) 508-7118, help@theanglerstore.com.
        </p>
      </Section>

      <Section heading="Get in touch">
        <p>
          Questions about gear, an order, or a spot you think we should cover on
          the tide site: <Link href="/contact" className="text-tide hover:text-teal">contact us</Link>.
        </p>
      </Section>
    </Prose>
  );
}
