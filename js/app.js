'use strict';

const PRODUCTS = window.DKNY_PRODUCTS || [];

const app = document.getElementById('app');
const cartCount = document.getElementById('cart-count');
const menuCartCount = document.getElementById('menu-cart-count');
const toast = document.getElementById('toast');
const searchToggle = document.getElementById('search-toggle');
const searchPanel = document.getElementById('search-panel');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const menuToggle = document.getElementById('menu-toggle');
const menuPanel = document.getElementById('menu-panel');
let toastTimer = null;
let cartMemory = null;
let lastOrderMemory = null;

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function safeWrite(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
function getCart() {
  const saved = cartMemory !== null ? cartMemory : safeRead('dkny-demo-cart', []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(item => PRODUCTS.some(product => product.id === item.id) && Number.isInteger(item.qty) && item.qty > 0)
    .map(item => ({ id: item.id, qty: Math.min(item.qty, 99) }));
}
function saveCart(cart) {
  const normalized = cart.map(item => ({ id: item.id, qty: item.qty }));
  const stored = safeWrite('dkny-demo-cart', normalized);
  cartMemory = stored ? null : normalized;
  updateCartCount();
  return stored;
}
function productById(id) { return PRODUCTS.find(product => product.id === id); }
function cartQty() { return getCart().reduce((sum, item) => sum + item.qty, 0); }
function money(value) { return `$${Number(value).toLocaleString('en-US')}`; }
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function updateCartCount() {
  const qty = cartQty();
  cartCount.textContent = String(qty);
  menuCartCount.textContent = `(${qty})`;
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2500);
}
function closePanels() {
  searchPanel.hidden = true;
  menuPanel.hidden = true;
  searchToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-expanded', 'false');
}
function addToCart(id, qty = 1, goToCheckout = false) {
  if (!productById(id)) return;
  const amount = Math.max(1, Math.min(99, Math.floor(Number(qty) || 1)));
  const cart = getCart();
  const line = cart.find(item => item.id === id);
  if (line) line.qty = Math.min(99, line.qty + amount);
  else cart.push({ id, qty: amount });
  const persisted = saveCart(cart);
  if (goToCheckout) location.hash = '#checkout';
  else showToast(persisted ? 'Added to cart' : 'Added for this session only. Browser storage is unavailable.');
}
function adjustQty(id, delta) {
  const cart = getCart();
  const line = cart.find(item => item.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) {
    saveCart(cart.filter(item => item.id !== id));
  } else {
    line.qty = Math.min(99, line.qty);
    saveCart(cart);
  }
  renderRoute();
}
function removeFromCart(id) {
  saveCart(getCart().filter(item => item.id !== id));
  renderRoute();
  showToast('Item removed from cart');
}
function cartSubtotal() {
  return getCart().reduce((sum, item) => sum + productById(item.id).price * item.qty, 0);
}
function imageMarkup(product, className = '', extra = '') {
  return `<img class="${className}" src="${product.image}" alt="${escapeHtml(product.alt)}" ${extra}>`;
}
function productGalleryMarkup(product) {
  const views = Array.isArray(product.gallery) && product.gallery.length
    ? product.gallery
    : [{ src: product.image, alt: product.alt, label: 'Product view', fit: 'watch' }];
  const first = views[0];
  const thumbnails = views.length > 1 ? `
    <div class="gallery-thumbnails" role="group" aria-label="More product views">
      ${views.map((view, index) => `
        <button class="gallery-thumb" type="button" data-action="gallery-select"
          data-image="${escapeHtml(view.src)}" data-alt="${escapeHtml(view.alt)}" data-fit="${escapeHtml(view.fit || 'watch')}"
          aria-label="Show ${escapeHtml(view.label)}" aria-pressed="${index === 0 ? 'true' : 'false'}">
          <img src="${escapeHtml(view.src)}" alt="" loading="lazy" decoding="async">
        </button>`).join('')}
    </div>` : '';
  return `
    <div class="product-gallery" data-product-gallery="${escapeHtml(product.id)}">
      <div class="gallery-stage">
        <img class="gallery-main-image" src="${escapeHtml(first.src)}" alt="${escapeHtml(first.alt)}"
          data-fit="${escapeHtml(first.fit || 'watch')}" fetchpriority="high" decoding="async">
      </div>
      ${thumbnails}
    </div>`;
}
function productCard(product) {
  return `
    <article class="product-card">
      <button class="card-image-button" type="button" data-action="details" data-id="${product.id}" aria-label="View ${escapeHtml(product.model)} details">
        ${imageMarkup(product, '', 'loading="lazy" decoding="async"')}
      </button>
      <div class="card-copy">
        <span class="card-brand">DKNY</span>
        <span class="card-model">${product.model}</span>
        <div class="card-price"><strong>${money(product.price)}</strong><del>${money(product.original)}</del></div>
        <button class="secondary-button card-detail" type="button" data-action="details" data-id="${product.id}">VIEW DETAILS</button>
      </div>
    </article>`;
}
function specIcon(kind) {
  const icons = {
    size: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 3h10v5l3 4v8l-3 4v5H11v-5l-3-4v-8l3-4z"/><circle cx="16" cy="16" r="5"/><path d="M13 16h6"/></svg>',
    case: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 27 8v8c0 7-5 11-11 14C10 27 5 23 5 16V8z"/><path d="m11 17 3 3 7-8"/></svg>',
    water: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C13 9 7 14 7 20a9 9 0 0 0 18 0c0-6-6-11-9-17z"/><path d="M12 21a4 4 0 0 0 4 4"/></svg>',
    strap: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="10" y="3" width="12" height="26" rx="3"/><path d="M10 9h12M10 23h12M16 13v6"/><circle cx="16" cy="7" r="1"/><circle cx="16" cy="25" r="1"/></svg>'
  };
  return icons[kind];
}
function renderHome() {
  const hero = PRODUCTS[0];
  app.innerHTML = `
    <div class="page-shell">
      <section class="product-hero" aria-labelledby="hero-title">
        <div class="viewer-wrap">
          ${productGalleryMarkup(hero)}
        </div>
        <div class="product-heading">
          <h1 id="hero-title">${hero.name}</h1>
          <p class="model-number">${hero.model}</p>
          <div class="price-row">
            <span class="price-current">${money(hero.price)}</span>
            <span class="price-old">${money(hero.original)}</span>
            <span class="discount-chip">35% OFF</span>
          </div>
          <button class="primary-button hero-cta" type="button" data-action="add" data-id="${hero.id}">ADD TO CART</button>
        </div>
        <div class="spec-grid" aria-label="Featured watch specifications">
          <div class="spec-item"><span class="spec-icon">${specIcon('size')}</span><strong>41 × 51 mm<br>Case</strong></div>
          <div class="spec-item"><span class="spec-icon">${specIcon('case')}</span><strong>Stainless-Steel<br>Case</strong></div>
          <div class="spec-item"><span class="spec-icon">${specIcon('water')}</span><strong>5 ATM<br>Water Resistance</strong></div>
          <div class="spec-item"><span class="spec-icon">${specIcon('strap')}</span><strong>Red Silicone<br>Strap</strong></div>
        </div>
      </section>
      <section id="collection" class="collection-section" aria-labelledby="collection-title">
        <h2 class="section-title" id="collection-title">YOU MAY ALSO LIKE</h2>
        <div class="product-grid">${PRODUCTS.slice(1).map(productCard).join('')}</div>
      </section>
    </div>`;
}
function renderDetail(id) {
  const product = productById(id);
  if (!product) { app.innerHTML = '<div class="page-shell content-page"><div class="empty-state"><h1>Watch not found</h1><p>This product is not available in the current collection.</p><a class="primary-button" href="#home">BACK TO COLLECTION</a></div></div>'; return; }
  const features = [
    ['Model', product.model], ['Case size', product.caseSize], ['Case material', product.caseMaterial], ['Water resistance', product.water], ['Strap / bracelet', product.strap]
  ];
  app.innerHTML = `
    <div class="page-shell">
      <p class="breadcrumb"><a href="#home">Home</a> / <a href="#collection" data-scroll-collection>Collection</a> / ${product.model}</p>
      <section class="detail-layout" aria-labelledby="detail-title">
        <div class="detail-visual">${productGalleryMarkup(product)}</div>
        <div class="detail-copy">
          <h1 id="detail-title">${product.name}</h1>
          <p class="product-model-label">${product.model}</p>
          <div class="price-row"><span class="price-current">${money(product.price)}</span><span class="price-old">${money(product.original)}</span></div>
          <div class="button-stack">
            <button class="primary-button" type="button" data-action="buy-now" data-id="${product.id}">BUY NOW</button>
            <button class="secondary-button" type="button" data-action="add" data-id="${product.id}">ADD TO CART</button>
          </div>
          <p class="detail-description">${product.description}</p>
          <ul class="details-list">${features.map(([label, value]) => `<li><span>${label}</span><span>${escapeHtml(value)}</span></li>`).join('')}</ul>
        </div>
      </section>
      <section class="detail-recommendations" aria-labelledby="more-watches-title">
        <h2 class="section-title" id="more-watches-title">DISCOVER MORE WATCHES</h2>
        <div class="product-grid">${PRODUCTS.filter(item => item.id !== product.id).map(productCard).join('')}</div>
      </section>
    </div>`;
}
function renderCart() {
  const cart = getCart();
  if (!cart.length) {
    app.innerHTML = `<div class="page-shell content-page"><section class="empty-state"><h1 class="page-title">YOUR SHOPPING CART</h1><p>Your cart is currently empty.</p><a class="primary-button" href="#home">EXPLORE WATCHES</a></section></div>`;
    return;
  }
  const rows = cart.map(item => {
    const product = productById(item.id);
    return `<article class="cart-item">
      ${imageMarkup(product, 'cart-item-image')}
      <div class="cart-item-info">
        <h2>${product.name}</h2><p>${product.model}</p><span class="cart-line-price">${money(product.price)} each</span>
        <div class="qty-control" role="group" aria-label="Quantity for ${product.model}">
          <button type="button" data-action="qty" data-id="${product.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
          <output aria-label="Quantity">${item.qty}</output>
          <button type="button" data-action="qty" data-id="${product.id}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-button" type="button" data-action="remove" data-id="${product.id}">Remove</button>
      </div>
      <div class="cart-item-total">${money(product.price * item.qty)}</div>
    </article>`;
  }).join('');
  app.innerHTML = `
    <div class="page-shell content-page">
      <h1 class="page-title">YOUR SHOPPING CART</h1>
      <div class="cart-list">${rows}</div>
      <aside class="cart-summary" aria-label="Cart summary">
        <p class="summary-row"><span>Subtotal</span><strong>${money(cartSubtotal())}</strong></p>
        <p class="summary-row"><span>Shipping</span><span>Calculated separately</span></p>
        <p class="summary-row total"><span>Total</span><strong>${money(cartSubtotal())}</strong></p>
        <button class="primary-button" type="button" data-action="checkout">PROCEED TO CHECKOUT</button>
      </aside>
    </div>`;
}
function renderCheckout() {
  const cart = getCart();
  if (!cart.length) { location.hash = '#cart'; return; }
  const summary = cart.map(item => {
    const product = productById(item.id);
    return `<p class="checkout-mini-row"><span>${escapeHtml(product.model)} × ${item.qty}</span><strong>${money(product.price * item.qty)}</strong></p>`;
  }).join('');
  app.innerHTML = `
    <div class="page-shell content-page">
      <p class="breadcrumb"><a href="#cart">Shopping cart</a> / Checkout</p>
      <h1 class="page-title">CHECKOUT</h1>
      <div class="checkout-layout">
        <form class="checkout-form" id="checkout-form" novalidate>
          <div class="form-field"><label for="first-name">First name</label><input id="first-name" name="firstName" autocomplete="given-name" maxlength="60" required aria-describedby="first-name-error" placeholder="Enter your first name"><span class="form-error" id="first-name-error"></span></div>
          <div class="form-field"><label for="last-name">Last name</label><input id="last-name" name="lastName" autocomplete="family-name" maxlength="60" required aria-describedby="last-name-error" placeholder="Enter your last name"><span class="form-error" id="last-name-error"></span></div>
          <div class="form-field"><label for="phone">Phone number</label><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required aria-describedby="phone-error" placeholder="e.g. +961 70 123 456"><span class="form-error" id="phone-error"></span></div>
          <button class="primary-button" type="submit">PLACE ORDER</button>
        </form>
        <aside class="checkout-summary" aria-label="Order summary">
          <h2>ORDER SUMMARY</h2>
          ${summary}
          <p class="summary-row total"><span>Total</span><strong>${money(cartSubtotal())}</strong></p>
          <p class="checkout-note">This demo records the order details only in this browser. No payment is collected and no order is sent to a retailer.</p>
        </aside>
      </div>
    </div>`;
}
const NAME_BLOCKED_CHARACTERS = '0123456789!@#$%^&*()_+=[]{};:"<>?/|~`,';
const NAME_SEPARATORS = " .'-";
// Accepts names in any language (Latin, Arabic, accented letters, etc.).
// Rejects digits and symbols, and rejects empty or over-long input.
function isValidName(value) {
  const name = String(value).trim();
  if (!name || name.length > 60) return false;
  for (const character of name) {
    if (NAME_BLOCKED_CHARACTERS.indexOf(character) !== -1) return false;
  }
  return name.split('').some(character => NAME_SEPARATORS.indexOf(character) === -1);
}
function renderThankYou() {
  const order = lastOrderMemory || safeRead('dkny-demo-last-order', null);
  if (!order || !order.reference) {
    app.innerHTML = `<div class="page-shell"><section class="thankyou"><h1>No recent order</h1><p>There is no saved order confirmation on this device.</p><a class="primary-button" href="#home">BACK TO COLLECTION</a></section></div>`;
    return;
  }
  app.innerHTML = `
    <div class="page-shell">
      <section class="thankyou" aria-labelledby="thanks-title">
        <div class="success-mark" aria-hidden="true">✓</div>
        <h1 id="thanks-title">Thank You for Your Order!</h1>
        <p>Dear ${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)},</p>
        <p>Your order summary has been saved on this device. Thank you for choosing the DKNY men's watch collection.</p>
        <div class="order-reference"><span>Order reference</span><br><strong>${escapeHtml(order.reference)}</strong><br><strong>${money(order.total)}</strong></div>
        <p class="demo-order-note">Demo confirmation only: no payment was processed and the order was not transmitted to a store.</p>
        <a class="primary-button" href="#home">CONTINUE SHOPPING</a>
      </section>
    </div>`;
}
function renderRoute() {
  closePanels();
  const route = location.hash.replace(/^#/, '') || 'home';
  if (route === 'home' || route.startsWith('home#')) renderHome();
  else if (route === 'collection') {
    renderHome();
    requestAnimationFrame(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  }
  else if (route.startsWith('product/')) renderDetail(route.split('/')[1]);
  else if (route === 'cart') renderCart();
  else if (route === 'checkout') renderCheckout();
  else if (route === 'thank-you') renderThankYou();
  else { location.hash = '#home'; return; }
  updateCartCount();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function selectGalleryImage(button) {
  const gallery = button.closest('[data-product-gallery]');
  const mainImage = gallery?.querySelector('.gallery-main-image');
  if (!gallery || !mainImage) return;
  mainImage.src = button.dataset.image;
  mainImage.alt = button.dataset.alt || 'Product view';
  mainImage.dataset.fit = button.dataset.fit || 'watch';
  gallery.querySelectorAll('.gallery-thumb').forEach(thumb => {
    thumb.setAttribute('aria-pressed', String(thumb === button));
  });
}

function renderSearchResults(query) {
  const needle = query.trim().toLowerCase();
  const matches = needle ? PRODUCTS.filter(product => `${product.model} ${product.name} ${product.price}`.toLowerCase().includes(needle)) : PRODUCTS;
  searchResults.innerHTML = matches.length ? matches.map(product => `
    <a class="search-result" href="#product/${product.id}">
      ${imageMarkup(product)}<span><strong>${product.name}</strong><small>${product.model} · ${money(product.price)}</small></span>
    </a>`).join('') : '<p class="search-empty">No watches found. Try a model number.</p>';
}

searchToggle.addEventListener('click', () => {
  const willOpen = searchPanel.hidden;
  closePanels();
  searchPanel.hidden = !willOpen;
  searchToggle.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) { renderSearchResults(searchInput.value); searchInput.focus(); }
});
menuToggle.addEventListener('click', () => {
  const willOpen = menuPanel.hidden;
  closePanels();
  menuPanel.hidden = !willOpen;
  menuToggle.setAttribute('aria-expanded', String(willOpen));
});
searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header') && !event.target.closest('.header-panel')) closePanels();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closePanels();
});

app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'details') location.hash = `#product/${id}`;
  else if (action === 'gallery-select') selectGalleryImage(button);
  else if (action === 'add') addToCart(id);
  else if (action === 'buy-now') addToCart(id, 1, true);
  else if (action === 'qty') adjustQty(id, Number(button.dataset.delta));
  else if (action === 'remove') removeFromCart(id);
  else if (action === 'checkout') location.hash = '#checkout';
});
app.addEventListener('submit', event => {
  if (event.target.id !== 'checkout-form') return;
  event.preventDefault();
  const first = document.getElementById('first-name');
  const last = document.getElementById('last-name');
  const phone = document.getElementById('phone');
  const errors = {
    first: document.getElementById('first-name-error'),
    last: document.getElementById('last-name-error'),
    phone: document.getElementById('phone-error')
  };
  Object.values(errors).forEach(element => element.textContent = '');
  [first, last, phone].forEach(input => input.removeAttribute('aria-invalid'));
  const phonePattern = /^\+?[0-9][0-9\s().-]{5,22}$/;
  let valid = true;
  if (!isValidName(first.value)) { errors.first.textContent = 'Please enter a valid first name.'; first.setAttribute('aria-invalid', 'true'); valid = false; }
  if (!isValidName(last.value)) { errors.last.textContent = 'Please enter a valid last name.'; last.setAttribute('aria-invalid', 'true'); valid = false; }
  const phoneDigits = phone.value.replace(/\D/g, '').length;
  if (!phonePattern.test(phone.value.trim()) || phoneDigits < 7 || phoneDigits > 15) { errors.phone.textContent = 'Please enter a valid phone number (7–15 digits).'; phone.setAttribute('aria-invalid', 'true'); valid = false; }
  if (!valid) {
    const firstInvalid = [first, last, phone].find(input => !input.checkValidity() || input.parentElement.querySelector('.form-error').textContent);
    firstInvalid?.focus();
    return;
  }
  const order = {
    firstName: first.value.trim(), lastName: last.value.trim(), phone: phone.value.trim(),
    reference: `DK-${Date.now().toString(36).toUpperCase()}`, total: cartSubtotal(),
    items: getCart(), createdAt: new Date().toISOString()
  };
  const stored = safeWrite('dkny-demo-last-order', order);
  lastOrderMemory = stored ? null : order;
  saveCart([]);
  location.hash = '#thank-you';
});

document.addEventListener('click', event => {
  const scrollLink = event.target.closest('[data-scroll-collection]');
  if (!scrollLink) return;
  event.preventDefault();
  if (location.hash === '#collection') {
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    location.hash = '#collection';
  }
});
document.getElementById('back-to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('hashchange', renderRoute);
updateCartCount();
renderRoute();
