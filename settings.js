/* =====================================================================
   SITE SETTINGS – from the "Settings" tab of the Google Sheet
   ---------------------------------------------------------------------
   Everything that changes from time to time (WhatsApp number, offers,
   announcements, size chart, delivery/returns/payment info, FAQs,
   reviews, address…) is edited in the sheet, not in the code.

   Setup (once): in the Google Sheet, File → Share → Publish to web →
   choose the "Settings" tab → "Comma-separated values (.csv)" → Publish,
   and paste the link between the quotes below. See README.txt.

   If the link is empty or the tab can't be loaded, the defaults below
   are used, and optional sections (reviews, size chart, address…) stay
   hidden until they are filled in the sheet.
   ===================================================================== */
const SETTINGS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR22QiCKNGkW5d-d8oE-8dM8PaPaWF21zfUC1nT59NymRNvsxrlQCahrJWDzrzXMYsFecnmD3oBZHhT/pub?gid=2098656927&single=true&output=csv";

const DEFAULT_SETTINGS = {
    whatsapp: "917995597819",
    instagram: "https://www.instagram.com/gananika_collections",
    email: "",
    address: "",
    hours: "",
    map: "",

    announcements: [
        "🎁 ON A ₹3,000 BILL – GET 1 DAILY WEAR KURTI FREE!",
        "✨ ON A ₹5,000 BILL – GET 1 BRANDED PARTY WEAR KURTI FREE!",
        "💛 ON BILLS ABOVE ₹10,000 – GET EXTRA 5% DISCOUNT!",
        "📲 WHATSAPP ORDERS: +91 7995597819",
        "🌸 GANANIKA COLLECTIONS BY SRAVYA"
    ],

    offers: [
        { title: "₹3,000", label: "bill value", text: "Get 1 Daily Wear Kurti FREE" },
        { title: "₹5,000", label: "bill value", text: "Get 1 Branded Party Wear Kurti FREE" },
        { title: "₹10,000+", label: "bill value", text: "On bills above ₹10,000, get an EXTRA 5% DISCOUNT" }
    ],
    offersNote: "*Please confirm offer eligibility with us on WhatsApp before ordering.",

    story: [
        "Welcome to Gananika Collections. Explore styles selected with care and find something that feels just right for you."
    ],

    // Shopping information (shown on the home page and on every dress page).
    delivery: "Delivery charges and timelines are shared on WhatsApp when you place your order.",
    payment: "Payment options are confirmed with you on WhatsApp when you order.",
    returns: "Please ask us about exchanges on WhatsApp before you order.",

    faqs: [
        {
            q: "How do I place an order?",
            a: "Choose your size and tap “Enquire on WhatsApp”, or add several dresses to the enquiry cart and send them together. We’ll confirm availability, final price and delivery on WhatsApp."
        },
        {
            q: "How do I choose the right size?",
            a: "Use the Size guide on the dress page, or send us your measurements on WhatsApp and we’ll help you choose."
        },
        {
            q: "Is the price on the website final?",
            a: "Prices shown are our current prices. Offers, delivery charges and the final amount are confirmed on WhatsApp before you pay."
        }
    ],

    reviews: [],                                  // only real reviews from the sheet
    sizeChart: { header: [], rows: [] },          // shown only when filled in the sheet
    sizeChartNote: "",
    analytics: ""                                 // Google Analytics ID, e.g. G-XXXXXXX
};

// The settings in use (defaults until the sheet has loaded).
const SITE = structuredClone(DEFAULT_SETTINGS);

