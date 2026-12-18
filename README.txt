GANANIKA COLLECTIONS – STATIC WEBSITE

Everything that changes (dresses, prices, discounts, photos, offers, WhatsApp
number, delivery info, FAQs, reviews, size chart…) is edited in ONE Google Sheet
with two tabs:
  • Products tab  – one row per dress
  • Settings tab  – shop details shown across the site
No code changes are needed for new stock or new offers.

HOW TO PREVIEW
- Google blocks the sheet when index.html is opened by double-clicking it
  (address starts with file:///), so the collection won't load that way.
- Preview with VS Code's "Live Server" extension (right-click index.html →
  Open with Live Server), or check the live website.
- Sheet changes appear on the site within about 5 minutes (Google's publish delay).

FILES
- index.html    Home page (slider, collection, offers, story, help/FAQ, reviews, contact)
- product.html  Dress page (photos + zoom, sizes, size guide, WhatsApp, cart, save, share)
- settings.js   Settings tab link (SETTINGS_URL) + default shop details
- products.js   Products tab link (SHEET_URL) + code that reads the sheet
- cart.js       Enquiry cart (several dresses → one WhatsApp message)
- app.js        Shared behaviour (menu, cards, wishlist, filters, sort, sections)
- product.js    Dress page behaviour
- styles.css    All styling
- images/       Logo (logo.jpeg) and banners (banner1-4.webp)
- google-sheet-template.csv  Example Products tab (File → Import in Google Sheets)
- settings-template.csv      Example Settings tab


=====================================================================
PRODUCTS TAB – one row per dress
=====================================================================
Row 1 holds the column titles. Upper/lower case and spaces don't matter.
Only Name is required; every other column is optional.

Code         UNIQUE product code, e.g. GC005 (also: id, SKU). Shown on the site and
             sent in every WhatsApp enquiry. Never reuse a code. If missing, one is
             made from the name.
Name         Dress name.
Category     Becomes a filter button – spell it the same way every time.
Price        The price the customer pays, e.g. 1500 (₹ and commas are fine).
             Text such as "Enquire for price" also works: the dress shows an
             "Enquire on WhatsApp" button instead of "Add to cart".

DISCOUNTS – use ONE of these two columns:
MRP          The original price. Price 1500 + MRP 2000
             → shows ₹1,500  ₹2,000 (crossed out)  25% off.
Discount     A discount on the Price. Price 2000 + Discount 20%  → ₹1,600 (20% off).
             Price 2000 + Discount ₹300 → ₹1,700 (15% off).
Leave both empty for no discount. Remove the value when the sale ends.

Badge        Small label on the photo, e.g. New, Bestseller, Trending, Festive Pick.
Photo        Main photo: Google Drive share link, any image link, or images/file.jpeg
Photo 2, Photo 3 …  More photos of the SAME dress (each must be a different photo –
             identical links are shown once). Shown as a gallery on the dress page.
Sizes        e.g. M,L,XL – empty means M, L, XL, XXL.
In stock     Yes (or empty) = available
             No             = SOLD OUT badge, listed last
             Hide           = stays in the sheet, not shown on the site
             A number       = 0 is sold out; 1–5 shows "Only 3 left"
Description  Line breaks are kept.
Fabric, Colour, Length, Occasion, Care   Shown as a small details list on the dress page.

Sort "Newest first" on the site = rows lower in the sheet first, so add new
stock at the BOTTOM of the sheet.

Adding new stock
1. Upload the photo to a Google Drive folder. Set that FOLDER to
   "Anyone with the link can view" once – every photo put in it is then shared.
2. Right-click the photo → Share → Copy link.
3. Add a new row with a new Code and paste the link in the Photo column.
If a photo can't load (usually a Drive photo that isn't shared), the logo is shown.


=====================================================================
SETTINGS TAB – shop details (column A = setting, column B = value)
=====================================================================
Rows marked (repeat) can be used many times – one row each. Where a value has
parts, separate them with " | " in one cell (or use columns B, C, D…).
When a setting is missing, the site's built-in default is used. Sections for
Reviews, Size chart, Address, Hours, Map and Email stay hidden until filled.

WhatsApp            917995597819   (country code + number; used everywhere)
Instagram           https://www.instagram.com/your_account
Announcement        (repeat) text for the top bar, e.g. 🎁 ON A ₹3,000 BILL – GET 1 KURTI FREE!
Offer               (repeat) big text | small label | description
                    e.g.  ₹3,000 | bill value | Get 1 Daily Wear Kurti FREE
Offers note         small line under the offers
Story               (repeat) one paragraph of "Our Story" per row
Delivery            e.g. Delivery across India in 4–7 days. Charges shared on WhatsApp.
Payment             e.g. UPI, bank transfer or cash at the store.
Returns             e.g. Exchange within 3 days for unused items with tags.
FAQ                 (repeat) question | answer
Review              (repeat) customer name | what they said | city (optional)
                    Only add real reviews from real customers.
Size chart header   Size | Bust | Waist | Length
Size chart          (repeat) M | 36 | 32 | 44      (one row per size)
Size chart note     e.g. All measurements are in inches.
Address             store address (shown in Contact and the footer)
Hours               e.g. 10 am – 8 pm, all days
Map                 Google Maps link to the store ("Get directions")
Email               shop email
Google Analytics    your GA4 measurement ID, e.g. G-ABC123XYZ (counts visitors,
                    WhatsApp enquiries, add-to-cart and shares)

Connecting the Settings tab (once)
1. In the same Google Sheet, add a tab called Settings and fill it in
   (settings-template.csv shows the layout).
2. File → Share → Publish to web → choose the "Settings" tab →
   "Comma-separated values (.csv)" → Publish → copy the link.
3. Paste the link in settings.js:  const SETTINGS_URL = "…";
Until then, the defaults written in settings.js are used.


=====================================================================
FEATURES (no backend needed)
=====================================================================
- Enquiry cart on every page: several dresses, sizes and quantities in one
  WhatsApp message with codes, prices (and MRP) and links.
- Wishlist: the ♡ on each dress saves it in the customer's browser; the
  "♡ Saved" filter shows saved dresses.
- Sort (featured, newest, price, biggest discount), size filter and search.
- Dress page: photo gallery with zoom, size guide, Save, Share (phone share sheet
  or copied link), delivery/payment/returns panels, related dresses.
- Link previews (WhatsApp / Facebook) use the full logo address in og:image.

IMPORTANT
- No payment gateway, login, stock database or backend is included – orders are
  confirmed and paid on WhatsApp.
- The wishlist and cart are stored in each customer's own browser.
- Internet is required for the sheet, Google Fonts and WhatsApp links.
