<div align="center">

# 🎨 Artiste Viva
### *Art × Artists × You*

**A premier Indian fine art atelier and marketplace connecting collectors directly with master artisans for custom handmade portrait commissions and certified original gallery artworks.**

---

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Escrow_Payments-0C2340?style=for-the-badge&logo=razorpay)](https://razorpay.com/)
[![License](https://img.shields.io/badge/License-Proprietary-D7B37A?style=for-the-badge)]()

</div>

---

## 📖 Overview

**Artiste Viva** bridges the gap between discerning art collectors and skilled Indian fine art artisans. The platform eliminates middleman markups, guarantees 100% genuine handmade craftsmanship (zero AI or synthetic prints), and protects buyers through an integrated **Escrow Payment Shield** where funds are held safely until customers inspect and approve their completed artwork previews.

---

## ✨ Key Features

### 1. 🖼️ Custom Portrait Commissions
- **Master Artisans**: Direct collaboration with verified portrait artists across India specializing in:
  - Charcoal & Graphite Realism
  - Oil on Stretched Linen / Canvas
  - Soft & Detailed Watercolors
  - Vibrant Studio Acrylics
  - Traditional Pin-punched Paper Relief & Specialty Media
- **Interactive Quote Calculator**: Dynamic price estimation based on canvas size, orientation (Portrait, Landscape), and number of subjects.
- **Milestone Progress Tracking**: Transparent phase-by-phase updates (`Inquiry` ➔ `In Progress` ➔ `Preview Approval` ➔ `Framing & Dispatch` ➔ `Delivered`).

### 2. 🛍️ Curated Gallery Originals (Ready-to-Ship)
- **Authentic Artwork Catalog**: One-of-a-kind original creations authenticated with atelier certificates.
- **Real-Time Stock Management**: Live inventory tracking, out-of-stock badges, and instant cart/wishlist management.
- **Archival Wooden Crating**: Reinforced insured delivery with nationwide Pan-India shipping.

### 3. 🤝 "Let Us Find Your Artist" Matchmaking
- Dedicated concierge project request flow (`AV-PRJ-xxxxx`) for custom commissions.
- Collectors describe their vision, upload reference photos, and receive curated artist proposals with tailored timelines.

### 4. 🛡️ Buyer Escrow & Flexible Payment System
- **Escrow Protection**: Buyer payments are safely locked in escrow and only released to the artisan after the collector signs off on the final piece.
- **Multi-Channel Checkout**: Supports instant UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, and NetBanking via Razorpay.
- **Configurable Payment Channels**: Gallery owners can dynamically enable or edit payment options (Razorpay, Direct UPI QR, Bank Transfer) directly in the Owner Portal.

### 5. 👑 Gallery Owner Administration Portal
- **Artist Management**: Review new artist applications, curate portfolios (enforces a 4-photo quality benchmark), set waitlists, and publish/unpublish profiles.
- **Order & Project Tracking**: Full lifecycle management of shop orders, custom portrait inquiries, and project requests.
- **Customer Support & Reviews**: Inquiries inbox with WhatsApp quick-reply and verified collector review moderation.
- **Live Content CMS**: Update homepage hero cards, announcements, pathway reels, and contact settings in real time.

### 6. 📱 Responsive Editorial Aesthetic
- **Artisan Stationery Styling**: Notebook-ruled backgrounds, sticky note accents, and paper textures.
- **Tri-Mode Theming**: Seamless support for **Dark Mode**, **Light Mode**, and **System Reactive** themes with zero flash of unstyled content (anti-FOUC).
- **Mobile First**: Thumb-friendly bottom navigation bar, touch swiping gestures, and responsive drawer menus.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router & Route Handlers) |
| **Frontend** | [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/) |
| **Icons & UI** | [Lucide React](https://lucide.dev/), [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) |
| **Database** | SQLite (`better-sqlite3` / persistent schema in `src/lib/db.ts`) |
| **Payments** | [Razorpay](https://razorpay.com/) Payment Gateway & Escrow Ledger |
| **Testing** | Node.js native test runner (`node --test`) with 36 automated suites |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18.18+ or 20+
- **npm** or **pnpm**

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/designeraviralsingh-beep/Artiste-viva.git
   cd Artiste-viva
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Run automated test suites**:
   ```bash
   npm test
   ```

---

## 📂 Project Structure

```
Artiste-viva/
├── data/                       # Database files & seed data
│   └── artisteviva.db          # Persistent SQLite database
├── public/                     # Static assets, branding logos & media uploads
│   ├── logo.png
│   └── uploads/                # Artwork photos, artist portfolios, and reviews
├── src/
│   ├── app/                    # Next.js App Router pages & API routes
│   │   ├── admin/              # Gallery Owner Portal
│   │   ├── api/                # REST endpoints (public, admin, payments, auth)
│   │   ├── artists/            # Artist studio profiles & directory
│   │   ├── commissions/        # Custom portrait commission salons & style guides
│   │   ├── dashboard/          # Customer order & project dashboard
│   │   ├── let-us-find-your-artist/ # Matchmaking project request flow
│   │   ├── request-a-quote/    # Interactive portrait quote calculator
│   │   ├── shop/               # Curated ready-to-ship artwork catalog
│   │   └── page.tsx            # Artiste Viva homepage
│   ├── components/             # Reusable UI components & modals
│   │   ├── EditorialHero.jsx
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── LoginModal.jsx
│   │   ├── MobileBottomNav.jsx
│   │   └── PathwayArtworkSlideshow.tsx
│   ├── context/                # Theme and Authentication contexts
│   └── lib/                    # SQLite database layer, seeders & utility functions
└── tests/                      # 36 automated test suites covering all workflows
```

---

## 🔒 Security & Escrow Guarantees

> [!IMPORTANT]
> **Artisan Authenticity Guarantee**: Every artist featured on Artiste Viva undergoes portfolio verification. We maintain strict separation between custom commissioned artists and ready-to-ship studio artisans.

> [!NOTE]
> **Escrow Protection**: Payments made via Razorpay or direct methods are held securely in the Artiste Viva escrow ledger until artwork is completed, previewed, and approved by the collector.

---

<div align="center">
  <sub>Handcrafted with care for Indian artisans and collectors worldwide. © 2026 Artiste Viva. All rights reserved.</sub>
</div>
