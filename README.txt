GANANIKA COLLECTIONS – STATIC WEBSITE

HOW TO OPEN
1. Open the gananika-collections folder.
2. Double-click index.html to preview the website in your browser.
3. Open the folder in VS Code to edit it.

FILES
- index.html    Home page (slider, collection, offers, story, contact)
- product.html  Product detail page (size picker + WhatsApp enquiry)
- products.js   YOUR PRODUCT LIST – edit this to add/change products
- app.js        Shared behaviour (menu, slider, filters, search)
- product.js    Product page behaviour
- styles.css    All styling
- images/       Logo (logo.jpeg), banners (banner1-4.jpeg), product photos

STORE DETAILS ON THE SITE
- Gananika Collections by Sravya
- WhatsApp / Contact: +91 7995597819
- Sizes M, L, XL and XXL
- ₹3,000 bill: one Daily Wear Kurti free
- ₹5,000 bill: one Branded Party Wear Kurti free
- Above ₹10,000: extra 5% discount

LOGO
The logo is images/logo.jpeg. Replace that file (same name) to change it.

ADD OR CHANGE PRODUCTS
Open products.js. Each product has:
- id           unique, lowercase, dashes instead of spaces (e.g. "blue-anarkali-kurti")
- name
- category     filter buttons are made from these automatically, so spell them consistently
- price
- image        e.g. "images/blue-kurti.jpeg"
- description

TIPS
- Keep photos small: resize to about 1200px wide and compress to 150–250 KB each
  (e.g. with squoosh.app or tinypng.com) so the site loads fast on mobile data.
- Use portrait photos (4:5 shape) for products so they fill the cards neatly.
- When the site is online, set og:image in index.html to the full image address
  so WhatsApp shows a preview card when the link is shared.

IMPORTANT
- No cart, payment gateway, login, database or backend is included.
- Product enquiry opens WhatsApp with the product name and chosen size.
- Internet is required for Google Fonts and WhatsApp links.
- Before publishing, test the WhatsApp number and all product photos.
