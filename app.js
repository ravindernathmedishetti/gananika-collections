
const ANNOUNCEMENTS = [
  "🎁 ON A ₹3,000 BILL – GET 1 DAILY WEAR KURTI FREE!",
  "✨ ON A ₹5,000 BILL – GET 1 BRANDED PARTY WEAR KURTI FREE!",
  "💛 ON BILLS ABOVE ₹10,000 – GET EXTRA 5% DISCOUNT!",
  "📲 WHATSAPP ORDERS: +91 7995597819",
  "🌸 GANANIKA COLLECTIONS BY SRAVYA",
  "👗 AVAILABLE SIZES: M TO XXL"
];

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


/* ----- Announcement bar ----- */

const announcementEl = document.getElementById("announcementText");

if (announcementEl) {

  let announcementIndex = 0;

  setInterval(() => {

    announcementIndex =
      (announcementIndex + 1) % ANNOUNCEMENTS.length;

    announcementEl.style.animation = "none";

    void announcementEl.offsetHeight;

    announcementEl.textContent =
      ANNOUNCEMENTS[announcementIndex];

    announcementEl.style.animation =
      "announceIn .45s ease";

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

  menuToggle?.setAttribute(
    "aria-expanded", String(open)
  );

  menuToggle?.setAttribute(
    "aria-label",
    open ? "Close menu" : "Open menu"
  );

}

menuToggle?.addEventListener("click", () => {
  setMenu(!navLinks?.classList.contains("open"));
});

navLinks?.addEventListener("click", e => {
  if (e.target.closest("a")) {
    setMenu(false);
  }
});


/* ----- HTML escaping ----- */

function escapeHTML(value) {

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

function productCard(p) {

    const soldOut =
        (p.status || "").trim().toLowerCase()
        === "sold out";

    return `

    <article class="product-card">

        <a class="product-photo"
           href="product.html?id=${encodeURIComponent(p.id)}">

            <img src="${escapeHTML(p.image)}"
                 alt="${escapeHTML(p.name)}"
                 loading="lazy">

            <span class="product-tag">
                ${escapeHTML(p.category)}
            </span>

            ${soldOut ? `
                <span class="sold-out-badge">
                    SOLD OUT
                </span>
            ` : ""}

        </a>

        <h3>
            <a href="product.html?id=${encodeURIComponent(p.id)}">
                ${escapeHTML(p.name)}
            </a>
        </h3>

        <p class="product-meta">
            Available sizes:
            ${escapeHTML((p.sizes || []).join(", "))}
        </p>

        <p class="product-meta">
            ${escapeHTML(p.status || "Available")}
        </p>

        <div class="product-actions">

            <span class="price-text">
                ${escapeHTML(p.price)}
            </span>

            <a class="small-link"
               href="product.html?id=${encodeURIComponent(p.id)}">

                VIEW DETAILS

            </a>

        </div>

        ${!soldOut ? `

            <div class="product-cart-controls">

                <select class="cart-size-select"
                        aria-label="Select product size">

                    <option value="">
                        Select Size
                    </option>

                    ${(p.sizes || []).map(size => `

                        <option value="${escapeHTML(size)}">
                            ${escapeHTML(size)}
                        </option>

                    `).join("")}

                </select>

                <button type="button"
                        class="add-cart-button"
                        data-cart-id="${escapeHTML(p.id)}">

                    + Add to Enquiry

                </button>

            </div>

        ` : `

            <button class="add-cart-button" disabled>
                Sold Out
            </button>

        `}

    </article>

    `;

}


/* ----- Collection grid, filters and search ----- */

const grid = document.getElementById("productGrid");

if (grid) {

  let category = "All";

  const search = document.getElementById("searchInput");
  const filters = document.getElementById("filters");


  /* ----- Render products ----- */

  function render() {

    const term = (search?.value || "")
      .trim()
      .toLowerCase();

    const list = PRODUCTS.filter(p =>

      (category === "All" || p.category === category) &&

      (
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      )

    );

    grid.innerHTML = list.length

      ? list.map(productCard).join("")

      : '<p class="empty-state">No matching products. Please try another search.</p>';

  }


  /* ----- Generate category filters ----- */

  function renderFilters() {

    const categories = [
      "All",
      ...new Set(
        PRODUCTS.map(p => p.category).filter(Boolean)
      )
    ];

    if (!filters) return;

    filters.innerHTML = categories.map(c =>

      `<button type="button"
        class="filter${c === category ? " active" : ""}"
        data-category="${escapeHTML(c)}"
        aria-pressed="${c === category}">

        ${escapeHTML(c)}

      </button>`

    ).join("");

  }


  /* ----- Wait for Google Sheets data ----- */

  grid.textContent = "Loading collections...";

  productsReady

    .then(() => {

      console.log("Catalogue received:", PRODUCTS);

      if (!PRODUCTS.length) {

        grid.textContent =
          "No products available in the catalogue.";

        return;

      }

      renderFilters();
      render();


      /* ----- Category click event ----- */

      filters?.addEventListener("click", e => {

        const btn =
          e.target.closest("button[data-category]");

        if (!btn) return;

        category = btn.dataset.category;

        filters.querySelectorAll(".filter")
          .forEach(b => {

            b.classList.toggle("active", b === btn);

            b.setAttribute(
              "aria-pressed",
              String(b === btn)
            );

          });

        render();

      });


      /* ----- Search event ----- */

      search?.addEventListener("input", render);

    })

    .catch(error => {

      console.error("Product loading failed:", error);

      grid.textContent =
        "Unable to load collections. Please try again.";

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

      dot.setAttribute(
        "aria-label",
        `Show photo ${index + 1}`
      );

      dot.addEventListener("click", () => {

        showSlide(index);
        restartAutoplay();

      });

      dots.appendChild(dot);

    });


    function showSlide(index) {

      currentSlide =
        (index + images.length) % images.length;

      slides.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      dots.querySelectorAll("button")
        .forEach((dot, i) => {

          dot.classList.toggle(
            "active",
            i === currentSlide
          );

          dot.setAttribute(
            "aria-current",
            String(i === currentSlide)
          );

        });

    }


    function restartAutoplay() {

      clearInterval(timer);

      if (!reduceMotion) {

        timer = setInterval(
          () => showSlide(currentSlide + 1),
          4000
        );

      }

    }


    heroSlider.querySelector(".slider-next")
      ?.addEventListener("click", () => {

        showSlide(currentSlide + 1);
        restartAutoplay();

      });


    heroSlider.querySelector(".slider-prev")
      ?.addEventListener("click", () => {

        showSlide(currentSlide - 1);
        restartAutoplay();

      });


    heroSlider.addEventListener(
      "mouseenter",
      () => clearInterval(timer)
    );

    heroSlider.addEventListener(
      "mouseleave",
      restartAutoplay
    );

    showSlide(0);
    restartAutoplay();

  }

}
/* ===== Add to enquiry cart event ===== */

document.addEventListener("click", event => {

    const button =
        event.target.closest("[data-cart-id]");

    if (!button) return;

    const product = PRODUCTS.find(
        p => p.id === button.dataset.cartId
    );

    if (!product) return;

    const card =
        button.closest(".product-card");

    const size =
        card?.querySelector(".cart-size-select")?.value;

    addToCart(product, size);

});
