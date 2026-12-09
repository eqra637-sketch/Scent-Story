# SCENT STORY — Setup, Security & Netlify Deployment Guide

## 1. Local Installation & Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack server (Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
4. Build for production and start with Node.js:
   ```bash
   npm run build
   npm run start
   ```

---

## 2. Deploying to Netlify (Recommended)

This project is pre-configured for **Netlify** via `netlify.toml`, `netlify/functions/api.ts`, and `@netlify/blobs`:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions` (bundled with `esbuild`)
- **API & Upload Routing**: `/api/*` and `/uploads/*` route automatically to the serverless Express function (`/.netlify/functions/api`), and all frontend routes fall back to `/index.html`.
- **Persistent Serverless Storage**: When running on Netlify, orders, products, customers, settings, reviews, and admin-uploaded product/banner images persist automatically in **Netlify Blobs** (`scent-story-db` and `scent-story-media`), so data survives cold starts without requiring an external database.

### Steps to Publish on Netlify
1. Push this repository to GitHub, GitLab, or Bitbucket (or deploy directly with `npx netlify-cli deploy --prod`).
2. In Netlify: **Add new site -> Import an existing project** (or link your repo). Netlify reads `netlify.toml` automatically.
3. Under **Site configuration -> Environment variables**, add:
   - `ADMIN_PASSWORD` — Strong administrator password for the Admin Dashboard.
   - `SESSION_SECRET` — Long random string used to sign admin Bearer tokens.
4. Trigger a deploy. Your storefront, Cash on Delivery checkout, image uploads, and Admin Dashboard will be live immediately.

---

## 3. Administrator Account Setup

1. Navigate to the **Admin Portal** (`#/admin` or click **Admin Portal** in the footer).
2. **Option A — Environment Variable (Recommended for Netlify/Production)**:
   Set `ADMIN_PASSWORD` and `SESSION_SECRET` in Netlify Environment Variables.
3. **Option B — First-Run Inline Claim**:
   If `ADMIN_PASSWORD` is unset, the Admin Portal presents a one-time **Claim Admin Account** form on first visit. Once claimed, the password is salted and hashed via `crypto.scryptSync` and persisted in the database, locking the bootstrap endpoint against future claims.

---

## 4. Security Architecture

- **Server-Side Checkout Integrity**: `POST /api/orders` never trusts browser-submitted prices or delivery totals. Product prices, availability, stock deductions, subtotals, and Pakistan delivery charges are computed strictly on the server.
- **PII Protection**: Order receipts (`GET /api/orders/:orderId?phone=...`) require matching customer phone verification; full customer directories and order lists are protected behind signed administrator Bearer tokens.

---

## 5. Connecting Your Own Firebase Project (Optional)

If you prefer to store data in your own Firebase project (Firestore + Auth + Storage):

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** and create a **Cloud Firestore** database.
3. Deploy the included rules (`firestore.rules`) and schema reference (`firebase-blueprint.json`):
   ```bash
   firebase deploy --only firestore:rules
   ```
4. Create an `/admins/{uid}` document in Firestore containing `{ "role": "admin" }` for your administrator UID.
5. Populate the `VITE_FIREBASE_*` environment variables documented in `.env.example`.
