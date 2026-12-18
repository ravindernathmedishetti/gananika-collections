/* =====================================================================
   Dress page: details, sizes, enquiry, cart, wishlist, share, size guide,
   photo gallery and zoom.
   ===================================================================== */

const productPage = document.querySelector(".product-page");

Promise.all([productsReady, settingsReady]).then(() => {

    /* ----- Get selected product ----- */

    const params = new URLSearchParams(location.search);

    const current = PRODUCTS.find(
        p => String(p.id) === params.get("id")
    );

    productPage?.classList.remove("loading");

    showRelated(current);

    if (!current) {
        // Old or wrong link (e.g. the product was removed or hidden in the sheet).
        document.querySelector(".product-detail").hidden = true;
        document.querySelector(".product-extra").hidden = true;
        document.getElementById("notFound").hidden = false;
        document.title = "Dress not found | Gananika Collections";
        return;
    }

    const soldOut = isSoldOut(current);

    /* ----- Product details ----- */

    document.title = `${current.name} | Gananika Collections`;

    document.querySelector('meta[name="description"]')?.setAttribute(
        "content",
        `${current.name} – ${current.price}. ${current.description || "Enquire on WhatsApp at Gananika Collections by Sravya."}`.slice(0, 160)
    );

    document.getElementById("crumbName").textContent = current.name;

    document.getElementById("detailCategory").textContent =
        (current.category || "Gananika Collections").toUpperCase();

    document.getElementById("detailName").textContent = current.name;

    if (current.hasCode) {
        const codeEl = document.getElementById("detailCode");
        codeEl.textContent = `Code: ${current.id}`;
        codeEl.hidden = false;
    }

    // Badges: the sheet's Badge column, the discount and sold out.
    const badges = [
        current.badge && `<span class="product-badge">${escapeHTML(current.badge)}</span>`,
        current.discountPercent && !soldOut && `<span class="discount-badge">${current.discountPercent}% OFF</span>`,
        soldOut && `<span class="sold-out-badge">SOLD OUT</span>`
    ].filter(Boolean);

    const badgeBox = document.getElementById("detailBadges");
    badgeBox.innerHTML = badges.join("");
    badgeBox.hidden = !badges.length;

    document.getElementById("detailPrice").innerHTML = priceHTML(current);

    if (current.mrp && !soldOut) {
        const saving = document.getElementById("detailSaving");
        saving.textContent = `You save ${rupees(current.mrpValue - current.priceValue)}`;
        saving.hidden = false;
    }

    if (current.stockLeft && !soldOut) {
        const stock = document.getElementById("stockNote");
        stock.textContent = `Hurry – only ${current.stockLeft} left`;
        stock.hidden = false;
    }

    document.getElementById("detailDescription").textContent =
        current.description;

    // Optional Fabric / Colour / Length / Occasion / Care columns.
    const specs = document.getElementById("detailSpecs");
    specs.innerHTML = current.details.map(d =>
        `<div><dt>${escapeHTML(d.label)}</dt><dd>${escapeHTML(d.value)}</dd></div>`
    ).join("");
    specs.hidden = !current.details.length;

    setupGallery(current);
    setupSizeGuide();


    /* ----- Dynamic size picker ----- */

    const sizes = current.sizes || [];

    // With one size it is chosen for the customer; otherwise they pick.
    let selectedSize = sizes.length === 1 ? sizes[0] : "";

    const sizeOptions = document.getElementById("sizeOptions");
    const sizeHelp = document.getElementById("sizeHelp");

    sizeOptions.innerHTML = "";

    sizes.forEach(size => {

        const btn = document.createElement("button");

        btn.type = "button";
        btn.textContent = size;
        btn.disabled = soldOut;
        btn.classList.toggle("selected", size === selectedSize);
        btn.setAttribute("aria-pressed", String(size === selectedSize));

        btn.addEventListener("click", () => selectSize(btn));

        sizeOptions.appendChild(btn);

    });

    sizeHelp.textContent = soldOut
        ? "This dress is sold out. Ask us on WhatsApp if it will be restocked."
        : `Available sizes: ${sizes.join(", ")}. We confirm availability on WhatsApp before you pay.`;

    function selectSize(btn) {

        selectedSize = btn.textContent;

        sizeOptions.classList.remove("needs-size");

        sizeOptions.querySelectorAll("button").forEach(b => {
            b.classList.toggle("selected", b === btn);
            b.setAttribute("aria-pressed", String(b === btn));
        });

        updateWhatsApp();

    }


    /* ----- WhatsApp enquiry link ----- */
    // The message includes the product code, size and a link to this page,
    // so the shop can see exactly which dress the customer means.

    const whatsappButton = document.getElementById("whatsappButton");
    const floatButton = document.querySelector(".whatsapp-float");

    function updateWhatsApp() {

        if (soldOut) {

            whatsappButton.querySelector("span").textContent = "Ask about restock on WhatsApp";
            whatsappButton.href = whatsappLink(
                `Hello Gananika Collections by Sravya,\n\nWill "${current.name}"${current.hasCode ? ` (${current.id})` : ""} be available again?` +
                (location.protocol.startsWith("http") ? `\nLink: ${productPageLink(current.id)}` : "")
            );
            if (floatButton) floatButton.href = whatsappButton.href;
            return;

        }

        const href = whatsappLink(productMessage(current, selectedSize));

        whatsappButton.href = href;
        if (floatButton) floatButton.href = href;

    }

    updateWhatsApp();


    /* ----- Add to enquiry cart ----- */

    const cartButton = document.getElementById("addToCartButton");

    if (current.hasPrice && !soldOut && typeof addToCart === "function") {

        cartButton.hidden = false;

        cartButton.addEventListener("click", () => {

            if (!selectedSize) {
                sizeOptions.classList.add("needs-size");
                sizeOptions.querySelector("button")?.focus();
                showToast("Please select your size first.");
                return;
            }

            if (addToCart(current, selectedSize)) {
                cartButton.textContent = "✓ Added – view cart";
                cartButton.onclick = () => openCart();
                setTimeout(() => {
                    cartButton.textContent = "Add to Enquiry Cart";
                    cartButton.onclick = null;
                }, 4000);
            }

        });

    }


    /* ----- Save (wishlist) and share ----- */

    const saveButton = document.getElementById("saveButton");
    saveButton.dataset.wishId = current.id;
    updateWishButtons();

    document.getElementById("shareButton").addEventListener("click", () =>
        shareProduct(current)
    );

}).catch(error => {

    console.error("Product loading failed:", error);

    productPage?.classList.remove("loading");

    document.getElementById("detailName").textContent =
        "Unable to load product details";

    document.getElementById("detailDescription").textContent =
        "Please check your internet connection and try again, or contact us on WhatsApp.";

    document.querySelector(".detail-tools")?.remove();
    document.querySelector(".related")?.remove();

});


