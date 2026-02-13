# Codex 5.3 — Maiee Sarees Website Implementation Plan

<aside>
🎯

**Project:** Maiee Silks E-Commerce Website

**Codex Version:** 5.3

**Stack:** Next.js + Supabase

**Status:** Revision & Enhancement

</aside>

---

## 📌 Objective

The Maiee Silks e-commerce website is **already live**. This document outlines all the **changes, fixes, and enhancements** required in Codex 5.3 to bring the site to a fully polished, production-ready state. Each section below describes what currently exists, what's broken or incomplete, and exactly what needs to change — along with visual references.

---

## 🔐 Environment & Credentials

<aside>
⚙️

**Supabase Config**

`NEXT_PUBLIC_SUPABASE_URL` = [`https://lavmdrnyxogsfktstkod.supabase.co`](https://lavmdrnyxogsfktstkod.supabase.co)

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` = `sb_publishable_qSU1dUCBjOk69hdW66N_KA_HF7jGLAH`

**Anon Key**

`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxhdm1kcm55eG9nc2ZrdHN0a29kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0NjMwOTcsImV4cCI6MjA4NDAzOTA5N30._6qzqCuIaRnKjG9y9p9LscITgCazq3iFKXwzvPa9XTs`

</aside>

<aside>
🏪

**Store Details**

**Location:** 20A, Lodha Boulevard, Majiwada, Thane, Maharashtra, 400601

**Email:** [admin@maieesilks.com](mailto:admin@maieesilks.com)

**Phone:** +91 98332 81368

</aside>

---

## 📁 Asset Resources

- **Image Assets Folder 1:** [Google Drive Link](https://drive.google.com/drive/folders/1v-2UhSvinjRNC8TGmChTsNfyvCvyQmaw?usp=drive_link)
- **Image Assets Folder 2:** [Google Drive Link](https://drive.google.com/drive/folders/1jw9Nfy5I02ixB3C8RvqOMkfbs914rK_a?usp=drive_link)
- All banner and landing page images must be placed in the **PUBLIC FOLDER**
- All product (saree) data lives in **Supabase** database

---

## 🧭 Section 1 — Navbar Fix

![image.png](image.png)

### ✅ Do

- Move the **Maiee logo to the left side** of the navbar
- Keep only **Collections**, **About**, and **Contact** in the navbar
- Ensure **Search** 🔍, **Wishlist** ❤️, and **Cart** 🛒 icons are functional and accessible from every page

### ❌ Don't

- Do **NOT** keep "New Arrivals" as a standalone navbar item — it should only exist under Collections

### 📝 What to Change

- Restructure navbar layout: logo left, nav links right
- Remove "New Arrivals" from top-level nav
- Test every navbar link for correct routing

---

## 🖼️ Section 2 — Hero Section Fixes

![image.png](image%201.png)

### ✅ Do

- Verify the hero slider is responsive and transitions smoothly
- **Fix "Shop Now"** button → must redirect to `/shop` (collections page)
- **Fix "Explore Now"** button → must redirect to the relevant explore/collections page
- Test all slider CTA buttons — currently some may be dead links

### ❌ Don't

- Do **NOT** leave any hero buttons as dead links
- Do **NOT** use placeholder text in the hero section

---

## 🧱 Section 3 — Bento Grid Fix (Landing Page)

![image.png](image%202.png)

### ✅ Do

- Verify each bento card is **clickable** and routes to the correct collection page
- Categories to include: **New Arrivals, Silk Sarees, Office Essentials, Party Favourites, Kanjivaram Sarees, Banarasi Sarees**
- Fix any cards that navigate to wrong or broken pages

### ❌ Don't

- Do **NOT** leave any bento card as non-clickable
- Do **NOT** route cards to wrong or generic pages

---

## 🧱 Section 4 — Bento Grid Update (Collections Page)

![image.png](image%203.png)

### ✅ Do

- Update the collections page bento grid (can differ from landing page — use creative judgment)
- Ensure each card links to the correct filtered collection
- Categories: **Pure Silk Sarees, Banarasi, Office Essentials, Kanjivaram Sarees, Party Favourites**

### ❌ Don't

- Do **NOT** copy the landing page bento grid exactly — apply creative differentiation
- Do **NOT** leave cards without proper routing

---

## 🏛️ Section 5 — The Heritage Edit Update

![image.png](image%204.png)

### ✅ Do

- This section should ideally pull images from the **Banarasi / Kanjivaram** collections (heritage resonance)
- If saree images are **not yet in the database**, keep this section **static** — update only the images, names, and prices manually

### ❌ Don't

- Do **NOT** make this section dynamic if the database doesn't have the required data yet
- Do **NOT** leave placeholder or mismatched images

---

## 🔗 Section 6 — Category Links & Routing Fixes

![image.png](image%205.png)

### ✅ Do

- Fix **"Pure Silk"** — currently not redirecting. Must link to the Pure Silk collection page
- **Remove the "Festive Edit" page** entirely
- Replace the Festive Edit card with another valid collection from: All Collections, Kanjivaram, Banarasi, Pure Silk, Party Sarees, Office Sarees

### ❌ Don't

- Do **NOT** keep the Festive Edit page or link alive
- Do **NOT** leave Pure Silk as a broken link

### 📋 Defined Collections

| **Collection Name** | **Route** |
| --- | --- |
| All Collections | /collections |
| Kanjivaram | /collections/kanjivaram |
| Banarasi | /collections/banarasi |
| Pure Silk | /collections/pure-silk |
| Party Sarees | /collections/party-sarees |
| Office Sarees | /collections/office-sarees |

---

## ⭐ Section 7 — Reviews Section Rework

![image.png](image%206.png)

### ✅ Do

- Evaluate the color scheme — current dark background with gold accents feels slightly off
- Consider fetching **real reviews from Google** if possible
- If not, keep mock reviews but make them feel authentic

### ❌ Don't

- Do **NOT** use obviously fake or repetitive reviews
- Do **NOT** ignore the color mismatch — refine to match the overall site aesthetic

---

## 📱 Section 8 — Social Media Section Rework

![image.png](image%207.png)

### ✅ Do

- Replace the **static images** with embedded **Instagram Reels**
- Set the correct Instagram handle: **@maiee.sarees** → [Instagram Profile](https://www.instagram.com/maiee.sarees)
- The CMS exists but content is managed manually for now

### ❌ Don't

- Do **NOT** keep static placeholder images in this section
- Do **NOT** use an incorrect or placeholder Instagram handle

---

## 📰 Section 9 — Newsletter Removal

---

![image.png](image%208.png)

### ✅ Do

- **Remove this entire section** for now

### ❌ Don't

- Do **NOT** keep the newsletter section live — it is not needed at this stage

---

## 🦶 Section 10 — Footer Fixes

![image.png](image%209.png)

### ✅ Do

- Ensure **every link in the footer works** — if a page doesn't exist, **create it**
- Update all contact details: phone, email, store location (use details from credentials section above)
- Ensure **WhatsApp integration** works — clicking the WhatsApp button must redirect to WhatsApp with the correct number
- Footer must be **consistent across ALL pages**

### ❌ Don't

- Do **NOT** leave any footer links as dead/broken
- Do **NOT** use placeholder contact information

---

## 🔍 Section 11 — Filters & Search Enhancement

![image.png](image%2010.png)

![image.png](image%2011.png)

### ✅ Do

- Add missing filters: **Color, Price Range, Type, Fabric** (proper e-commerce standard)
- Use a **tag-based filtering approach** — sarees are tagged during upload (e.g., color tags, fabric tags)
- Search must work globally — searching for a saree name should surface the correct product page
- **Cart** and **Wishlist** must be functional and accessible from all pages

### ❌ Don't

- Do **NOT** use description-based search indexing for color filtering (too slow, bad UX)
- Do **NOT** leave search, cart, or wishlist as non-functional icons

### 💡 Decision Made

> **Tag-based filtering** is the approved approach. When uploading sarees, add tags (similar to YouTube tags) for color, fabric, type, etc. This is more efficient than searching through descriptions.
> 

---

## 🛍️ Section 12 — Product Detail Page (PDP) Enhancement

### ✅ Do

- When clicking on any product, open a **full product detail page** (Amazon-style) with:
    - **Product images** with zoom / rotate capability
    - **Price**
    - **Stock availability**
    - **Quantity selector**
    - **Fabric details**
    - **Wishlist** and **Add to Cart** buttons
    - **Delivery check** — user enters pincode → check if delivery is available → show free shipping or shipping charges
- Refer to top e-commerce websites for inspiration on additional details

### ❌ Don't

- Do **NOT** show a product without images or with broken image zoom
- Do **NOT** skip the pincode-based delivery check

---

## 🛒 Section 13 — Checkout Flow Implementation

### ✅ Do

Complete and verify the checkout journey:

1. User adds product to **Cart**
2. From Cart → **Checkout**
3. **Mobile OTP verification**
4. **Address input**
5. **Review order info**
6. **Payment** (no payment gateway integration for now — placeholder)
7. **Success screen** with order confirmation
8. **Order tracking / delivery tracking**

### ❌ Don't

- Do **NOT** integrate a payment gateway at this stage — keep it as a placeholder
- Do **NOT** skip OTP or address verification steps

### 📦 Delivery Integration

- Explore **Shiprocket integration** for delivery tracking and shipping charge calculation
- Free delivery vs. paid delivery logic to be determined based on pincode

## 📄 Section 14 — About & Contact Page Updates

### ✅ Do

- **About page** — looks fine currently. Update images only if they feel off for the website aesthetic
- **Contact page** — update with correct phone number, store location, and email (from credentials above)

### ❌ Don't

- Do **NOT** redesign the About page unless images feel mismatched
- Do **NOT** leave placeholder contact info on the Contact page

---

## ✅ Final Checklist

- [ ]  Navbar updated (logo left, correct links, remove New Arrivals)
- [ ]  Hero slider buttons all functional (Shop Now → /shop)
- [ ]  Landing page bento grid — all cards clickable, correct routing
- [ ]  Collections page bento grid — updated with creative layout
- [ ]  Heritage Edit — images updated (static or from Banarasi/Kanjivaram)
- [ ]  Pure Silk link fixed
- [ ]  Festive Edit page removed and replaced
- [ ]  Reviews section — color refined, real/authentic reviews
- [ ]  Social media section — Instagram reels embedded, correct handle
- [ ]  Newsletter section removed
- [ ]  Footer — all links working, correct contact info, WhatsApp working
- [ ]  Footer consistent across all pages
- [ ]  Filters implemented (color, price, type, fabric) via tags
- [ ]  Search functional globally
- [ ]  Cart and Wishlist functional across all pages
- [ ]  Product Detail Page — images, zoom, price, stock, fabric, quantity
- [ ]  Pincode-based delivery check on PDP
- [ ]  Full checkout flow (Cart → OTP → Address → Review → Payment placeholder → Success)
- [ ]  About page reviewed
- [ ]  Contact page updated with real details
- [ ]  All public images stored in PUBLIC FOLDER
- [ ]  All product data served from Supabase