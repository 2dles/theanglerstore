"""
Rebuild public/feed-images/*.jpg, the Merchant Center copies of supplier photos
that break Google's image rules. What each edit is, and why, is in
src/lib/feed-images.ts; keep the two lists in step.

    python3 scripts/make-feed-images.py        (from the theanglerstore/ folder)

Needs Python 3 with Pillow (pip install pillow). Downloads each supplier photo
and makes exactly one mechanical edit:

- ERASE: paint a rectangle white. Used only where the supplier printed a
  caption on plain white background. Each box was located with tesseract on
  29 Nov 2026 and checked by eye; the script refuses if the box's border is
  not white, so a re-shot or re-cropped supplier photo fails loudly instead
  of having part of the product painted over.
- PAD: centre the photo on a white square, product at 90% of the width.
  Never enlarges.
"""
import io
import os
import sys
import urllib.request

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "feed-images")

ERASE = {
    "edge-deep": ("https://productimageserver.com/product/xl/79717XL.jpg", (67, 852, 504, 893)),
    "edge-thin": ("https://productimageserver.com/product/xl/79715XL.jpg", (64, 781, 501, 822)),
    "plano-edge-3700-terminal": ("https://productimageserver.com/product/xl/79718XL.jpg", (73, 789, 510, 830)),
    "plano-edge-professional-3600-standard-stowaw": ("https://productimageserver.com/product/xl/79714XL.jpg", (76, 798, 513, 839)),
    "plano-prolatch-xl-stowaway-utility-box": ("https://productimageserver.com/product/xl/66603XL.jpg", (546, 791, 949, 836)),
    "plano-waterproof-stowaway-utility-box-3500-s": ("https://productimageserver.com/product/xl/66587XL.jpg", (615, 766, 923, 803)),
    "tool-holder-2": ("https://productimageserver.com/product/xl/88960XL.jpg", (570, 900, 975, 960)),
}

BURCH = "https://cdn.shopify.com/s/files/1/0033/5442/7456/files/"
PAD = {
    "daiwa-ft-surf-9": BURCH + "533342.jpg",
    "surf-rod": BURCH + "533338.jpg",
    "daiwa-ft-surf-11": BURCH + "533340.jpg",
    "sand-spike": BURCH + "3864.jpg",
    "oshaughnessy-8-0": BURCH + "15767_8e9220a5-d61b-4294-b6bc-16cae7708d77.jpg",
}


def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGB")


def border_is_white(im, box, ring=4, floor=245):
    x0, y0, x1, y1 = box
    g = im.convert("L")
    edges = [
        (x0, y0 - ring, x1, y0),
        (x0, y1, x1, y1 + ring),
        (x0 - ring, y0, x0, y1),
        (x1, y0, x1 + ring, y1),
    ]
    return all(g.crop(e).getextrema()[0] >= floor for e in edges)


def main():
    os.makedirs(OUT, exist_ok=True)
    failed = []
    for key, (url, box) in ERASE.items():
        im = fetch(url)
        if not border_is_white(im, box):
            failed.append(f"{key}: the area around the caption is not plain white any more; re-check the photo by hand")
            continue
        ImageDraw.Draw(im).rectangle(box, fill=(255, 255, 255))
        im.save(os.path.join(OUT, f"{key}.jpg"), quality=90)
        print("erased", key, im.size)
    for key, url in PAD.items():
        im = fetch(url)
        side = round(max(im.size) / 0.9)
        sq = Image.new("RGB", (side, side), (255, 255, 255))
        sq.paste(im, ((side - im.size[0]) // 2, (side - im.size[1]) // 2))
        sq.save(os.path.join(OUT, f"{key}.jpg"), quality=92)
        print("padded", key, im.size, "->", sq.size)
    if failed:
        print("\n".join(failed), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
