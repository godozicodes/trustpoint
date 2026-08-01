# Trustpoint — Trading Platform + Admin Panel

Full-stack multi-asset trading platform with a **real, database-backed Admin Dashboard**.

## What's included

### User side
- Landing and real database-backed signup/login
- Authenticated dashboard, Trade terminal, Deposit and Withdrawal pages
- Deposit methods loaded from **database** (admin-controlled wallet addresses)
- Deposit submission/history and withdrawal request/history
- Dark / Light mode

### Admin panel (`/admin`)
- Separate admin login (JWT, httpOnly cookie, hashed passwords)
- Dashboard analytics (users, deposits, volume)
- **User management** — search, enable/disable accounts, balances
- **Deposit methods** — set/replace wallet addresses, min amounts, enable/disable (NO hardcoded wallets)
- **Deposits** — review, approve (credits user balance), reject
- **Withdrawals** — process, approve, reject with reason, complete with transaction reference
- **Settings** — database-backed platform and support values
- Support structure (schema ready)

## Setup (first time)

```bash
cd trustpoint
npm install

# Configure secrets before seeding
export NEON_DATABASE_URL="postgresql://..."
export ADMIN_SEED_PASSWORD="replace-with-a-strong-password"
export ADMIN_JWT_SECRET="replace-with-a-long-random-secret"
export USER_JWT_SECRET="replace-with-a-different-long-random-secret"

# Apply DB migrations + seed admin + payment methods
npx prisma migrate deploy
npx tsx prisma/seed.ts

npm run dev
```

Open:
- Site: http://localhost:3000
- Admin: http://localhost:3000/admin/login

The seeded admin email defaults to `admin@trustpoint.com`. Set `ADMIN_SEED_EMAIL`
to use a different address. No default password is stored in the repository.

## Important rules enforced

1. **Wallet addresses are NEVER hardcoded** in frontend code.
2. Admin pastes addresses in **Admin → Deposit Methods**.
3. User deposit page fetches addresses from the API/database.
4. If no address is set → user sees "Address not configured by administrator".
5. Approving a deposit in admin **credits the user's balance** in the database.
6. Admin passwords are bcrypt-hashed; sessions use signed JWTs.

## Database and deployment

TrustPoint uses managed PostgreSQL through Neon. The Prisma schema is in
`prisma/schema.prisma`, and deployment migrations are stored in
`prisma/migrations`.

The Vercel Neon integration supplies `NEON_DATABASE_URL` and
`NEON_DATABASE_URL_UNPOOLED` to Production and Preview. Runtime queries use the
pooled URL, while migrations use the direct unpooled URL. `npm run build` applies
pending migrations and safely seeds any missing initial records before building
the Next.js app. Existing administrator passwords are never reset by a deployment.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js |
| `npm run db:migrate` | Apply committed migrations |
| `npm run db:push` | Sync schema to DB |
| `npm run db:seed` | Seed admin + methods |
| `npm run db:setup` | push + seed |

## Security notes

- Set unique `ADMIN_JWT_SECRET` and `USER_JWT_SECRET` values in production
- Set `ADMIN_SEED_PASSWORD` only while seeding the initial administrator
- Never commit `.env` or `*.db` files
