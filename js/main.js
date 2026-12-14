/* Funksionet e përbashkëta: menuja, shporta, produktet, faqet e produktit dhe shportës */
const $ = (selector) => document.querySelector(selector);
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100);

/* ----- Menuja në celular ----- */
const menuToggle = $(".menu-toggle");
if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const isOpen = $(".main-nav").classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });
}

/* ----- Njoftimi (toast) ----- */
function showToast(message) {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ----- Shporta (ruhet në localStorage si listë {id, q}) ----- */
function getCart() {
  try { return JSON.parse(localStorage.getItem("cart")) || []; } catch (e) { return []; }
}
function saveCart(cart) {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {}
  updateCartBadge();
}
function updateCartBadge() {
  $("#cart-count").textContent = getCart().reduce((sum, item) => sum + item.q, 0);
}
function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  item ? (item.q += qty) : cart.push({id, q: qty});
  saveCart(cart);
  showToast(findProduct(id).name + " u shtua në shportë ✓");
}
updateCartBadge();

/* ----- Karta e produktit (article) me lidhje te faqja e produktit ----- */
function createProduct(p) {
  const article = document.createElement("article");
  article.className = "product";
  article.dataset.category = p.category;
  article.innerHTML = `
    <span class="discount">-${discountOf(p)}%</span>
    <a class="product-img" href="produkti.html?id=${p.id}" aria-label="${p.name}">${p.emoji}</a>
    <div class="product-body">
      <small>${p.category}</small>
      <h3><a href="produkti.html?id=${p.id}">${p.name}</a></h3>
      <p class="price">${p.price}€<s>${p.oldPrice}€</s></p>
      <button class="btn" type="button">🛒 Shto në shportë</button>
    </div>`;
  article.querySelector("button").addEventListener("click", () => addToCart(p.id));
  return article;
}

function renderProducts(container, list) {
  if (!container) return;
  container.replaceChildren();
  if (!list.length) {
    container.textContent = "Asnjë produkt nuk u gjet.";
    return;
  }
  list.forEach((p) => container.append(createProduct(p)));
}

/* ----- Seksionet me produkte në faqe të ndryshme ----- */
renderProducts($("#featured-products"), PRODUCTS.slice(0, 8));
renderProducts($("#deals"), [...PRODUCTS].sort((a, b) => discountOf(b) - discountOf(a)).slice(0, 4));
renderProducts($("#new-products"), PRODUCTS.slice(-4));
renderProducts($("#suggested"), PRODUCTS.slice(4, 8));

/* ----- Faqja Produktet: filtrim dhe renditje ----- */
const productList = $("#product-list");
if (productList) {
  const filterForm = $("#filter-form");
  const startCategory = new URLSearchParams(location.search).get("c");
  if (startCategory) {
    const radio = filterForm.querySelector(`input[value="${startCategory}"]`);
    if (radio) radio.checked = true;
  }
  const applyFilters = () => {
    const category = filterForm.elements.category.value;
    const sort = filterForm.elements.sort.value;
    const list = PRODUCTS.filter((p) => !category || p.category === category);
    if (sort === "asc") list.sort((a, b) => a.price - b.price);
    if (sort === "desc") list.sort((a, b) => b.price - a.price);
    renderProducts(productList, list);
  };
  filterForm.addEventListener("change", applyFilters);
  applyFilters();
}

