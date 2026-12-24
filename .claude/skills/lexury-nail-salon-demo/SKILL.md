# Working Method: Haiku Sub-Agents for Heavy Work
Client standing instruction (2026-12-23): for tasks that need high throughput (repo-wide sweeps, removing a feature across many files, bulk renames, mechanical refactors, asset/URL checks like verifying every Unsplash ID returns HTTP 200), **delegate to a sub-agent with `model: "haiku"`** and run it in the background while the lead keeps building. Rules:
- Give Haiku a precise, self-contained prompt: exact files it owns, files it must NOT touch, and the verification command (`npx tsc --noEmit`).
- Keep design, architecture, auth/state logic and anything judgment-heavy with the lead model; Haiku does mechanical work.
- Never let two agents edit the same file. Re-run `npx tsc --noEmit` and `npx vite build` after a Haiku hand-back before reporting done.

# Role & Objective
Act as an Award-Winning Creative Director, Senior Frontend Architect, and WebGL/Three.js Specialist. Build a complete, production-ready, luxury editorial nail salon & beauty studio web application designed as an **interactive white-label client demo**.

Before rendering the main website, the app must present a sleek **Demo Setup Modal** allowing the presenter to input custom salon metadata (Salon Name, City & State, Street Address, and Phone Number). Once submitted, the entire website—including headers, footers, the Hero salon-tour badge, booking confirmations, promotional banners, and contact maps—dynamically hydrates with those exact details.

The design aesthetic must rival Awwwards-winning luxury beauty brands (blending the high-fashion editorial minimalism of Paintbox, the warm spa hospitality of Venetian Nail Spa, and the conversion-focused clean-beauty UX of MiniLuxe). Avoid generic "AI-generated" templates, default Tailwind blues, or cluttered layouts. Prioritize generous whitespace, smooth micro-interactions, tactile textures, and high-converting user journeys.

---

# Tech Stack & Design System
- **Framework:** Next.js (App Router) or React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS + Custom CSS Variables for luxury theme tokens
- **3D & WebGL:** None in the live site. The Hero is a 2D salon-interior photo carousel (see Revision Log 2026-12-20). The Three.js bottle code may stay in `/components/three/` unused, but is not rendered.
- **2D Studio:** Real photography with SVG overlays and gradients (no WebGL) for the Nail Studio. (The Boutique no longer exists, see Revision Log 2026-12-23.)
- **Animations:** Framer Motion (scroll reveals, layout transitions, magnetic buttons, staggered editorial typography) + Lenis smooth scrolling
- **Icons:** Lucide React (thin `1.25px` stroke width for a refined, delicate look)
- **State & Forms:** React Hook Form + Zod validation + Zustand with `localStorage` persistence (for Salon Demo Metadata, Booking Drawer, and Auth/Voucher/Notification state)

## Visual Identity & Typography
- **Color Palette (Quiet Luxury & Editorial Rose/Gold):**
  - Primary Canvas: Warm Alabaster (`#FAF8F5`) & Soft Silk (`#F3EFEA`)
  - Deep Contrast / Dark Mode Sections: Espresso Charcoal (`#1A1817`)
  - Primary Accent: Brushed Champagne Gold (`#C5A059`)
  - Secondary Accent: Dusty Rose / Nude Blush (`#D8B4B8`)
  - Text Primary: Deep Ink (`#1C1917`), Text Muted: Warm Stone (`#6E6864`)
- **Typography:**
  - Headings: High-contrast editorial serif (`Cormorant Garamond` or `Playfair Display`, light/regular weights, tight tracking, italic accents for emphasis).
  - Body & UI: Geometric humanist sans-serif (`Plus Jakarta Sans` or `DM Sans`, clean readability).
- **UI Details:** Hairline `1px` borders (`rgba(28, 25, 23, 0.12)`), subtle glassmorphism (`backdrop-blur-md`) on sticky headers, pill-shaped interactive buttons with hover fill transitions, and editorial asymmetric image grids.

---

