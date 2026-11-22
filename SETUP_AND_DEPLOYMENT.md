# Kashmir Ayurveda — Setup, GitHub & Hostinger Deployment Guide

## Architecture Overview
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router v7, React Helmet Async
- **Cloud Database & Auth (Works Everywhere, Including Static Hosting)**: Firebase Firestore + Firebase Authentication (Google Sign-In) via `firebase-applet-config.json`
- **Backend (Full-Stack Mode)**: Express 4 on Node.js (`server.js` + `server/*.js`, pure ESM JavaScript) + persistent SQLite (`node:sqlite` via `data/kashmir_ayurveda.db`)
- **Payments**: Cash on Delivery (COD) + optional server-verified Razorpay Orders & HMAC-SHA256 signature verification (UPI, Cards, NetBanking)

---

## Option 1: GitHub -> Hostinger Web Hosting / Static Hosting (React + Firebase)
If you connected GitHub to **Hostinger Web Hosting / Static Site** (where Apache/LiteSpeed serves `dist/` without running `node server.js`), use these exact settings:

1. **Hostinger Git / Build Settings**:
   - **Framework**: `Vite` / `React`
   - **Node.js Version**: `22` (auto-detected from `.nvmrc` and `.node-version`)
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Publish / Output Directory**: `dist` (IMPORTANT: do **not** point Document Root to `/`; point it to `dist` or upload/extract the contents of `dist/` directly into `public_html/`)
2. **Zero-Backend Ready Out of the Box**:
   - The compiled `dist/` bundle includes the full 14-product catalog, 8 categories, coupons (`PAMPORE10`, `WELCOME200`), sample order tracking (`KA-2026-1001`, `KA-2026-1002`), and client-side automatic GST Invoice generation (with Print/PDF & HTML download), synced with Firebase Auth & Firestore.
3. **SPA Routing (`.htaccess`)**:
   - `public/.htaccess` is automatically copied into `dist/.htaccess` during `npm run build`, fixing 404 errors on `/shop`, `/product/...`, `/account`, `/track-order`, `/wholesale`, and `/admin`.
4. **CRITICAL — Enable Google Sign-In on Your Live Domain**:
   - Open **Firebase Console** -> Project **`powerful-sky-pv4kj`** -> **Authentication** -> **Settings** -> **Authorized domains**.
   - Click **Add domain** and add your Hostinger domain (e.g., `yourdomain.com` and `www.yourdomain.com`).
   - Without adding your custom domain here, Google Sign-In will block login popups on the live domain.

---

## Option 2: GitHub -> Hostinger Node.js Web App (Full-Stack Express + SQLite + Firebase)
If you deployed using **Hostinger Node.js Web App**:

1. **Hostinger Application Settings**:
   - **Node.js Version**: `22.x` (`>= 22.5.0`, required for `node:sqlite`; pinned in `.nvmrc` & `package.json`)
   - **Application Root**: repository root (`/`)
   - **Application Startup File**: `server.js`
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start` (runs `node server.js`, which auto-serves `dist/` in production)
2. **Environment Variables in Hostinger hPanel**:
   - `NODE_ENV=production`
   - `APP_URL=https://yourdomain.com`
   - `SESSION_SECRET=<generate a random 32+ character string>`
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (optional, for live UPI/Cards/NetBanking)
   - `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (can also be configured inside `/admin` -> *Notification Settings*)
3. **Firebase Authorized Domain**:
   - Add `yourdomain.com` in Firebase Console -> Project `powerful-sky-pv4kj` -> Authentication -> Settings -> Authorized domains.
4. **Verify Live Health Check**:
   - Open `https://yourdomain.com/api/health` -> should return `{"ok":true,"service":"kashmir-ayurveda-api"}`.

---

## Option 3: Hostinger VPS (Ubuntu / Nginx / PM2)
1. Install **Node.js 22 LTS**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
2. Clone repository to `/var/www/kashmir-ayurveda`, copy `.env.example` to `.env`, and set `SESSION_SECRET` and `APP_URL`.
3. Install, build, and launch with PM2:
   ```bash
   npm install
   npm run build
   NODE_ENV=production pm2 start server.js --name kashmir-ayurveda
   pm2 save
   ```
4. Proxy your domain via Nginx/OpenLiteSpeed to `http://127.0.0.1:3000` with `X-Forwarded-Proto $scheme` (already supported via `app.set('trust proxy', 1)`).

---

## Local Development
```bash
npm install
npm run dev
```
- **Storefront**: `http://localhost:3000`
- **Admin Console**: `http://localhost:3000/admin` (Sign in with Google Admin `kashmirveda@gmail.com` or local admin credentials when running Node server)
- **Active Coupon Codes**: `PAMPORE10` (10% off above ₹999), `WELCOME200` (₹200 off above ₹1,500)
- **Sample Order for Tracking (`/track-order`)**: `KA-2026-1002`
