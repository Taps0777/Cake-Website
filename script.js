const STORAGE_KEY = "cake_studio_cart_v1";
const DELIVERY_CHARGE = 60;
const FREE_DELIVERY_THRESHOLD = 500;

const EMAILJS_CONFIG = {
  publicKey: "YOUR_PUBLIC_KEY",
  serviceId: "YOUR_SERVICE_ID",
  templateId: "YOUR_TEMPLATE_ID"
};

const products = [
  {
    id: "choco-truffle",
    name: "Chocolate Truffle Cake",
    category: "Chocolate",
    price: 349,
    image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=900&q=80",
    description: "Rich chocolate sponge with smooth truffle ganache.",
    rating: 4.9,
    reviews: 218
  },
  {
    id: "choco-hazelnut",
    name: "Hazelnut Crunch Cake",
    category: "Chocolate",
    price: 429,
    image: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=80",
    description: "Crunchy hazelnut layers with dark chocolate mousse.",
    rating: 4.8,
    reviews: 143
  },
  {
    id: "vanilla-delight",
    name: "Vanilla Delight Cake",
    category: "Vanilla",
    price: 299,
    image: "https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=900&q=80",
    description: "Classic vanilla cake with whipped cream frosting.",
    rating: 4.7,
    reviews: 164
  },
  {
    id: "red-velvet",
    name: "Red Velvet Cream Cake",
    category: "Vanilla",
    price: 379,
    image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=80",
    description: "Soft red velvet sponge and cream cheese frosting.",
    rating: 4.9,
    reviews: 201
  },
  {
    id: "fruit-fantasy",
    name: "Fresh Fruit Fantasy",
    category: "Fruit",
    price: 459,
    image: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=900&q=80",
    description: "Seasonal fruits layered on light vanilla cream.",
    rating: 4.8,
    reviews: 132
  },
  {
    id: "strawberry-cloud",
    name: "Strawberry Cloud Cake",
    category: "Fruit",
    price: 419,
    image: "https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=900&q=80",
    description: "Fresh strawberry compote and airy sponge layers.",
    rating: 4.7,
    reviews: 95
  },
  {
    id: "custom-photo",
    name: "Custom Photo Cake",
    category: "Custom",
    price: 699,
    image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=900&q=80",
    description: "Personalized edible print cake for celebrations.",
    rating: 4.9,
    reviews: 176
  },
  {
    id: "wedding-tier",
    name: "Elegant Wedding Tier",
    category: "Custom",
    price: 1499,
    image: "https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=900&q=80",
    description: "Three-tier fondant cake for premium events.",
    rating: 5.0,
    reviews: 88
  },
  {
    id: "cupcake-box",
    name: "Assorted Cupcake Box",
    category: "Cupcakes",
    price: 320,
    image: "https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=900&q=80",
    description: "Box of 6 assorted cupcakes with premium toppings.",
    rating: 4.8,
    reviews: 241
  }
];

const state = {
  selectedCategory: "All",
  query: "",
  cart: loadCart()
};

