<template>
  <div class="shop">
    <a class="skip" href="#main-content" @click.prevent="focusMain">Skip to content</a>
    <div class="utility-bar">
      <div class="shell utility-content">
        <span>BEST BUY <span class="utility-divider">/</span> ELECTRONICS PROTOTYPE</span>
        <span>Guest shopping · CAD</span>
      </div>
    </div>

    <header class="header">
      <div class="shell masthead">
        <a class="brand" href="#/" aria-label="Best Buy home">
          <span class="wordmark">Best <span>Buy</span><i></i></span>
          <span class="brand-caption">ELECTRONICS</span>
        </a>
        <form class="search" role="search" @submit.prevent="searchCatalogue">
          <label class="sr-only" for="query">Search products</label>
          <input id="query" v-model.trim="searchDraft" type="search" placeholder="Search laptops, phones, audio…">
          <button type="submit" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          </button>
        </form>
        <a class="cart-link" href="#/checkout" :aria-current="page === 'checkout' ? 'page' : null">
          <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4h3l3 13h11l3-10H7"/><circle cx="10" cy="21" r="1.5"/><circle cx="20" cy="21" r="1.5"/></svg>
          <span><strong>My cart</strong><small>{{ cartCount }} {{ cartCount === 1 ? 'item' : 'items' }}</small></span>
          <span class="cart-count">{{ cartCount }}</span>
        </a>
      </div>
      <nav class="department-bar" aria-label="Main categories">
        <div class="shell departments">
          <a href="#/" class="department" :class="{selected:page === 'catalogue' && !category}" :aria-current="page === 'catalogue' && !category ? 'page' : null">All products</a>
          <a v-for="c in roots" :key="c.id" :href="categoryHref(c.id)" class="department" :class="{selected:page === 'catalogue' && category === c.id}" :aria-current="page === 'catalogue' && category === c.id ? 'page' : null">{{ c.name }}</a>
          <a class="checkout-nav" href="#/checkout">Checkout <span aria-hidden="true">→</span></a>
        </div>
      </nav>
    </header>

    <main id="main-content" ref="main" class="shell main" tabindex="-1">
      <div class="breadcrumb" aria-label="Breadcrumb">
        <a href="#/">Home</a>
        <span aria-hidden="true">/</span>
        <span v-if="page === 'checkout'">Checkout</span>
        <template v-else>
          <a v-if="currentCategory && subcategory" :href="categoryHref(category)">{{ currentCategory.name }}</a>
          <span v-else>{{ currentCategory ? currentCategory.name : 'All products' }}</span>
          <template v-if="currentSubcategory"><span aria-hidden="true">/</span><span>{{ currentSubcategory.name }}</span></template>
        </template>
      </div>

      <div v-if="error" class="notice notice-error" role="alert">{{ error }}</div>
      <div v-if="message" class="notice notice-success" role="status">{{ message }}</div>
      <div v-if="retryId" class="notice notice-warning" role="status">
        An order submission is unresolved. Your cart is locked to prevent duplicate orders.
        <a href="#/checkout">Return to checkout</a> and retry the same order reference.
      </div>

      <div v-if="loading" class="empty" role="status">Loading your catalogue…</div>
      <div v-else-if="!catalogueReady" class="empty">
        <h2>Catalogue unavailable</h2>
        <p>We couldn't load your products. Please try again.</p>
        <button class="button primary" @click="loadCatalogue">Try again</button>
      </div>

      <template v-else-if="page === 'catalogue'">
        <section class="hero" :class="{'category-hero':category}" aria-labelledby="page-title">
          <div class="hero-copy">
            <span class="eyebrow"><i></i> THE ELECTRONICS EDIT</span>
            <h1 id="page-title">{{ currentCategory ? currentCategory.name : 'Technology for every day.' }}</h1>
            <p>{{ currentCategory ? categoryDescription : 'Discover computers, mobile essentials and exceptional audio. Browse the entire collection in one place.' }}</p>
            <a v-if="!category" href="#/" class="hero-link" @click.prevent="scrollToCatalogue">Explore the catalogue <span aria-hidden="true">↓</span></a>
          </div>
          <div class="hero-art" aria-hidden="true">
            <svg viewBox="0 0 420 230" fill="none">
              <circle cx="255" cy="112" r="101" stroke="#bca277" stroke-opacity=".35"/>
              <circle cx="255" cy="112" r="83" stroke="#bca277" stroke-opacity=".18"/>
              <path d="M33 199h353" stroke="#bca277" stroke-opacity=".55"/>
              <rect x="95" y="46" width="173" height="121" rx="9" fill="#142e23" stroke="#dfc896" stroke-width="2"/>
              <rect x="105" y="56" width="153" height="100" rx="3" fill="#42604c" stroke="#9eae96"/>
              <path d="M106 128 156 82l31 29 27-22 43 36v30H106Z" fill="#83917b"/>
              <path d="M79 169h204l-11 13H90Z" fill="#c5b084"/>
              <rect x="281" y="87" width="59" height="104" rx="9" fill="#152f24" stroke="#dfc896" stroke-width="2"/>
              <rect x="287" y="94" width="47" height="86" rx="5" fill="#62806a"/>
              <path d="M289 153 309 131l23 19v28h-43Z" fill="#a8b39d"/>
              <path d="M302 99h17" stroke="#e6d6b7" stroke-width="2" stroke-linecap="round"/>
              <path d="M340 119v-14a28 28 0 0 1 56 0v14" stroke="#dbca9e" stroke-width="5" stroke-linecap="round"/>
              <rect x="335" y="115" width="15" height="32" rx="5" fill="#c7ae76"/>
              <rect x="386" y="115" width="15" height="32" rx="5" fill="#c7ae76"/>
              <circle cx="61" cy="77" r="4" fill="#c7ae76"/>
              <path d="M58 35h20m-10-10v20M365 48h14m-7-7v14" stroke="#d9bf85" stroke-width="1.5"/>
            </svg>
          </div>
        </section>

        <section v-if="!category && roots.length" class="shop-by" aria-labelledby="departments-title">
          <div class="section-heading"><h2 id="departments-title">Shop by department</h2><span>Find your next essential</span></div>
          <div class="department-tiles">
            <a v-for="c in roots" :key="c.id" :href="categoryHref(c.id)" class="department-tile">
              <span class="tile-icon" aria-hidden="true">
                <svg v-if="c.id === 1" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="8" width="36" height="25" rx="3"/><path d="M24 33v8m-12 0h24M10 12h28v17H10z"/></svg>
                <svg v-else-if="c.id === 5" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="12" y="4" width="24" height="40" rx="4"/><path d="M20 9h8M21 39h6"/></svg>
                <svg v-else viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 26v-4a17 17 0 0 1 34 0v4"/><rect x="6" y="24" width="9" height="16" rx="3"/><rect x="33" y="24" width="9" height="16" rx="3"/></svg>
              </span>
              <span><strong>{{ c.name }}</strong><small>{{ countCategory(c.id) }} products</small></span>
              <span class="tile-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section id="catalogue" ref="catalogue" class="catalogue-section" aria-labelledby="catalogue-title">
          <aside class="filters" aria-label="Catalogue filters">
            <div class="filter-heading"><h2>Shop by</h2><a href="#/" @click="resetFilters">Reset</a></div>
            <div class="filter-group">
              <h3>Department</h3>
              <a href="#/" :class="{active:!category}" @click="resetFilters">All products <small>{{ activeProducts.length }}</small></a>
              <a v-for="c in roots" :key="c.id" :href="categoryHref(c.id)" :class="{active:category === c.id}">{{ c.name }} <small>{{ countCategory(c.id) }}</small></a>
            </div>
            <div class="filter-group" v-if="children.length">
              <h3>Subcategory</h3>
              <label class="filter-option"><input type="radio" name="subcategories" :checked="!subcategory" @change="setSubcategory(0)"> All subcategories</label>
              <label v-for="c in children" :key="c.id" class="filter-option" :class="{chosen:subcategory === c.id}">
                <input type="radio" name="subcategories" :checked="subcategory === c.id" @change="setSubcategory(c.id)">
                <span>{{ c.name }}</span><small>{{ countSubcategory(c.id) }}</small>
              </label>
            </div>
            <div class="filter-group">
              <h3>Availability</h3>
              <label class="filter-option"><input v-model="inStockOnly" type="checkbox"> In stock only</label>
            </div>
          </aside>

          <div class="results">
            <div class="results-heading">
              <div>
                <div class="eyebrow dark">THE CATALOGUE</div>
                <h2 id="catalogue-title">{{ currentSubcategory ? currentSubcategory.name : currentCategory ? currentCategory.name : 'All products' }}</h2>
                <p>{{ visible.length }} {{ visible.length === 1 ? 'product' : 'products' }}<template v-if="searchQuery"> matching “{{ searchQuery }}”</template></p>
              </div>
              <label class="sort-label">Sort by
                <select v-model="sort">
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </label>
            </div>
            <div v-if="category && children.length" class="subcategory-tabs" aria-label="Subcategory shortcuts">
              <a :href="categoryHref(category)" :class="{active:!subcategory}">All {{ currentCategory ? currentCategory.name : 'products' }}</a>
              <a v-for="c in children" :key="c.id" :href="categoryHref(category,c.id)" :class="{active:subcategory === c.id}">{{ c.name }}</a>
            </div>
            <div v-if="!visible.length" class="empty">
              <h3>No matching products</h3><p>Try another category or clear your search and filters.</p>
              <button class="button secondary" @click="resetFilters">Clear filters</button>
            </div>
            <div v-else class="product-grid">
              <article v-for="p in visible" :key="p.id" class="product-card">
                <div class="product-media">
                  <img v-if="imageFor(p) !== '/placeholder.png' && !failedImages[p.id]" :src="imageFor(p)" :alt="p.name" @error="markImageFailed(p.id)">
                  <div v-else class="image-placeholder" aria-hidden="true">
                    <svg v-if="p.category_id === 1" viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="10" y="6" width="60" height="41" rx="4"/><rect x="15" y="11" width="50" height="31" rx="2"/><path d="M4 51h72l-5 6H9z"/></svg>
                    <svg v-else-if="p.category_id === 5" viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="23" y="4" width="34" height="56" rx="6"/><rect x="27" y="9" width="26" height="44" rx="2"/><path d="M35 7h10m-10 49h10"/></svg>
                    <svg v-else viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M15 36v-9a25 25 0 0 1 50 0v9"/><rect x="11" y="31" width="14" height="26" rx="5"/><rect x="55" y="31" width="14" height="26" rx="5"/></svg>
                    <span>Image coming soon</span>
                  </div>
                  <span class="product-tag">{{ categoryName(p.sub_category_id) || categoryName(p.category_id) }}</span>
                </div>
                <div class="product-body">
                  <span class="product-brand">{{ p.brand }}</span>
                  <h3>{{ p.name }}</h3>
                  <p class="product-detail">{{ p.description }}</p>
                  <span class="sku">SKU: {{ p.sku }}</span>
                  <div class="product-price">{{ money(p.price_cents) }}</div>
                  <div class="availability" :class="{out:p.stock_quantity <= 0}"><i></i>{{ p.stock_quantity > 0 ? 'In stock · ' + p.stock_quantity + ' available' : 'Out of stock' }}</div>
                  <button class="button primary add-button" :disabled="!canAdd(p)" @click="add(p)">
                    {{ p.stock_quantity <= 0 ? 'Out of stock' : retryId ? 'Cart locked' : !canAdd(p) ? 'Cart limit reached' : 'Add to cart' }}
                    <span v-if="canAdd(p)" aria-hidden="true">+</span>
                  </button>
                  <small v-if="cart[p.id]" class="in-cart">{{ cart[p.id] }} in your cart</small>
                </div>
              </article>
            </div>
          </div>
        </section>
      </template>

      <template v-else>
        <div class="checkout-heading">
          <div><div class="eyebrow dark">REVIEW & SUBMIT</div><h1>Checkout</h1><p>Review your items before submitting your guest order.</p></div>
          <a class="text-link" href="#/">← Continue shopping</a>
        </div>
        <section v-if="submittedOrder" class="success-panel" aria-labelledby="success-title">
          <div class="success-icon" aria-hidden="true">✓</div>
          <h2 id="success-title">Order submitted</h2>
          <p>Your order has been accepted for processing by the store.</p>
          <p class="reference">Order reference: <strong>{{ submittedOrder }}</strong></p>
          <a class="button primary" href="#/">Continue shopping</a>
        </section>
        <section v-else-if="!cartCount && !retryId" class="empty">
          <h2>Your cart is empty</h2><p>Find something you like in our catalogue.</p><a class="button primary" href="#/">Browse products</a>
        </section>
        <div v-else class="checkout-layout">
          <section class="cart-panel" aria-labelledby="cart-title">
            <div class="panel-heading"><h2 id="cart-title">Your items</h2><span>{{ cartCount }} {{ cartCount === 1 ? 'item' : 'items' }}</span></div>
            <article v-for="line in lines" :key="line.product.id" class="cart-row">
              <div class="cart-image">
                <img v-if="imageFor(line.product) !== '/placeholder.png' && !failedImages[line.product.id]" :src="imageFor(line.product)" alt="" @error="markImageFailed(line.product.id)">
                <span v-else aria-hidden="true">{{ categoryName(line.product.sub_category_id) || 'Electronics' }}</span>
              </div>
              <div class="cart-description"><span class="product-brand">{{ line.product.brand }}</span><h3>{{ line.product.name }}</h3><p>{{ money(line.product.price_cents) }} each</p><button class="remove-link" :disabled="busy || !!retryId" @click="removeAll(line.product.id)">Remove</button></div>
              <div class="quantity" :aria-label="'Quantity for ' + line.product.name">
                <button :disabled="busy || !!retryId" @click="remove(line.product.id)" :aria-label="'Remove one ' + line.product.name">−</button>
                <span>{{ line.quantity }}</span>
                <button :disabled="!canAdd(line.product)" @click="add(line.product)" :aria-label="'Add one ' + line.product.name">+</button>
              </div>
              <strong class="line-price">{{ money(line.product.price_cents * line.quantity) }}</strong>
            </article>
            <div v-for="id in missingIds" :key="id" class="missing-item">
              Product {{ id }} is no longer available in the catalogue.
              <button class="remove-link" :disabled="busy || !!retryId" @click="removeAll(id)">Remove</button>
            </div>
            <div class="cart-note">Guest order · No payment or delivery information is collected in this prototype.</div>
          </section>
          <aside class="summary" aria-labelledby="summary-title">
            <h2 id="summary-title">Order summary</h2>
            <div class="summary-row"><span>Items ({{ cartCount }})</span><strong>{{ money(total) }}</strong></div>
            <div class="summary-row"><span>Tax & delivery</span><span>Not included</span></div>
            <div class="total-row"><span>Subtotal (CAD)</span><strong>{{ money(total) }}</strong></div>
            <p>Prices and inventory are validated by the order service when your order is submitted.</p>
            <p v-if="retryId" class="reference">Retry reference: {{ retryId }}</p>
            <button class="button primary place-order" :disabled="busy || (!retryId && (!lines.length || missingIds.length > 0 || invalidCart))" @click="checkout">{{ busy ? 'Submitting…' : retryId ? 'Retry order' : 'Place order' }} <span aria-hidden="true">→</span></button>
            <p v-if="invalidCart && !retryId" class="validation-note">Adjust your quantities or remove unavailable products before continuing.</p>
          </aside>
        </div>
      </template>
    </main>
    <footer class="footer">
      <div class="shell footer-inner"><div><strong>Best Buy <span>Electronics</span></strong><p>CST8915 · Student retail prototype</p></div><a href="#/">Browse all products</a><span>All prices in CAD</span></div>
    </footer>
  </div>
