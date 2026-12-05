'use strict';

// Edit product names, model numbers, pricing, images and verified specifications here.
// Each product has one photo, so each gallery holds one view. Add more objects to a
// product's `gallery` array when additional photos of the same watch are available.
window.DKNY_PRODUCTS = [
  {
    id: 'dk1g048p0065', model: 'DK1G048P0065', name: "DKNY MEN'S WATCH", price: 234, original: 360,
    image: 'assets/rolex-daytona.webp', alt: 'Rolex Daytona chronograph with white dial, black ceramic bezel and steel Oyster bracelet',
    gallery: [
      { src: 'assets/rolex-daytona.webp', alt: 'Front view of the Rolex Daytona chronograph', label: 'Front view', fit: 'watch' }
    ],
    caseSize: '41 × 51 mm', caseMaterial: 'Stainless-Steel case', water: '5 ATM', strap: 'Red silicone strap',
    description: 'A bold skeleton-style design with a vivid red silicone strap and a black stainless-steel case. The supplied reference lists 5 ATM water resistance.'
  },
  {
    id: 'dk1g047p0065', model: 'DK1G047P0065', name: "DKNY MEN'S WATCH", price: 298, original: 420,
    image: 'assets/rolex-gmt-master-ii.webp', alt: 'Rolex GMT-Master II with black dial, black and blue bezel and steel Oyster bracelet',
    gallery: [
      { src: 'assets/rolex-gmt-master-ii.webp', alt: 'Front view of the Rolex GMT-Master II', label: 'Front view', fit: 'watch' }
    ],
    caseSize: 'Not specified', caseMaterial: 'Not specified', water: 'Not specified', strap: 'Silver-tone bracelet (pictured)',
    description: 'A classic silver-tone bracelet style with a black dial. Additional technical specifications were not included in the supplied reference.'
  },
  {
    id: 'dk1g045p0075', model: 'DK1G045P0075', name: "DKNY MEN'S WATCH", price: 276, original: 395,
    image: 'assets/rolex-day-date.webp', alt: 'Rolex Day-Date in yellow gold with green dial and President bracelet',
    gallery: [
      { src: 'assets/rolex-day-date.webp', alt: 'Front view of the Rolex Day-Date', label: 'Front view', fit: 'watch' }
    ],
    caseSize: 'Not specified', caseMaterial: 'Not specified', water: 'Not specified', strap: 'Gold-tone bracelet (pictured)',
    description: 'A gold-tone bracelet style with a light dial. Additional technical specifications were not included in the supplied reference.'
  },
  {
    id: 'dk1g046p0095', model: 'DK1G046P0095', name: "DKNY MEN'S WATCH", price: 289, original: 410,
    image: 'assets/rolex-datejust.webp', alt: 'Rolex Datejust with blue dial, fluted bezel and steel Jubilee bracelet',
    gallery: [
      { src: 'assets/rolex-datejust.webp', alt: 'Front view of the Rolex Datejust', label: 'Front view', fit: 'watch' }
    ],
    caseSize: 'Not specified', caseMaterial: 'Not specified', water: 'Not specified', strap: 'Silver-tone bracelet (pictured)',
    description: 'A silver-tone bracelet style with a deep blue dial. Additional technical specifications were not included in the supplied reference.'
  },
  {
    id: 'dk1g049p0055', model: 'DK1G049P0055', name: "DKNY MEN'S WATCH", price: 272, original: 390,
    image: 'assets/rolex-submariner.webp', alt: 'Rolex Submariner with black dial, green ceramic bezel and steel Oyster bracelet',
    gallery: [
      { src: 'assets/rolex-submariner.webp', alt: 'Front view of the Rolex Submariner', label: 'Front view', fit: 'watch' }
    ],
    caseSize: 'Not specified', caseMaterial: 'Not specified', water: 'Not specified', strap: 'Black-tone bracelet (pictured)',
    description: 'A dark monochrome bracelet style with a black dial. Additional technical specifications were not included in the supplied reference.'
  }
];
