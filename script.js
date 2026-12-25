// Catalogue dynamique + Panier + Aperçu rapide — articles, prix, photos et coordonnées conservés.
const WHATSAPP_NUMBER = "33769558415";

const grid = document.getElementById("product-grid");
const filters = document.getElementById("filters");
const searchInput = document.getElementById("product-search");
const priceFilter = document.getElementById("price-filter");
const sortSelect = document.getElementById("product-sort");
const availableOnlyCheckbox = document.getElementById("available-only");
const countLabel = document.getElementById("product-count");
const emptyState = document.getElementById("empty-state");
const favoritesButton = document.getElementById("favorites-filter");
const favoritesCount = document.getElementById("favorites-count");

let activeCategory = "Tous";
let activeLabel = "";
let favoritesOnly = false;
let favorites = new Set();
let cart = [];

try { favorites = new Set(JSON.parse(localStorage.getItem("pokemonTunisieFavorites") || "[]")); } catch (_) {}
try { cart = JSON.parse(localStorage.getItem("pokemonTunisieCart") || "[]"); } catch (_) {}

function saveCart() {
  try { localStorage.setItem("pokemonTunisieCart", JSON.stringify(cart)); } catch (_) {}
}

function saveFavorites() {
  try { localStorage.setItem("pokemonTunisieFavorites", JSON.stringify([...favorites])); } catch (_) {}
}

