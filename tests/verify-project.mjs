import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const exists = (relative) => fs.existsSync(path.join(root, relative));
const checks = [];
const pass = (label) => { checks.push(label); console.log(`PASS ${label}`); };

const windowStub = {};
vm.runInNewContext(read('js/products.js'), { window: windowStub });
const products = windowStub.DKNY_PRODUCTS;
if (!Array.isArray(products) || products.length !== 5) throw new Error('Expected exactly five watches.');
if (new Set(products.map((p) => p.id)).size !== products.length) throw new Error('Product IDs must be unique.');
for (const product of products) {
  if (!product.id || !product.model || !product.name || !product.alt) throw new Error(`Missing product identity or alt text: ${product.id}`);
  if (!(Number(product.price) > 0 && Number(product.original) > Number(product.price))) throw new Error(`Invalid prices for ${product.model}`);
  if (!exists(product.image)) throw new Error(`Missing product image: ${product.image}`);
  if (product.gallery) {
    if (!Array.isArray(product.gallery) || product.gallery.length < 1) throw new Error(`Gallery must contain at least one view: ${product.model}`);
    for (const view of product.gallery) {
      if (!view.src || !view.alt || !view.label || !exists(view.src)) throw new Error(`Invalid gallery view for ${product.model}: ${view.src}`);
    }
  }
}
pass('catalogue has five unique products, valid prices, alt text, images and gallery assets');

const html = read('index.html');
for (const match of html.matchAll(/(?:src|href)="(css\/[^"]+|js\/[^"]+)"/g)) {
  if (!exists(match[1])) throw new Error(`Missing local page resource: ${match[1]}`);
}
pass('all local stylesheet and script references resolve');

for (const file of ['js/products.js', 'js/app.js']) {
  execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'pipe' });
}
pass('product and application JavaScript pass Node syntax checks');

const css = read('css/styles.css');
const openBraces = (css.match(/{/g) || []).length;
const closeBraces = (css.match(/}/g) || []).length;
if (openBraces !== closeBraces) throw new Error('CSS block braces are unbalanced.');
for (const width of ['340px', '430px', '680px', '900px']) {
  if (!css.includes(width)) throw new Error(`Expected responsive breakpoint ${width} not found.`);
}
pass('CSS blocks are balanced and responsive breakpoints exist');

const app = read('js/app.js');
for (const required of ['renderHome', 'renderDetail', 'renderCart', 'renderCheckout', 'renderThankYou', 'productGalleryMarkup', 'selectGalleryImage', 'addToCart', 'adjustQty', 'removeFromCart']) {
  if (!app.includes(`function ${required}`)) throw new Error(`Required interaction function missing: ${required}`);
}
pass('home, detail, gallery selection, cart, checkout and confirmation flows are implemented');

const escapeHtmlStub = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const galleryMarkupSource = app.match(/function productGalleryMarkup\(product\) \{[\s\S]*?\n\}/)?.[0];
if (!galleryMarkupSource) throw new Error('Gallery markup function could not be located.');
const galleryMarkup = vm.runInNewContext(`(${galleryMarkupSource})`, { escapeHtml: escapeHtmlStub });

const singleView = galleryMarkup(products[0]);
if (!singleView.includes('rolex-daytona.webp')) throw new Error('Featured watch gallery does not show its photo.');
if ((singleView.match(/class="gallery-thumb"/g) || []).length !== 0) throw new Error('A single-photo gallery should not render thumbnails.');
const multiView = galleryMarkup({ ...products[0], gallery: [
  { src: 'assets/rolex-daytona.webp', alt: 'Front view', label: 'Front view', fit: 'watch' },
  { src: 'assets/rolex-datejust.webp', alt: 'Second view', label: 'Second view', fit: 'watch' }
] });
if ((multiView.match(/class="gallery-thumb"/g) || []).length !== 2) throw new Error('A gallery with several views should render one selectable thumbnail per view.');
pass('gallery shows each watch photo, and still renders selectable thumbnails when a watch has several views');

const selectGallerySource = app.match(/function selectGalleryImage\(button\) \{[\s\S]*?\n\}/)?.[0];
if (!selectGallerySource) throw new Error('Gallery selection function could not be located.');
const selectGalleryImage = vm.runInNewContext(`(${selectGallerySource})`);
const selectedThumbs = [0, 1].map(() => ({ pressed: 'false', setAttribute(name, value) { if (name === 'aria-pressed') this.pressed = value; } }));
const mainImage = { src: '', alt: '', dataset: {} };
const galleryRoot = { querySelector: () => mainImage, querySelectorAll: () => selectedThumbs };
const clickedThumb = selectedThumbs[1];
clickedThumb.dataset = { image: 'assets/rolex-datejust.webp', alt: 'Second view', fit: 'watch' };
clickedThumb.closest = () => galleryRoot;
selectGalleryImage(clickedThumb);
if (mainImage.src !== clickedThumb.dataset.image || mainImage.alt !== 'Second view' || mainImage.dataset.fit !== 'watch') throw new Error('Selecting a thumbnail did not update the main gallery image.');
if (selectedThumbs.filter(thumb => thumb.pressed === 'true').length !== 1 || clickedThumb.pressed !== 'true') throw new Error('Gallery active-thumbnail state did not update correctly.');
pass('gallery selection updates main image metadata without invoking rotation');

if (/rotateBy|rotationAngle|viewer-stage|viewer-controls|viewer-image-back/.test(app)) throw new Error('Legacy watch rotation feature is still present in application JavaScript.');
if (/viewer-stage|viewer-image-back|viewer-controls/.test(css)) throw new Error('Legacy watch rotation styles are still present in CSS.');
pass('legacy rotation behaviour and controls have been removed');
console.log(`\n${checks.length} project checks passed.`);
