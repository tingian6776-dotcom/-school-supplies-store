const products = [
  {id:1,name:"Classic Notebook",category:"Paper",description:"A reliable ruled notebook for notes and ideas.",price:65,emoji:"📓",bg:"#e9eee4",tag:"Everyday essential"},
  {id:2,name:"Pastel Highlighter Set",category:"Writing",description:"Soft pastel colors to make key points stand out.",price:95,emoji:"🖍️",bg:"#f5e4df",tag:"Study favorite"},
  {id:3,name:"Gel Pen Pack",category:"Writing",description:"Smooth-writing pens for class notes and journaling.",price:75,emoji:"🖊️",bg:"#e5eaf3",tag:"Smooth writing"},
  {id:4,name:"Geometry Set",category:"Tools",description:"The basic measuring tools for math and drafting.",price:110,emoji:"📐",bg:"#f5edda",tag:"Math ready"},
  {id:5,name:"Sticky Notes",category:"Paper",description:"Colorful reminders for tasks, pages, and quick notes.",price:45,emoji:"🗒️",bg:"#f5e5d7",tag:"Stay organized"},
  {id:6,name:"Pencil Case",category:"Organization",description:"A handy pouch to keep your writing tools together.",price:125,emoji:"👝",bg:"#e7e5f1",tag:"Neat & tidy"},
  {id:7,name:"HB Pencil Set",category:"Writing",description:"Dependable pencils for writing, sketching, and exams.",price:50,emoji:"✏️",bg:"#f4e8d5",tag:"Classic pick"},
  {id:8,name:"Mini Stapler",category:"Tools",description:"A compact stapler for keeping handouts together.",price:85,emoji:"📎",bg:"#e4eeee",tag:"Desk helper"}
];
const peso = n => "₱" + n.toFixed(2);
let cart = JSON.parse(localStorage.getItem("studyCornerCart") || "[]");

const productGrid = document.getElementById("productGrid");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");

function saveCart(){ localStorage.setItem("studyCornerCart", JSON.stringify(cart)); }
function renderProducts(){
  const search = document.getElementById("searchInput").value.toLowerCase().trim();
  const category = document.getElementById("categoryFilter").value;
  const filtered = products.filter(p => (category==="all" || p.category===category) && (p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search)));
  productGrid.innerHTML = filtered.length ? filtered.map(p => `
    <article class="product-card">
      <div class="product-art" style="background:${p.bg}">
        <span class="product-tag">${p.tag}</span><span class="emoji" aria-hidden="true">${p.emoji}</span>
      </div>
      <div class="product-info">
        <p class="product-category">${p.category}</p><h3>${p.name}</h3>
        <p class="description">${p.description}</p>
        <div class="product-bottom"><span class="price">${peso(p.price)}</span><button class="add-button" data-add="${p.id}">+ Add to cart</button></div>
      </div>
    </article>`).join("") : `<p class="empty-search">No supplies found. Try another search.</p>`;
}
function addToCart(id){
  const existing=cart.find(item=>item.id===id);
  if(existing) existing.quantity++; else cart.push({id,quantity:1});
  updateCart(); openCart();
}
function updateQuantity(id,change){
  const item=cart.find(i=>i.id===id); if(!item)return;
  item.quantity+=change;
  if(item.quantity<=0) cart=cart.filter(i=>i.id!==id);
  updateCart();
}
function removeItem(id){cart=cart.filter(i=>i.id!==id);updateCart();}
function updateCart(){
  saveCart();
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  const total=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);
  document.getElementById("cartCount").textContent=count;
  document.getElementById("cartTitleCount").textContent=`(${count})`;
  document.getElementById("cartTotal").textContent=peso(total);
  document.getElementById("checkoutTotal").textContent=peso(total);
  document.getElementById("checkoutButton").disabled=count===0;
  cartItems.innerHTML=cart.length?cart.map(item=>{
    const p=products.find(product=>product.id===item.id);
    return `<div class="cart-row">
      <div class="cart-thumb" style="background:${p.bg}">${p.emoji}</div>
      <div><h4>${p.name}</h4><span class="unit-price">${peso(p.price)} each</span>
        <div class="quantity-control"><button data-minus="${p.id}" aria-label="Decrease ${p.name} quantity">−</button><span>${item.quantity}</span><button data-plus="${p.id}" aria-label="Increase ${p.name} quantity">+</button></div>
        <button class="remove-button" data-remove="${p.id}">Remove</button>
      </div><span class="line-total">${peso(p.price*item.quantity)}</span>
    </div>`;
  }).join(""):`<div class="empty-search">Your cart is empty.<br>Add a few school essentials!</div>`;
}
function openCart(){cartPanel.classList.add("open");overlay.classList.add("active");cartPanel.setAttribute("aria-hidden","false");}
function closeCart(){cartPanel.classList.remove("open");overlay.classList.remove("active");cartPanel.setAttribute("aria-hidden","true");}
function openModal(id){document.getElementById(id).classList.add("open");document.getElementById(id).setAttribute("aria-hidden","false");overlay.classList.add("active");}
function closeModals(){document.querySelectorAll(".modal").forEach(m=>{m.classList.remove("open");m.setAttribute("aria-hidden","true");});overlay.classList.remove("active");}

productGrid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(Number(b.dataset.add));});
cartItems.addEventListener("click",e=>{
  const plus=e.target.closest("[data-plus]"),minus=e.target.closest("[data-minus]"),remove=e.target.closest("[data-remove]");
  if(plus)updateQuantity(Number(plus.dataset.plus),1);
  if(minus)updateQuantity(Number(minus.dataset.minus),-1);
  if(remove)removeItem(Number(remove.dataset.remove));
});
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("categoryFilter").addEventListener("change",renderProducts);
document.getElementById("cartToggle").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",()=>{closeCart();closeModals();});
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length)return;
  closeCart();document.getElementById("checkoutTotal").textContent=peso(cart.reduce((s,i)=>s+products.find(p=>p.id===i.id).price*i.quantity,0));openModal("checkoutModal");
});
document.querySelectorAll("[data-close-modal]").forEach(b=>b.addEventListener("click",closeModals));
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(!form.reportValidity())return;
  const data=new FormData(form);
  const orderItems=cart.map(i=>{const p=products.find(x=>x.id===i.id);return `${p.name} × ${i.quantity} — ${peso(p.price*i.quantity)}`;});
  const total=cart.reduce((s,i)=>s+products.find(p=>p.id===i.id).price*i.quantity,0);
  document.getElementById("confirmationMessage").textContent=`Thank you, ${data.get("fullName")}! Your demo order has been recorded.`;
  document.getElementById("confirmationDetails").innerHTML=`<strong>Order summary</strong><br>${orderItems.join("<br>")}<hr><strong>Total: ${peso(total)}</strong><br>Payment: ${data.get("payment")}<br>Shipping to: ${data.get("address")}`;
  cart=[];updateCart();form.reset();closeModals();openModal("confirmationModal");
});
document.getElementById("continueShopping").addEventListener("click",closeModals);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCart();closeModals();}});
renderProducts();updateCart();
