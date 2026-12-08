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
- English and Swedish translations throughout the website and publishing workspace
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

3. **Create the schema in a new local database**
   ```bash
   DATABASE_URL=file:local.db DATABASE_AUTH_TOKEN= bun run db:migrate
   ```
   For an existing database created with `db:push`, do not run the initial migration without first baselining its migration history. Continue using `bun run db:push` for that database until it has been baselined.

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

On Netlify or Vercel, use [Turso](https://turso.tech) and set `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, and `JWT_SECRET` as environment variables for both builds and runtime.

Database migrations do not run during builds or application startup. For a new database, securely configure the target database credentials and run `bun run db:migrate` separately before deploying. For schema changes, run `bun run db:generate`, commit the generated `drizzle/` files, and apply them with `bun run db:migrate` before deploying. Verify the target and back it up before changing an existing database. Databases previously created with `db:push` need their migration history baselined before using `db:migrate`.

SQLite tuning is applied only to local file databases during development, not to Turso or production deployments.

## Branding and publishing

- Shared colors, responsive layouts, and reduced-motion behavior live in `app/globals.css`.
- `app/components/brand.tsx` renders the reusable wordmark and football symbol.
- `public/logo-symbol.svg` is the scalable mark recreated from the Instagram profile logo. Its `vamos-rings`, `vamos-orbit` and `vamos-ball` groups can be animated independently. `public/logo.svg` is the full lockup with an outlined Barlow Condensed wordmark (`vamos-word`, `vamos-tagline`). In React, use `FootballMark` from `app/components/brand.tsx` (geometry in `lib/logo-paths.ts`), which exposes the same layers as `.mark-rings`, `.mark-orbit` and `.mark-ball`.
- `lib/brand.ts` holds the verified App Store, Google Play, and Instagram links.
- The language switcher remembers the visitor's choice in a one-year cookie; English is the default. The URL stays the same when switching languages. Interface copy is maintained in `lib/i18n.ts`.
- Sign in at `/admin`, choose **Program updates**, and create an update. English title and content are required; Swedish title and content are optional. If a Swedish field is empty, the corresponding English text is shown instead. Existing updates are preserved and are not translated automatically.
- Leave **Publish on the website** unchecked to save a private draft. Check it and save to publish.
- The existing secondary collection is retained as **Training notes**. It is team-managed content, not displayed on the public website.
- Run the localization tests with `bun test`.

### Image sources

The app previews in `public/images/app-*.png` are from the official Vamos App Store listing. Representative football photography is from Unsplash: [football player](https://images.unsplash.com/photo-1517466787929-bc90951d0974) and [youth training](https://images.unsplash.com/photo-1526232761682-d26e03ac148e). These photos are illustrative, not endorsements or depictions of the Vamos team.