</template>

<script>
const money = n => new Intl.NumberFormat('en-CA', { style:'currency', currency:'CAD' }).format(n / 100);
const CART_KEY = 'bestbuy-cart';
const PENDING_KEY = 'pending-checkout';

function makeId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // randomUUID requires a secure context; getRandomValues also works on an HTTP AKS IP.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function cleanCart(input) {
  const result = {};
  if (input && typeof input === 'object') {
    for (const [id, quantity] of Object.entries(input)) {
      if (/^[1-9]\d*$/.test(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 20) result[id] = quantity;
    }
  }
  return result;
}
export default {
  name: 'App',
  data() {
    return {
      products: [], categories: [], page: 'catalogue', category: 0, subcategory: 0,
      searchDraft: '', searchQuery: '', sort: 'default', inStockOnly: false,
      cart: {}, customerId: '', retryId: '', pendingItems: null, submittedOrder: '',
      busy: false, loading: false, catalogueReady: false, error: '', message: '', failedImages: {}
    };
  },
  computed: {
    roots() { return this.categories.filter(c => c.parent_category_id == null && c.is_active !== false); },
    children() {
      return this.categories.filter(c => c.parent_category_id != null && c.is_active !== false &&
        (!this.category || c.parent_category_id === this.category));
    },
    currentCategory() { return this.roots.find(c => c.id === this.category); },
    currentSubcategory() { return this.children.find(c => c.id === this.subcategory); },
    categoryDescription() {
      return ({1:'Power your work and play with laptops, desktops and monitors.',
        5:'Stay connected with smartphones, chargers and protective cases.',
        9:'Listen your way with headphones, speakers and earbuds.'})[this.category] || 'Explore the products in this department.';
    },
    activeProducts() { return this.products.filter(p => p.is_active === true); },
    visible() {
      const term = this.searchQuery.toLowerCase();
      const result = this.activeProducts.filter(p =>
        (!this.category || p.category_id === this.category) &&
        (!this.subcategory || p.sub_category_id === this.subcategory) &&
        (!this.inStockOnly || p.stock_quantity > 0) &&
        (!term || [p.name,p.brand,p.sku,p.description].some(v => String(v || '').toLowerCase().includes(term))));
      if (this.sort === 'price-asc') result.sort((a,b) => a.price_cents - b.price_cents);
      if (this.sort === 'price-desc') result.sort((a,b) => b.price_cents - a.price_cents);
      if (this.sort === 'name') result.sort((a,b) => a.name.localeCompare(b.name));
      return result;
    },
    lines() { return this.products.filter(p => this.cart[p.id] > 0).map(product => ({ product, quantity:this.cart[product.id] })); },
    total() { return this.lines.reduce((sum,l) => sum + l.product.price_cents*l.quantity,0); },
    cartCount() { return Object.values(this.cart).reduce((sum,n) => sum+n,0); },
    missingIds() { return Object.keys(this.cart).filter(id => !this.products.some(p => String(p.id) === id)); },
    invalidCart() { return this.lines.some(l => !l.product.is_active || l.quantity > l.product.stock_quantity || l.quantity > 20); }
  },
  async mounted() {
    this.syncRoute();
    window.addEventListener('hashchange', this.onRouteChange);
    try {
      this.customerId = sessionStorage.getItem('guest-id') || makeId();
      sessionStorage.setItem('guest-id', this.customerId);
      const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
      this.cart = cleanCart(saved ? saved.cart : JSON.parse(sessionStorage.getItem(CART_KEY) || '{}'));
      if (saved && saved.requestId) {
        this.retryId = saved.requestId;
        this.pendingItems = Array.isArray(saved.items) ? saved.items : Object.entries(this.cart).map(([id, quantity]) => ({productId:Number(id),quantity}));
      }
    } catch (e) { this.error = 'Session storage could not be loaded. ' + e.message; }
    await this.loadCatalogue();
  },
  beforeUnmount() { window.removeEventListener('hashchange', this.onRouteChange); },
  methods: {
    money,
    categoryHref(id, child = 0) {
      const base = id ? '#/category/' + id : '#/';
      return base + (child ? '?subcategory=' + child : '');
    },
    // Hash-based pages: no new Vue Router dependency or Nginx rewrite is required.
    readRoute(hash) {
      const [path, query=''] = (hash.replace(/^#/, '') || '/').split('?');
      const params = new URLSearchParams(query);
      const match = /^\/category\/([1-9]\d*)$/.exec(path);
      return {
        page: path === '/checkout' ? 'checkout' : 'catalogue',
        category: match ? Number(match[1]) : 0,
        subcategory: path === '/checkout' ? 0 : Number(params.get('subcategory')) || 0,
        searchQuery: path === '/checkout' ? '' : (params.get('q') || '')
      };
    },
    syncRoute() {
      const next = this.readRoute(window.location.hash);
      Object.assign(this, next);
      this.searchDraft = this.searchQuery;
      this.validateRoute();
      document.title = this.page === 'checkout' ? 'Checkout | Best Buy Electronics' : (this.currentCategory ? this.currentCategory.name : 'All products') + ' | Best Buy Electronics';
    },
    validateRoute() {
      if (!this.catalogueReady) return;
      if (this.category && !this.roots.some(c => c.id === this.category)) this.category = 0;
      if (this.subcategory && !this.children.some(c => c.id === this.subcategory)) this.subcategory = 0;
    },
    onRouteChange() {
      const previousPage = this.page;
      const previousCategory = this.category;
      this.syncRoute();
      if (previousPage !== this.page || previousCategory !== this.category) {
        this.inStockOnly = false;
        this.sort = 'default';
        window.scrollTo({top:0, behavior:'auto'});
        this.focusMain();
      }
    },
    focusMain() { this.$nextTick(() => this.$refs.main?.focus({preventScroll:true})); },
    scrollToCatalogue() { this.$refs.catalogue?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); },
    setSubcategory(id) {
      this.subcategory = id;
      const href = this.categoryHref(this.category,id);
      window.location.hash = href + (this.searchQuery ? (id ? '&' : '?') + 'q=' + encodeURIComponent(this.searchQuery) : '');
    },
    searchCatalogue() {
      const q = this.searchDraft.trim();
      const next = '#/' + (q ? '?q=' + encodeURIComponent(q) : '');
      window.location.hash = next;
      this.syncRoute();
    },
    resetFilters() {
      this.inStockOnly = false; this.sort = 'default'; this.searchDraft = ''; this.searchQuery = ''; this.subcategory = 0;
      window.location.hash = '#/';
      this.syncRoute();
    },
    async loadCatalogue() {
      this.loading = true; this.error = '';
      try {
        const [p,c] = await Promise.all([fetch('/api/products'),fetch('/api/categories')]);
        if (!p.ok || !c.ok) throw new Error('Could not retrieve products or categories.');
        const [products,categories] = await Promise.all([p.json(),c.json()]);
        if (!Array.isArray(products) || !Array.isArray(categories)) throw new Error('Unexpected catalogue response.');
        this.products = products; this.categories = categories; this.catalogueReady = true;
        this.syncRoute();
      } catch (e) { this.error = e.message; }
      finally { this.loading = false; }
    },
    categoryName(id) { return this.categories.find(c => c.id === id)?.name || ''; },
    countCategory(id) { return this.activeProducts.filter(p => p.category_id === id).length; },
    countSubcategory(id) { return this.activeProducts.filter(p => p.sub_category_id === id).length; },
    imageFor(p) {
      // Existing seed paths are not real images yet. Remove the startsWith check when
      // the actual product images have been placed in public/products/.
      return p.image && !p.image.startsWith('/products/') ? p.image : '/placeholder.png';
    },
    markImageFailed(id) { this.failedImages[id] = true; },
    canAdd(p) {
      return !this.busy && !this.retryId && p.is_active === true &&
        (this.cart[p.id] > 0 || Object.keys(this.cart).length < 20) &&
        (this.cart[p.id] || 0) < Math.min(20,p.stock_quantity);
    },
    saveCart() {
      try { sessionStorage.setItem(CART_KEY, JSON.stringify(this.cart)); }
      catch (e) { this.error = 'Cart could not be saved for this session.'; }
    },
    add(p) {
      if (!this.canAdd(p)) return;
      this.cart[p.id] = (this.cart[p.id] || 0) + 1;
      this.submittedOrder = ''; this.message = '';
      this.saveCart();
    },
    remove(id) {
      if (this.busy || this.retryId || !this.cart[id]) return;
      if (this.cart[id] === 1) delete this.cart[id];
      else this.cart[id]--;
      this.saveCart();
    },
    removeAll(id) {
      if (this.busy || this.retryId) return;
      delete this.cart[id];
      this.saveCart();
    },
    async checkout() {
      if (this.busy || (!this.retryId && (!this.lines.length || this.missingIds.length || this.invalidCart))) return;
      this.busy = true; this.error = ''; this.message = '';
      try {
        if (!this.customerId) {
          this.customerId = sessionStorage.getItem('guest-id') || makeId();
          sessionStorage.setItem('guest-id',this.customerId);
        }
        // Preserve the exact request and cart on ambiguous errors; retries never generate a new ID.
        this.retryId = this.retryId || makeId();
        this.pendingItems = this.pendingItems || this.lines.map(l => ({productId:l.product.id,quantity:l.quantity}));
        sessionStorage.setItem(PENDING_KEY,JSON.stringify({cart:this.cart,requestId:this.retryId,items:this.pendingItems}));
        const response = await fetch('/api/checkout', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({customerId:this.customerId,requestId:this.retryId,items:this.pendingItems})
        });
        const result = await response.json().catch(() => ({}));
        if (response.status !== 202) {
          if ([400,422].includes(response.status)) {
            this.retryId = ''; this.pendingItems = null; sessionStorage.removeItem(PENDING_KEY);
          }
          throw new Error(result.error || 'Checkout failed (' + response.status + ').');
        }
        if (!result.orderId || result.orderId !== this.retryId) throw new Error('Order confirmation was incomplete. Retry with the same reference.');
        this.submittedOrder = result.orderId;
        this.message = 'Order submitted: ' + result.orderId;
        this.retryId = ''; this.pendingItems = null; this.cart = {};
        sessionStorage.removeItem(PENDING_KEY); this.saveCart();
      } catch (e) { this.error = e.message; }
      finally { this.busy = false; }
    }
  }
};
</script>