# Interactive Client Demo Setup Flow (Pre-Load Modal & Live Switcher)
1. **Initial Gatekeeper Modal (Pre-Load Overlay):**
   - When the app first loads (and no saved config exists in `localStorage`), blur/lock the background and display a luxury, glassmorphic **"Personalize Your Salon Demo"** modal.
   - Include clean, validated input fields with helpful placeholders:
     - **Salon Name** (e.g., *Nail Expression & Spa*)
     - **City & State** (e.g., *Warner Robins, GA*)
     - **Full Street Address** (e.g., *123 Luxury Ave, Suite 200, Warner Robins, GA 31088*)
     - **Phone Number** (auto-formatted, e.g., *(478) 555-0199*)
   - Include two action buttons:
     - **"Launch Custom Demo"** (saves to Zustand + `localStorage` and smoothly reveals the site).
     - **"Use Sample Preset"** (quick-fills sample data for instant previewing).
2. **Global Dynamic Binding:**
   - Every occurrence of the salon's name, city/state, address, `tel:` phone links, email (`hello@[slugified-salon-name].com`), copyright notice, and booking confirmation receipt must reactively pull from this Zustand store.
   - Show the custom **Salon Name** on the "Inside the Atelier" badge over the Hero salon-tour carousel, and in each photo's alt text, so the client sees their own brand on the salon they are touring.
3. **Discreet Presenter Switcher Pill:**
   - Place a subtle, unobtrusive floating gear/edit pill (`Edit Demo Info`) in the bottom-left corner so you can reopen the modal mid-presentation and switch to a different client's salon details in seconds without refreshing or clearing browser storage.

---

# Interactive Showcases (all 2D, photo-based)
No Three.js is rendered. The Hero and the Nail Studio are **2D**, built from real photography.
1. **Hero "Inside the Atelier" Salon Tour (2D photo carousel), replaces the 3D bottle:**
   - Fills the Hero's right-hand rounded frame with full-bleed photos of a salon **interior** so visitors can picture the store: a cream-and-gold lounge, a blush manicure bar, a modern atelier floor, a nail tech at a station, and a spa ritual corner (`SALON_TOUR` in `/data/salonData.ts`; component `/components/sections/HeroSalonTour.tsx`).
   - Look: modern, clean, professional, **soft and bright**. Apply one shared grade to every photo (`brightness(1.06) contrast(0.94) saturate(0.92)`) plus a warm light haze at the top and a gentle dark fade at the bottom for caption legibility. No dark or moody photos.
   - Behaviour: crossfades with a slow Ken Burns zoom and **auto-advances every 5 s**. A gold progress bar shows on the active thumbnail. Clicking any thumbnail, the prev/next arrows, swiping, or the left/right keys changes the photo. Autoplay pauses on hover, while the tab is hidden, and through a play/pause button. Shows an "01 / 05" counter and a room name with a caption. Respects reduced motion.
   - Top-left badge: "Inside the Atelier" with the **Salon Name**. The old "No. 01 — The Signature Lacquer" label and the Shade & Finish Tester are removed.
2. **2D Nail Shape & Art Studio (Configurator Demo), not 3D:**
   - Use a **realistic photograph of a real human hand** with clearly visible nails on a plain background (verified: Unsplash `1604902396830-aca29e19b067`, five nails in a fan on pink). Do **not** use a 3D or stylized mannequin hand.
   - Paint **SVG vector nails over each natural nail**: map each nail's cuticle centre, free-edge centre and width in the photo's pixel space, then rotate and scale a nail outline onto it. Pull the cuticle back slightly and widen a touch so the original polish never shows through. Longer shapes extend past the fingertip onto the plain background.
   - Put the photo and the nails in **one SVG** (`<image>` plus paths sharing a viewBox, `preserveAspectRatio="xMidYMid slice"`) so the overlay stays aligned at every container size.
   - Users can toggle:
     - **Nail Shapes:** Almond, Coffin/Ballerina, Stiletto, Short Squoval.
     - **Finishes (SVG gradients):** High-Gloss Gel (curvature shading plus a clearcoat streak), Velvet Cat-Eye (a bright magnetic band that animates and follows the cursor), Aura Gradient (warm radial glow), Chrome Glaze (iridescent multi-stop metal).
     - **Colours:** Milk Bath, Ballet Blush, Dusty Rose, Bordeaux, Onyx, Sage, Champagne, plus editorial presets.
   - Include a "Book This Look" button that pre-fills the booking drawer with the selected shape, finish and colour.
   - Nav label is **"Nail Studio"**, not "3D Studio".
