/* ===== Enquiry Cart ===== */

const CART_KEY = "gananika_enquiry_cart";
const CART_WHATSAPP = "917995597819";

let enquiryCart = [];

try {
    enquiryCart = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]"
    );

    if (!Array.isArray(enquiryCart)) {
        enquiryCart = [];
    }
} catch {
    enquiryCart = [];
}


/* Save cart */

function saveCart() {

    localStorage.setItem(
        CART_KEY,
        JSON.stringify(enquiryCart)
    );

    renderCart();

}


/* Convert price into number */

function cartPrice(price) {

    return Number(
        String(price).replace(/[₹,\s]/g, "")
    ) || 0;

}


/* Format price */

function formatCartPrice(price) {

    return "₹" + price.toLocaleString("en-IN");

}


/* Add product */

function addToCart(product, size) {

    if (
        (product.status || "").trim().toLowerCase()
        === "sold out"
    ) {
        alert("Sorry, this product is sold out.");
        return;
    }

    if (!size || !(product.sizes || []).includes(size)) {
        alert("Please select a valid size.");
        return;
    }

    const existing = enquiryCart.find(item =>
        item.id === product.id &&
        item.size === size
    );

    if (existing) {

        existing.quantity += 1;

    } else {

        enquiryCart.push({
            id: product.id,
            name: product.name,
            image: product.image,
            price: cartPrice(product.price),
            size: size,
            quantity: 1
        });

    }

    saveCart();
    showCartToast("Product added to enquiry cart");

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

    if (item.quantity <= 0) {
        enquiryCart.splice(index, 1);
    }

    saveCart();

}


/* Open cart */

function openCart() {

    document.getElementById("cartPanel")
        ?.classList.add("open");

    document.getElementById("cartOverlay")
        ?.classList.add("open");

    renderCart();

}


/* Close cart */

function closeCart() {

    document.getElementById("cartPanel")
        ?.classList.remove("open");

    document.getElementById("cartOverlay")
        ?.classList.remove("open");

}


/* Escape HTML */

function cartEscape(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[c]
    );

}


/* Display cart */

function renderCart() {

    const container =
        document.getElementById("cartItems");

    const totalElement =
        document.getElementById("cartTotal");

    const countElement =
        document.getElementById("cartCount");

    const enquiryButton =
        document.getElementById("cartEnquiryButton");

    const count = enquiryCart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const total = enquiryCart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity, 0
    );

    if (countElement) {
        countElement.textContent = count;
    }

    if (totalElement) {
        totalElement.textContent =
            formatCartPrice(total);
    }

    if (enquiryButton) {
        enquiryButton.disabled = !enquiryCart.length;
    }

    if (!container) return;

    if (!enquiryCart.length) {

        container.innerHTML = `
            <div class="cart-empty">
                <h3>Your enquiry cart is empty</h3>
                <p>Explore our collection and add your favourite products.</p>
                <button onclick="closeCart()">
                    Continue Shopping
                </button>
            </div>
        `;

        return;

    }

    container.innerHTML = enquiryCart.map(
        (item, index) => `

        <div class="cart-item">

            <img src="${cartEscape(item.image)}"
                 alt="${cartEscape(item.name)}">

            <div class="cart-item-info">

                <h4>${cartEscape(item.name)}</h4>

                <p>Product ID: ${cartEscape(item.id)}</p>

                <p>Size: ${cartEscape(item.size)}</p>

                <strong>
                    ${formatCartPrice(
                        item.price * item.quantity
                    )}
                </strong>

                <div class="cart-quantity">

                    <button onclick="changeCartQuantity(${index}, -1)">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button onclick="changeCartQuantity(${index}, 1)">
                        +
                    </button>

                </div>

                <button class="cart-remove"
                    onclick="removeCartItem(${index})">
                    Remove
                </button>

            </div>

        </div>

    `).join("");

}


/* Send WhatsApp enquiry */

function sendCartEnquiry() {

    if (!enquiryCart.length) {
        alert("Your enquiry cart is empty.");
        return;
    }

    let message =
        "Hello Gananika Collections by Sravya,\n\n" +
        "I am interested in the following products:\n\n";

    enquiryCart.forEach((item, index) => {

        message +=
            `${index + 1}. ${item.name}\n` +
            `Product ID: ${item.id}\n` +
            `Size: ${item.size}\n` +
            `Quantity: ${item.quantity}\n` +
            `Price: ${formatCartPrice(item.price)}\n` +
            `Subtotal: ${formatCartPrice(
                item.price * item.quantity
            )}\n\n`;

    });

    const total = enquiryCart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity, 0
    );

    message +=
        `Estimated Total: ${formatCartPrice(total)}\n\n` +
        "Please confirm availability, final price and delivery details. Thank you!";

    const url =
        `https://wa.me/${CART_WHATSAPP}?text=` +
        encodeURIComponent(message);

    window.open(url, "_blank", "noopener,noreferrer");

}


/* Product added notification */

function showCartToast(message) {

    document.querySelector(".cart-toast")?.remove();

    const toast = document.createElement("div");

    toast.className = "cart-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2500);

}


/* Initialize cart */

renderCart();

window.addEventListener("storage", event => {

    if (event.key === CART_KEY) {

        try {
            enquiryCart = JSON.parse(
                event.newValue || "[]"
            );

            if (!Array.isArray(enquiryCart)) {
                enquiryCart = [];
            }
        } catch {
            enquiryCart = [];
        }

        renderCart();

    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeCart();
    }

});
