// Products are loaded from the Google Sheet below – add or change products in the
// sheet, not here. See README.txt for every column the site understands
// (Name, Category, Price, MRP, Discount, Badge, Photo, Photo 2…, Sizes, In stock…).
// Categories become filter buttons automatically, so spell each category the
// same way every time.

const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRxlddZxFfqa17b7WC3rxV5TcNl9bGTl5euDa350JZa7rO06WlZrN1fSorULoTAgcM8fd9gILeo0YDr/pub?gid=0&single=true&output=csv";

// Sheet column titles the site understands (case, spaces and symbols are ignored).
const COLUMN_ALIASES = {
    id: "id", code: "id", productcode: "id", productid: "id", sku: "id", itemcode: "id",
    name: "name", productname: "name",
    category: "category",
    price: "price", sellingprice: "price", saleprice: "price", offerprice: "price",
    mrp: "mrp", originalprice: "mrp", oldprice: "mrp", actualprice: "mrp", regularprice: "mrp",
    discount: "discount", discountpercent: "discount", off: "discount",
    badge: "badge", tag: "badge", label: "badge", ribbon: "badge",
    sizes: "sizes", size: "sizes",
    image: "image", photo: "image", picture: "image", photolink: "image", imagelink: "image",
    status: "status",
    instock: "stock", stock: "stock", available: "stock", quantity: "stock", qty: "stock",
    description: "description", details: "description",
    fabric: "fabric", material: "fabric",
    colour: "colour", color: "colour", colours: "colour", colors: "colour",
    length: "length",
    occasion: "occasion",
    care: "care", washcare: "care", careinstructions: "care"
};

// Optional detail columns shown as a small list on the dress page.
const DETAIL_COLUMNS = [
    ["fabric", "Fabric"],
    ["colour", "Colour"],
    ["length", "Length"],
    ["occasion", "Occasion"],
    ["care", "Care"]
];

function slugify(text) {
    return String(text).toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "product";
}

// All photos of a product, in order: the Photo column, then Photo 2, Photo 3…
// Each cell may also hold several links, one per line (or separated by commas).
// Returns [{ src, backup }, …] with Drive links converted to direct image links.
function rowPhotos(row) {
    const columnNumber = key => Number(key.slice(5)) || 1;

    const links = Object.keys(row)
        .filter(key => /^image\d*$/.test(key))
        .sort((a, b) => columnNumber(a) - columnNumber(b))
        .flatMap(key => String(row[key] ?? "").split(/[\s,]+/))
        .map(link => link.trim())
        .filter(link => /[./]/.test(link));

    return [...new Set(links)].map(link => {
        const [src, backup] = convertDriveLinks(link);
        return { src, backup };
    });
}

// Status from the "status" column, or from an "In stock" column
// (Yes / No / Hide, or a number: 0 = sold out, 1–5 = "Only 3 left").
function rowStatus(row) {
    const status = row.status?.trim();
    if (status) return status;

    const stock = (row.stock || "").trim().toLowerCase();
    if (/^(hide|hidden)$/.test(stock)) return "Hide";
    if (/^(no|n|false|0|sold ?out|out of stock)$/.test(stock)) return "Sold out";
    return "Available";
}

function stockLeft(row) {
    const stock = (row.stock || "").trim();
    return /^\d+$/.test(stock) ? Number(stock) : null;
}

const PRODUCTS = [];

// Google Drive share link → direct image links: [main link, backup link].
// The lh3 link is used first because it doesn't depend on Google sign-in cookies,
// which can block drive.google.com images in browsers signed in to Google accounts.
function convertDriveLinks(url) {
    if (!url) return ["", ""];

    const match =
        url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
        url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (match) {
        return [
            `https://lh3.googleusercontent.com/d/${match[1]}=w1000`,
            `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`
        ];
    }

    return [url, ""];
}

// Accepts 799, 1499, "1,499", "₹1,499" or "Rs 1499" in the price columns.
function sheetPrice(value) {
    return Number(String(value ?? "").replace(/[₹,\s]/g, "").replace(/^rs\.?/i, ""));
}

function rupees(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
}

