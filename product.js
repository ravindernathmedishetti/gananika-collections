const params = new URLSearchParams(location.search);
const current = PRODUCTS.find(p => p.id === params.get("id")) || PRODUCTS[0];

document.title = `${current.name} | Gananika Collections`;
document.getElementById("crumbName").textContent = current.name;
document.getElementById("detailCategory").textContent = current.category.toUpperCase();
document.getElementById("detailName").textContent = current.name;
document.getElementById("detailPrice").textContent = current.price;
document.getElementById("detailDescription").textContent = current.description;
const detailImage = document.getElementById("detailImage");
detailImage.src = current.image;
detailImage.alt = current.name;

/* ----- Size picker ----- */
let selectedSize = "M";
const sizeButtons = document.querySelectorAll("#sizeOptions button");
function selectSize(btn) {
  selectedSize = btn.textContent;
  sizeButtons.forEach(b => {
    b.classList.toggle("selected", b === btn);
    b.setAttribute("aria-pressed", String(b === btn));
  });
  updateWhatsApp();
}
sizeButtons.forEach(btn => btn.addEventListener("click", () => selectSize(btn)));

/* ----- WhatsApp enquiry link ----- */
function updateWhatsApp() {
  const message = `Hello Gananika Collections by Sravya, I am interested in ${current.name}. My preferred size is ${selectedSize}. Please share price and availability.`;
  document.getElementById("whatsappButton").href = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
selectSize([...sizeButtons].find(b => b.textContent === selectedSize));

/* ----- Related products ----- */
const related = document.getElementById("relatedGrid");
const others = PRODUCTS.filter(p => p.id !== current.id);
if (related && others.length) {
  const sameCategory = others.filter(p => p.category === current.category);
  const rest = others.filter(p => p.category !== current.category);
  related.innerHTML = [...sameCategory, ...rest].slice(0, 3).map(productCard).join("");
} else {
  document.querySelector(".related")?.remove();
}