/* ----- Share a dress ----- */
// Phones: the system share sheet (WhatsApp, Instagram, …).
// Computers: copies the link; if that isn't allowed, opens WhatsApp to share it.

async function shareProduct(product) {

    const url = productPageLink(product.id);
    const text = `${product.name} – ${product.price} at Gananika Collections`;

    trackEvent("share", { method: navigator.share ? "share_sheet" : "copy_link", item_id: product.id });

    if (navigator.share) {
        try {
            await navigator.share({ title: product.name, text, url });
            return;
        } catch (error) {
            if (error.name === "AbortError") return;     // customer closed the share sheet
        }
    }

    try {
        await navigator.clipboard.writeText(url);
        showToast("Link copied – paste it to share this dress");
    } catch {
        window.open(
            `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
            "_blank", "noopener,noreferrer"
        );
    }

}


/* ----- Size guide (from the Settings tab) ----- */
// Shown only when a size chart is filled in the sheet.

function setupSizeGuide() {

    const button = document.getElementById("sizeGuideButton");
    const dialog = document.getElementById("sizeGuide");
    const chart = SITE.sizeChart;

    if (!button || !dialog || !chart.rows.length) {
        document.getElementById("sizeAskLink")?.removeAttribute("hidden");
        return;
    }

    const header = chart.header.length
        ? chart.header
        : ["Size", ...chart.rows[0].slice(1).map((_, i) => `Measurement ${i + 1}`)];

    document.getElementById("sizeGuideTable").innerHTML = `
        <thead><tr>${header.map(h => `<th scope="col">${escapeHTML(h)}</th>`).join("")}</tr></thead>
        <tbody>${chart.rows.map(row => `<tr>${header.map((_, i) =>
            i === 0
                ? `<th scope="row">${escapeHTML(row[i] ?? "")}</th>`
                : `<td>${escapeHTML(row[i] ?? "")}</td>`
        ).join("")}</tr>`).join("")}</tbody>`;

    const note = document.getElementById("sizeGuideNote");
    note.textContent = SITE.sizeChartNote;
    note.hidden = !SITE.sizeChartNote;

    button.hidden = false;
    button.addEventListener("click", () => dialog.showModal());

    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());

    // Click outside the box closes it.
    dialog.addEventListener("click", e => {
        if (e.target === dialog) dialog.close();
    });

}


/* ----- Photo gallery ----- */
// All photos from the sheet (Photo, Photo 2, Photo 3…): a large photo with
// arrows, a counter and thumbnails. Swipe on phones, arrow keys on computers.

function setupGallery(product) {

    const gallery = product.photos?.length
        ? product.photos
        : [{ src: product.image, backup: product.imageBackup }];

    const image = document.getElementById("detailImage");
    const wrap = document.getElementById("detailImageWrap");
    const thumbs = document.getElementById("detailThumbs");
    const count = document.getElementById("galleryCount");
    const prev = document.getElementById("galleryPrev");
    const next = document.getElementById("galleryNext");
    const many = gallery.length > 1;

    let index = 0;

    function showPhoto(i) {

        index = (i + gallery.length) % gallery.length;

        const photo = gallery[index];

        // photoFailed() switches itself off after use, so set it again for each photo.
        image.onerror = () => photoFailed(image);
        image.classList.remove("photo-fallback");

        if (photo.backup) image.dataset.backup = photo.backup;
        else delete image.dataset.backup;

        image.src = photo.src;
        image.alt = many
            ? `${product.name} – photo ${index + 1} of ${gallery.length}`
            : product.name;

        // Soft blurred copy of the photo fills any spare space around it (see styles.css).
        wrap.style.setProperty(
            "--photo", `url("${photo.src.replace(/["\\]/g, "")}")`
        );

        count.textContent = `${index + 1} / ${gallery.length}`;

        thumbs.querySelectorAll("button").forEach((btn, n) => {
            btn.classList.toggle("active", n === index);
            btn.setAttribute("aria-current", String(n === index));
        });

    }

    if (many) {

        thumbs.innerHTML = gallery.map((photo, n) => `
            <button type="button" aria-label="Show photo ${n + 1}">
                <img src="${escapeHTML(photo.src)}" alt="" loading="lazy"
                     referrerpolicy="no-referrer"
                     ${photo.backup ? `data-backup="${escapeHTML(photo.backup)}"` : ""}
                     onerror="photoFailed(this)">
            </button>`).join("");

        thumbs.querySelectorAll("button").forEach((btn, n) =>
            btn.addEventListener("click", () => showPhoto(n))
        );

        thumbs.hidden = prev.hidden = next.hidden = count.hidden = false;

        prev.addEventListener("click", () => showPhoto(index - 1));
        next.addEventListener("click", () => showPhoto(index + 1));

        // Swipe left / right on touch screens.
        let startX = null;

        wrap.addEventListener("touchstart", e => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        wrap.addEventListener("touchend", e => {
            if (startX === null) return;
            const moved = e.changedTouches[0].clientX - startX;
            if (Math.abs(moved) > 40) showPhoto(index + (moved < 0 ? 1 : -1));
            startX = null;
        });

        // Arrow keys on a keyboard (the zoom view handles its own keys while open).
        document.addEventListener("keydown", e => {
            if (!document.getElementById("lightbox").hidden) return;
            if (e.target.closest?.("input, select, textarea")) return;
            if (e.key === "ArrowLeft") showPhoto(index - 1);
            if (e.key === "ArrowRight") showPhoto(index + 1);
        });

    }

    showPhoto(0);

    // Click / tap the photo (or the Zoom badge) to open the full-screen zoom view.
    const openZoom = setupLightbox(product, gallery, showPhoto);
    image.addEventListener("click", () => openZoom(index));
    document.getElementById("zoomButton")
        .addEventListener("click", () => openZoom(index));

}


