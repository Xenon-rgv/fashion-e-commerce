const PRODUCTS = [
            { id: "lux-kaftan", name: "Luxury Kaftan", price: 28000, stock: 45, status: "trending", img: "/img/outfit6.jpeg" },
            { id: "senator-prem", name: "Premium Senator", price: 35000, stock: 30, status: "low", img: "/img/outfit5.jpg" },
            { id: "royal-agbada", name: "Royal Agbada", price: 55000, stock: 20, status: "low", img: "/img/outfit4.jpg" },
            { id: "casual-kaftan", name: "Casual Kaftan", price: 20000, stock: 50, img: "/img/outfit3.jpg" },
            { id: "classic-senator", name: "Classic Senator", price: 27000, stock: 35, img: "/img/outfit2.jpg" },
            { id: "premium-agbada", name: "Premium Agbada", price: 48000, stock: 25, img: "/img/outfit1.jpg" },
        ];

        const CART_KEY = "abraka_cart_v1";
        let cart = JSON.parse(sessionStorage.getItem(CART_KEY) || "[]");
        let quantities = {};

        const formatN = (n) => "₦" + n.toLocaleString();
        const saveCart = () => sessionStorage.setItem(CART_KEY, JSON.stringify(cart));

        const cartCountEl = document.getElementById("cartCount");
        const cartDrawer = document.getElementById("cartDrawer");
        const cartItemsEl = document.getElementById("cartItems");
        const cartTotalEl = document.getElementById("cartTotal");

        function createInStockCard(product) {
            const statusBadge = product.status === "low" 
                ? `<span class="bg-red-500 text-white w-[236px] h-[24px] text-center items-center justify-center flex text-[14px] font-roboto font-[600] leading-[24px] py-1 rounded">Almost sold out: Only ${product.stock} left</span>`
                : product.status === "trending"
                ? `<span class="bg-emerald-600 text-white w-[236px] h-[24px] text-center items-center justify-center flex text-[14px] font-roboto font-[600] leading-[24px] py-1 rounded">Fast selling. Only ${product.stock} left</span>`
                : "";

            return `
                <div class="bg-white rounded-lg shadow-md overflow-hidden flex-shrink-0 w-[236px] border border-gray-200 hover:shadow-lg transition-shadow">  
                    <div class="relative h-48 overflow-hidden">
                        <img src="${product.img}" alt="${product.name}" class="w-[236px] h-[192px] object-cover" />
                        ${statusBadge ? `<div class="absolute bottom-0 left-0">${statusBadge}</div>` : ''}
                    </div>
                    <div class="p-4">
                        <h3 class="font-semibold text-gray-900 mb-2">${product.name}</h3>
                        <div class="flex gap-2 mb-3">
                            <span class="text-xs ring-[0.2px] bg-blue-100 px-1 py-1 rounded-lg">Custom</span>
                            <span class="text-xs ring-[0.2px] bg-green-100 px-1 py-1 rounded-lg">Premium</span>
                        </div>
                        <div class="flex items-center gap-2 mb-4">
                            <span class="text-[20px] font-[600] font-roboto text-black leading-[140%]">${formatN(product.price)}</span>
                            <span class="text-sm text-gray-500">| ${product.stock} in stock</span>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center border border-gray-300 rounded-md">
                                <button class="p-2 hover:bg-gray-100 transition-colors qty-decrease" data-id="${product.id}">
                                    <svg class="h-2 w-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                                    </svg>
                                </button>
                                <span class="px-3 py-2 text-sm font-medium min-w-[3rem] text-center qty-display" data-id="${product.id}">0</span>
                                <button class="p-2 hover:bg-gray-100 transition-colors qty-increase" data-id="${product.id}">
                                    <svg class="h-2 w-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                                    </svg>
                                </button>
                            </div>
                            <button class="border border-gray-300 px-2 py-2 rounded-md text-sm hover:bg-gray-50 transition-colors flex-1 add-to-cart" data-id="${product.id}">
                                Add to cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        function populateProducts() {
            const inStockContainer = document.getElementById("productContainer");
            const moreStylesContainer = document.getElementById("productContainer2");

            PRODUCTS.forEach(p => {
                quantities[p.id] = 0;
                inStockContainer.innerHTML += createInStockCard(p);
                moreStylesContainer.innerHTML += createInStockCard(p);
            });
        }

        function updateQuantityDisplay(productId) {
            document.querySelectorAll(`.qty-display[data-id="${productId}"]`).forEach(el => {
                el.textContent = quantities[productId];
            });
        }

        function updateCartCount() {
            const total = cart.reduce((s, it) => s + it.qty, 0);
            cartCountEl.textContent = total;
        }

        function addToCart(productId) {
            const product = PRODUCTS.find(p => p.id === productId);
            if (!product) return;

            const qty = quantities[productId] || 1;
            const idx = cart.findIndex(i => i.id === productId);
            
            if (idx > -1) {
                cart[idx].qty += qty;
            } else {
                cart.push({ ...product, qty: qty });
            }
            
            quantities[productId] = 0;
            updateQuantityDisplay(productId);
            saveCart();
            updateCartCount();
            renderCartItems();
            showMiniPopover(product);
        }

        function showMiniPopover(product) {
            const popover = document.getElementById("miniPopover");
            document.getElementById("popoverImg").src = product.img;
            document.getElementById("popoverName").textContent = product.name;
            document.getElementById("popoverPrice").textContent = formatN(product.price);
            
            popover.classList.remove("hidden");
            popover.classList.add("fade-in");

            clearTimeout(window._miniHide);
            window._miniHide = setTimeout(() => popover.classList.add("hidden"), 6000);
        }

        function renderCartItems() {
            cartItemsEl.innerHTML = "";
            if (cart.length === 0) {
                cartItemsEl.innerHTML = '<div class="text-gray-500">Your cart is empty.</div>';
                cartTotalEl.textContent = formatN(0);
                return;
            }

            cart.forEach(item => {
                const div = document.createElement("div");
                div.className = "flex items-center gap-4 bg-white p-3 rounded-lg shadow-sm";
                div.innerHTML = `
                    <img src="${item.img}" alt="${item.name}" class="w-16 h-16 object-cover rounded-md">
                    <div class="flex-1 min-w-0">
                        <div class="font-medium text-sm truncate">${item.name}</div>
                        <div class="text-xs text-gray-500">${formatN(item.price)} each</div>
                        <div class="mt-2 flex items-center gap-2">
                            <button class="cart-decrease text-sm px-2 py-1 rounded-md border" data-id="${item.id}">-</button>
                            <div class="text-sm font-medium">${item.qty}</div>
                            <button class="cart-increase text-sm px-2 py-1 rounded-md border" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-medium">${formatN(item.price * item.qty)}</div>
                        <button class="remove text-xs text-red-500 mt-2" data-id="${item.id}">Remove</button>
                    </div>
                `;
                cartItemsEl.appendChild(div);
            });

            const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
            cartTotalEl.textContent = formatN(total);
        }

        function openCart() {
            cartDrawer.classList.add("drawer-open");
        }

        function closeCart() {
            cartDrawer.classList.remove("drawer-open");
        }

        function openWhatsAppCheckout() {
            if (cart.length === 0) {
                alert("Your cart is empty");
                return;
            }

            let msg = "Hello Grand Imperial Couture! I'd like to order:%0A%0A";
            cart.forEach(i => {
                msg += `${i.qty}x ${i.name} - ${formatN(i.price * i.qty)}%0A`;
            });
            msg += `%0ATotal: ${formatN(cart.reduce((s, i) => s + i.price * i.qty, 0))}`;

            window.open(`https://wa.me/2348100810030?text=${msg}`, "_blank");
        }

        // Event Listeners
        document.addEventListener("click", (e) => {
            if (e.target.closest(".qty-increase")) {
                const id = e.target.closest(".qty-increase").dataset.id;
                quantities[id] = (quantities[id] || 0) + 1;
                updateQuantityDisplay(id);
            } else if (e.target.closest(".qty-decrease")) {
                const id = e.target.closest(".qty-decrease").dataset.id;
                if (quantities[id] > 0) {
                    quantities[id]--;
                    updateQuantityDisplay(id);
                }
            } else if (e.target.closest(".add-to-cart")) {
                addToCart(e.target.closest(".add-to-cart").dataset.id);
            } else if (e.target.closest(".addBtn")) {
                addToCart(e.target.closest(".addBtn").dataset.id);
            } else if (e.target.closest(".viewBtn")) {
                openCart();
            } else if (e.target.closest(".cart-increase")) {
                const item = cart.find(i => i.id === e.target.closest(".cart-increase").dataset.id);
                if (item) {
                    item.qty++;
                    saveCart();
                    renderCartItems();
                    updateCartCount();
                }
            } else if (e.target.closest(".cart-decrease")) {
                const item = cart.find(i => i.id === e.target.closest(".cart-decrease").dataset.id);
                if (item && item.qty > 1) {
                    item.qty--;
                    saveCart();
                    renderCartItems();
                    updateCartCount();
                }
            } else if (e.target.closest(".remove")) {
                cart = cart.filter(i => i.id !== e.target.closest(".remove").dataset.id);
                saveCart();
                renderCartItems();
                updateCartCount();
            }
        });

        document.getElementById("cartToggle").addEventListener("click", openCart);
        document.getElementById("closeCart").addEventListener("click", closeCart);
        document.getElementById("checkoutBtn").addEventListener("click", openWhatsAppCheckout);
        document.getElementById("clearCart").addEventListener("click", () => {
            cart = [];
            saveCart();
            renderCartItems();
            updateCartCount();
        });

        document.getElementById("popoverContinue").addEventListener("click", () => {
            document.getElementById("miniPopover").classList.add("hidden");
        });

        document.getElementById("popoverWhats").addEventListener("click", () => {
            document.getElementById("miniPopover").classList.add("hidden");
            openWhatsAppCheckout();
        });

        // Initialize
        populateProducts();
        updateCartCount();
        renderCartItems();
