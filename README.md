# Kerala Happy Journey: website (staging)

A static, single-page website for Kerala Happy Journey: customised Kerala tour packages, with transport by Central Cabs.

- `index.html`: page structure and copy
- `assets/css/style.css`: brand styles (colours, fonts and motifs from the brand kit)
- `assets/js/main.js`: hero slideshow, destination filters, package tabs, enquiry form
- `assets/img`: photography (brand kit + Pexels, credited in the footer)
- `assets/brand`: logos and icons

## Before going live
- Add the real phone/WhatsApp number and email (search for `XXXXX` and `yourdomain`).
- Connect the enquiry form to a backend (e.g. Formspree, Google Forms or WhatsApp click-to-chat).
- Remove `<meta name="robots" content="noindex, nofollow">` from `index.html`.
- Decorative script font: the brand's "Holiday" is stood in by "Mr Dafoe" (Google Fonts). Swap in Holiday if it's licensed for web use.

Preview locally: `python3 -m http.server` then open http://localhost:8000
