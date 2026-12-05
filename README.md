# DKNY Men's Watch — responsive storefront demo

A mobile-first storefront demo. The black visual identity, white typography, centred DKNY wordmark, featured watch, recommendation cards and compact footer are preserved. The product photos have been replaced with the Rolex images supplied for this update.

## Run locally

No build step, package installation or third-party JavaScript dependency is required.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Run the included project checks with `npm test` (Node.js required).

## Project structure

```text
dkny-watch-store/
├── index.html             # Main document, metadata and page shell
├── README.md              # Setup and editing guide
├── QA_REPORT.md           # Checks and known verification limits
├── css/
│   └── styles.css         # Layout, colours, responsive rules and focus states
├── js/
│   ├── products.js        # Product catalogue, prices, photos and specifications
│   └── app.js             # Gallery, cart, details, checkout and navigation logic
├── tests/
│   └── verify-project.mjs # Static project and asset checks
└── assets/
    ├── rolex-daytona.webp
    ├── rolex-gmt-master-ii.webp
    ├── rolex-day-date.webp
    ├── rolex-datejust.webp
    └── rolex-submariner.webp
```

## Easy editing

- **Change a watch or its price:** edit the matching object in `js/products.js`.
- **Replace a product photo:** add the image under `assets/` and update the product's `image`, `gallery` and `alt` entries in `js/products.js`. Transparent WebP or PNG images work best.
- **Add gallery views:** add objects to that product's `gallery` array. Each view needs `src`, `alt`, `label`, and optional `fit` (`watch`). The gallery buttons and active state appear automatically once a product has more than one view.
- **Change page appearance or image sizing:** edit `css/styles.css`. Gallery sizing and card images are grouped near the product layout rules.
- **Change text or interactions:** edit the rendering and event-handling functions in `js/app.js`.
- **Change the header, footer or metadata:** edit `index.html`.

## Included functionality

- Five product records, each with an independent details view.
- Photo gallery on the featured watch and on each details page. Each watch currently has one photo, so no thumbnail strip is shown. Thumbnails appear automatically when a watch has more than one view.
- The former drag, keyboard and button rotation effect has been removed.
- Product photos are transparent cut-outs placed directly on the page or card background, so no rectangular photo frame appears. All five photos use the same 600 × 600 canvas with the watch at the same scale.
- Cart count, quantity increase/decrease, remove action and subtotal.
- Product-specific **BUY NOW** and **ADD TO CART** buttons.
- Checkout form for first name, last name and telephone number, with validation and inline errors.
- English order confirmation screen with a local demo reference number.
- Search by model/name, navigation menu, collection navigation and back-to-top button.
- Responsive layout, keyboard focus indicators, skip link, descriptive image text, accessible form labels and reduced-motion support.

## Image notes

The five product photos are the Rolex images supplied for this update, converted to 600 × 600 transparent WebP files:

| Product on site | Photo |
| --- | --- |
| DK1G048P0065 (featured) | Rolex Daytona, white dial |
| DK1G047P0065 | Rolex GMT-Master II, black dial |
| DK1G045P0075 | Rolex Day-Date, gold with green dial |
| DK1G046P0095 | Rolex Datejust, blue dial |
| DK1G049P0055 | Rolex Submariner, black dial with green bezel |

The earlier DKNY photos and their side, back and packaging crops have been removed from `assets/`. The original zip still contains them.

## Before publishing

- **Product text does not yet match the photos.** Names, model numbers, prices, specifications and descriptions still come from the DKNY demo data. The featured spec labels (case size, strap, water resistance) are written into `renderHome()` in `js/app.js`. Update both before showing these photos to customers.
- **Photo rights.** Manufacturer product photos are copyrighted and trademarked. Only publish them if you are an authorised seller or have written permission.
- **This is a front-end demo, not a live store.** Cart and demo order information are kept in browser storage when available. No order is transmitted to a store, no payment is taken, and there is no stock, shipping, tax, email or SMS integration. A real store needs a secure backend and payment/order service.
- The gallery switches between the available still images. It is not a true 360° viewer.
- This is an independent visual demo and is not an official DKNY website or authorised retailer.

## Publishing on GitHub Pages

1. Create a GitHub repository and upload the contents of this folder (not the parent folder).
2. Open **Settings → Pages** in the repository.
3. Choose **Deploy from a branch**, select the branch containing `index.html` and choose `/ (root)`.
4. Save and open the Pages URL shown by GitHub.

No environment variables or secrets are needed for this front-end demo. Do not put API keys or private credentials in these files.