/* ----- Faqja e produktit (produkti.html?id=...) ----- */
const detail = $("#product-detail");
if (detail) {
  const id = new URLSearchParams(location.search).get("id");
  const p = findProduct(id) || PRODUCTS[0];
  let qty = 1;
  document.title = p.name + " | ShopKS";
  detail.innerHTML = `
    <div class="detail-img" data-category="${p.category}">${p.emoji}</div>
    <div class="detail-info">
      <p class="breadcrumb"><a href="index.html">Ballina</a> › <a href="produktet.html?c=${p.category}">${p.category}</a> › ${p.name}</p>
      <h1>${p.name}</h1>
      <p class="price">${p.price}€<s>${p.oldPrice}€</s></p>
      <p>Produkt origjinal i kategorisë ${p.category}, me ${discountOf(p)}% zbritje. Kursen ${p.oldPrice - p.price}€ sot!</p>
      <ul class="specs">
        <li>✔ Garancion 2 vjet</li>
        <li>✔ Dërgesë e shpejtë 1–3 ditë pune</li>
        <li>✔ Kthim brenda 14 ditëve</li>
      </ul>
      <div class="buy-row">
        <div class="qty"><button type="button" id="q-minus" aria-label="Pakëso">−</button><span id="q-val">1</span><button type="button" id="q-plus" aria-label="Shto">+</button></div>
        <button class="btn" type="button" id="add-btn">🛒 Shto në shportë</button>
        <a class="btn btn-outline" href="shporta.html">Shko te shporta</a>
      </div>
    </div>`;
  const showQty = () => ($("#q-val").textContent = qty);
  $("#q-minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); showQty(); });
  $("#q-plus").addEventListener("click", () => { qty++; showQty(); });
  $("#add-btn").addEventListener("click", () => addToCart(p.id, qty));

  const sameCategory = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  const others = PRODUCTS.filter((x) => x.category !== p.category);
  renderProducts($("#related-products"), [...sameCategory, ...others].slice(0, 4));
}

/* ----- Faqja e shportës ----- */
const cartBox = $("#cart-content");
if (cartBox) {
  const renderCart = () => {
    const cart = getCart();
    if (!cart.length) {
      cartBox.innerHTML = `<div class="empty-cart"><p class="big">🛒</p><h2>Shporta është bosh</h2>
        <p>Shto produkte për të vazhduar.</p><a class="btn" href="produktet.html">Fillo blerjen</a></div>`;
      return;
    }
    let subtotal = 0;
    const rows = cart.map((item) => {
      const p = findProduct(item.id);
      subtotal += p.price * item.q;
      return `<article class="cart-item">
        <a class="cart-emoji" data-category="${p.category}" href="produkti.html?id=${p.id}">${p.emoji}</a>
        <div class="cart-info"><h3><a href="produkti.html?id=${p.id}">${p.name}</a></h3><small>${p.category}</small><p>${p.price}€ / copë</p></div>
        <div class="qty"><button type="button" data-act="dec" data-id="${p.id}">−</button><span>${item.q}</span><button type="button" data-act="inc" data-id="${p.id}">+</button></div>
        <p class="line-total">${(p.price * item.q).toFixed(2)}€</p>
        <button class="remove" type="button" data-act="remove" data-id="${p.id}" aria-label="Hiq produktin">✕</button>
      </article>`;
    }).join("");
    const shipping = subtotal >= 50 ? 0 : 3;
    cartBox.innerHTML = `<div class="cart-layout">
      <div class="cart-items">${rows}</div>
      <aside class="cart-summary" aria-label="Përmbledhja">
        <h3>Përmbledhja</h3>
        <p class="sum-row"><span>Nëntotali</span><span>${subtotal.toFixed(2)}€</span></p>
        <p class="sum-row"><span>Dërgesa</span><span>${shipping ? shipping + "€" : "Falas"}</span></p>
        <p class="sum-row sum-total"><span>Totali</span><span>${(subtotal + shipping).toFixed(2)}€</span></p>
        <button class="btn btn-block" type="button" data-act="checkout">Përfundo porosinë</button>
        <button class="btn btn-outline btn-block" type="button" data-act="clear">Pastro shportën</button>
        <p class="form-link"><a href="produktet.html">← Vazhdo blerjen</a></p>
      </aside></div>`;
  };

  cartBox.addEventListener("click", (e) => {
    const button = e.target.closest("[data-act]");
    if (!button) return;
    const id = Number(button.dataset.id);
    let cart = getCart();
    const item = cart.find((i) => i.id === id);
    switch (button.dataset.act) {
      case "inc": item.q++; break;
      case "dec": item.q = Math.max(1, item.q - 1); break;
      case "remove": cart = cart.filter((i) => i.id !== id); break;
      case "clear": cart = []; break;
      case "checkout": cart = []; showToast("Faleminderit! Porosia u pranua 🎉"); break;
    }
    saveCart(cart);
    renderCart();
  });
  renderCart();
}

/* ----- Faqja Kontakti ----- */
const contactForm = $("#contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("Mesazhi u dërgua me sukses ✓");
    contactForm.reset();
  });
}
