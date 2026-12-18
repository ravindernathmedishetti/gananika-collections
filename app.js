/* =====================================================================
   Shared code for every page: header, announcements, shop details from
   the Settings tab, product cards, wishlist, collection grid, hero slider.
   ===================================================================== */

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


/* ----- Announcement bar (texts from the Settings tab) ----- */

let announcementTimer = null;

function startAnnouncements() {

  const textEl = document.getElementById("announcementText");
  if (!textEl) return;

  const bar = textEl.closest(".announcement");
  const list = SITE.announcements.filter(Boolean);

  clearInterval(announcementTimer);

  if (!list.length) {
    bar.hidden = true;
    return;
  }

  bar.hidden = false;

  let index = 0;
  textEl.textContent = list[0];

  if (list.length < 2) return;

  announcementTimer = setInterval(() => {

    index = (index + 1) % list.length;

    textEl.style.animation = "none";
    void textEl.offsetHeight;
    textEl.textContent = list[index];
    textEl.style.animation = reduceMotion ? "none" : "announceIn .45s ease";

  }, 4000);

}


/* ----- Footer year ----- */

document.getElementById("year")
  ?.append(String(new Date().getFullYear()));


/* ----- Mobile menu ----- */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setMenu(open) {

  navLinks?.classList.toggle("open", open);

  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");

}

menuToggle?.addEventListener("click", () => {
  setMenu(!navLinks?.classList.contains("open"));
});

navLinks?.addEventListener("click", e => {
  if (e.target.closest("a")) setMenu(false);
});


/* ----- Broken photo fallback ----- */
// If a photo can't load, try its backup link first, then show the logo
// (e.g. a Drive photo that isn't shared with "Anyone with the link").

function photoFailed(img) {

  const backup = img.dataset.backup;

  if (backup) {
    delete img.dataset.backup;
    img.src = backup;
    return;
  }

  img.onerror = null;
  img.src = "images/logo.jpeg";
  img.classList.add("photo-fallback");

}


/* =====================================================================
   SHOP DETAILS FROM THE SETTINGS TAB
   ===================================================================== */

