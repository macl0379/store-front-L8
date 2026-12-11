const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Load the Options API script from the actual App.vue, without starting Vue or a browser.
function component(fetch = async () => { throw Error('Unexpected request'); }) {
  const source = fs.readFileSync(path.join(__dirname, '../src/App.vue'), 'utf8')
    .match(/<script\b[^>]*>([\s\S]*?)<\/script>/)[1];
  const storage = new Map();
  const sessionStorage = {
    getItem: k => storage.get(k) ?? null,
    setItem: (k,v) => storage.set(k,v),
    removeItem: k => storage.delete(k)
  };
  const crypto = { randomUUID: () => 'b0a7a5de-8adf-4eac-ab12-765943221235' };
  const app = new Function('fetch', 'sessionStorage', 'crypto',
    source.replace(/export\s+default/, 'return'))(fetch, sessionStorage, crypto);
  const vm = app.data();
  for (const [k, fn] of Object.entries(app.methods)) vm[k] = fn.bind(vm);
  for (const [k, fn] of Object.entries(app.computed))
    Object.defineProperty(vm, k, { get: fn.bind(vm) });
  return { vm, storage, mount: () => app.mounted.call(vm) };
}

const laptop = {id:1, name:'Laptop', category_id:1, sub_category_id:2,
  stock_quantity:2, price_cents:89999, is_active:true, image:''};
const phone = {...laptop, id:2, category_id:5, sub_category_id:6};
const categories = [{id:1, name:'Computers', parent_category_id:null},
  {id:2, name:'Laptops', parent_category_id:1}, {id:5, name:'Cell Phones', parent_category_id:null}];

test('category filter uses integer IDs and only root categories', () => {
  const {vm} = component();
  vm.products = [laptop, phone]; vm.categories = categories;
  assert.deepEqual(vm.roots.map(c => c.id), [1,5]);
  vm.category = 5;
  assert.deepEqual(vm.visible.map(p => p.id), [2]);
});

test('add, remove and subtotal respect available stock', () => {
  const {vm} = component();
  vm.products = [laptop];
  vm.add(laptop); vm.add(laptop); vm.add(laptop);
  assert.equal(vm.cart[1], 2);
  assert.equal(vm.total, 179998);
  vm.remove(1);
  assert.equal(vm.total, 89999);
});

test('empty image uses placeholder', () => {
  const {vm} = component();
  assert.equal(vm.imageFor(laptop), '/placeholder.png');
});

test('checkout sends product IDs and quantities and clears cart on 202', async () => {
  let sent;
  const {vm, storage} = component(async (url, options) => {
    assert.equal(url, '/api/checkout');
    assert.equal(options.method, 'POST');
    sent = JSON.parse(options.body);
    return {status:202, json:async () => ({orderId:sent.requestId})};
  });
  vm.customerId = 'guest'; vm.products = [laptop]; vm.add(laptop);
  await vm.checkout();
  assert.deepEqual(sent.items, [{productId:1, quantity:1}]);
  assert.equal(sent.customerId, 'guest');
  assert.ok(sent.requestId);
  assert.deepEqual(vm.cart, {});
  assert.equal(vm.retryId, '');
  assert.equal(storage.has('pending-checkout'), false);
  assert.equal(vm.busy, false);
});

test('ambiguous checkout retry reuses the same request ID and locks the cart', async () => {
  const ids = [];
  const {vm, storage} = component(async (_, options) => {
    const body = JSON.parse(options.body);
    ids.push(body.requestId);
    return {status:ids.length===1 ? 503 : 202, json:async () => ({orderId:body.requestId})};
  });
  vm.products = [laptop]; vm.add(laptop);
  await vm.checkout();
  assert.ok(vm.retryId);
  assert.ok(storage.has('pending-checkout'));
  vm.add(laptop); vm.remove(1);
  assert.equal(vm.cart[1], 1);
  await vm.checkout();
  assert.equal(ids[0], ids[1]);
  assert.equal(vm.retryId, '');
});

test('422 allows cart edits without losing cart', async () => {
  const {vm, storage} = component(async () => ({
    status:422, json:async () => ({error:'Unavailable product or quantity'})
  }));
  vm.products = [laptop]; vm.add(laptop);
  await vm.checkout();
  assert.equal(vm.retryId, '');
  assert.equal(vm.cart[1], 1);
  assert.equal(storage.has('pending-checkout'), false);
  assert.match(vm.error, /Unavailable/);
});

test('template and script do not use obsolete product/category field names', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/App.vue'), 'utf8');
  assert.doesNotMatch(source, /\.(stockQuantity|categoryId|subCategoryId|parentCategoryId|isActive)\b/);
});
