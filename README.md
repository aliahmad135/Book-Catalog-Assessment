# Book Catalog App

Full-stack Book Catalog built with Next.js (App Router) + TypeScript, PostgreSQL, Prisma, and NextAuth.js (Credentials + Google).

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- PostgreSQL
- Prisma ORM
- NextAuth.js (Credentials + Google)

## Getting Started (Local)

1. Install deps:

```bash
npm install
```

2. Configure environment variables in a `.env` file at project root:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public"
NEXTAUTH_SECRET="your-strong-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

3. Push schema and generate client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

4. Run the dev server:

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Features

- View all books on Home page
- Add a book via `/add`
- Delete a book from the list
- Auth via credentials (email/password) and Google
- Protected `/add` route via middleware

## API Routes

- GET `/api/books` – list books
- POST `/api/books` – create book `{ title, author, genre }` (auth required)
- DELETE `/api/books/:id` – delete a book (auth required)

## Auth Flow

- Sign in at `/auth/signin`
- Credentials: validates email/password against hashed password in DB
- Google: handled via NextAuth Google provider + Prisma Adapter
- Session: database strategy (Prisma Session model)

## Notes

- To create a credentials user, insert a record with a bcrypt-hashed password into the `User` table.
- Example to hash a password in Node REPL:

```js
const bcrypt = require("bcrypt");
bcrypt.hash("password123", 10).then(console.log);
```

- Then `INSERT` into the database or use a Prisma seed.

## Env Setup Summary

Create `.env` with:

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public
NEXTAUTH_SECRET=your-secret
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```
# Updated
