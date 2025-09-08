/* ============ DATA PRODUK ============ */
const PRODUCTS = [
  {id:1,  nama:"Crimson Gothic Crown",  harga:250000,  kategori:"Aksesoris Kepala", img:"images/product1.jpg?q=80&w=800&auto=format&fit=crop", desc:"Mahkota gothic merah gelap berukir, material alloy ringan."},
  {id:2,  nama:"Black Lace Choker",     harga:80000,   kategori:"Perhiasan",        img:"images/product2.jpg?q=80&w=800&auto=format&fit=crop", desc:"Choker renda hitam dengan liontin crimson."},
  {id:3,  nama:"Velvet Corset Noir",    harga:350000,  kategori:"Pakaian Atas",     img:"images/product3.jpg?q=80&w=800&auto=format&fit=crop", desc:"Korset velvet potongan pinggang, kancing logam antik."},
  {id:4,  nama:"Medieval Cloak",        harga:500000,  kategori:"Luar",             img:"images/product4.jpg?q=80&w=800&auto=format&fit=crop", desc:"Jubah abad pertengahan dengan hood besar, bahan wol sintetis."},
  {id:5,  nama:"Lace Gloves",           harga:120000,  kategori:"Aksesoris Tangan", img:"images/product5.jpg?q=80&w=800&auto=format&fit=crop", desc:"Sarung tangan renda motif floral panjang pergelangan."},
  {id:6,  nama:"Platform Boots",        harga:600000,  kategori:"Sepatu",           img:"images/product6.jpg?q=80&w=800&auto=format&fit=crop", desc:"Boots platform sol tebal, kulit sintetis matte."},
  {id:7,  nama:"Velvet Dress Crimson",  harga:450000,  kategori:"Gaun",             img:"images/product7.jpg?q=80&w=800&auto=format&fit=crop", desc:"Gaun velvet merah anggur, siluet A-line."},
  {id:8,  nama:"Riveted Leather Belt",  harga:150000,  kategori:"Aksesoris Pinggang",img:"images/product8.jpg?q=80&w=800&auto=format&fit=crop", desc:"Sabuk kulit paku rivet, adjustable."},
  {id:9,  nama:"Witch Hat Black",       harga:200000,  kategori:"Aksesoris Kepala", img:"images/product9.jpg?q=80&w=800&auto=format&fit=crop", desc:"Topi witch brim lebar, kain felt hitam."},
  {id:10, nama:"Steel Signet Ring",     harga:100000,  kategori:"Perhiasan",        img:"images/product10.jpg?q=80&w=800&auto=format&fit=crop", desc:"Cincin baja ukir sigil, finishing brushed."},
];

/* ============ STATE & UTIL ============ */
const $ = (q)=>document.querySelector(q);
const $$= (q)=>document.querySelectorAll(q);
const fmt = n => n.toLocaleString('id-ID');

const PAGES = ['home','produk','detail','keranjang','checkout','kontak'];
function go(page){
  PAGES.forEach(id=> {
    const el = document.getElementById(id);
    if(!el) return;
    el.classList.toggle('active', id===page);
    if(id==='home') el.toggleAttribute('data-page', id===page);
  });
  // sync active menu
  $$('.menu a').forEach(a=>a.classList.toggle('active', a.getAttribute('onclick')?.includes(page)));
  if(page==='produk') renderProducts();
  if(page==='keranjang') renderCart();
  if(page==='checkout') renderSummary();
  window.scrollTo({top:0,behavior:'smooth'});
}
function toggleMobile(){
  const m = $('.menu');
  m.style.display = (getComputedStyle(m).display==='none') ? 'flex' : 'none';
}

/* ============ FILTER & SORT ============ */
const searchInput = $('#searchInput');
const categoryFilter = $('#categoryFilter');
const sortSelect = $('#sortSelect');

const CATEGORIES = [...new Set(PRODUCTS.map(p=>p.kategori))].sort();
CATEGORIES.forEach(c=>{
  const opt=document.createElement('option'); opt.value=c; opt.textContent=c; categoryFilter.appendChild(opt);
});
searchInput?.addEventListener('input', renderProducts);
categoryFilter?.addEventListener('change', renderProducts);
sortSelect?.addEventListener('change', renderProducts);

function filteredProducts(){
  const q = (searchInput?.value||'').toLowerCase();
  const cat = categoryFilter?.value || 'all';
  let list = PRODUCTS.filter(p=>{
    const matchText = (p.nama+' '+p.desc+' '+p.kategori).toLowerCase().includes(q);
    const matchCat  = (cat==='all' || p.kategori===cat);
    return matchText && matchCat;
  });
  const s = sortSelect?.value;
  if(s==='harga-asc') list = list.sort((a,b)=>a.harga-b.harga);
  else if(s==='harga-desc') list = list.sort((a,b)=>b.harga-a.harga);
  return list;
}