const ICONS = {
  delivery: '<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>',
  payment: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  returns: '<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="M8 5 4 9l4 4"/>'
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function instagramHandle() {
  const match = String(SITE.instagram).match(/instagram\.com\/([^/?#]+)/i);
  return match ? `@${match[1]}` : "Instagram";
}

// Delivery / Payment / Returns, in the order they are shown.
function shopInfo() {
  return [
    { key: "delivery", title: "Delivery", text: SITE.delivery },
    { key: "payment", title: "Payment", text: SITE.payment },
    { key: "returns", title: "Returns & exchange", text: SITE.returns }
  ].filter(item => item.text);
}

function hideIfEmpty(selector, empty) {
  document.querySelectorAll(selector).forEach(el => { el.hidden = empty; });
}

function applySiteSettings() {

  // WhatsApp: links (data-whatsapp="optional message") and the number as text.
  document.querySelectorAll("a[data-whatsapp]").forEach(a => {
    a.href = whatsappLink(a.dataset.whatsapp);
  });

  document.querySelectorAll("[data-whatsapp-number]").forEach(el => {
    el.textContent = formatPhone(SITE.whatsapp);
  });

  // Instagram
  document.querySelectorAll("a[data-instagram]").forEach(a => {
    a.href = SITE.instagram;
    a.hidden = !SITE.instagram;
  });

  document.querySelectorAll("[data-instagram-handle]").forEach(el => {
    el.textContent = instagramHandle();
  });

  hideIfEmpty("[data-show-if='instagram']", !SITE.instagram);

  // Simple text settings: <span data-setting="address"></span>
  document.querySelectorAll("[data-setting]").forEach(el => {
    el.textContent = SITE[el.dataset.setting] || "";
  });

  ["address", "hours", "email", "map"].forEach(key =>
    hideIfEmpty(`[data-show-if='${key}']`, !SITE[key])
  );

  document.querySelectorAll("a[data-map]").forEach(a => { a.href = SITE.map || "#"; });
  document.querySelectorAll("a[data-email]").forEach(a => { a.href = `mailto:${SITE.email}`; });

  startAnnouncements();
  renderOffers();
  renderStory();
  renderInfo();
  renderFaqs();
  renderReviews();
  startAnalytics();

}


/* ----- Home page sections ----- */

function renderOffers() {

  const cards = document.getElementById("offerCards");
  if (!cards) return;

  const offers = SITE.offers.filter(o => o.title || o.text);

  cards.closest(".offer-band").hidden = !offers.length;
  cards.style.setProperty("--columns", Math.min(offers.length, 3) || 1);

  cards.innerHTML = offers.map(o => `
    <div>
      <strong>${escapeHTML(o.title)}</strong>
      ${o.label ? `<span>${escapeHTML(o.label)}</span>` : ""}
      <p>${escapeHTML(o.text)}</p>
    </div>`).join("");

  const note = document.getElementById("offersNote");
  if (note) {
    note.textContent = SITE.offersNote;
    note.hidden = !SITE.offersNote;
  }

}

function renderStory() {

  const story = document.getElementById("storyText");
  if (!story) return;

  story.innerHTML = SITE.story
    .map(paragraph => `<p>${escapeHTML(paragraph)}</p>`)
    .join("");

}

function renderInfo() {

  const items = shopInfo();

  // Home page: three cards.
  const cards = document.getElementById("infoCards");
  if (cards) {
    cards.hidden = !items.length;
    cards.innerHTML = items.map(item => `
      <div class="info-card">
        ${icon(item.key)}
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.text)}</p>
      </div>`).join("");
  }

  // Dress page: fold-out panels.
  const panels = document.getElementById("productInfo");
  if (panels) {
    panels.innerHTML = items.map(item => `
      <details class="info-panel">
        <summary>${icon(item.key)}<span>${escapeHTML(item.title)}</span></summary>
        <p>${escapeHTML(item.text)}</p>
      </details>`).join("");
  }

}

function renderFaqs() {

  const list = document.getElementById("faqList");
  if (!list) return;

  const faqs = SITE.faqs.filter(f => f.q && f.a);

  list.closest("[data-faq-block]").hidden = !faqs.length;

  list.innerHTML = faqs.map(f => `
    <details class="faq-item">
      <summary>${escapeHTML(f.q)}</summary>
      <p>${escapeHTML(f.a)}</p>
    </details>`).join("");

}

function renderReviews() {

  const list = document.getElementById("reviewList");
  if (!list) return;

  const reviews = SITE.reviews.filter(r => r.name && r.text);

  document.getElementById("reviews").hidden = !reviews.length;

  list.innerHTML = reviews.map(r => `
    <figure class="review-card">
      <div class="review-stars" aria-hidden="true">★★★★★</div>
      <blockquote>${escapeHTML(r.text)}</blockquote>
      <figcaption>${escapeHTML(r.name)}${r.place ? `<span>${escapeHTML(r.place)}</span>` : ""}</figcaption>
    </figure>`).join("");

}


/* ----- Google Analytics (only when an ID is set in the Settings tab) ----- */

let analyticsStarted = false;

function startAnalytics() {

  const id = String(SITE.analytics || "").trim();

  if (analyticsStarted || !/^G-[A-Z0-9]+$/i.test(id) || !location.protocol.startsWith("http")) return;

  analyticsStarted = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);

}

// Count WhatsApp enquiries in Analytics.
document.addEventListener("click", e => {
  const link = e.target.closest("a[href*='wa.me']");
  if (link) trackEvent("generate_lead", { method: "whatsapp" });
});


// Show the default details straight away, then the sheet's once it has loaded.
applySiteSettings();
settingsReady.then(applySiteSettings);


/* =====================================================================
   WISHLIST ("Saved" dresses, kept in this browser)
   ===================================================================== */

const WISH_KEY = "gananika_wishlist";

let wishlist = readWishlist();

function readWishlist(text) {
  try {
    const list = JSON.parse(text ?? localStorage.getItem(WISH_KEY) ?? "[]");
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
}

function isSaved(id) {
  return wishlist.includes(String(id));
}

// Saved dresses that are still on the site (a dress removed from the sheet,
// or whose code changed, is not counted).
function savedCount() {
  return PRODUCTS.filter(p => isSaved(p.id)).length;
}

function toggleSaved(id) {

  id = String(id);
  const nowSaved = !isSaved(id);

  wishlist = nowSaved ? [...wishlist, id] : wishlist.filter(x => x !== id);

  try { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); } catch { /* private mode */ }

  updateWishButtons();
  document.dispatchEvent(new CustomEvent("wishlistchange"));

  const product = PRODUCTS.find(p => p.id === id);
  showToast(nowSaved
    ? `Saved ${product ? `“${product.name}” ` : ""}to your wishlist ♡`
    : "Removed from your wishlist");

}

function updateWishButtons() {

  document.querySelectorAll("[data-wish-id]").forEach(btn => {
    const on = isSaved(btn.dataset.wishId);
    btn.classList.toggle("saved", on);
    btn.setAttribute("aria-pressed", String(on));
    const label = btn.querySelector("[data-wish-label]");
    if (label) label.textContent = on ? "Saved" : "Save";
  });

}

const HEART_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-wish-id]");
  if (!btn) return;
  e.preventDefault();
  toggleSaved(btn.dataset.wishId);
});

