# Vamos Football Fitness

A promotion website and publishing workspace for the Vamos Football Fitness app.

## Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite locally via libSQL / [Turso](https://turso.tech) in production
- **ORM**: Drizzle ORM
- **Auth**: JWT sessions with bcrypt password hashing

## Features

- Amber-and-charcoal football identity with responsive public and admin pages
- App promotion at `/services`, training at `/projects`, and the brand story at `/about`
- Admin workspace at `/admin` for creating, editing, and publishing program updates
- Published updates appear immediately on the home page and `/news`; drafts remain private
- Secure authentication (login, logout, first-time setup)
- Public blog/news API with slugs

## Getting Started

1. **Install dependencies**
   ```bash
   bun install  # or npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and set JWT_SECRET
   ```

3. **Push database schema**
   ```bash
   bun run db:push
   ```

4. **Run the dev server**
   ```bash
   bun run dev
   ```

5. **Create your admin user**
   Visit [http://localhost:3000/admin/setup](http://localhost:3000/admin/setup)

## Project Structure

```
app/
├── page.tsx              # Home
├── services/             # App features
├── projects/             # Training
├── news/                 # News listing + [slug] detail
├── about/                # About page
├── admin/                # CMS (protected)
│   ├── login/
│   ├── setup/
│   └── collections/[type]/
├── api/                  # API routes
│   ├── collections/
│   ├── admin/
│   └── auth/
└── components/
    ├── nav.tsx
    ├── footer.tsx
    └── site-chrome.tsx
db/
├── schema.ts             # Drizzle schema
└── index.ts              # DB client
lib/
└── auth.ts               # JWT auth helpers
```

## Deploying

Works great on [Vercel](https://vercel.com). For the database, use [Turso](https://turso.tech) and set `DATABASE_URL` and `DATABASE_AUTH_TOKEN` in your environment variables.

## Branding and publishing

- Shared colors, responsive layouts, and reduced-motion behavior live in `app/globals.css`.
- `app/components/brand.tsx` renders the reusable wordmark and football symbol.
- `public/logo-symbol.svg` is the scalable mark recreated from the Instagram profile logo. Its `vamos-rings`, `vamos-orbit` and `vamos-ball` groups can be animated independently. `public/logo.svg` is the full lockup with an outlined Barlow Condensed wordmark (`vamos-word`, `vamos-tagline`). In React, use `FootballMark` from `app/components/brand.tsx` (geometry in `lib/logo-paths.ts`), which exposes the same layers as `.mark-rings`, `.mark-orbit` and `.mark-ball`.
- `lib/brand.ts` holds the verified App Store, Google Play, and Instagram links.
- Sign in at `/admin`, choose **Program updates**, and create an update. Leave **Publish on the website** unchecked to save a private draft. Check it and save to publish.
- The existing secondary collection is retained as **Training notes**. It is team-managed content, not displayed on the public website.

### Image sources

The app previews in `public/images/app-*.png` are from the official Vamos App Store listing. Representative football photography is from Unsplash: [football player](https://images.unsplash.com/photo-1517466787929-bc90951d0974) and [youth training](https://images.unsplash.com/photo-1526232761682-d26e03ac148e). These photos are illustrative, not endorsements or depictions of the Vamos team.
