/* ===== Enquiry Cart =====
   Customers add several dresses (with size and quantity) and send them all in
   one WhatsApp message. Kept in the browser (localStorage) – no backend needed.
   The cart panel is created here, so every page only needs a header button
   with onclick="openCart()" and <span id="cartCount">.                        */

const CART_KEY = "gananika_enquiry_cart";

let enquiryCart = readCart();

function readCart(text = localStorage.getItem(CART_KEY)) {
    try {
        const items = JSON.parse(text || "[]");
        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}


/* Save cart */

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(enquiryCart));
    } catch { /* private mode – the cart still works until the page is closed */ }
    renderCart();
}


/* Convert price into number */

function cartPrice(price) {
    return Number(String(price).replace(/[₹,\s]/g, "")) || 0;
}


/* Format price */

function formatCartPrice(price) {
    return "₹" + Math.round(price).toLocaleString("en-IN");
}


/* Add product */

function addToCart(product, size) {

    if (isSoldOut(product)) {
        showToast("Sorry, this dress is sold out.");
        return false;
    }

    if (!product.hasPrice) {
        showToast("Please enquire on WhatsApp for this dress’s price.");
        return false;
    }

    if (!size || !(product.sizes || []).includes(size)) {
        showToast("Please select your size first.");
        return false;
    }

    const existing = enquiryCart.find(item =>
        item.id === product.id && item.size === size
    );

    if (existing) {
        existing.quantity += 1;
    } else {
        enquiryCart.push({
            id: product.id,
            hasCode: product.hasCode,
            name: product.name,
            image: product.image,
            price: product.priceValue || cartPrice(product.price),
            mrp: product.mrpValue || 0,
            size,
            quantity: 1
        });
    }

    saveCart();
    showToast(`Added to enquiry cart – ${product.name} (${size})`);
    trackEvent("add_to_cart", { item_id: product.id, item_name: product.name, size });
    return true;
}


/* Remove product */

function removeCartItem(index) {
    enquiryCart.splice(index, 1);
    saveCart();
}


/* Change quantity */

function changeCartQuantity(index, change) {
    const item = enquiryCart[index];
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) enquiryCart.splice(index, 1);

    saveCart();
}


/* Cart panel (created once, on every page that loads cart.js) */

