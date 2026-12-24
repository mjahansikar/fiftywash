# Fiftywash

A T-shirt shop where people test the shirt before they buy it: turn it, stretch it, zoom in to the thread, and see it on a body like theirs or on their own photo.

It is a plain website. There is nothing to build or install: open `index.html` through any web server or GitHub Pages.

**This is a demo store.** No payment is taken and no order is sent until the steps under "Before taking real orders" are done.

## Change the shop

| What | File | Where |
|---|---|---|
| Web address inside the scan codes | `shop-data.js` | `SITE` |
| Your own prints in the shop | `prints` folder | see `prints/README.md` |
| Weekly limited shirt: how many sold, when it ends | `shop-data.js` | `DROP` |
| Order progress for customers | `shop-data.js` | `TRACK` |
| Reviews from real buyers | `shop-data.js` | `REVIEWS` |
| Group discounts | `shop-data.js` | `GROUP_OFF` |
| WhatsApp number for orders | `index.html` | `SHOP.whatsapp` |
| Delivery price, free delivery limit | `index.html` | `SHOP` |
| Designs, names and prices | `index.html` | `const D=[` |
| Shirt colours and maker's codes | `index.html` | `const STOCK=` |
| Sizes in cm | `index.html` | `const SZ=` |
| Lettering and ready words in English, Arabic and Hindi | `index.html` | `LANG={` |

To edit on GitHub: open the file, press the pencil, change the line, press **Commit changes**.

After changing a `.js` file, raise the number in `?v=4` next to its name in `index.html` and `v.html`. Otherwise visitors may see the old file for a few minutes.

Everything in these files can be read by anyone who opens the website. Never put passwords, payment keys or customer names in them.

## Before taking real orders

1. Buy a domain and put it in `SITE`. A printed scan code can never be changed, so print none before this.
2. Add the WhatsApp number.
3. Replace the sample prices and delivery times.
4. Wash real samples before promising anything about washing.
5. Card, Apple Pay and UPI need a payment provider and a small server. They are shown but do not work yet.

## Files

- `index.html` the page, the prints and the shop logic
- `shirt.js` the 3D shirt: cloth movement, light, photo fitting
- `tee.js` the shirt's shape, made by `tools/`
- `pose.js`, `outline.js` find the shoulders and the outline in a photo. They run in the visitor's browser and the photo is never uploaded
- `qr.js` draws the scan codes
- `voice.js` records a voice or opens a voice note and draws it as a print. The sound stays in the visitor's browser and is not sent with the order
- `v.html` the page a voice code opens. `live.js` sends a new voice straight from the shop's page to the phone that scanned, while that page stays open. Where a network blocks that, `relay.js` passes the voice, encrypted, through public MQTT test services. Both are for demos: use your own server for customers
- `voices/` finished voices that play at any time
- `voice.html` the first voice demo, on its own page
- `tools/` how the shirt shape was made: `mesh.py` cuts the pattern, `sim.c` drapes it, `pack.py` writes `tee.js`

## Keep a voice so its code always works

1. Record it in the shop, press **Get the scan code that plays it**, then **Save the voice file**.
2. Upload the file to the `voices` folder.
3. Add a line to `voices/list.json`, for example: `"MAA2026": {"file": "maa.wav", "words": "Happy birthday", "shape": "Heart"}`. The name uses 3 to 16 capital letters and digits. Shapes: Bars, Ribbon, Ring, Heart.
4. Open `#voice-MAA2026` after the shop's address. The shirt and its code are ready.

This repo is public, so anyone can find and play these voices. Add only voices whose owner agreed. Open `check.html` on the laptop and on a phone to see whether live voices work on the internet you are using.

## AI drawing while testing

Drawings come free from [Pollinations](https://pollinations.ai), with no key and no account. It allows about one picture every 45 seconds, up to 768 x 768 pixels, sometimes with a watermark. That is fine for testing but too small for a sharp print. The description a visitor types is sent to Pollinations.

For cleaner drawings you can paste your own paid Claude API key on the page, under **Design**, in the shirt panel. It is kept in that one browser. **Never put a key in a file in this repo.**

Before real customers come, set `AI_TEST` to `false` in `shop-data.js` and use a small server with a paid image service.

See `THIRD-PARTY.md` for the parts made by others.
