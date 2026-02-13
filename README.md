# 🏊 Swim Academy — ระบบจัดการคอร์สเรียนว่ายน้ำ

Full-stack web application for managing swimming courses — registration, booking, payment, check-in, progress tracking, and admin dashboard. Built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + Custom UI Components |
| Backend | Next.js API Routes |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | NextAuth.js v5 (credentials + OAuth ready) |
| i18n | next-intl (Thai / English) |
| Icons | Lucide React |
| Cache | Redis (via Docker) |

## Getting Started

### Prerequisites
- Node.js 18+
- Docker (for PostgreSQL + Redis)

### 1. Install dependencies
```bash
npm install
```

### 2. Start database
```bash
docker compose up -d
```

### 3. Configure environment
Create `.env` file:
```env
DATABASE_URL="postgresql://swimadmin:swimpass123@localhost:5432/swim_academy"
AUTH_SECRET="your-secret-key-change-in-production"
```

### 4. Setup database
```bash
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to database
npm run db:seed       # Seed demo data
```

### 5. Start dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — auto-redirects to `/th` (Thai locale).

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@swimacademy.com | admin123! |
| Instructor | krunam@swimacademy.com | instructor123! |
| Parent | mint@example.com | parent123! |
| Reception | reception@swimacademy.com | reception123! |

## Pages

| Route | Description |
|-------|------------|
| `/th` or `/en` | Landing page (Thai/English) |
| `/th/courses` | Course listing with filters |
| `/th/courses/[id]` | Course detail + schedule |
| `/th/login` | Login page |
| `/th/register` | Registration page |
| `/th/booking` | Multi-step booking flow |
| `/th/my-bookings` | Booking history |
| `/th/profile` | Profile + child management |
| `/th/schedule` | Weekly schedule view |
| `/th/about` | About page |
| `/th/admin` | Admin dashboard (KPIs) |

## API Endpoints

| Method | Route | Description |
|--------|-------|------------|
| POST | `/api/auth/register` | User registration |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth handlers |
| GET/POST | `/api/courses` | List / create courses |
| GET/PUT | `/api/courses/[id]` | Get / update course |
| GET/POST | `/api/bookings` | List / create bookings |

## Project Structure

```
swim-academy/
├── prisma/
│   ├── schema.prisma       # 20+ models, all enums
│   └── seed.ts             # Demo data seeder
├── src/
│   ├── app/
│   │   ├── [locale]/       # i18n pages (th/en)
│   │   │   ├── page.tsx          # Landing
│   │   │   ├── courses/          # Course listing + detail
│   │   │   ├── booking/          # Multi-step booking
│   │   │   ├── my-bookings/      # Booking history
│   │   │   ├── profile/          # Profile + children
│   │   │   ├── schedule/         # Weekly schedule
│   │   │   ├── login/            # Login
│   │   │   ├── register/         # Register
│   │   │   ├── about/            # About
│   │   │   └── admin/            # Admin dashboard
│   │   └── api/                  # API routes
│   ├── components/
│   │   ├── ui/             # Button, Card, Badge, Input
│   │   └── shared/         # Header, Footer
│   ├── i18n/               # next-intl config
│   ├── lib/                # Prisma, auth, utils
│   ├── messages/           # th.json, en.json
│   └── types/              # TypeScript declarations
├── docker-compose.yml      # PostgreSQL + Redis
└── package.json
```

## NPM Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
npm run db:migrate   # Run migrations
```