/* ----- Full-screen zoom (lightbox) ----- */
// Computer: click to zoom in/out at that spot, mouse wheel to zoom, drag to move.
// Phone: pinch to zoom, drag to move, tap to zoom in/out, swipe to change photo.
// Returns open(photoNumber).

function setupLightbox(product, gallery, onClose) {

    const box = document.getElementById("lightbox");
    const stage = document.getElementById("lightboxStage");
    const img = document.getElementById("lightboxImage");
    const count = document.getElementById("lightboxCount");
    const hint = document.getElementById("lightboxHint");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
    const closeBtn = document.getElementById("lightboxClose");
    const many = gallery.length > 1;
    const MAX_ZOOM = 4;
    const TAP_ZOOM = 2.5;

    prevBtn.hidden = nextBtn.hidden = count.hidden = !many;

    let index = 0, scale = 1, tx = 0, ty = 0, lastFocus = null;

    // Bigger version of the photo for zooming (Drive links only; others unchanged).
    const big = url => String(url || "")
        .replace(/=w\d+$/, "=w2000")
        .replace(/([?&]sz=)w\d+/, "$1w2000");

    // Size the photo to fit the screen (keeps its shape; never stretched).
    function fit() {
        if (!img.naturalWidth) return;
        const ratio = Math.min(
            stage.clientWidth / img.naturalWidth,
            stage.clientHeight / img.naturalHeight
        );
        img.style.width = `${img.naturalWidth * ratio}px`;
        img.style.height = `${img.naturalHeight * ratio}px`;
    }

    function apply(animate) {
        img.style.transition = animate ? "transform .25s ease" : "none";
        img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
        stage.classList.toggle("zoomed", scale > 1.01);
    }

    // Don't let the photo be dragged away from the screen.
    function clamp() {
        const maxX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2);
        const maxY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2);
        tx = Math.min(maxX, Math.max(-maxX, tx));
        ty = Math.min(maxY, Math.max(-maxY, ty));
    }

    // Point relative to the centre of the screen.
    function point(e) {
        const r = stage.getBoundingClientRect();
        return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
    }

    // Zoom so that the spot under point p stays under p.
    function zoomAt(p, newScale, animate) {
        newScale = Math.min(MAX_ZOOM, Math.max(1, newScale));
        tx = p.x - (p.x - tx) * (newScale / scale);
        ty = p.y - (p.y - ty) * (newScale / scale);
        scale = newScale;
        if (scale === 1) tx = ty = 0;
        clamp();
        apply(animate);
    }

    function reset() {
        scale = 1; tx = ty = 0;
        apply(false);
    }

    function show(i) {
        index = (i + gallery.length) % gallery.length;
        const photo = gallery[index];
        reset();
        img.classList.remove("photo-fallback");
        img.style.width = img.style.height = "";
        if (photo.backup) img.dataset.backup = big(photo.backup);
        else delete img.dataset.backup;
        img.onerror = () => photoFailed(img);
        img.src = big(photo.src);
        img.alt = many
            ? `${product.name} – photo ${index + 1} of ${gallery.length}`
            : product.name;
        count.textContent = `${index + 1} / ${gallery.length}`;
    }

    img.addEventListener("load", fit);

    function open(i) {
        lastFocus = document.activeElement;
        box.hidden = false;
        document.body.style.overflow = "hidden";
        hint.classList.remove("faded");
        setTimeout(() => hint.classList.add("faded"), 3500);
        show(i);
        closeBtn.focus();
    }

    function close() {
        box.hidden = true;
        document.body.style.overflow = "";
        onClose(index);
        lastFocus?.focus();
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => show(index - 1));
    nextBtn.addEventListener("click", () => show(index + 1));

    document.addEventListener("keydown", e => {
        if (box.hidden) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft" && many) show(index - 1);
        if (e.key === "ArrowRight" && many) show(index + 1);
    });

    window.addEventListener("resize", () => {
        if (box.hidden) return;
        fit(); clamp(); apply(false);
    });

    // Mouse wheel / trackpad zoom.
    stage.addEventListener("wheel", e => {
        e.preventDefault();
        zoomAt(point(e), scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2), false);
    }, { passive: false });

    // Mouse, touch and pen: tap/click, drag, pinch, swipe.
    const pointers = new Map();
    let start = null, moved = false, lastMid = null, lastDist = null;

    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    stage.addEventListener("pointerdown", e => {
        try { stage.setPointerCapture(e.pointerId); } catch { /* not critical */ }
        pointers.set(e.pointerId, point(e));
        if (pointers.size === 1) {
            start = point(e);
            moved = false;
        } else if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            lastMid = mid(a, b);
            lastDist = dist(a, b);
            moved = true;
        }
    });

    stage.addEventListener("pointermove", e => {
        if (!pointers.has(e.pointerId)) return;
        const before = pointers.get(e.pointerId);
        const p = point(e);
        pointers.set(e.pointerId, p);

        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            const m = mid(a, b), d = dist(a, b);
            tx += m.x - lastMid.x;
            ty += m.y - lastMid.y;
            zoomAt(m, scale * (d / (lastDist || d)), false);
            lastMid = m;
            lastDist = d;
            return;
        }

        if (Math.hypot(p.x - start.x, p.y - start.y) > 6) moved = true;

        if (scale > 1) {
            tx += p.x - before.x;
            ty += p.y - before.y;
            clamp();
            apply(false);
        }
    });

    function pointerEnd(e, cancelled) {
        if (!pointers.has(e.pointerId)) return;
        const p = point(e);
        pointers.delete(e.pointerId);

        if (pointers.size > 0) return;   // still pinching with one finger
        if (cancelled) return;

        if (!moved) {
            // Tap / click: zoom in on that spot, or back out.
            zoomAt(p, scale > 1.01 ? 1 : TAP_ZOOM, true);
        } else if (scale <= 1.01 && many) {
            // Swipe left / right (when not zoomed) changes the photo.
            const dx = p.x - start.x, dy = p.y - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                show(index + (dx < 0 ? 1 : -1));
            }
        }
    }

    stage.addEventListener("pointerup", e => pointerEnd(e, false));
    stage.addEventListener("pointercancel", e => pointerEnd(e, true));

    return open;

}


/* ----- Related products ----- */

function showRelated(current) {

    const related = document.getElementById("relatedGrid");

    const others = PRODUCTS.filter(
        p => p !== current
    );

    if (related && others.length) {

        const sameCategory = current
            ? others.filter(p => p.category === current.category)
            : [];

        const rest = others.filter(
            p => !sameCategory.includes(p)
        );

        related.innerHTML = [...sameCategory, ...rest]
            .slice(0, 3)
            .map(productCard)
            .join("");

    } else {

        document.querySelector(".related")?.remove();

    }

}
