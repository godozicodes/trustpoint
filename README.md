# Trustpoint — Trading Platform + Admin Panel

Full-stack multi-asset trading platform with a **real, database-backed Admin Dashboard**.

## What's included

### User side
- Landing, signup (name / email / phone / country), verification + username flow
- Dashboard, Trade terminal, Deposit page
- Deposit methods loaded from **database** (admin-controlled wallet addresses)
- Dark / Light mode

### Admin panel (`/admin`)
- Separate admin login (JWT, httpOnly cookie, hashed passwords)
- Dashboard analytics (users, deposits, volume)
- **User management** — search, enable/disable accounts, balances
- **Deposit methods** — set/replace wallet addresses, min amounts, enable/disable (NO hardcoded wallets)
- **Deposits** — review, approve (credits user balance), reject
- Withdrawals / Support / Settings structure (schema ready)

## Setup (first time)

```bash
cd trustpoint
npm install

# Create DB tables + seed admin + deposit methods
npx prisma db push
npx tsx prisma/seed.ts

npm run dev
```

Open:
- Site: http://localhost:3000
- Admin: http://localhost:3000/admin/login

### Default admin (CHANGE AFTER FIRST LOGIN)
```
Email:    admin@trustpoint.com
Password: Admin@TrustPoint2026
```

## Important rules enforced

1. **Wallet addresses are NEVER hardcoded** in frontend code.
2. Admin pastes addresses in **Admin → Deposit Methods**.
3. User deposit page fetches addresses from the API/database.
4. If no address is set → user sees "Address not configured by administrator".
5. Approving a deposit in admin **credits the user's balance** in the database.
6. Admin passwords are bcrypt-hashed; sessions use signed JWTs.

## Database

SQLite by default (`prisma/dev.db`) for easy local development.
Schema is in `prisma/schema.prisma` — switch `provider` to `postgresql` for production.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js |
| `npm run db:push` | Sync schema to DB |
| `npm run db:seed` | Seed admin + methods |
| `npm run db:setup` | push + seed |

## Security notes

- Change `ADMIN_JWT_SECRET` and `USER_JWT_SECRET` in `.env` for production
- Change the default admin password immediately
- Never commit `.env` or `*.db` files
