
productsReady.then(() => {

    /* ----- Get selected product ----- */

    const params = new URLSearchParams(location.search);

    const current = PRODUCTS.find(
        p => String(p.id) === params.get("id")
    );

    if (!current) {
        document.getElementById("detailName").textContent =
            "Product not found";

        document.getElementById("whatsappButton")
            ?.removeAttribute("href");

        return;
    }

    /* ----- Product details ----- */

    document.title = `${current.name} | Gananika Collections`;

    document.getElementById("crumbName").textContent =
        current.name;

    document.getElementById("detailCategory").textContent =
        current.category.toUpperCase();

    document.getElementById("detailName").textContent =
        current.name;

    document.getElementById("detailPrice").textContent =
        current.price;

    document.getElementById("detailDescription").textContent =
        current.description;

    const detailImage = document.getElementById("detailImage");

    detailImage.src = current.image;
    detailImage.alt = current.name;


    /* ----- Dynamic size picker ----- */

    const sizes = current.sizes || [];

    let selectedSize = sizes[0] || "";

    const sizeOptions = document.getElementById("sizeOptions");

    sizeOptions.innerHTML = "";

    sizes.forEach(size => {

        const btn = document.createElement("button");

        btn.type = "button";
        btn.textContent = size;

        btn.classList.toggle(
            "selected",
            size === selectedSize
        );

        btn.setAttribute(
            "aria-pressed",
            String(size === selectedSize)
        );

        btn.addEventListener("click", () => selectSize(btn));

        sizeOptions.appendChild(btn);

    });

    function selectSize(btn) {

        selectedSize = btn.textContent;

        sizeOptions.querySelectorAll("button").forEach(b => {

            b.classList.toggle("selected", b === btn);

            b.setAttribute(
                "aria-pressed",
                String(b === btn)
            );

        });

        updateWhatsApp();

    }


    /* ----- WhatsApp enquiry link ----- */

    function updateWhatsApp() {

        const whatsappButton =
            document.getElementById("whatsappButton");

        if (current.status?.trim().toLowerCase() === "sold out") {

            whatsappButton.textContent = "SOLD OUT";
            whatsappButton.removeAttribute("href");
            whatsappButton.setAttribute("aria-disabled", "true");

            return;

        }

        const message =
`Hello Gananika Collections by Sravya,

I am interested in this dress.

Product ID: ${current.id}
Product Name: ${current.name}
Price: ${current.price}
Preferred Size: ${selectedSize || "Not selected"}

Please confirm availability.`;

        whatsappButton.href =
            `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;

    }

    updateWhatsApp();


    /* ----- Related products ----- */

    const related = document.getElementById("relatedGrid");

    const others = PRODUCTS.filter(
        p => p.id !== current.id
    );

    if (related && others.length) {

        const sameCategory = others.filter(
            p => p.category === current.category
        );

        const rest = others.filter(
            p => p.category !== current.category
        );

        related.innerHTML = [...sameCategory, ...rest]
            .slice(0, 3)
            .map(productCard)
            .join("");

    } else {

        document.querySelector(".related")?.remove();

    }

}).catch(error => {

    console.error("Product loading failed:", error);

    document.getElementById("detailName").textContent =
        "Unable to load product details";

    document.getElementById("whatsappButton")
        ?.removeAttribute("href");

});