<style>
:root {
  color-scheme: light;
  --bone: #f5f1e7;
  --paper: #fffdf8;
  --green: #203f31;
  --deep-green: #172e24;
  --green-soft: #e4ece2;
  --gold: #b59858;
  --gold-light: #e2d0a5;
  --ink: #232b25;
  --muted: #626c61;
  --line: #ded9ca;
  --white: #fff;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 15px;
  color: var(--ink);
  background: var(--bone);
}
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
button,input,select { font: inherit; }
button,a,input,select { -webkit-tap-highlight-color: transparent; }
button { cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: .58; }
a { color: inherit; text-decoration: none; }
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible { outline: 3px solid #96691b; outline-offset: 3px; }
h1,h2,h3,p { margin: 0; }
.shell { max-width: 1480px; margin: 0 auto; padding-inline: clamp(16px,3.4vw,56px); }
.shop { min-height: 100vh; display: flex; flex-direction: column; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.skip { position: fixed; z-index: 100; transform: translateY(-110%); left: 12px; top: 12px; padding: 12px 20px; background: var(--paper); border: 2px solid var(--green); }
.skip:focus { transform: translateY(0); }
.utility-bar { background: var(--deep-green); color: #ecdfbb; font-size: 10px; letter-spacing: 1.5px; font-weight: 650; }
.utility-content { display: flex; justify-content: space-between; gap: 15px; align-items: center; min-height: 32px; }
.utility-divider { color: var(--gold); padding: 0 5px; }
.header { background: var(--paper); }
.masthead { display: grid; grid-template-columns: 213px minmax(200px,1fr) auto; align-items: center; gap: 32px; min-height: 105px; }
.brand { display: inline-flex; flex-direction: column; width: fit-content; color: var(--green); }
.wordmark { font-family: Georgia, "Times New Roman", serif; font-size: 38px; font-weight: bold; line-height: 1; letter-spacing: -2.2px; position: relative; }
.wordmark span { font-weight: 400; }
.wordmark i { display: inline-block; margin-left: 6px; width: 8px; height: 8px; background: var(--gold); transform: rotate(45deg); vertical-align: 4px; }
.brand-caption { margin-top: 6px; font-size: 10px; letter-spacing: 4.5px; font-weight: 750; }
.search { display: flex; border: 1px solid #bcb9a8; border-radius: 4px; overflow: hidden; background: #faf8f2; max-width: 740px; height: 46px; width: 100%; }
.search:focus-within { box-shadow: 0 0 0 2px var(--gold); }
.search input { flex: 1; min-width: 0; border: 0; padding: 0 16px; background: transparent; color: var(--ink); }
.search input:focus { outline: none; }
.search button { border: 0; background: var(--green); color: #fff; padding: 0 18px; display: grid; place-items: center; }
.search svg { width: 22px; height: 22px; }
.cart-link { display: flex; align-items: center; gap: 12px; color: var(--green); padding: 8px 0 8px 8px; }
.cart-link svg { width: 28px; height: 28px; }
.cart-link strong,.cart-link small { display: block; }
.cart-link strong { font-size: 14px; white-space: nowrap; }
.cart-link small { color: var(--muted); font-size: 12px; }
.cart-count { min-width: 26px; height: 26px; padding: 0 6px; display: grid; place-items: center; border-radius: 50%; background: var(--gold-light); font-weight: 800; font-size: 13px; }
.department-bar { background: var(--green); color: #fff; border-bottom: 3px solid var(--gold); }
.departments { display: flex; align-items: stretch; min-height: 51px; gap: 4px; overflow-x: auto; }
.department { display: flex; align-items: center; justify-content: center; min-height: 51px; padding: 0 22px; white-space: nowrap; font-weight: 600; font-size: 14px; border-bottom: 3px solid transparent; }
.department:hover,.department.selected { background: #335644; border-bottom-color: var(--gold-light); }
.checkout-nav { margin-left: auto; padding: 0 12px; display: flex; align-items: center; gap: 9px; white-space: nowrap; color: #f1dfb5; font-size: 13px; font-weight: 650; }
.main { width: 100%; flex: 1; padding-bottom: 58px; outline: none; }
.breadcrumb { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-height: 51px; font-size: 12px; color: var(--muted); }
.breadcrumb a { text-decoration: underline; text-underline-offset: 3px; color: var(--green); }
.notice { border: 1px solid; padding: 14px 17px; border-radius: 5px; margin-bottom: 16px; line-height: 1.5; overflow-wrap: anywhere; }
.notice-error { background: #f8e7df; border-color: #c58772; color: #782d26; }
.notice-success { background: #e3eee4; border-color: #9daf95; color: #254830; }
.notice-warning { background: #f6ecd1; border-color: #c9a85c; color: #62491d; }
.notice a { text-decoration: underline; }
.hero { display: grid; grid-template-columns: 1.2fr .8fr; align-items: center; position: relative; overflow: hidden; border: 1px solid #9f8956; border-radius: 7px; background: linear-gradient(115deg,#193b2d 20%,#294b3a 65%,#344e3c); color: #fffdf5; min-height: 248px; box-shadow: 0 3px 12px #283c2412; }
.hero-copy { padding: 38px clamp(24px,4vw,58px); position: relative; z-index: 1; }
.eyebrow { display: flex; align-items: center; gap: 9px; color: #e3cf9e; font-size: 10px; letter-spacing: 2px; font-weight: 750; }
.eyebrow i { width: 20px; height: 1px; background: var(--gold-light); }
.eyebrow.dark { color: #6f592d; }
.hero h1 { font-family: Georgia, "Times New Roman", serif; font-size: clamp(32px,3.8vw,55px); font-weight: 400; line-height: 1.1; letter-spacing: -.8px; margin: 13px 0; }
.hero p { max-width: 490px; color: #e5e8dc; line-height: 1.6; font-size: 15px; }
.hero-link { display: inline-flex; align-items: center; gap: 20px; padding: 12px 20px; background: var(--gold-light); color: var(--deep-green); border: 1px solid #c9ad70; border-radius: 3px; font-weight: 720; font-size: 13px; margin-top: 22px; }
.hero-link:hover { background: #f2e4c2; }
.hero-art { width: 100%; padding: 15px 25px 15px 0; }
.hero-art svg { display: block; width: 100%; max-height: 270px; }
.category-hero { min-height: 182px; }
.category-hero .hero-art svg { max-height: 190px; }
.shop-by { margin: 35px 0 39px; }
.section-heading { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.section-heading h2 { font-family: Georgia, serif; color: var(--green); font-size: 26px; font-weight: 400; }
.section-heading > span { color: var(--muted); font-size: 13px; }
.department-tiles { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 15px; }
.department-tile { display: flex; align-items: center; gap: 16px; border: 1px solid #d7d0bd; border-bottom: 2px solid var(--gold); background: var(--paper); padding: 17px 18px; border-radius: 5px; }
.department-tile:hover { background: #faf5e3; border-color: var(--gold); }
.tile-icon { width: 58px; height: 58px; flex: 0 0 58px; display: grid; place-items: center; background: #e7ede3; border: 1px solid #c9d2c4; border-radius: 50%; color: var(--green); }
.tile-icon svg { width: 34px; height: 34px; }
.department-tile strong,.department-tile small { display: block; }
.department-tile strong { font-size: 16px; color: var(--green); }
.department-tile small { margin-top: 5px; color: var(--muted); font-size: 12px; }
.tile-arrow { margin-left: auto; color: #82682c; font-size: 20px; }
.catalogue-section { display: grid; grid-template-columns: 220px minmax(0,1fr); gap: 25px; margin-top: 32px; align-items: start; scroll-margin-top: 20px; }
.filters { background: var(--paper); border: 1px solid var(--line); border-top: 3px solid var(--gold); border-radius: 5px; }
.filter-heading { display: flex; gap: 8px; align-items: baseline; justify-content: space-between; padding: 19px 17px; }
.filter-heading h2 { font-size: 21px; font-family: Georgia,serif; font-weight: 400; color: var(--green); }
.filter-heading a { color: #6c572a; text-decoration: underline; font-size: 12px; }
.filter-group { padding: 18px 17px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 10px; }
.filter-group h3 { font-size: 13px; color: var(--green); margin-bottom: 4px; }
.filter-group > a { display: flex; justify-content: space-between; gap: 5px; font-size: 13px; padding: 7px 8px; margin: -2px -8px; border-radius: 3px; }
.filter-group > a:hover,.filter-group > a.active { background: var(--green-soft); color: var(--green); font-weight: 700; }
.filter-group small { color: var(--muted); font-weight: 500; }
.filter-option { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; cursor: pointer; line-height: 1.4; }
.filter-option input { accent-color: var(--green); width: 15px; height: 15px; flex-shrink: 0; margin: 1px 0 0; }
.filter-option small { margin-left: auto; }
.filter-option.chosen { color: var(--green); font-weight: 700; }
.results { min-width: 0; }
.results-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; padding: 1px 0 16px; border-bottom: 1px solid var(--line); margin-bottom: 16px; }
.results-heading h2 { font-family: Georgia, serif; font-size: 31px; color: var(--green); font-weight: 400; margin: 7px 0; }
.results-heading p { color: var(--muted); font-size: 13px; }
.sort-label { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12px; white-space: nowrap; }
.sort-label select { padding: 9px 10px; border: 1px solid #cfc7b6; background: var(--paper); border-radius: 3px; color: var(--ink); font-size: 13px; max-width: 180px; }
.subcategory-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.subcategory-tabs a { border: 1px solid #d2c9b5; background: var(--paper); padding: 8px 13px; border-radius: 4px; font-size: 12px; font-weight: 600; }
.subcategory-tabs a:hover,.subcategory-tabs a.active { border-color: var(--green); background: var(--green); color: var(--white); }
.product-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(218px,1fr)); gap: 15px; }
.product-card { display: flex; flex-direction: column; background: var(--paper); border: 1px solid var(--line); border-radius: 5px; overflow: hidden; transition: box-shadow .16s,border .16s; }
.product-card:hover { border-color: #b7a575; box-shadow: 0 5px 18px #192e2510; }
.product-media { height: 174px; margin: 9px 9px 0; border-radius: 3px; background: #f0eee5; display: flex; align-items: center; justify-content: center; position: relative; }
.product-media img { width: 100%; height: 100%; object-fit: contain; padding: 27px 12px 10px; }
.image-placeholder { text-align: center; color: #647261; display: flex; flex-direction: column; align-items: center; gap: 9px; padding-top: 12px; }
.image-placeholder svg { width: 72px; height: 62px; }
.image-placeholder span { font-size: 10px; letter-spacing: .3px; }
.product-tag { position: absolute; top: 9px; left: 9px; max-width: calc(100% - 18px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: var(--paper); color: #69572d; border: 1px solid #dfd2ac; font-size: 10px; padding: 4px 7px; border-radius: 2px; font-weight: 650; }
.product-body { display: flex; flex-direction: column; padding: 15px; flex: 1; }
.product-brand { color: #6f725e; text-transform: uppercase; font-size: 10px; letter-spacing: 1.1px; font-weight: 700; }
.product-body h3 { font-size: 15px; font-weight: 700; line-height: 1.4; margin: 6px 0 9px; color: var(--green); }
.product-detail { font-size: 12px; color: var(--muted); line-height: 1.55; margin-bottom: 8px; }
.sku { display: block; font-size: 10px; color: var(--muted); margin: auto 0 8px; }
.product-price { font-size: 24px; font-weight: 760; color: var(--green); letter-spacing: -.8px; font-variant-numeric: tabular-nums; }
.availability { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #31583a; margin: 9px 0 13px; }
.availability i { width: 7px; height: 7px; display: inline-block; border-radius: 50%; background: #5b8856; }
.availability.out { color: #885644; }
.availability.out i { background: #a7745d; }
.button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; border: 1px solid; border-radius: 4px; padding: 11px 16px; font-weight: 650; font-size: 13px; line-height: 1.3; text-align: center; }
.primary { background: var(--green); border-color: var(--green); color: #fff; border-bottom-color: var(--gold); }
.primary:not(:disabled):hover { background: #345844; }
.secondary { background: var(--paper); color: var(--green); border-color: var(--gold); }
.add-button { width: 100%; justify-content: space-between; min-height: 42px; }
.add-button span { font-size: 18px; line-height: 1; }
.in-cart { text-align: center; color: var(--muted); margin-top: 8px; font-size: 11px; }
.empty { background: var(--paper); border: 1px solid var(--line); border-radius: 5px; padding: 44px 20px; text-align: center; color: var(--muted); }
.empty h2,.empty h3 { color: var(--green); margin-bottom: 10px; }
.empty p { margin-bottom: 18px; }
.checkout-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 15px; margin: 15px 0 28px; }
.checkout-heading h1 { font-family: Georgia,serif; font-size: 42px; font-weight: 400; color: var(--green); margin: 8px 0; }
.checkout-heading p { color: var(--muted); }
.text-link { color: var(--green); font-size: 13px; font-weight: 650; text-decoration: underline; text-underline-offset: 3px; }
.checkout-layout { display: grid; grid-template-columns: minmax(0,1.9fr) minmax(270px,1fr); gap: 24px; align-items: start; }
.cart-panel,.summary { background: var(--paper); border: 1px solid var(--line); border-top: 3px solid var(--gold); border-radius: 5px; }
.panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px; border-bottom: 1px solid var(--line); }
.panel-heading h2,.summary h2 { font-family: Georgia,serif; font-size: 25px; font-weight: 400; color: var(--green); }
.panel-heading > span { color: var(--muted); font-size: 13px; }
.cart-row { display: grid; grid-template-columns: 90px minmax(0,1fr) auto auto; gap: 16px; align-items: center; padding: 20px; border-bottom: 1px solid var(--line); }
.cart-image { width: 90px; height: 82px; display: grid; place-items: center; background: #eeece1; color: var(--muted); border-radius: 4px; font-size: 10px; text-align: center; padding: 5px; }
.cart-image img { width: 100%; height: 100%; object-fit: contain; }
.cart-description h3 { font-size: 15px; line-height: 1.35; margin: 4px 0; color: var(--green); }
.cart-description p { font-size: 12px; color: var(--muted); }
.remove-link { padding: 8px 0 0; border: 0; background: transparent; color: #6f592d; text-decoration: underline; font-size: 12px; }
.quantity { display: flex; align-items: center; border: 1px solid #d2c9b5; border-radius: 4px; overflow: hidden; }
.quantity button { padding: 5px 10px; background: #f5f1e7; border: 0; color: var(--green); font-size: 18px; }
.quantity span { min-width: 30px; text-align: center; font-size: 13px; }
.line-price { color: var(--green); font-size: 16px; white-space: nowrap; }
.cart-note,.missing-item { padding: 16px 20px; color: var(--muted); font-size: 12px; line-height: 1.5; }
.missing-item { background: #f8e7df; border-bottom: 1px solid #d9ad9b; color: #782d26; }
.missing-item button { margin-left: 10px; }
.summary { padding: 23px; }
.summary h2 { margin-bottom: 24px; }
.summary-row,.total-row { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; line-height: 1.5; margin: 14px 0; }
.summary-row > span:last-child { color: var(--muted); }
.total-row { border-top: 1px solid var(--line); padding-top: 18px; font-weight: 700; color: var(--green); align-items: center; }
.total-row strong { font-size: 23px; white-space: nowrap; }
.summary p { font-size: 12px; line-height: 1.55; color: var(--muted); margin: 15px 0; }
.place-order { width: 100%; justify-content: space-between; min-height: 47px; }
.reference { overflow-wrap: anywhere; }
.summary .validation-note { color: #8a462b; }
.success-panel { background: var(--paper); border: 1px solid var(--line); border-top: 3px solid var(--gold); border-radius: 5px; padding: 48px 20px; text-align: center; color: var(--green); }
.success-panel h2 { font-family: Georgia,serif; font-size: 32px; font-weight: 400; margin: 15px 0; }
.success-panel p { color: var(--muted); margin: 12px 0 18px; }
.success-icon { display: grid; place-items: center; width: 64px; height: 64px; background: var(--green-soft); border: 1px solid #a9bca4; border-radius: 50%; margin: 0 auto; font-size: 32px; }
.footer { background: var(--deep-green); border-top: 3px solid var(--gold); color: #dce3d7; }
.footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; min-height: 100px; gap: 20px; padding-block: 21px; font-size: 12px; }
.footer strong { font-family: Georgia,serif; font-size: 22px; font-weight: 400; color: #fff; }
.footer strong span { color: var(--gold-light); }
.footer p { margin-top: 6px; color: #b9c6b9; }
.footer a { text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 1050px) {
  .masthead { grid-template-columns: 170px minmax(150px,1fr) auto; gap: 20px; }
  .catalogue-section { grid-template-columns: 190px minmax(0,1fr); gap: 18px; }
  .cart-row { grid-template-columns: 72px minmax(0,1fr) auto; gap: 12px; }
  .cart-image { width: 72px; height: 70px; }
  .line-price { grid-column: 3; }
}
@media (max-width: 760px) {
  .masthead { grid-template-columns: 1fr auto; gap: 15px; padding-block: 16px; min-height: auto; }
  .search { grid-row: 2; grid-column: 1 / -1; max-width: none; }
  .cart-link { grid-column: 2; grid-row: 1; }
  .wordmark { font-size: 32px; }
  .department { padding: 0 15px; font-size: 13px; }
  .checkout-nav { display: none; }
  .hero { grid-template-columns: 1fr; }
  .hero-copy { padding: 30px 25px; }
  .hero-art { display: none; }
  .department-tiles { grid-template-columns: 1fr; gap: 9px; }
  .department-tile { padding: 10px 15px; }
  .tile-icon { width: 44px; height: 44px; flex-basis: 44px; }
  .tile-icon svg { width: 26px; height: 26px; }
  .catalogue-section { grid-template-columns: 1fr; }
  .filters { display: grid; grid-template-columns: repeat(auto-fit,minmax(140px,1fr)); }
  .filter-heading { grid-column: 1 / -1; padding: 13px 15px; }
  .filter-group { padding: 13px 15px; }
  .checkout-layout { grid-template-columns: 1fr; }
  .checkout-heading { align-items: flex-start; flex-direction: column; }
  .product-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; }
  .product-media { height: 140px; }
  .product-body { padding: 12px; }
}
@media (max-width: 420px) {
  .utility-content { letter-spacing: .6px; font-size: 9px; }
  .cart-link small { display: none; }
  .cart-link { gap: 7px; }
  .cart-link strong { font-size: 12px; }
  .section-heading > span { display: none; }
  .results-heading { align-items: flex-start; flex-direction: column; }
  .product-media { height: 118px; }
  .product-price { font-size: 20px; }
  .product-body h3 { font-size: 13px; }
  .product-detail { font-size: 11px; }
  .add-button { font-size: 11px; padding-inline: 8px; }
  .cart-row { grid-template-columns: 1fr auto; padding: 14px; }
  .cart-image { display: none; }
  .line-price { grid-column: 2; grid-row: 2; }
}
@media (prefers-reduced-motion: reduce) {
  *,*::before,*::after { scroll-behavior: auto !important; transition: none !important; }
}
</style>
