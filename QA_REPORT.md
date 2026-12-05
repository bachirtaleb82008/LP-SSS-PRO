# QA report — Rolex photo and sizing update

## Checks run on this build

- `npm test`: all 8 project checks passed. The gallery tests were updated for single-photo galleries and still check that thumbnails render and update the main image when a watch has several views.
- Headless Chromium (Playwright), 393 px and 1280 px wide:
  - All product, detail and cart images loaded. No broken images were found.
  - No console errors or page errors were reported.
  - Search by model number returns the expected result.
  - BUY NOW opens checkout. Empty submission shows the first-name validation message. A valid order reaches the thank-you screen and empties the cart.
  - ADD TO CART and the quantity + control update the cart, and the subtotal is correct (2 × $276 = $552).
  - The menu's "Watch collection" link scrolls to the collection.
- Checkout name validation was replaced with a plain function (`isValidName` in `js/app.js`) that does not use Unicode property escapes. It accepts names in any script, plus spaces, apostrophes, hyphens and dots, and rejects digits, symbols, empty input and names over 60 characters. Checked in Chromium with accepted names (Bachir, Taleb, محمد, O'Brien, Jean-Luc, Mary Ann) and rejected names (Bachir2, @@, 123, empty, 61 characters).
- Visual review of the home and details pages at 393 px and 1280 px. Watch photos sit directly on the page background with no visible rectangle, are the same scale across products, and are not cropped.

## Not tested

- Widths 320, 360, 768, 1024 and 1440 px, and 200% zoom.
- Real phones, screen readers, Lighthouse and Core Web Vitals.
- Product text: names, model numbers, prices, specifications and descriptions are still the DKNY demo data and do not describe the Rolex photos.

## Image notes

- Source: the five Rolex studio photos supplied for this update (600 × 600 RGBA PNG). Each was converted to a 600 × 600 transparent WebP with the watch scaled so its longest side is about 87% of the canvas. A 1 px edge choke removes the light fringe from the white studio backdrop.
- Each product has one photo. The old side, back and packaging views were small crops of the previous DKNY photo and have been removed.
- For the Rolex photos to be used on a live store, confirm usage rights (see README).
