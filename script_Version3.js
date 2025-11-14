// script.js (menggunakan foto publik stabil dari picsum.photos)
// Foto berasal dari picsum.photos dengan ID tetap sehingga gambar bersifat nyata dan stabil (tidak acak).
// Fallback memakai placeholder jika ada masalah memuat gambar.

const products = [
  { id: 'p1', title: 'Sneakers Classic', price: 450000, img: 'https://picsum.photos/id/1025/800/600' },
  { id: 'p2', title: 'Tas Ransel Kulit', price: 725000, img: 'https://picsum.photos/id/1011/800/600' },
  { id: 'p3', title: 'Jam Tangan Elegan', price: 1200000, img: 'https://picsum.photos/id/1005/800/600' },
  { id: 'p4', title: 'Headphone Wireless', price: 650000, img: 'https://picsum.photos/id/1062/800/600' },
  { id: 'p5', title: 'Kemeja Casual', price: 250000, img: 'https://picsum.photos/id/1027/800/600' },
  { id: 'p6', title: 'Mug Keramik', price: 90000, img: 'https://picsum.photos/id/1050/800/600' }
];

const productGrid = document.getElementById('product-grid');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeCart = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const closeCheckout = document.getElementById('close-checkout');
const checkoutForm = document.getElementById('checkout-form');
const orderConfirm = document.getElementById('order-confirm');
const orderInfo = document.getElementById('order-info');
const orderOk = document.getElementById('order-ok');

let cart = loadCart();

function loadCart(){
  try { return JSON.parse(localStorage.getItem('rm_cart')) || {}; }
  catch { return {}; }
}
function saveCart(){ localStorage.setItem('rm_cart', JSON.stringify(cart)); }

function formatRp(n){
  return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function renderProducts(){
  productGrid.innerHTML = '';
  products.forEach(p => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `
      <div class="img-wrap">
        <img src="${p.img}" alt="${p.title}" onerror="this.onerror=null;this.src='https://via.placeholder.com/800x600?text=Image+Not+Found'">
      </div>
      <div class="card-body">
        <h4>${p.title}</h4>
        <div class="price">${formatRp(p.price)}</div>
        <div class="attribution">Foto: Sumber bebas (picsum.photos)</div>
        <div style="margin-top:10px">
          <button data-id="${p.id}" class="btn add-btn">Tambah ke Keranjang</button>
        </div>
      </div>
    `;
    productGrid.appendChild(el);
  });
  // attach listeners
  document.querySelectorAll('.add-btn').forEach(btn=>{
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
}

function addToCart(id){
  if(!cart[id]) cart[id] = {qty:0, id};
  cart[id].qty += 1;
  saveCart();
  updateCartUI();
}
function removeFromCart(id){
  delete cart[id];
  saveCart();
  updateCartUI();
}
function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty <= 0) removeFromCart(id);
  saveCart();
  updateCartUI();
}
function getCartItems(){
  return Object.values(cart).map(ci=>{
    const prod = products.find(p => p.id === ci.id);
    return { ...ci, product: prod, subtotal: prod.price * ci.qty };
  });
}
function updateCartUI(){
  const items = getCartItems();
  cartItemsEl.innerHTML = '';
  if(items.length === 0){
    cartItemsEl.innerHTML = '<p style="color:#6b7280">Keranjang kosong</p>';
  } else {
    items.forEach(it=>{
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${it.product.img}" alt="${it.product.title}" onerror="this.onerror=null;this.src='https://via.placeholder.com/800x600?text=Image+Not+Found'">
        <div style="flex:1" class="item-meta">
          <h5>${it.product.title}</h5>
          <div class="qty-controls">
            <button class="btn" data-action="dec" data-id="${it.id}">-</button>
            <div>${it.qty} x ${formatRp(it.product.price)}</div>
            <button class="btn" data-action="inc" data-id="${it.id}">+</button>
            <button style="margin-left:8px" class="btn" data-action="del" data-id="${it.id}">Hapus</button>
          </div>
        </div>
        <div><strong>${formatRp(it.subtotal)}</strong></div>
      `;
      cartItemsEl.appendChild(div);
    });

    cartItemsEl.querySelectorAll('button').forEach(b=>{
      const action = b.dataset.action;
      const id = b.dataset.id;
      if(action === 'inc') b.addEventListener('click', ()=>changeQty(id, 1));
      if(action === 'dec') b.addEventListener('click', ()=>changeQty(id, -1));
      if(action === 'del') b.addEventListener('click', ()=>removeFromCart(id));
    });
  }

  const total = items.reduce((s,i)=>s+i.subtotal,0);
  cartTotalEl.textContent = formatRp(total);
  cartCountEl.textContent = items.reduce((s,i)=>s+i.qty,0);
}

cartBtn.addEventListener('click', ()=> {
  cartModal.classList.remove('hidden');
  updateCartUI();
});
closeCart.addEventListener('click', ()=> cartModal.classList.add('hidden'));

checkoutBtn.addEventListener('click', ()=> {
  cartModal.classList.add('hidden');
  checkoutModal.classList.remove('hidden');
});
closeCheckout.addEventListener('click', ()=> checkoutModal.classList.add('hidden'));

checkoutForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const items = getCartItems();
  if(items.length === 0){ alert('Keranjang kosong.'); return; }
  const form = new FormData(checkoutForm);
  const order = {
    id: 'ORD' + Date.now(),
    name: form.get('name'),
    email: form.get('email'),
    address: form.get('address'),
    items,
    total: items.reduce((s,i)=>s+i.subtotal,0),
    created_at: new Date().toISOString()
  };
  localStorage.setItem('rm_last_order', JSON.stringify(order));
  cart = {};
  saveCart();
  checkoutModal.classList.add('hidden');
  showOrderConfirm(order);
});

function showOrderConfirm(order){
  orderConfirm.classList.remove('hidden');
  orderInfo.innerHTML = `
    Nomor pesanan: <strong>${order.id}</strong><br>
    Nama: ${order.name}<br>
    Total: <strong>${formatRp(order.total)}</strong><br>
    Kami akan menghubungi Anda melalui email: <em>${order.email}</em>
  `;
  updateCartUI();
}

orderOk.addEventListener('click', ()=> orderConfirm.classList.add('hidden'));

document.addEventListener('DOMContentLoaded', ()=>{
  renderProducts();
  updateCartUI();
});