function orderUrl(product) {
  const message = encodeURIComponent(`Bonjour, je suis intéressé(e) par : ${product.name} (${product.price} DT). Est-il disponible ?`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

function visibleProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase("fr");
  const maxPrice = priceFilter.value === "all" ? Infinity : Number(priceFilter.value);
  const onlyAvailable = availableOnlyCheckbox.checked;

  let result = products.filter(p => {
    const categoryMatch = activeCategory === "Tous" || p.category === activeCategory;
    const labelMatch = !activeLabel || (activeLabel === "special" && Boolean(p.specialEdition));
    const queryMatch = `${p.name} ${p.category} ${p.type || ""} ${p.label || ""}`.toLocaleLowerCase("fr").includes(query);
    const favoriteMatch = !favoritesOnly || favorites.has(p.name);
    const priceMatch = Number(p.price) <= maxPrice;
    const stockMatch = !onlyAvailable || Boolean(p.available);
    return categoryMatch && labelMatch && queryMatch && favoriteMatch && priceMatch && stockMatch;
  });

  const sort = sortSelect.value;
  if (sort === "price-asc") result.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") result.sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return result;
}

function updateFavoriteControls() {
  favoritesCount.textContent = favorites.size;
  favoritesButton.setAttribute("aria-pressed", String(favoritesOnly));
}

function renderProducts() {
  const shown = visibleProducts();
  countLabel.textContent = `${shown.length} article${shown.length > 1 ? "s" : ""} affiché${shown.length > 1 ? "s" : ""}`;
  emptyState.hidden = shown.length !== 0;

  grid.innerHTML = shown.map((p, idx) => {
    const isFav = favorites.has(p.name);
    return `
      <article class="product-card" data-index="${idx}">
        <div class="product-image qv-trigger" data-product-name="${safeText(p.name)}" title="Ouvrir la fiche produit" role="button" tabindex="0" aria-label="Ouvrir la fiche de ${safeText(p.name)}">
          <span class="product-label">${safeText(p.label || p.type || p.category)}</span>
          <button class="favorite-btn ${isFav ? "is-favorite" : ""}" type="button" data-favorite="${safeText(p.name)}" aria-label="${isFav ? "Retirer des favoris" : "Ajouter aux favoris"}" aria-pressed="${isFav}">${isFav ? "♥" : "♡"}</button>
          ${p.image
            ? `<img class="product-photo" src="${safeText(p.image)}" alt="${safeText(p.name)}" loading="lazy" tabindex="0" role="button" aria-label="Voir la photo de ${safeText(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`
            : ""}
          <span class="emoji" aria-hidden="true" style="${p.image ? "display:none" : ""}">${safeText(p.emoji || "🃏")}</span>
          <button class="product-details-btn" type="button" data-product-name="${safeText(p.name)}">Voir la fiche <span>↗</span></button>
        </div>
        <div class="product-info">
          <div class="product-category">${safeText(p.category)} <span>· ${safeText(p.type || "Article Pokémon")}</span></div>
          <h3 class="qv-trigger" data-product-name="${safeText(p.name)}" title="Aperçu rapide">${safeText(p.name)}</h3>
          <div class="product-stock-tag ${p.orderOnly ? "is-order" : (p.available ? "" : "is-sold")}">${p.orderOnly ? "● Sur commande" : (p.available ? "● Disponible" : "● Vendu")}</div>
          <div class="product-bottom">
            <span class="price">${p.originalPrice ? `<span class="price-current">${safeText(p.price)} DT</span><span class="price-old">${safeText(p.originalPrice)} DT</span>` : `${safeText(p.price)} DT`}</span>
            <div class="card-cta-group">
              ${p.orderOnly
                ? `<a class="order-small order-only" href="${orderUrl(p)}" target="_blank" rel="noopener">Sur commande ↗</a>`
                : (p.available
                  ? `<button class="add-cart-btn" type="button" data-add-cart="${safeText(p.name)}" title="Ajouter au panier">+ Panier</button>
                     <a class="order-small" href="${orderUrl(p)}" target="_blank" rel="noopener">Commander ↗</a>`
                  : `<span class="order-small sold">Vendu</span>`)}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");

  updateFavoriteControls();
}

/* Cart functionality */
const cartDrawer = document.getElementById("cart-drawer");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const cartCountEl = document.getElementById("cart-count");
const cartCheckoutLink = document.getElementById("cart-whatsapp-checkout");

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  cartCountEl.textContent = totalQty;
  cartTotalEl.textContent = `${totalPrice} DT`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<div class="cart-empty">Votre panier est vide.<br>Ajoutez des cartes ou coffrets depuis la boutique.</div>`;
    cartCheckoutLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Bonjour PokémonTunisie, je souhaite passer commande.")}`;
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${safeText(item.image || "images/pokemon-tunisie-logo.jpg")}" alt="${safeText(item.name)}">
      <div>
        <p class="cart-item-title">${safeText(item.name)}</p>
        <div class="cart-item-price">${safeText(Number(item.price) * item.qty)} DT</div>
        <div class="cart-qty">
          <button type="button" data-qty-change="${safeText(item.name)}" data-delta="-1" aria-label="Diminuer la quantité">−</button>
          <span>${item.qty}</span>
          <button type="button" data-qty-change="${safeText(item.name)}" data-delta="1" aria-label="Augmenter la quantité">+</button>
        </div>
      </div>
      <button class="cart-remove" type="button" data-remove-cart="${safeText(item.name)}" aria-label="Supprimer l'article">×</button>
    </div>
  `).join("");

  const lines = cart.map(item => `• ${item.name} x${item.qty} (${Number(item.price) * item.qty} DT)`).join("\n");
  const msg = `Bonjour PokémonTunisie, je souhaite commander :\n\n${lines}\n\nTotal estimé : ${totalPrice} DT\nMerci de me confirmer la disponibilité et la livraison en Tunisie.`;
  cartCheckoutLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function addToCart(productName) {
  const prod = products.find(p => p.name === productName);
  if (!prod || !prod.available) return;
  const existing = cart.find(item => item.name === prod.name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name: prod.name, price: Number(prod.price), image: prod.image, qty: 1 });
  }
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.getElementById("open-cart-btn").addEventListener("click", openCart);
document.getElementById("close-cart-btn").addEventListener("click", closeCart);
document.getElementById("cart-backdrop").addEventListener("click", closeCart);
document.getElementById("clear-cart-btn").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
});

cartItemsEl.addEventListener("click", event => {
  const qtyBtn = event.target.closest("[data-qty-change]");
  if (qtyBtn) {
    const name = qtyBtn.dataset.qtyChange;
    const delta = Number(qtyBtn.dataset.delta);
    const item = cart.find(i => i.name === name);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
      saveCart();
      renderCart();
    }
    return;
  }
  const removeBtn = event.target.closest("[data-remove-cart]");
  if (removeBtn) {
    cart = cart.filter(i => i.name !== removeBtn.dataset.removeCart);
    saveCart();
    renderCart();
  }
});

/* Quick-View Modal */
const qvModal = document.getElementById("quickview-modal");
let activeQuickviewProduct = null;

function openQuickView(productName) {
  const prod = products.find(p => p.name === productName);
  if (!prod) return;
  activeQuickviewProduct = prod;
  document.getElementById("qv-label").textContent = prod.label || prod.category;
  document.getElementById("qv-category").textContent = prod.category;
  document.getElementById("qv-title").textContent = prod.name;
  document.getElementById("qv-type").textContent = prod.type || "—";
  document.getElementById("qv-family").textContent = prod.category || "—";
  document.getElementById("qv-edition").textContent = prod.label || "Standard";
  document.getElementById("qv-desc").textContent = prod.description || "Article du catalogue PokémonTunisie.";
  document.getElementById("qv-price").innerHTML = prod.originalPrice
    ? `<strong>${safeText(prod.price)} DT</strong> <del>${safeText(prod.originalPrice)} DT</del>`
    : `${safeText(prod.price)} DT`;
  const imgEl = document.getElementById("qv-image");
  imgEl.src = prod.image || "images/pokemon-tunisie-logo.jpg";
  imgEl.alt = prod.name;

  const stockEl = document.getElementById("qv-stock");
  stockEl.textContent = prod.orderOnly ? "Sur commande" : (prod.available ? "En stock" : "Vendu");
  stockEl.classList.toggle("is-sold", !prod.available && !prod.orderOnly);
  stockEl.classList.toggle("is-order", Boolean(prod.orderOnly));

  const addBtn = document.getElementById("qv-add-cart");
  addBtn.disabled = !prod.available || Boolean(prod.orderOnly);
  addBtn.style.opacity = prod.available && !prod.orderOnly ? "1" : ".5";
  document.getElementById("qv-whatsapp").href = orderUrl(prod);

  qvModal.classList.add("open");
  qvModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeQuickView() {
  qvModal.classList.remove("open");
  qvModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.getElementById("close-qv-btn").addEventListener("click", closeQuickView);
qvModal.addEventListener("click", event => {
  if (event.target === qvModal) closeQuickView();
});
document.getElementById("qv-add-cart").addEventListener("click", () => {
  if (activeQuickviewProduct) {
    addToCart(activeQuickviewProduct.name);
    closeQuickView();
    openCart();
  }
});
document.getElementById("qv-zoom").addEventListener("click", () => {
  if (!activeQuickviewProduct) return;
  closeQuickView();
  openProductPhoto({
    src: activeQuickviewProduct.image || "images/pokemon-tunisie-logo.jpg",
    alt: activeQuickviewProduct.name
  });
});

/* Catalog events */
filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-category], button[data-label]");
  if (!button) return;
  if (button.dataset.label) {
    activeLabel = activeLabel === button.dataset.label ? "" : button.dataset.label;
    activeCategory = "Tous";
  } else {
    activeCategory = button.dataset.category;
    activeLabel = "";
  }
  filters.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button || (button.dataset.label && b.dataset.label === activeLabel)));
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);
priceFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);
availableOnlyCheckbox.addEventListener("change", renderProducts);

favoritesButton.addEventListener("click", () => {
  favoritesOnly = !favoritesOnly;
  renderProducts();
});

grid.addEventListener("keydown", event => {
  const imageSurface = event.target.closest(".product-image[data-product-name]");
  if (imageSurface && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openQuickView(imageSurface.dataset.productName);
  }
});

grid.addEventListener("click", event => {
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const name = favorite.dataset.favorite;
    favorites.has(name) ? favorites.delete(name) : favorites.add(name);
    saveFavorites();
    renderProducts();
    return;
  }

  const addCart = event.target.closest("[data-add-cart]");
  if (addCart) {
    addToCart(addCart.dataset.addCart);
    openCart();
    return;
  }

  const qvTrigger = event.target.closest("[data-product-name]");
  if (qvTrigger) {
    openQuickView(qvTrigger.dataset.productName);
    return;
  }

});

document.getElementById("reset-catalog").addEventListener("click", () => {
  activeCategory = "Tous";
  activeLabel = "";
  searchInput.value = "";
  priceFilter.value = "all";
  sortSelect.value = "featured";
  availableOnlyCheckbox.checked = false;
  favoritesOnly = false;
  filters.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.category === "Tous"));
  renderProducts();
});

document.getElementById("whatsapp-link").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Bonjour, je souhaite avoir des informations sur vos articles Pokémon.")}`;

/* Accessible responsive navigation */
const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.getElementById("primary-navigation");

function setNavigationOpen(open) {
  primaryNavigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  menuToggle.textContent = open ? "×" : "☰";
}

menuToggle.addEventListener("click", () => {
  setNavigationOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

primaryNavigation.addEventListener("click", event => {
  if (event.target.closest("a")) setNavigationOpen(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 650) setNavigationOpen(false);
});

/* Photo Lightbox */
const photoLightbox = document.getElementById("photo-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");

function openProductPhoto(photo) {
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt || "Photo du produit";
  lightboxCaption.textContent = photo.alt || "";
  photoLightbox.classList.add("open");
  photoLightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.querySelector(".lightbox-close").focus();
}

function closeProductPhoto() {
  photoLightbox.classList.remove("open");
  photoLightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

grid.addEventListener("keydown", event => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-photo")) {
    event.preventDefault();
    openProductPhoto(event.target);
  }
});

photoLightbox.addEventListener("click", event => {
  if (event.target === photoLightbox || event.target.closest(".lightbox-close")) closeProductPhoto();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (menuToggle.getAttribute("aria-expanded") === "true") setNavigationOpen(false);
    if (photoLightbox.classList.contains("open")) closeProductPhoto();
    else if (qvModal.classList.contains("open")) closeQuickView();
    else if (cartDrawer.classList.contains("open")) closeCart();
  }
});

renderProducts();
renderCart();