function buildCartPanel() {
    if (document.getElementById("cartPanel")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div id="cartOverlay" class="cart-overlay" onclick="closeCart()"></div>

        <aside id="cartPanel" class="cart-panel" role="dialog" aria-modal="true"
               aria-labelledby="cartTitle" aria-hidden="true">
            <div class="cart-header">
                <h2 id="cartTitle">Enquiry Cart</h2>
                <button type="button" onclick="closeCart()" aria-label="Close cart">&times;</button>
            </div>

            <div id="cartItems" class="cart-items"></div>

            <div class="cart-footer">
                <div class="cart-total">
                    <strong>Estimated Total</strong>
                    <strong id="cartTotal">₹0</strong>
                </div>
                <p class="cart-note">Final price, offers and availability will be confirmed on WhatsApp.</p>
                <button type="button" id="cartEnquiryButton" class="cart-enquiry-button"
                        onclick="sendCartEnquiry()">Enquire All on WhatsApp</button>
                <button type="button" class="cart-continue" onclick="closeCart()">Continue Shopping</button>
            </div>
        </aside>`);
}


/* Open cart */

let cartLastFocus = null;

function openCart() {
    buildCartPanel();
    cartLastFocus = document.activeElement;

    const panel = document.getElementById("cartPanel");
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    document.getElementById("cartOverlay").classList.add("open");
    document.body.classList.add("cart-open");

    renderCart();
    panel.querySelector(".cart-header button")?.focus();
}


/* Close cart */

function closeCart() {
    const panel = document.getElementById("cartPanel");
    if (!panel?.classList.contains("open")) return;

    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.getElementById("cartOverlay")?.classList.remove("open");
    document.body.classList.remove("cart-open");

    cartLastFocus?.focus?.();
}


/* Display cart */

function renderCart() {

    const container = document.getElementById("cartItems");
    const totalElement = document.getElementById("cartTotal");
    const enquiryButton = document.getElementById("cartEnquiryButton");

    const count = enquiryCart.reduce((sum, item) => sum + item.quantity, 0);
    const total = enquiryCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    document.querySelectorAll("#cartCount, [data-cart-count]").forEach(el => {
        el.textContent = count;
        el.hidden = count === 0;
    });

    if (totalElement) totalElement.textContent = formatCartPrice(total);
    if (enquiryButton) enquiryButton.disabled = !enquiryCart.length;

    if (!container) return;

    if (!enquiryCart.length) {
        container.innerHTML = `
            <div class="cart-empty">
                <h3>Your enquiry cart is empty</h3>
                <p>Explore our collection and add your favourite dresses.</p>
                <button type="button" onclick="closeCart()">Continue Shopping</button>
            </div>`;
        return;
    }

    container.innerHTML = enquiryCart.map((item, index) => `
        <div class="cart-item">
            <a href="product.html?id=${encodeURIComponent(item.id)}">
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"
                     referrerpolicy="no-referrer"
                     onerror="this.onerror=null;this.src='images/logo.jpeg'">
            </a>

            <div class="cart-item-info">
                <h4><a href="product.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.name)}</a></h4>
                ${item.hasCode !== false ? `<p>Code: ${escapeHTML(item.id)}</p>` : ""}
                <p>Size: ${escapeHTML(item.size)}</p>
                <p class="cart-item-price">
                    <strong>${formatCartPrice(item.price * item.quantity)}</strong>
                    ${item.mrp > item.price ? `<s>${formatCartPrice(item.mrp * item.quantity)}</s>` : ""}
                </p>

                <div class="cart-quantity">
                    <button type="button" aria-label="One less"
                            onclick="changeCartQuantity(${index}, -1)">−</button>
                    <span aria-label="Quantity">${item.quantity}</span>
                    <button type="button" aria-label="One more"
                            onclick="changeCartQuantity(${index}, 1)">+</button>
                </div>

                <button type="button" class="cart-remove"
                        onclick="removeCartItem(${index})">Remove</button>
            </div>
        </div>`).join("");
}


/* Send WhatsApp enquiry */

function sendCartEnquiry() {

    if (!enquiryCart.length) {
        showToast("Your enquiry cart is empty.");
        return;
    }

    const onWebsite = location.protocol.startsWith("http");

    let message =
        "Hello Gananika Collections by Sravya,\n\n" +
        "I am interested in the following dresses:\n\n";

    enquiryCart.forEach((item, index) => {
        message +=
            `${index + 1}. ${item.name}\n` +
            (item.hasCode !== false ? `Code: ${item.id}\n` : "") +
            `Size: ${item.size}\n` +
            `Quantity: ${item.quantity}\n` +
            `Price: ${formatCartPrice(item.price)}` +
            (item.mrp > item.price ? ` (MRP ${formatCartPrice(item.mrp)})` : "") + "\n" +
            `Subtotal: ${formatCartPrice(item.price * item.quantity)}\n` +
            (onWebsite ? `Link: ${productPageLink(item.id)}\n` : "") +
            "\n";
    });

    const total = enquiryCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    message +=
        `Estimated Total: ${formatCartPrice(total)}\n\n` +
        "Please confirm availability, final price and delivery details. Thank you!";

    trackEvent("generate_lead", { method: "whatsapp_cart", value: total, currency: "INR" });

    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
}


/* Kept for older code – the site now uses showToast() from settings.js */

function showCartToast(message) {
    showToast(message);
}


/* Initialize cart */

buildCartPanel();
renderCart();

// Keep the cart in step when it changes in another tab.
window.addEventListener("storage", event => {
    if (event.key === CART_KEY) {
        enquiryCart = readCart(event.newValue);
        renderCart();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
});
