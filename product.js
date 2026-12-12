const params = new URLSearchParams(location.search);
const current = PRODUCTS.find(p => p.id === params.get("id")) || PRODUCTS[0];
document.title = current.name + " | Gananika Collections";
document.getElementById("crumbName").textContent = current.name;
document.getElementById("detailCategory").textContent = current.category.toUpperCase();
document.getElementById("detailName").textContent = current.name;
document.getElementById("detailPrice").textContent = current.price;
document.getElementById("detailDescription").textContent = current.description;
document.getElementById("detailImage").src = current.image;
document.getElementById("detailImage").alt = current.name;
let selectedSize = "M";
document.querySelectorAll("#sizeOptions button").forEach(btn => {
  if (btn.textContent === selectedSize) btn.classList.add("selected");
  btn.addEventListener("click", () => {
    selectedSize = btn.textContent;
    document.querySelectorAll("#sizeOptions button").forEach(b => b.classList.toggle("selected", b === btn));
    updateWhatsApp();
  });
});
function updateWhatsApp() {
  const message = `Hello Gananika Collections by Sravya, I am interested in ${current.name}. My preferred size is ${selectedSize}. Please share price and availability.`;
  document.getElementById("whatsappButton").href = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
updateWhatsApp();
const related = document.getElementById("relatedGrid");
if (related) related.innerHTML = PRODUCTS.filter(p => p.id !== current.id).slice(0,3).map(productCard).join("");
