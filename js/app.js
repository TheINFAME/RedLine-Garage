const PRODUCTS_URL = './products.json';
const WHATSAPP_NUMBER = '393347011322'; // numero italiano senza +

let products = [];
let cart = JSON.parse(localStorage.getItem('rlg_cart')||'{}');

function centsToEuro(c){return (c/100).toFixed(2)}

async function loadProducts(){
  try{
    const res = await fetch(PRODUCTS_URL);
    products = await res.json();
  }catch(e){
    console.error('Impossibile caricare products.json',e);
    products = [];
  }
  renderProducts();
  updateCartUI();
}

function renderProducts(){
  const root = document.getElementById('products');
  root.innerHTML = '';
  products.forEach(p=>{
    const el = document.createElement('article');
    el.className='product';
    el.innerHTML = `
      <img src="${p.image||'assets/placeholder.svg'}" alt="${p.name}"/>
      <h3>${p.name}</h3>
      <div class="desc">${p.desc||''}</div>
      <div class="price">€ ${centsToEuro(p.price)}</div>
      <div class="actions">
        <button class="btn add" data-id="${p.id}">Aggiungi</button>
        <button class="btn detail" data-id="${p.id}">Dettagli</button>
      </div>
    `;
    root.appendChild(el);
  });
  document.querySelectorAll('.product .btn.add').forEach(b=>{
    b.addEventListener('click',()=>addToCart(b.dataset.id));
  });
  document.querySelectorAll('.product .btn.detail').forEach(b=>{
    b.addEventListener('click',()=>{
      const pid = b.dataset.id; const p = products.find(x=>x.id==pid);
      if(p) alert(`${p.name}\n\n${p.desc || ''}\nPrezzo: €${centsToEuro(p.price)}`);
    })
  });
}

function addToCart(id){
  const p = products.find(x=>x.id==id);
  if(!p) return;
  if(!cart[id]) cart[id]={...p,qty:0};
  cart[id].qty += 1;
  persistCart();
  updateCartUI();
}

function persistCart(){
  localStorage.setItem('rlg_cart',JSON.stringify(cart));
}

function updateCartUI(){
  const count = Object.values(cart).reduce((s,i)=>s+i.qty,0);
  document.getElementById('cartCount').textContent = count;
  const cartPane = document.getElementById('cartItems');
  cartPane.innerHTML = '';
  let total = 0;
  for(const id in cart){
    const it = cart[id];
    const itemEl = document.createElement('div');
    itemEl.className='cart-item';
    const subtotal = it.qty * it.price;
    total += subtotal;
    itemEl.innerHTML = `
      <img src="${it.image||'assets/placeholder.svg'}" />
      <div style="flex:1">
        <div style="font-weight:600">${it.name}</div>
        <div style="font-size:13px;color:#666">€ ${centsToEuro(it.price)} x ${it.qty} = € ${centsToEuro(subtotal)}</div>
      </div>
      <div class="qty">
        <button class="muted" data-op="dec" data-id="${id}">-</button>
        <div>${it.qty}</div>
        <button class="muted" data-op="inc" data-id="${id}">+</button>
      </div>
    `;
    cartPane.appendChild(itemEl);
  }
  document.getElementById('cartTotal').textContent = `€${centsToEuro(total)}`;
  document.getElementById('cartCount').textContent = Object.values(cart).reduce((s,i)=>s+i.qty,0);

  cartPane.querySelectorAll('button[data-op]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const id = btn.dataset.id;
      if(btn.dataset.op==='inc') cart[id].qty +=1;
      else { cart[id].qty -=1; if(cart[id].qty<=0) delete cart[id]; }
      persistCart(); updateCartUI();
    })
  });
}

function clearCart(){ cart={}; persistCart(); updateCartUI(); }

function buildWhatsappMessage(formData){
  let lines = [];
  lines.push('Ordine da RedLine Garage');
  lines.push('');
  let total = 0;
  for(const id in cart){
    const it = cart[id];
    const subtotal = it.qty * it.price;
    total += subtotal;
    lines.push(`${it.name} - €${centsToEuro(it.price)} x ${it.qty} = €${centsToEuro(subtotal)}`);
  }
  lines.push('');
  lines.push(`Totale: €${centsToEuro(total)}`);
  lines.push('');
  lines.push('Dati spedizione:');
  lines.push(`${formData.get('name')}`);
  lines.push(`${formData.get('phone')}`);
  lines.push(`${formData.get('address')}, ${formData.get('city')} ${formData.get('zip')}`);
  return lines.join('%0A'); // line breaks encoded for URL
}

function openCheckout(){
  document.getElementById('checkoutModal').classList.remove('hidden');
  document.getElementById('checkoutModal').setAttribute('aria-hidden','false');
}

function closeCheckout(){
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('checkoutModal').setAttribute('aria-hidden','true');
}

document.addEventListener('DOMContentLoaded',()=>{
  loadProducts();
  document.getElementById('cartToggle').addEventListener('click',()=>{
    const pane = document.getElementById('cartPane');
    pane.classList.toggle('hidden');
  });
  document.getElementById('clearCart').addEventListener('click',clearCart);
  document.getElementById('checkoutBtn').addEventListener('click',openCheckout);
  document.getElementById('closeModal').addEventListener('click',closeCheckout);

  document.getElementById('checkoutForm').addEventListener('submit',e=>{
    e.preventDefault();
    const form = e.target;
    if(Object.keys(cart).length===0){alert('Il carrello è vuoto');return}
    const msg = buildWhatsappMessage(new FormData(form));
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    window.open(url,'_blank');
  });
});