// Setting names in the sheet → where they go (case, spaces and symbols are ignored).
const SETTING_KEYS = {
    whatsapp: "whatsapp", whatsappnumber: "whatsapp", phone: "whatsapp",
    instagram: "instagram", instagramlink: "instagram",
    email: "email",
    address: "address", storeaddress: "address",
    hours: "hours", storehours: "hours", timings: "hours",
    map: "map", maplink: "map", googlemap: "map", googlemaps: "map", location: "map",
    announcement: "announcements",
    offer: "offers",
    offersnote: "offersNote", offernote: "offersNote",
    story: "story", ourstory: "story", about: "story",
    delivery: "delivery", shipping: "delivery",
    payment: "payment", payments: "payment",
    returns: "returns", exchange: "returns", exchanges: "returns", returnpolicy: "returns",
    faq: "faqs", question: "faqs",
    review: "reviews", testimonial: "reviews",
    sizechartheader: "sizeChartHeader", sizechartheading: "sizeChartHeader",
    sizechart: "sizeChart", sizechartrow: "sizeChart",
    sizechartnote: "sizeChartNote", sizenote: "sizeChartNote",
    googleanalytics: "analytics", analytics: "analytics", analyticsid: "analytics"
};

// Values may be in one cell separated by "|", or spread over columns B, C, D…
function settingParts(cells) {
    return cells
        .flatMap(cell => String(cell ?? "").split("|"))
        .map(part => part.trim())
        .filter(Boolean);
}

function applySheetSettings(rows) {
    const lists = {};                             // repeatable settings collected here

    for (const row of rows) {
        const key = SETTING_KEYS[String(row[0] ?? "").toLowerCase().replace(/[^a-z]/g, "")];
        const parts = settingParts(row.slice(1));
        if (!key || !parts.length) continue;

        const add = (name, value) => (lists[name] ||= []).push(value);

        switch (key) {
            case "announcements":
            case "story":
                add(key, parts.join(" "));
                break;
            case "offers":
                add(key, parts.length >= 3
                    ? { title: parts[0], label: parts[1], text: parts.slice(2).join(" ") }
                    : { title: parts[0], label: "", text: parts.slice(1).join(" ") });
                break;
            case "faqs":
                if (parts.length >= 2) add(key, { q: parts[0], a: parts.slice(1).join(" ") });
                break;
            case "reviews":
                if (parts.length >= 2) add(key, { name: parts[0], text: parts[1], place: parts[2] || "" });
                break;
            case "sizeChartHeader":
                SITE.sizeChart.header = parts;
                break;
            case "sizeChart":
                add(key, parts);
                break;
            case "whatsapp":
                SITE.whatsapp = parts[0].replace(/\D/g, "") || SITE.whatsapp;
                break;
            default:
                SITE[key] = parts.join(" ");
        }
    }

    // A list given in the sheet replaces the default list completely.
    for (const [name, values] of Object.entries(lists)) {
        if (name === "sizeChart") SITE.sizeChart.rows = values;
        else SITE[name] = values;
    }
}

async function loadSettings() {
    if (!SETTINGS_URL) return SITE;

    try {
        const response = await fetch(SETTINGS_URL, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { data } = Papa.parse(await response.text(), { skipEmptyLines: "greedy" });
        applySheetSettings(data);
    } catch (error) {
        console.warn("Could not load the Settings tab – using the default settings.", error);
    }

    return SITE;
}

const settingsReady = loadSettings();


/* ----- Small helpers used on every page ----- */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
}

// WhatsApp chat link, optionally with a ready-made message.
function whatsappLink(message = "") {
    return `https://wa.me/${SITE.whatsapp}` +
        (message ? `?text=${encodeURIComponent(message)}` : "");
}

// 917995597819 → +91 79955 97819
function formatPhone(number) {
    const digits = String(number).replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
        return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
    }
    return `+${digits}`;
}

// Full link to a product page (works from any page of the site).
function productPageLink(id) {
    return new URL(`product.html?id=${encodeURIComponent(id)}`, location.href).href;
}

// Small message at the bottom of the screen (used instead of pop-up alerts).
function showToast(message) {
    document.querySelector(".site-toast")?.remove();

    const toast = document.createElement("div");
    toast.className = "site-toast";
    toast.setAttribute("role", "status");
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("hide"), 2300);
    setTimeout(() => toast.remove(), 2700);
}

// Google Analytics event (only when an Analytics ID is set in the Settings tab).
function trackEvent(name, details = {}) {
    if (typeof window.gtag === "function") window.gtag("event", name, details);
}
