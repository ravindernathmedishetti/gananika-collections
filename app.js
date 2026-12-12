const ANNOUNCEMENTS = [
  "🎁 ON A ₹3,000 BILL – GET 1 DAILY WEAR KURTI FREE!",
  "✨ ON A ₹5,000 BILL – GET 1 BRANDED PARTY WEAR KURTI FREE!",
  "💛 ON BILLS ABOVE ₹10,000 – GET EXTRA 5% DISCOUNT!",
  "📲 WHATSAPP ORDERS: +91 7995597819",
  "🌸 GANANIKA COLLECTIONS BY SRAVYA",
  "👗 AVAILABLE SIZES: M TO XXL"
];
let announcementIndex = 0;
setInterval(() => {
  const el = document.getElementById("announcementText");
  if (!el) return;
  announcementIndex = (announcementIndex + 1) % ANNOUNCEMENTS.length;
  el.style.animation = "none"; void el.offsetHeight;
  el.textContent = ANNOUNCEMENTS[announcementIndex];
  el.style.animation = "announceIn .45s ease";
}, 4000);

document.getElementById("year")?.append(String(new Date().getFullYear()));
document.getElementById("menuToggle")?.addEventListener("click", () => document.getElementById("navLinks")?.classList.toggle("open"));

function productCard(p) {
  return `<article class="product-card">
    <a class="product-photo" href="product.html?id=${encodeURIComponent(p.id)}">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <span class="product-tag">${p.category}</span>
    </a>
    <h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3>
    <p class="product-meta">Available sizes: M to XXL</p>
    <div class="product-actions"><span class="price-text">${p.price}</span><a class="small-link" href="product.html?id=${encodeURIComponent(p.id)}">VIEW DETAILS</a></div>
  </article>`;
}
const grid = document.getElementById("productGrid");
if (grid && typeof PRODUCTS !== "undefined") {
  let category = "All";
  const search = document.getElementById("searchInput");
  function render() {
    const term = (search?.value || "").toLowerCase();
    const list = PRODUCTS.filter(p => (category === "All" || p.category === category) && (p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)));
    grid.innerHTML = list.length ? list.map(productCard).join("") : '<p class="empty-state">No matching products. Please try another search.</p>';
  }
  // Homepage Image Slider

const heroSlider = document.querySelector(".hero-slider");

if (heroSlider) {

    const slides = heroSlider.querySelector(".slides");
    const images = slides.querySelectorAll("img");
    const dots = heroSlider.querySelector(".slider-dots");

    let currentSlide = 0;

    images.forEach((image, index) => {

        const dot = document.createElement("button");

        dot.setAttribute("aria-label", "Show photo " + (index + 1));

        dot.addEventListener("click", () => {
            showSlide(index);
        });

        dots.appendChild(dot);
    });

    function showSlide(index) {

        currentSlide = (index + images.length) % images.length;

        slides.style.transform =
            `translateX(-${currentSlide * 100}%)`;

        dots.querySelectorAll("button").forEach((dot, i) => {
            dot.classList.toggle("active", i === currentSlide);
        });
    }

    heroSlider.querySelector(".slider-next")
        .addEventListener("click", () => {
            showSlide(currentSlide + 1);
        });

    heroSlider.querySelector(".slider-prev")
        .addEventListener("click", () => {
            showSlide(currentSlide - 1);
        });

    showSlide(0);

    setInterval(() => {
        showSlide(currentSlide + 1);
    }, 4000);
  }
  document.getElementById("filters")?.addEventListener("click", e => {
    const btn = e.target.closest("button[data-category]");
    if (!btn) return;
    category = btn.dataset.category;
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
    render();
  });
  search?.addEventListener("input", render);
  render();
}
