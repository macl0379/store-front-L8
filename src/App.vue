<template>
  <main>
    <header><h1>Best Buy Electronics — Student Prototype</h1>
      <p>Browse electronics and place a guest order.</p></header>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <label>Category
      <select v-model.number="category"><option :value="0">All categories</option>
        <option v-for="c in roots" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
    </label>
    <section class="catalogue">
      <article v-for="p in visible" :key="p.id">
        <img :src="imageFor(p)" alt="" @error="fallback">
        <h2>{{ p.name }}</h2><p>{{ p.brand }} · {{ money(p.price_cents) }}</p>
        <p>{{ p.description }}</p><p>Available: {{ p.stock_quantity }}</p>
        <button :disabled="busy || retryId !== '' || p.stock_quantity <= (cart[p.id] || 0)" @click="add(p)">Add to cart</button>
      </article>
    </section>
    <section>
      <h2>Shopping cart</h2>
      <p v-if="lines.length === 0">Your cart is empty.</p>
      <div v-for="line in lines" :key="line.product.id" class="cart-line">
        <span>{{ line.product.name }} × {{ line.quantity }} — {{ money(line.product.price_cents * line.quantity) }}</span>
        <button :disabled="busy || retryId !== ''" @click="remove(line.product.id)">Remove one</button>
      </div>
      <p><strong>Subtotal: {{ money(total) }}</strong></p>
      <button :disabled="busy || !lines.length" @click="checkout">{{ busy ? 'Submitting...' : retryId ? 'Retry checkout' : 'Place order' }}</button>
      <p v-if="retryId">A submission is unresolved. Retry the same cart and reference; check staff orders before starting another checkout.</p>
    </section>
  </main>
</template>
<script>
const money = n => new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(n/100);
export default {
  name:'App',
  data(){ return { products:[],categories:[],category:0,cart:{},busy:false,error:'',message:'',
    retryId:'',customerId:'' }; },
  computed:{
    roots() {return this.categories.filter(c => c.parent_category_id == null);},
    visible() {return this.products.filter(p => !this.category || p.category_id === this.category);},
    lines(){ return this.products.filter(p=>this.cart[p.id]>0).map(product=>({product,quantity:this.cart[product.id]})); },
    total(){ return this.lines.reduce((sum,l)=>sum+l.product.price_cents*l.quantity,0); }
  },
  async mounted(){
    try {
      this.customerId=sessionStorage.getItem('guest-id') || crypto.randomUUID();
      sessionStorage.setItem('guest-id',this.customerId);
      const saved=JSON.parse(sessionStorage.getItem('pending-checkout') || 'null');
      if(saved){ this.cart=saved.cart; this.retryId=saved.requestId; }
      const [p,c]=await Promise.all([fetch('/api/products'),fetch('/api/categories')]);
      if(!p.ok || !c.ok) throw new Error('Catalogue unavailable');
      this.products=await p.json(); this.categories=await c.json();
    } catch(e){ this.error=e.message; }
  },
  methods:{
    money,
    imageFor(p){ return p.image && !p.image.startsWith("/products/") ? p.image : "/placeholder.png"; },
    fallback(e){ if(!e.target.src.endsWith('/placeholder.png')) e.target.src='/placeholder.png'; },
    add(p){ if(!this.retryId && (this.cart[p.id]||0)<Math.min(20,p.stock_quantity)) this.cart[p.id]=(this.cart[p.id]||0)+1; },
    remove(id){ if(!this.retryId && this.cart[id]>0) this.cart[id]--; },
    async checkout(){
      this.busy=true; this.error=''; this.message='';
      this.retryId=this.retryId || crypto.randomUUID();
      sessionStorage.setItem('pending-checkout',JSON.stringify({cart:this.cart,requestId:this.retryId}));
      try {
        const response=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({customerId:this.customerId,requestId:this.retryId,
            items:this.lines.map(l=>({productId:l.product.id,quantity:l.quantity}))})});
        const result=await response.json();
        if(response.status!==202) {
          // A definitive validation rejection allows cart edits; an ambiguous 503 does not.
          if(response.status===400 || response.status===422) {
            this.retryId=''; sessionStorage.removeItem('pending-checkout');
          }
          throw new Error(result.error || 'Checkout failed');
        }
        this.message='Order submitted: '+result.orderId;
        this.retryId=''; this.cart={}; sessionStorage.removeItem('pending-checkout');
      } catch(e){ this.error=e.message; } finally { this.busy=false; }
    }
  }
};
</script>
<style>
body{font-family:system-ui,sans-serif;margin:0;background:#f5f6f8;color:#182338}main{max-width:1100px;margin:auto;padding:24px}
header{border-bottom:2px solid #163c72;margin-bottom:18px}.catalogue{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:16px 0}
article,section:last-child{background:white;border:1px solid #ddd;padding:16px;border-radius:8px}article img{width:100%;height:125px;object-fit:contain}
h2{font-size:1.1rem}button,select{font:inherit;padding:8px;margin:4px}button{cursor:pointer}button:disabled{cursor:default}
.cart-line{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
</style>