// Works out the selling price and the crossed-out price.
//  • Price 1500 + MRP 2000         → ₹1,500, was ₹2,000, 25% OFF
//  • Price 2000 + Discount 20%     → ₹1,600, was ₹2,000, 20% OFF
//  • Price 2000 + Discount ₹300    → ₹1,700, was ₹2,000, 15% OFF
function rowPricing(row) {
    const base = sheetPrice(row.price);
    const hasPrice = Number.isFinite(base) && base > 0;

    if (!hasPrice) {
        return { hasPrice, priceValue: 0, mrpValue: 0, discountPercent: 0 };
    }

    let priceValue = base;
    let mrpValue = sheetPrice(row.mrp) || 0;

    const discountText = String(row.discount ?? "").trim();
    const amount = Number(discountText.replace(/[^\d.]/g, ""));

    if (discountText && amount > 0) {
        const flat = /₹|rs|inr|flat/i.test(discountText);
        const reduced = flat ? base - amount : base * (1 - amount / 100);
        if ((flat || amount < 100) && reduced > 0) {
            priceValue = Math.round(reduced);
            mrpValue = base;
        }
    }

    if (!(mrpValue > priceValue)) mrpValue = 0;

    return {
        hasPrice,
        priceValue,
        mrpValue,
        discountPercent: mrpValue ? Math.round((1 - priceValue / mrpValue) * 100) : 0
    };
}

async function loadProducts() {
    let response;

    try {
        response = await fetch(SHEET_URL, {
            cache: "no-store"
        });
    } catch (error) {
        if (location.protocol === "file:") {
            console.warn("Google blocks loading the sheet when the page is opened as a file. Preview with VS Code Live Server or the live website instead.");
        }
        throw error;
    }

    if (!response.ok) {
        throw new Error("Unable to load products");
    }

    const csv = await response.text();

    const result = Papa.parse(csv, {
        header: true,
        skipEmptyLines: "greedy",
        transformHeader: h => {
            const key = h.toLowerCase().replace(/[^a-z0-9]/g, "");
            // Extra photo columns: "Photo 2", "Photo 3", "Image 4"… → image2, image3…
            const extra = key.match(/^(?:photo|image|picture|pic)(\d+)$/);
            if (extra) return extra[1] === "1" ? "image" : `image${extra[1]}`;
            return COLUMN_ALIASES[key.replace(/\d/g, "")] ||
                h.trim().toLowerCase();
        }
    });

    const seenIds = new Set();

    const catalogue = result.data
        // Rows without a name are ignored (empty rows, notes, etc.).
        .filter(row => row.name?.trim())
        .map(row => ({ ...row, status: rowStatus(row) }))
        // Status "Hide" keeps the row in the sheet but takes it off the website.
        .filter(row => !/^(hide|hidden)$/i.test(row.status))
        .map((row, order) => {
            // Each product needs a unique id (its code). If the sheet has none,
            // one is made from the name; a repeated id gets -2, -3… added.
            const givenId = row.id?.trim();
            const baseId = givenId || slugify(row.name);
            let id = baseId, n = 2;
            while (seenIds.has(id)) id = `${baseId}-${n++}`;
            if (givenId && id !== givenId) {
                console.warn(`Duplicate product id "${givenId}" in the sheet – shown as "${id}". Give each product its own code.`);
            }
            seenIds.add(id);

            const photos = rowPhotos(row);
            const image = photos[0]?.src || "";
            const imageBackup = photos[0]?.backup || "";

            // Products without a number price are shown as "Enquire for price"
            // (they can be enquired about, but not added to the cart).
            const pricing = rowPricing(row);
            const left = stockLeft(row);

            return {
                id,
                hasCode: Boolean(givenId),
                order,                                  // position in the sheet
                name: row.name.trim(),
                category: row.category?.trim() || "",
                price: pricing.hasPrice
                    ? rupees(pricing.priceValue)
                    : (row.price?.trim() || "Enquire for price"),
                priceValue: pricing.priceValue,
                hasPrice: pricing.hasPrice,
                mrp: pricing.mrpValue ? rupees(pricing.mrpValue) : "",
                mrpValue: pricing.mrpValue,
                discountPercent: pricing.discountPercent,
                badge: row.badge?.trim() || "",
                stockLeft: left !== null && left > 0 && left <= 5 ? left : null,
                image: image || "images/logo.jpeg",
                imageBackup,
                photos,
                description: row.description?.trim() || "",
                details: DETAIL_COLUMNS
                    .map(([key, label]) => ({ label, value: String(row[key] ?? "").trim() }))
                    .filter(d => d.value),
                sizes: (row.sizes || "M,L,XL,XXL")
                    .split(",")
                    .map(s => s.trim().toUpperCase())
                    .filter(Boolean),
                status: row.status
            };
        });

    // Keep the sheet's order, but list sold-out items after available ones.
    catalogue.sort((a, b) => isSoldOut(a) - isSoldOut(b));

    PRODUCTS.splice(0, PRODUCTS.length, ...catalogue);

    return PRODUCTS;
}

function isSoldOut(product) {
    return (product?.status || "").trim().toLowerCase() === "sold out";
}

const productsReady = loadProducts();
