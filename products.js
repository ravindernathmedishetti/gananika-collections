// EDIT THIS FILE to add your real products, prices, photos and descriptions.
// Every product needs a UNIQUE id (lowercase, use dashes instead of spaces).
// Categories are created automatically as filter buttons on the home page,
// so spell each category the same way every time (e.g. "Co-ord Sets").


 
const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTKrfWWG8H95a5THLr0dEn7KDfxDrTs8vR8ZbGscdfdLxGrWe7IVoaD1BWqkZzpnUxMpRwNq5yPjf7V/pub?gid=0&single=true&output=csv";

const PRODUCTS = [];

function convertDriveLink(url) {
    if (!url) return "";

    const match =
        url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
        url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (match) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
    }

    return url;
}

async function loadProducts() {
    const response = await fetch(SHEET_URL, {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Unable to load products");
    }

    const csv = await response.text();

    const result = Papa.parse(csv, {
        header: true,
        skipEmptyLines: "greedy",
        transformHeader: h => h.trim().toLowerCase()
    });
 console.log("Raw CSV Data:", csv);
console.log("Column Headers:", result.meta.fields);
console.log("Total Rows:", result.data.length);
console.table(result.data);
console.log("Parsing Errors:", result.errors);

    const catalogue = result.data
        .filter(row =>
            row.id &&
            row.name &&
            row.price?.trim() &&
            Number.isFinite(Number(row.price)) &&
            Number(row.price) > 0
        )
        .map(row => ({
            id: row.id.trim(),
            name: row.name.trim(),
            category: row.category?.trim() || "",
            price: "₹" + Number(row.price)
                .toLocaleString("en-IN"),
            image: convertDriveLink(row.image?.trim()),
            description: row.description || "",
            sizes: (row.sizes || "M,L,XL,XXL")
                .split(",")
                .map(s => s.trim())
                .filter(Boolean),
            status: row.status?.trim() || "Available"
        }));

    PRODUCTS.splice(0, PRODUCTS.length, ...catalogue);

    console.log("Products loaded:", PRODUCTS);

    return PRODUCTS;
}

const productsReady = loadProducts();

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

const SHOP_WHATSAPP = "917995597819";