---

# Accounts, Roles & Vouchers (added 2026-12-23)
Front-end-only mock backend: `/store/useAuthStore.ts` (Zustand + `localStorage`; passwords SHA-256 hashed; demo-grade, no server).
- **Login page gate** (`/components/auth/AuthPage.tsx`): shown full-screen until a user is signed in. Log in / Sign up tabs; signup asks **Client or Owner**.
  - **Owner** fields: shop name, address, phone, email, birthday (+ password). On sign-in the owner's shop becomes the branded salon (name, "City, ST" parsed from the address, phone).
  - **Client** fields: name, email, birthday, phone (+ password).
  - Presenter shortcuts "Try as Owner / Try as Client" create-or-log-in demo accounts (`owner@demo.com`, `client@demo.com`, password `demo1234`).
  - The Demo Setup modal only appears after login; the "Edit Demo Info" pill is owner-only.
- **Owner dashboard** (profile menu → "Create discount voucher", `/components/owner/OwnerDashboard.tsx`): form (title, discount %, unique code, valid-until, message, 4 design themes) with a **live voucher preview** (`/components/vouchers/VoucherCard.tsx`). Submit designs the voucher and sends it to **all clients**: it lands in their wallet and creates a notification. A second form posts **event / special announcements**. Sent history is listed.
- **Client wallet** (`/components/vouchers/VoucherWallet.tsx`): designed voucher cards, Copy code, "Use in booking" (applies the code in the booking drawer). `lookupPromo()` makes owner codes work in the booking drawer alongside VELVET15 etc.
- **Create event** (profile menu, below "Create discount voucher"; `/components/events/EventStudio.tsx`): owner enters title, message, end date, optional promo code, uploads their own picture (downscaled to a JPEG data-URL) and picks a colour mood, with a live preview. Publishing shows it as a **full-bleed, animated event banner as the very first thing on the landing page** (`EventSpotlight.tsx`, above the Hero; rotates if several are live; auto-hides after its end date) with a days-left chip and Book / Copy-code CTAs.
- **My clients** (`/components/owner/ClientDirectory.tsx`): searchable table of client metadata (name, email, phone, birthday, joined) with `mailto:`/`tel:` links and "Copy all emails", plus a "Sent emails" tab.
- **Everything the owner sends** (voucher, event, announcement) creates a bell notification for clients **and an email record** to every client. There is no mail server: emails are simulated and logged in "Sent emails", each with a "Send for real from my mail app" `mailto:` BCC link. Real delivery needs a backend or an email API.
- **Notification bell + profile avatar** sit together in the header (`/components/layout/UserMenu.tsx`). Bell shows an unread badge and a dropdown of discount / event / special notices (mark read, mark all read). Clients see every broadcast; owners see what they sent.

# Pages, Sections & Core Features

## 1. Global Navigation & Promotional Banner
- **Top Announcement Bar:** Dismissible luxury promo ticker featuring current offers (e.g., *"NEW CLIENT PRIVILEGE at [Salon Name]: Enjoy 15% off your first bespoke manicure with code VELVET15 — Complimentary champagne or herbal tea with every visit"*).
- **Sticky Glass Header:** Dynamic Salon Name wordmark, links (`Services`, `Nail Studio`, `Lookbook`, `Journal`, `About`, `Contact`), a notification bell and profile avatar (see Accounts), and a prominent **"Book Appointment"** CTA button.

## 2. Home Page Flow
- **Editorial Hero Section:** Split or layered layout pairing oversized serif typography (*"Sculpted Artistry. Effortless Ritual."*) with the "Inside the Atelier" salon-interior photo carousel, location badge (*"Premier Nail Atelier in [City, State]"*), quick-book trigger, and trust badges (4.9★ Rating, Non-Toxic 10-Free Formulas, Hospital-Grade Sterilization).
- **Curated Services Menu (Interactive Tabs):**
  - Categories: *Signature Manicures*, *Luxury Spa Pedicures*, *Gel-X & Sculpted Extensions*, *Bespoke Nail Art (Tier 1–3)*, *Add-Ons & Hand Treatments*.
  - Each item displays duration, transparent pricing, detailed ritual description, non-toxic product callouts, and a direct **"Select & Book"** button.
