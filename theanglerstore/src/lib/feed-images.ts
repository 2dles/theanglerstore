/**
 * Product photos used ONLY in the Google Merchant Center feed, where the
 * supplier's photo breaks Google's image rules (Merchant Center, 29 Nov 2026).
 *
 * The storefront keeps showing the supplier's original photo. These files are
 * the same photo with one mechanical edit, made by
 * scripts/make-feed-images.py and served from /public/feed-images:
 *
 * - "caption removed": CWR's photo carries a printed caption ("*Equipment
 *   NOT Included", "Tools Not Included"). Google disapproves any text on a
 *   product image. The caption sat on plain white background, so it was
 *   painted white; nothing else in the picture changed. Because the photo
 *   shows tackle or tools that are not part of the sale, the caption's
 *   meaning moves into the feed description as `note`.
 * - "padded": Burch's photo is smaller than Google's 100 px minimum on one
 *   side (a 596 x 82 rod, a 143 x 64 sand spike). It is centred on a white
 *   square, product at 90% of the width. Not enlarged: these are still small
 *   pictures, and the 2027 500 x 500 minimum needs a real, larger photo.
 *
 * `src` is the supplier photo each file was made from. If a product gets a
 * better photo, delete its entry here and its file.
 */
export type FeedImage = {
  file: string;
  src: string;
  edit: "caption removed" | "padded";
  note?: string;
};

const TACKLE_NOTE = "Tackle shown in the photo is not included.";

export const FEED_IMAGES: Record<string, FeedImage> = {
  "edge-deep": {
    file: "/feed-images/edge-deep.jpg",
    src: "https://productimageserver.com/product/xl/79717XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "edge-thin": {
    file: "/feed-images/edge-thin.jpg",
    src: "https://productimageserver.com/product/xl/79715XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "plano-edge-3700-terminal": {
    file: "/feed-images/plano-edge-3700-terminal.jpg",
    src: "https://productimageserver.com/product/xl/79718XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "plano-edge-professional-3600-standard-stowaw": {
    file: "/feed-images/plano-edge-professional-3600-standard-stowaw.jpg",
    src: "https://productimageserver.com/product/xl/79714XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "plano-prolatch-xl-stowaway-utility-box": {
    file: "/feed-images/plano-prolatch-xl-stowaway-utility-box.jpg",
    src: "https://productimageserver.com/product/xl/66603XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "plano-waterproof-stowaway-utility-box-3500-s": {
    file: "/feed-images/plano-waterproof-stowaway-utility-box-3500-s.jpg",
    src: "https://productimageserver.com/product/xl/66587XL.jpg",
    edit: "caption removed",
    note: TACKLE_NOTE,
  },
  "tool-holder-2": {
    file: "/feed-images/tool-holder-2.jpg",
    src: "https://productimageserver.com/product/xl/88960XL.jpg",
    edit: "caption removed",
    note: "Tools shown in the photo are not included.",
  },
  "daiwa-ft-surf-9": {
    file: "/feed-images/daiwa-ft-surf-9.jpg",
    src: "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/533342.jpg",
    edit: "padded",
  },
  "surf-rod": {
    file: "/feed-images/surf-rod.jpg",
    src: "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/533338.jpg",
    edit: "padded",
  },
  "daiwa-ft-surf-11": {
    file: "/feed-images/daiwa-ft-surf-11.jpg",
    src: "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/533340.jpg",
    edit: "padded",
  },
  "sand-spike": {
    file: "/feed-images/sand-spike.jpg",
    src: "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/3864.jpg",
    edit: "padded",
  },
  "oshaughnessy-8-0": {
    file: "/feed-images/oshaughnessy-8-0.jpg",
    src: "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/15767_8e9220a5-d61b-4294-b6bc-16cae7708d77.jpg",
    edit: "padded",
  },
};
