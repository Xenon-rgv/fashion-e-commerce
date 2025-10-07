const PRODUCTS = [
  {
    id: "lux-kaftan",
    name: "lux-kaftan",
    price: 28000,
    img: "outfit9.jpeg",
  },
  {
    id: "senator-prem",
    name: "Senator Premium",
    price: 35000,
    img: "outfit5.jpg",
  },
  {
    id: "royal-agbada",
    name: "Royal Agbada",
    price: 55000,
    img: "outfit4.jpg",
  },
  {
    id: "casual-kaftan",
    name: "Casual Kaftan",
    price: 20000,
    img: "outfit7.jpeg",
  },
  {
    id: "classic-senator",
    name: "Classic Senator",
    price: 27000,
    img: "outfit6.jpeg",
  },
  {
    id: "simple-agbada",
    name: "premium kaftan",
    price: 40000,
    img: "outfit8.jpeg",
  },
];

const CART_KEY = "abraka_cart_v1";
let cart = JSON.parse(sessionStorage.getItem(CART_KEY) || "[]");

const formatN = (n) => "₦" + n.toLocaleString();
const saveCart = () => sessionStorage.setItem(CART_KEY, JSON.stringify(cart));

const cardTemplate = document.getElementById("product-card-template");
const trendingWrap = document.querySelector("#trending > div.grid");
const normalGrid = document.getElementById("normal-grid");
const cartCountEl = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartToggle = document.getElementById("cartToggle");
const closeCartBtn = document.getElementById("closeCart");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCart");

const miniPopover = document.getElementById("miniPopover");
const popImg = document.getElementById("popoverImg");
const popName = document.getElementById("popoverName");
const popPrice = document.getElementById("popoverPrice");
const popContinue = document.getElementById("popoverContinue");
const popWhats = document.getElementById("popoverWhats");

function createCard(product) {
  const tpl = cardTemplate.content.cloneNode(true);
  const img = tpl.querySelector("img");
  const title = tpl.querySelector("h4");
  const price = tpl.querySelector(".price");
  const addBtn = tpl.querySelector(".addBtn");
  const viewBtn = tpl.querySelector(".viewBtn");

  img.src = product.img;
  img.alt = product.name;
  title.textContent = product.name;
  price.textContent = formatN(product.price);

  addBtn.addEventListener("click", () => addToCart(product));
  viewBtn.addEventListener("click", () => showProductQuickView(product));

  return tpl;
}

function populateProducts() {
  const trendingGrid = document.querySelector("#trending .grid");
  trendingGrid.innerHTML = "";
  PRODUCTS.slice(0, 3).forEach((p) => trendingGrid.appendChild(createCard(p)));

  normalGrid.innerHTML = "";
  PRODUCTS.forEach((p) => normalGrid.appendChild(createCard(p)));
}

function updateCartCount() {
  const totalQty = cart.reduce((s, it) => s + it.qty, 0);
  cartCountEl.textContent = totalQty;
}

function addToCart(product) {
  const idx = cart.findIndex((i) => i.id === product.id);
  if (idx > -1) {
    cart[idx].qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      qty: 1,
    });
  }
  saveCart();
  updateCartCount();
  renderCartItems();
  showMiniPopover(product);
}

function showMiniPopover(product) {
  popImg.src = product.img;
  popName.textContent = product.name;
  popPrice.textContent = formatN(product.price);
  miniPopover.classList.remove("hidden");
  miniPopover.classList.add("fade-in");

  clearTimeout(window._miniHide);
  window._miniHide = setTimeout(
    () => miniPopover.classList.add("hidden"),
    6000
  );
}

popContinue.addEventListener("click", () => {
  miniPopover.classList.add("hidden");
});

popWhats.addEventListener("click", () => {
  miniPopover.classList.add("hidden");
  openWhatsAppCheckout();
});

function showProductQuickView(product) {
  openCart();
  const idx = cart.findIndex((i) => i.id === product.id);
  if (idx === -1) {
    const el = document.querySelector('[data-pid="' + product.id + '"]');
    if (el) {
      el.classList.add("ring-2", "ring-emerald-300");
      setTimeout(() => el.classList.remove("ring-2", "ring-emerald-300"), 1200);
    }
  }
}

function renderCartItems() {
  cartItemsEl.innerHTML = "";
  if (cart.length === 0) {
    cartItemsEl.innerHTML =
      '<div class="text-gray-500">Your cart is empty.</div>';
    cartTotalEl.textContent = formatN(0);
    return;
  }

  cart.forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.className =
      "flex items-center gap-4 bg-white p-3 rounded-lg shadow-sm";
    wrapper.setAttribute("data-pid", item.id);

    wrapper.innerHTML = `
                    <img src="${item.img}" alt="${
      item.name
    }" class="w-16 h-16 object-cover rounded-md">
                    <div class="flex-1 min-w-0">
                        <div class="font-medium text-sm truncate">${
                          item.name
                        }</div>
                        <div class="text-xs text-gray-500">${formatN(
                          item.price
                        )} each</div>
                        <div class="mt-2 flex items-center gap-2">
                            <button class="decrease text-sm px-2 py-1 rounded-md border">-</button>
                            <div class="text-sm font-medium qty">${
                              item.qty
                            }</div>
                            <button class="increase text-sm px-2 py-1 rounded-md border">+</button>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-medium">${formatN(
                          item.price * item.qty
                        )}</div>
                        <button class="remove text-xs text-red-500 mt-2">Remove</button>
                    </div>
                `;

    wrapper.querySelector(".increase").addEventListener("click", () => {
      item.qty += 1;
      saveCart();
      renderCartItems();
      updateCartCount();
    });
    wrapper.querySelector(".decrease").addEventListener("click", () => {
      if (item.qty > 1) {
        item.qty -= 1;
        saveCart();
        renderCartItems();
        updateCartCount();
      } else removeFromCart(item.id);
    });
    wrapper.querySelector(".remove").addEventListener("click", () => {
      removeFromCart(item.id);
    });

    cartItemsEl.appendChild(wrapper);
  });

  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
  cartTotalEl.textContent = formatN(total);
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCartItems();
  updateCartCount();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCartItems();
  updateCartCount();
}

function openCart() {
  cartDrawer.classList.add("drawer-open");
  cartDrawer.classList.remove("drawer");
}
function closeCart() {
  cartDrawer.classList.remove("drawer-open");
  cartDrawer.classList.add("drawer");
}

cartToggle.addEventListener("click", () => {
  openCart();
});
closeCartBtn.addEventListener("click", () => {
  closeCart();
});
clearCartBtn.addEventListener("click", () => {
  clearCart();
});

function openWhatsAppCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty");
    return;
  }
  const phone = "2348100810030";

  let msg =
    "Hello Grand imperial couture, I'd like to order the following items from your website:%0A";
  cart.forEach((i) => {
    msg += `- ${i.qty} x ${i.name} (${formatN(i.price)})%0A`;
  });
  msg += `%0ATotal: ${formatN(
    cart.reduce((s, i) => s + i.price * i.qty, 0)
  )}%0A`;
  msg += `%0AWebsite: ${encodeURIComponent(window.location.href)}%0A`;
  msg += `%0AReferred from website.`;

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

checkoutBtn.addEventListener("click", openWhatsAppCheckout);

function init() {
  populateProducts();
  updateCartCount();
  renderCartItems();

  cartDrawer.classList.add("drawer");

  document.addEventListener("click", (e) => {
    if (!miniPopover.contains(e.target) && !e.target.matches(".addBtn")) {
    }
  });
}

init();