const els = {
  categoryFilters: document.getElementById("categoryFilters"),
  searchInput: document.getElementById("searchInput"),
  productsGrid: document.getElementById("productsGrid"),
  cartDrawer: document.getElementById("cartDrawer"),
  cartItems: document.getElementById("cartItems"),
  subtotalValue: document.getElementById("subtotalValue"),
  deliveryValue: document.getElementById("deliveryValue"),
  totalValue: document.getElementById("totalValue"),
  cartCountBadge: document.getElementById("cartCountBadge"),
  openCartBtn: document.getElementById("openCartBtn"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  checkoutModal: document.getElementById("checkoutModal"),
  closeCheckoutBtn: document.getElementById("closeCheckoutBtn"),
  checkoutForm: document.getElementById("checkoutForm"),
  toastContainer: document.getElementById("toastContainer"),
  scrollTopBtn: document.getElementById("scrollTopBtn")
};

init();

function init() {
  initEmailJs();
  renderCategories();
  renderProducts();
  renderCart();
  setupEventListeners();
  setupScrollAnimations();
  handleScrollUi();
}

function initEmailJs() {
  if (window.emailjs && EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY") {
    window.emailjs.init({
      publicKey: EMAILJS_CONFIG.publicKey
    });
  }
}

function setupEventListeners() {
  els.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    renderProducts();
  });

  els.openCartBtn.addEventListener("click", () => toggleCart(true));
  els.closeCartBtn.addEventListener("click", () => toggleCart(false));
  els.checkoutBtn.addEventListener("click", openCheckout);
  els.closeCheckoutBtn.addEventListener("click", closeCheckout);

  els.checkoutModal.addEventListener("click", (event) => {
    if (event.target === els.checkoutModal) closeCheckout();
  });

  els.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

  window.addEventListener("scroll", handleScrollUi);
  els.scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((item) => item.category))];
  els.categoryFilters.innerHTML = categories
    .map((category) => {
      const active = category === state.selectedCategory ? "active" : "";
      return `<button class="chip ${active}" type="button" data-category="${category}">${category}</button>`;
    })
    .join("");

  Array.from(els.categoryFilters.querySelectorAll(".chip")).forEach((chip) => {
    chip.addEventListener("click", () => {
      state.selectedCategory = chip.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const filtered = products.filter((item) => {
    const inCategory = state.selectedCategory === "All" || item.category === state.selectedCategory;
    const inSearch =
      item.name.toLowerCase().includes(state.query) ||
      item.description.toLowerCase().includes(state.query) ||
      item.category.toLowerCase().includes(state.query);
    return inCategory && inSearch;
  });

  if (!filtered.length) {
    els.productsGrid.innerHTML = '<div class="empty-state">No products found for your search.</div>';
    return;
  }

  els.productsGrid.innerHTML = filtered
    .map(
      (item, index) => `
      <article class="product-card reveal" style="transition-delay:${Math.min(index * 70, 280)}ms">
        <img src="${item.image}" alt="${item.name}">
        <div class="product-body">
          <h4>${item.name}</h4>
          <p>${item.description}</p>
          <div class="meta">
            <span class="rating"><i class="fa-solid fa-star"></i> ${item.rating} (${item.reviews})</span>
            <span class="price">${formatINR(item.price)}</span>
          </div>
          <button class="primary-btn" type="button" data-add-id="${item.id}">Add to Cart</button>
        </div>
      </article>
    `
    )
    .join("");

  setupScrollAnimations();

  Array.from(document.querySelectorAll("[data-add-id]")).forEach((button) => {
    button.addEventListener("click", () => addToCart(button.dataset.addId));
  });
}

function setupScrollAnimations() {
  const revealNodes = document.querySelectorAll(".reveal");
  if (!revealNodes.length) return;

  if (!("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealNodes.forEach((node) => {
    if (!node.classList.contains("in-view")) observer.observe(node);
  });
}

function handleScrollUi() {
  if (window.scrollY > 280) {
    els.scrollTopBtn.classList.add("visible");
  } else {
    els.scrollTopBtn.classList.remove("visible");
  }
}

function addToCart(productId) {
  const existing = state.cart.find((entry) => entry.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  renderCart();
  showToast("Added to cart", "success");
}

function renderCart() {
  const entries = state.cart
    .map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      return product ? { ...product, quantity: entry.quantity } : null;
    })
    .filter(Boolean);

  if (!entries.length) {
    els.cartItems.innerHTML = '<div class="empty-state">Your cart is empty.</div>';
  } else {
    els.cartItems.innerHTML = entries
      .map(
        (item) => `
        <article class="cart-item">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <h5>${item.name}</h5>
            <p>${formatINR(item.price)}</p>
            <div class="qty-wrap">
              <button type="button" data-qty-minus="${item.id}" aria-label="Decrease quantity">-</button>
              <strong>${item.quantity}</strong>
              <button type="button" data-qty-plus="${item.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="remove-btn" type="button" data-remove-id="${item.id}" aria-label="Remove item">
            <i class="fa-solid fa-trash"></i>
          </button>
        </article>
      `
      )
      .join("");
  }

  bindCartButtons();

  const subtotal = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal > FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_CHARGE;
  const total = subtotal + delivery;

  const count = entries.reduce((sum, item) => sum + item.quantity, 0);
  els.cartCountBadge.textContent = String(count);
  els.subtotalValue.textContent = formatINR(subtotal);
  els.deliveryValue.textContent = formatINR(delivery);
  els.totalValue.textContent = formatINR(total);
  els.checkoutBtn.disabled = !entries.length;
}

function bindCartButtons() {
  Array.from(document.querySelectorAll("[data-qty-plus]")).forEach((button) => {
    button.addEventListener("click", () => updateQuantity(button.dataset.qtyPlus, +1));
  });
  Array.from(document.querySelectorAll("[data-qty-minus]")).forEach((button) => {
    button.addEventListener("click", () => updateQuantity(button.dataset.qtyMinus, -1));
  });
  Array.from(document.querySelectorAll("[data-remove-id]")).forEach((button) => {
    button.addEventListener("click", () => removeFromCart(button.dataset.removeId));
  });
}

function updateQuantity(productId, delta) {
  const entry = state.cart.find((item) => item.id === productId);
  if (!entry) return;
  entry.quantity += delta;
  if (entry.quantity <= 0) {
    state.cart = state.cart.filter((item) => item.id !== productId);
  }
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
  showToast("Item removed", "info");
}

function toggleCart(open) {
  els.cartDrawer.classList.toggle("open", open);
  els.cartDrawer.setAttribute("aria-hidden", String(!open));
}

function openCheckout() {
  if (!state.cart.length) {
    showToast("Add items before checkout", "error");
    return;
  }
  els.checkoutModal.classList.add("open");
  els.checkoutModal.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  els.checkoutModal.classList.remove("open");
  els.checkoutModal.setAttribute("aria-hidden", "true");
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();
  const formData = new FormData(els.checkoutForm);
  const payload = Object.fromEntries(formData.entries());

  if (!payload.name || !payload.email || !payload.phone || !payload.address) {
    showToast("Please fill all required details", "error");
    return;
  }

  const order = buildOrderPayload(payload);
  let emailSent = false;

  if (
    window.emailjs &&
    EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY" &&
    EMAILJS_CONFIG.serviceId !== "YOUR_SERVICE_ID" &&
    EMAILJS_CONFIG.templateId !== "YOUR_TEMPLATE_ID"
  ) {
    try {
      await window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, order);
      emailSent = true;
    } catch (error) {
      showToast("Order saved but email failed. Check EmailJS settings.", "error");
      console.error(error);
    }
  }

  showToast(emailSent ? "Order placed and email sent!" : "Order placed. Configure EmailJS to enable emails.", "success");

  state.cart = [];
  saveCart();
  renderCart();
  toggleCart(false);
  closeCheckout();
  els.checkoutForm.reset();
}

function buildOrderPayload(customer) {
  const items = state.cart
    .map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      if (!product) return null;
      return `${product.name} x${entry.quantity} - ${formatINR(product.price * entry.quantity)}`;
    })
    .filter(Boolean);

  const subtotal = state.cart.reduce((sum, entry) => {
    const product = products.find((item) => item.id === entry.id);
    return product ? sum + product.price * entry.quantity : sum;
  }, 0);
  const delivery = subtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const total = subtotal + delivery;

  return {
    customer_name: customer.name,
    customer_email: customer.email,
    customer_phone: customer.phone,
    delivery_address: customer.address,
    special_instructions: customer.notes || "N/A",
    order_items: items.join("\n"),
    subtotal: formatINR(subtotal),
    delivery_charge: formatINR(delivery),
    total: formatINR(total),
    order_date: new Date().toLocaleString("en-IN")
  };
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 2600);
}

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
}

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Failed to parse cart", error);
    return [];
  }
}