- **Interactive Nail Studio Section (2D):** Embed the photo-based Nail Shape, Finish & Colour Configurator with preset editorial looks.
- **Lookbook & Nail Art Gallery:**
  - Masonry/editorial grid with category filters (*Minimalist*, *Chrome & Aura*, *Bridal*, *3D Sculpted*, *Seasonal*).
  - Clicking any photo opens a sleek Lightbox Modal showing the artist's name, polish shades used, estimated duration, price tier, and a **"Book This Exact Design"** button.
- **Promotions & VIP Membership Section:**
  - Interactive **Discount & Offer Cards** (e.g., *First-Time Guest 15% Off*, *Bridal Party Suite Package*, *Weekday Happy Hour 10% Off Tue–Thu 10am–2pm*, and *Monthly Ritual Membership Tiers*) with one-click "Copy Promo Code" or "Claim Offer in Booking" functionality.
- **About Us & Hygiene Philosophy:**
  - Editorial storytelling tailored dynamically to **[Salon Name]** and **[City, State]**, highlighting master nail artists, clean/10-free HEMA-free gel standards, and medical-grade autoclave sterilization, paired with a horizontal scrollable Meet the Artists carousel.
- **Editorial Blog / Journal Preview:**
  - 3 featured articles (e.g., *"Builder Gel vs. Gel-X: Which Extension Fits Your Lifestyle?"*, *"2026 Bridal Nail Trends"*, *"How to Repair Nails Between Appointments"*) that open full, readable magazine-style article views.
- **Location, Hours, Contact & Interactive Footer:**
  - Dynamically renders the entered **Full Street Address**, clickable `tel:` **Phone Number**, auto-generated salon email, interactive styled map card displaying the entered address, opening hours with live "Open Now / Closes at 7 PM" status indicator, quick contact inquiry form, newsletter signup, and social links.

## 3. Slide-Over Interactive Booking System (Multi-Step Drawer)
Build a complete, functional multi-step booking drawer accessible from anywhere on the site:
- **Step 1: Choose Services & Add-Ons** (supports selecting multiple services, calculating total price & duration dynamically).
- **Step 2: Select Nail Artist** (choose "No Preference / First Available" or pick a specific technician with specialty tags and portfolio preview).
- **Step 3: Date & Time Picker** (interactive calendar with realistic available morning/afternoon/evening time slots).

## 4 Guest Details & Promo Code
(Name, phone, email, optional notes/inspo upload, working promo code input that applies VELVET15 for 15% off, and instant booking confirmation summary showing [Salon Name], [Full Street Address], [Phone Number], and a working .ics calendar download).

## Technical & Quality Constraints
• Asset & Image Handling: Use clean, curated high-aesthetic beauty/manicure placeholder photography (via reliable Unsplash beauty/spa URLs) and custom SVG vector emblems. Ensure zero broken images: check every photo ID returns HTTP 200, look at each one, and give every image a fallback tile. **Never use photos that show another real brand's name or logo on a product**, because it breaks the white-label illusion.
• Carousel Performance (Hero): preload all tour photos once, size them through the Unsplash `w`/`h` params, and use small (220 px) thumbnails.
• Code Organization: Modularize cleanly into /store/useDemoStore.ts, /components/demo/DemoSetupModal.tsx, /components/studio/NailStudio2D.tsx, /components/booking/, /components/sections/, and /data/salonData.ts.
• Interactive Polish: Every button, tab, promo code, voucher, notification, and booking step must work smoothly in the browser with realistic feedback toasts.

### What Makes This Great for Live Client Demos
*   **Instant Custom Branding in the Salon Tour:** The client's salon name sits on the "Inside the Atelier" badge over a bright tour of a real-looking salon interior, so prospective owners picture their own store right away.
*   **Zero-Friction Switching:** Because the `Edit Demo Info` pill persists in the corner and syncs with `localStorage`, you can pre-load a salon's details before walking into a meeting, or switch between multiple salons live without losing your place.