window.addEventListener("storage", e => {
  if (e.key !== WISH_KEY) return;
  wishlist = readWishlist(e.newValue || "[]");
  updateWishButtons();
  document.dispatchEvent(new CustomEvent("wishlistchange"));
});


/* =====================================================================
   PRODUCT CARDS
   ===================================================================== */

// Price with the crossed-out MRP and "% off" when the sheet gives a discount.
function priceHTML(p) {

  if (!p.hasPrice) {
    return `<span class="price-now price-ask">${escapeHTML(p.price)}</span>`;
  }

  return `<span class="price-now">${escapeHTML(p.price)}</span>` +
    (p.mrp
      ? ` <s class="price-was"><span class="visually-hidden">Original price </span>${escapeHTML(p.mrp)}</s>` +
        ` <span class="price-off">${p.discountPercent}% off</span>`
      : "");

}

// WhatsApp message for one dress – includes its code, size and page link so
// the shop knows exactly which dress the customer means.
function productMessage(p, size) {

  return `Hello Gananika Collections by Sravya,

I am interested in this dress.

${p.hasCode ? `Product ID: ${p.id}\n` : ""}Product Name: ${p.name}
Price: ${p.price}${p.mrp ? ` (MRP ${p.mrp}, ${p.discountPercent}% off)` : ""}
Preferred Size: ${size || "Please help me choose"}
${location.protocol.startsWith("http") ? `Link: ${productPageLink(p.id)}\n` : ""}
Please confirm availability.`;

}

function productCard(p) {

  const soldOut = isSoldOut(p);
  const link = `product.html?id=${encodeURIComponent(p.id)}`;
  const cartAvailable = typeof addToCart === "function";
  const saved = isSaved(p.id);

  let action;

  if (soldOut) {

    action = `<button type="button" class="add-cart-button" disabled>Sold Out</button>`;

  } else if (p.hasPrice && cartAvailable) {

    action = `
      <div class="product-cart-controls">
        <select class="cart-size-select" aria-label="Size for ${escapeHTML(p.name)}">
          <option value="">Size</option>
          ${(p.sizes || []).map(size =>
            `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`
          ).join("")}
        </select>
        <button type="button" class="add-cart-button" data-cart-id="${escapeHTML(p.id)}">
          + Add to Enquiry
        </button>
      </div>`;

  } else {

    action = `
      <a class="add-cart-button card-enquire"
         href="${escapeHTML(whatsappLink(productMessage(p)))}"
         target="_blank" rel="noopener">
        Enquire on WhatsApp
      </a>`;

  }

  return `
  <article class="product-card${soldOut ? " is-sold-out" : ""}">

    <div class="product-media">

      <a class="product-photo" href="${link}" tabindex="-1" aria-hidden="true"
         style="--photo: url('${escapeHTML(p.image)}')">

        <img src="${escapeHTML(p.image)}"
             alt="${escapeHTML(p.name)}"
             loading="lazy"
             referrerpolicy="no-referrer"
             ${p.imageBackup ? `data-backup="${escapeHTML(p.imageBackup)}"` : ""}
             onerror="photoFailed(this)">

        <span class="product-tags">
          ${p.badge ? `<span class="product-badge">${escapeHTML(p.badge)}</span>` : ""}
          ${p.category ? `<span class="product-tag">${escapeHTML(p.category)}</span>` : ""}
        </span>

        ${p.discountPercent && !soldOut
          ? `<span class="discount-badge">${p.discountPercent}% OFF</span>` : ""}

        ${soldOut ? `<span class="sold-out-badge">SOLD OUT</span>` : ""}

      </a>

      <button type="button" class="wish-button${saved ? " saved" : ""}"
              data-wish-id="${escapeHTML(p.id)}" aria-pressed="${saved}"
              aria-label="Save ${escapeHTML(p.name)} to wishlist">
        ${HEART_ICON}
      </button>

    </div>

    <div class="product-body">

      <h3><a href="${link}">${escapeHTML(p.name)}</a></h3>

      <p class="product-meta">
        ${p.hasCode ? `<span class="product-code">Code: ${escapeHTML(p.id)}</span> · ` : ""}
        Sizes: ${escapeHTML((p.sizes || []).join(", "))}
      </p>

      ${p.stockLeft && !soldOut
        ? `<p class="stock-note">Only ${p.stockLeft} left</p>` : ""}

      <div class="product-actions">
        <span class="price-text">${priceHTML(p)}</span>
        <a class="small-link" href="${link}">VIEW DETAILS</a>
      </div>

      <div class="product-buy">${action}</div>

    </div>

  </article>`;

}