function renderProducts(){
  const grid = $('#produkGrid'); grid.innerHTML='';
  filteredProducts().forEach(p=>{
    const el=document.createElement('div');
    el.className='product';
    el.innerHTML=`
      <img src="${p.img}" alt="${p.nama}">
      <div class="p-body">
        <span class="badge">${p.kategori}</span>
        <h3>${p.nama}</h3>
        <div class="muted" style="min-height:38px">${p.desc}</div>
        <div class="price" style="margin-top:6px">Rp ${fmt(p.harga)}</div>
        <div class="p-actions">
          <button class="btn btn-outline" onclick="viewDetail(${p.id})">Lihat</button>
          <button class="btn" onclick="addToCart(${p.id})">+ Keranjang</button>
          <button class="btn" onclick="buyNow(${p.id})">Beli Sekarang</button>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });
}

/* ============ DETAIL ============ */
function viewDetail(id){
  const p = PRODUCTS.find(x=>x.id===id);
  const box = $('#detailBox');
  box.innerHTML = `
    <img src="${p.img}" alt="${p.nama}">
    <div>
      <span class="badge">${p.kategori}</span>
      <h2>${p.nama}</h2>
      <div class="muted" style="margin-bottom:10px">${p.desc}</div>
      <div class="price">Rp ${fmt(p.harga)}</div>
      <div class="p-actions" style="margin-top:14px">
        <button class="btn btn-outline" onclick="addToCart(${p.id})">+ Keranjang</button>
        <button class="btn" onclick="buyNow(${p.id})">Beli Sekarang</button>
      </div>
    </div>
  `;
  go('detail');
}

/* ============ KERANJANG (localStorage) ============ 
  Struktur disimpan sebagai { [idProduk]: qty }
*/
const CART_KEY = 'mb.cart.v1';
const getCart = ()=> JSON.parse(localStorage.getItem(CART_KEY)||'{}');
const setCart = (obj)=>{ localStorage.setItem(CART_KEY, JSON.stringify(obj)); updateBadge(); };

function addToCart(id, qty=1){
  const cart = getCart();
  cart[id] = (cart[id]||0) + qty;
  setCart(cart);
  toast("Produk ditambahkan ke keranjang.");
}
function removeFromCart(id){
  const cart = getCart(); delete cart[id]; setCart(cart); renderCart();
}
function clearCart(){ setCart({}); renderCart(); }
function changeQty(id,delta){
  const cart = getCart();
  const next = (cart[id]||0) + delta;
  if(next<=0){ delete cart[id]; } else { cart[id]=next; }
  setCart(cart); renderCart();
}
function cartTotals(){
  const cart = getCart();
  let items=0, price=0, lines=[];
  for(const [id,qty] of Object.entries(cart)){
    const p = PRODUCTS.find(x=>x.id==id);
    if(!p) continue;
    items += qty;
    price += qty*p.harga;
    lines.push({id:p.id,nama:p.nama,harga:p.harga,qty,subtotal:qty*p.harga});
  }
  return {items, price, lines};
}
function updateBadge(){
  const {items} = cartTotals();
  const b = $('#cartBadge'); if(b) b.textContent = items;
}

function renderCart(){
  const {items, price, lines} = cartTotals();
  const wrap = $('#cartItems'); wrap.innerHTML='';
  if(lines.length===0){
    wrap.innerHTML = `<div class="muted">Keranjang masih kosong.</div>`;
  }else{
    lines.forEach(l=>{
      const row = document.createElement('div');
      row.className='cart-item';
      row.innerHTML = `
        <div>
          <div style="font-weight:700">${l.nama}</div>
          <div class="muted">Rp ${fmt(l.harga)} × ${l.qty} = <b>Rp ${fmt(l.subtotal)}</b></div>
        </div>
        <div class="qty">
          <button onclick="changeQty(${l.id},-1)">−</button>
          <span>${l.qty}</span>
          <button onclick="changeQty(${l.id},1)">+</button>
          <button class="btn btn-outline" onclick="removeFromCart(${l.id})" style="padding:6px 10px">Hapus</button>
        </div>
      `;
      wrap.appendChild(row);
    });
  }
  $('#totalItems').textContent = items;
  $('#totalPrice').textContent = fmt(price);
}

function buyNow(id){
  addToCart(id,1);
  go('checkout');
}

/* ============ CHECKOUT ============ */
function renderSummary(){
  const {items, price, lines} = cartTotals();
  $('#sumItems').textContent = items;
  $('#sumPrice').textContent = fmt(price);
  const list = $('#summaryList'); list.innerHTML = lines.map(l=>`• ${l.nama} — Rp ${fmt(l.harga)} × ${l.qty} = Rp ${fmt(l.subtotal)}`).join('<br>');
}
$('#checkoutForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const {items, price} = cartTotals();
  if(items===0){
    alert('Keranjang masih kosong. Tambahkan produk dulu ya.');
    return go('produk');
  }
  // (Simulasi) kirim pesanan
  alert(`Pesanan berhasil dibuat!\nTotal Barang: ${items}\nTotal Harga: Rp ${fmt(price)}\nKami hubungi lewat WhatsApp untuk konfirmasi. Terima kasih!`);
  clearCart();
  go('home');
});

/* ============ KONTAK ============ */
$('#contactForm')?.addEventListener('submit',(e)=>{
  e.preventDefault();
  alert('Pesan terkirim! Kami akan membalas secepatnya via email/WhatsApp.');
  e.target.reset();
});

/* ============ TOAST MINI ============ */
let toastTimer;
function toast(text){
  let t = document.getElementById('toast');
  if(!t){
    t = document.createElement('div'); t.id='toast';
    t.style.position='fixed'; t.style.bottom='18px'; t.style.left='50%'; t.style.transform='translateX(-50%)';
    t.style.background='linear-gradient(180deg,#1c1c1c,#121212)'; t.style.border='1px solid var(--border)';
    t.style.padding='10px 14px'; t.style.borderRadius='10px'; t.style.boxShadow='var(--shadow)'; t.style.zIndex='100';
    document.body.appendChild(t);
  }
  t.textContent = text; t.style.opacity='1';
  clearTimeout(toastTimer); toastTimer = setTimeout(()=> t.style.opacity='0', 1600);
}

/* ============ INIT ============ */
(function init(){
  // tampilkan home
  PAGES.forEach(id=>{ const el=document.getElementById(id); if(el){ el.classList.toggle('active', id==='home'); } });
  renderProducts();
  updateBadge();
})();