---

# Revision Log (client-requested changes; these override anything above)
Record every change the client asks for here and in the relevant section above.

- **2026-12-20: Nail Studio changed from 3D to 2D.** Replace the 3D sculptural hand with a realistic human-hand photograph and SVG nail overlays that test the same shapes, finishes and colours. Rename the nav item "Nail Studio".
- ~~**2026-12-20: Boutique changed from 3D to 2D.** Remove the 3D travertine pedestal. Use a 2D image gallery with thumbnails, a salon-branded chip, and detail chips below the image.~~ (superseded: Boutique removed 2026-12-23)
- ~~**2026-12-20: 3D kept only in the Hero**~~ (superseded below).
- **2026-12-20: Hero 3D bottle replaced with a salon-interior photo carousel.** Remove the 3D polish bottle, the "No. 01 — The Signature Lacquer" label and the Shade & Finish Tester. In their place show an "Inside the Atelier" carousel of five bright, soft, modern interior photos (lounge, manicure bar, atelier floor, nail station, spa corner) that auto-switches every 5 s and that the user can change by clicking thumbnails or arrows, or by swiping. The site no longer renders any 3D.
- **2026-12-23: Boutique removed entirely** (section, nav item, cart drawer, cart store, product data, shopping-bag header button). Done by a Haiku sub-agent.
- **2026-12-23: Added roles/auth, owner voucher builder, client wallet and notification bell** (see "Accounts, Roles & Vouchers"). Also: delegate high-throughput work to Haiku sub-agents (see "Working Method").
- **2026-12-23: Event banner, client directory, email-on-send added** (see Accounts, Roles & Vouchers).
- **2026-12-23: Owner can edit events and vouchers.** "Edit event" button on the landing-page event banner (and a pencil in "Your events"); owner vouchers now show as cards in the "Offers worth savouring" section, each with an owner-only "Edit voucher" button. Saving updates the page and the bell notice; clients are not emailed again.
- **2026-12-23: Owner catalog, photo studio, event discounts and event delete.** Owners can add, edit and delete service categories, services and lookbook designs (owner tools in #services and #lookbook). Uploaded pictures go through an in-browser Photo Studio: react-easy-crop 6.2.5 for crop and zoom, and our own canvas code in `src/lib/photo.ts` for rotate, mirror, auto enhance, preset looks and tone sliders. The catalog persists in IndexedDB (idb-keyval, `src/store/useCatalogStore.ts`). Event promo codes now carry a discount % that is applied at booking, and owners can delete an event from its banner ("Delete event").
- **2026-12-23: Owner can add/edit/delete Meet the Artists and Journal articles** (stored in `useCatalogStore`, so booking, lookbook and article views follow). Artist, article and event pictures all go through the Photo Studio.
- **2026-12-23: Menu page, Nail Designs page, QR flow, mobile fixes.** Tabs Home / Menu / Nail Designs (hash routes, `src/lib/route.ts`). Menu = framed dark price sheets per category from the editable catalog (layout reference: a light page with one sheet per section and a floating Book button). The QR code links to `?src=qr`: menu first plus an optional "You're part of our family" sign-up. **The login gate is gone:** direct visitors see Home and use "Sign in" (this overrides the login-page gate above).
- **2026-12-23: Voucher audience.** The voucher editor has "Who can use it": Everyone, Members only (any account) or Birthday treat (member, during their birthday month). Guests and ineligible members see the card greyed out with the code masked; booking rejects the code (`voucherLock` in `useAuthStore`).
- **Presenter extras (keep):** a "Recent clients" one-tap list in the setup modal, and pre-branded URLs (`?demo=sample` or `?salon=…&city=…&address=…&phone=…`) that skip the modal.
- **2026-12-23: Sample salon renamed to "Nail Expression & Spa"** (sample preset, demo owner account and placeholders).
- **2026-12-23: Sample address and phone changed** to 3259 Inner Perimeter Rd, Valdosta, GA 31602 and (229) 244-1008.