// Placeholder cards shown while the sheet is loading.
function skeletonCards(count = 6) {
  return Array.from({ length: count }, () => `
    <div class="product-card skeleton" aria-hidden="true">
      <div class="product-photo"></div>
      <span class="skeleton-line"></span>
      <span class="skeleton-line short"></span>
    </div>`).join("");
}


/* ----- Add to enquiry cart from a product card ----- */

document.addEventListener("click", event => {

  const button = event.target.closest("[data-cart-id]");

  if (!button || typeof addToCart !== "function") return;

  const product = PRODUCTS.find(p => p.id === button.dataset.cartId);
  if (!product) return;

  const select = button.closest(".product-card")?.querySelector(".cart-size-select");

  if (select && !select.value) {
    select.classList.add("needs-size");
    select.focus();
    showToast("Please select your size first.");
    return;
  }

  select?.classList.remove("needs-size");
  addToCart(product, select?.value);

});

document.addEventListener("change", event => {
  if (event.target.matches(".cart-size-select")) {
    event.target.classList.remove("needs-size");
  }
});


/* =====================================================================
   COLLECTION GRID (home page): categories, saved, search, size, sort
   ===================================================================== */

const grid = document.getElementById("productGrid");

if (grid) {

  const state = { category: "All", saved: false, size: "", sort: "featured" };

  const search = document.getElementById("searchInput");
  const filters = document.getElementById("filters");
  const sizeFilter = document.getElementById("sizeFilter");
  const sortSelect = document.getElementById("sortSelect");
  const resultCount = document.getElementById("resultCount");

  const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "XXXL", "4XL", "5XL", "6XL", "FREE SIZE"];
  const sizeRank = s => (SIZE_ORDER.indexOf(s) + 1) || 99;

  const SORTS = {
    featured: () => 0,
    newest: (a, b) => b.order - a.order,
    "price-asc": (a, b) => (b.hasPrice - a.hasPrice) || a.priceValue - b.priceValue,
    "price-desc": (a, b) => (b.hasPrice - a.hasPrice) || b.priceValue - a.priceValue,
    discount: (a, b) => b.discountPercent - a.discountPercent
  };

  function visibleProducts() {

    const term = (search?.value || "").trim().toLowerCase();

    const list = PRODUCTS.filter(p =>
      (state.category === "All" || p.category === state.category) &&
      (!state.saved || isSaved(p.id)) &&
      (!state.size || p.sizes.includes(state.size)) &&
      [p.name, p.category, p.id, p.badge, p.description]
        .some(v => String(v).toLowerCase().includes(term))
    );

    // Sold-out dresses always come last, whatever the sort.
    const sort = SORTS[state.sort] || SORTS.featured;
    return list
      .map((p, i) => ({ p, i }))
      .sort((a, b) => (isSoldOut(a.p) - isSoldOut(b.p)) || sort(a.p, b.p) || a.i - b.i)
      .map(x => x.p);

  }

  function render() {

    const list = visibleProducts();

    grid.removeAttribute("aria-busy");

    if (list.length) {
      grid.innerHTML = list.map(productCard).join("");
    } else if (state.saved && !savedCount()) {
      grid.innerHTML = '<p class="empty-state">You haven’t saved any dresses yet. Tap the ♡ on a dress to save it here.</p>';
    } else {
      grid.innerHTML = '<p class="empty-state">No matching dresses. Please try another search or filter.</p>';
    }

    if (resultCount) {
      resultCount.textContent =
        `Showing ${list.length} of ${PRODUCTS.length} ${PRODUCTS.length === 1 ? "dress" : "dresses"}`;
    }

  }

  function renderFilters() {

    if (!filters) return;

    const categories = ["All", ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))];

    filters.innerHTML = categories.map(c => {
      const active = !state.saved && c === state.category;
      return `<button type="button" class="filter${active ? " active" : ""}"
        data-category="${escapeHTML(c)}" aria-pressed="${active}">${escapeHTML(c)}</button>`;
    }).join("") + `
      <button type="button" class="filter filter-saved${state.saved ? " active" : ""}"
        data-saved-filter aria-pressed="${state.saved}">
        ♡ Saved <span class="saved-count">${savedCount()}</span>
      </button>`;

  }

  function renderSizeOptions() {

    if (!sizeFilter) return;

    const sizes = [...new Set(PRODUCTS.flatMap(p => p.sizes))]
      .sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b));

    sizeFilter.innerHTML = `<option value="">All sizes</option>` +
      sizes.map(s => `<option value="${escapeHTML(s)}">Size ${escapeHTML(s)}</option>`).join("");

    sizeFilter.hidden = sizes.length < 2;

  }


  /* ----- Wait for Google Sheets data ----- */

  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = skeletonCards();

  Promise.all([productsReady, settingsReady])

    .then(() => {

      if (!PRODUCTS.length) {
        grid.removeAttribute("aria-busy");
        grid.innerHTML = '<p class="empty-state">New dresses are coming soon. Message us on WhatsApp to see what’s available.</p>';
        return;
      }

      renderFilters();
      renderSizeOptions();
      render();

      filters?.addEventListener("click", e => {

        const btn = e.target.closest("button");
        if (!btn) return;

        if (btn.hasAttribute("data-saved-filter")) {
          state.saved = !state.saved;
          if (state.saved) state.category = "All";
        } else {
          state.saved = false;
          state.category = btn.dataset.category;
        }

        renderFilters();
        render();

      });

      search?.addEventListener("input", render);

      sizeFilter?.addEventListener("change", () => {
        state.size = sizeFilter.value;
        render();
      });

      sortSelect?.addEventListener("change", () => {
        state.sort = sortSelect.value;
        render();
      });

      // Keep the "Saved" count (and the saved view) up to date.
      document.addEventListener("wishlistchange", () => {
        filters?.querySelectorAll(".saved-count").forEach(el => { el.textContent = savedCount(); });
        if (state.saved) render();
      });

    })

    .catch(error => {

      console.error("Product loading failed:", error);

      grid.removeAttribute("aria-busy");
      grid.innerHTML = `<p class="empty-state">Unable to load the collection right now. Please refresh the page, or
        <a class="text-link-dark" href="${escapeHTML(whatsappLink())}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</p>`;

    });

}


