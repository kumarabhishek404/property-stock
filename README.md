# PropertyStock

Fractional real-estate investment platform — list properties, buy/sell ownership in parts, and share profits proportionally.

## Stack

| App | Tech | Port |
|---|---|---|
| API | NestJS + Mongoose + MongoDB | `3001` |
| Website | Next.js | `3000` |
| Admin panel | Next.js | `3002` |
| Mobile | React Native (Expo) | Expo CLI |
| Database | MongoDB Atlas / Docker | `property_stock` (prod), `property_stock_dev` (dev) |

## Features

1. **Admin listing** — create and manage properties with full details from the admin panel  
2. **Browse** — website and mobile app show all listed properties  
3. **Accounts** — users register, manage profile, and list their own properties  
4. **Buy & sell** — invest in a property or sell part/all of a holding  
5. **Fractional ownership** — invest ₹1L in a ₹50L property → ~2% ownership and proportional profit share  
6. **Modern UI** — PropertyStock brand system across web, admin, and mobile  
7. **Payments** — Cashfree hooks exist in the API; checkout is disabled until real gateway keys are configured

## Quick start

### 1. Database (two Atlas DBs)

| Environment | `NODE_ENV` | Database name |
|---|---|---|
| Local / development API | `development` | `property_stock_dev` |
| Production API (EC2) | `production` | `property_stock` |

Set both URIs in `backend/.env` (same cluster, different DB path):

```env
MONGODB_URI_DEVELOPMENT=mongodb+srv://USER:PASS@cluster.mongodb.net/property_stock_dev?...
MONGODB_URI_PRODUCTION=mongodb+srv://USER:PASS@cluster.mongodb.net/property_stock?...
```

On first boot, seeds create sample users, properties, media assets, and demo investments in whichever DB the API connects to.

Optional local Docker:

```bash
docker compose up -d
```

### 2. API

```bash
cd backend
cp .env.example .env   # already present for local dev
npm install
npm run start:dev      # uses property_stock_dev
```

API: [http://localhost:3001/api](http://localhost:3001/api)  
Health: [http://localhost:3001/api/health](http://localhost:3001/api/health) — includes `environment` + `database`

**Seeded accounts**

| Role | Email | Password | What’s included |
|---|---|---|---|
| Admin | `admin@propertystock.com` | `Admin@123` | Full admin panel access |
| Demo user | `user@propertystock.com` | `User@123` | Profile (Aarav Mehta), active investments, pending listing request (`Survey Plot, Karjat Hills`) |

**Listing policy:** users cannot publish properties. They submit a **listing request**; only admins approve/reject and create the live listing.

Sample marketplace properties are seeded on first boot.

### 3. Website

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Admin panel

```bash
cd admin
npm install
npm run dev
```

Open [http://localhost:3002](http://localhost:3002) and sign in with the admin credentials.

### 5. Mobile app

```bash
cd mobile
npm install
npx expo start
```

Use iOS Simulator, Android emulator, or Expo Go. API host is selected in `mobile/src/config.ts` (`localhost` / `10.0.2.2`).

## Fractional investment example

| Item | Value |
|---|---|
| Property value | ₹50,00,000 |
| Your investment | ₹1,00,000 |
| Ownership | 2% |
| If property profit is ₹5,00,000 | Your share = ₹10,000 |

Formula: `ownershipPercent = (investedAmount / totalValue) * 100`  
Profit share: `(ownershipPercent / 100) * propertyProfit`

## Payments (later)

Checkout is currently disabled in the website/mobile apps. When you are ready:

1. Create a Cashfree account at [Cashfree Merchant Dashboard](https://merchant.cashfree.com/merchants/login)
2. Set real keys in `backend/.env` (not `TEST_` placeholders):

```env
CASHFREE_APP_ID=your_app_id
CASHFREE_SECRET_KEY=your_secret_key
CASHFREE_ENV=sandbox
```

3. Re-enable the invest checkout UI and use `POST /api/payments/buy` + `POST /api/payments/verify`.

## Main API routes

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/register` | Create user |
| POST | `/api/auth/login` | JWT login |
| GET | `/api/properties` | Public listings |
| GET | `/api/properties/admin/all` | Admin only |
| POST | `/api/properties` | Create listing |
| GET | `/api/investments/portfolio` | User holdings |
| POST | `/api/investments/:id/sell` | Sell amount |
| POST | `/api/payments/buy` | Start order (requires real Cashfree keys) |
| POST | `/api/payments/verify` | Confirm payment |

## Project layout

```
Property-stock/
├── backend/          NestJS API
├── web/              Public website + user portal
├── admin/            Admin panel
├── mobile/           Expo React Native app
├── docker-compose.yml
└── README.md
```