/* ----- Hero image slider ----- */

const heroSlider = document.querySelector(".hero-slider");

if (heroSlider) {

  const slides = heroSlider.querySelector(".slides");
  const images = slides?.querySelectorAll("img");
  const dots = heroSlider.querySelector(".slider-dots");

  if (slides && images?.length && dots) {

    let currentSlide = 0;
    let timer = null;

    dots.innerHTML = "";

    images.forEach((_, index) => {

      const dot = document.createElement("button");

      dot.type = "button";
      dot.setAttribute("aria-label", `Show photo ${index + 1}`);

      dot.addEventListener("click", () => {
        showSlide(index);
        restartAutoplay();
      });

      dots.appendChild(dot);

    });

    function showSlide(index) {

      currentSlide = (index + images.length) % images.length;

      slides.style.transform = `translateX(-${currentSlide * 100}%)`;

      dots.querySelectorAll("button").forEach((dot, i) => {
        dot.classList.toggle("active", i === currentSlide);
        dot.setAttribute("aria-current", String(i === currentSlide));
      });

    }

    function restartAutoplay() {

      clearInterval(timer);

      if (!reduceMotion) {
        timer = setInterval(() => showSlide(currentSlide + 1), 4000);
      }

    }

    heroSlider.querySelector(".slider-next")?.addEventListener("click", () => {
      showSlide(currentSlide + 1);
      restartAutoplay();
    });

    heroSlider.querySelector(".slider-prev")?.addEventListener("click", () => {
      showSlide(currentSlide - 1);
      restartAutoplay();
    });

    heroSlider.addEventListener("mouseenter", () => clearInterval(timer));
    heroSlider.addEventListener("mouseleave", restartAutoplay);

    // Swipe on phones.
    let touchX = null;
    heroSlider.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    heroSlider.addEventListener("touchend", e => {
      if (touchX === null) return;
      const moved = e.changedTouches[0].clientX - touchX;
      if (Math.abs(moved) > 40) {
        showSlide(currentSlide + (moved < 0 ? 1 : -1));
        restartAutoplay();
      }
      touchX = null;
    });

    showSlide(0);
    restartAutoplay();

  }

}
