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
- Privacy notice at `/privacy-notice`, editable by the team
- Admin workspace at `/admin` for creating, editing, and publishing program updates
- Homepage hero copy, image, and privacy notice managed in the same workspace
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
   DATABASE_URL=file:local.db
   DATABASE_AUTH_TOKEN= your token
   ```

   For an existing database created with `db:push`, do not run the initial migration without first baselining its migration history. Continue using `bun run db:push` for that database until it has been baselined.

4. **Run the dev server**

   ```bash
   bun run dev
   ```

5. **Create your admin user**

   Visit [http://localhost:3000/admin/setup](http://localhost:3000/admin/setup)

## Project Structure

```text
app/
├── page.tsx              # Home
├── services/             # App features
├── projects/             # Training
├── news/                 # News listing + [slug] detail
├── about/                # About page
├── admin/                # CMS (protected)
│   ├── login/
│   ├── setup/
│   ├── collections/[type]/
│   └── site-content/[section]/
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

On Netlify, each build runs `bun run db:migrate && bun run build` as configured in `netlify.toml`. Pending migrations are applied before the app is built; if a migration fails, the build stops. Migrations do not run at application startup. For schema changes, run `bun run db:generate` and commit the generated `drizzle/` files before deploying.

Deploy previews and branch deploys also run migrations against the database configured for that context. Use an appropriate database for each context, verify the target, and back up existing databases before applying schema changes. Databases previously created with `db:push` need their migration history baselined before the Netlify build runs migrations.

On other platforms, run `bun run db:migrate` separately before deploying unless the build is configured to run it.

SQLite tuning is applied only to local file databases during development, not to Turso or production deployments.

## Branding and publishing

- Shared colors, responsive layouts, and reduced-motion behavior live in `app/globals.css`.
- `app/components/brand.tsx` renders the reusable wordmark and football symbol.
- The supplied `public/vamos-orange.svg`, `public/vamos-white.svg`, and `public/vamos-black.svg` are the source artwork. `Logo` places the original lettering to the right of the ball: orange ball and white lettering on dark surfaces, black artwork on the orange login panel. `FootballMark` references the SVG's ball, rings, and orbit groups directly so they rotate independently, with reduced-motion support. Its optional `variant` preserves the supplied colors; without it, the mark inherits `currentColor` for decorative uses. The older `public/logo.svg`, `public/logo-symbol.svg`, and `lib/logo-paths.ts` are retained as legacy artwork.
- `lib/brand.ts` holds the verified App Store, Google Play, and Instagram links.
- The language switcher remembers the visitor's choice in a one-year cookie; English is the default. The URL stays the same when switching languages. Interface copy is maintained in `lib/i18n.ts`.
- Sign in at `/admin`, choose **Program updates**, and create an update. English title and content are required; Swedish title and content are optional. If a Swedish field is empty, the corresponding English text is shown instead. Existing updates are preserved and are not translated automatically.
- Use the Tiptap formatting toolbar to add headings, bold or italic text, lists, and links to program updates, training notes, and the privacy notice. Existing plain-text updates keep their original formatting until edited. Rich text is stored as Markdown.
- Leave **Publish on the website** unchecked to save a private draft. Check it and save to publish.
- The existing secondary collection is retained as **Training notes**. It is team-managed content, not displayed on the public website.
- Choose **Homepage hero** to update its English and Swedish text and upload a JPEG, PNG, or WebP image up to 4 MiB. Images are resized and optimized, then saved in the database; the original image can be restored. Empty Swedish fields fall back individually to English.
- Choose **Privacy notice** to edit the notice in English and optionally Swedish. If the Swedish notice is empty, visitors see the English notice. The imported notice dates from 2020 and contains differing contact addresses, so its owner should review it before relying on it.
- Run the localization tests with `bun test`.

### Image sources

The app previews in `public/images/app-*.png` are from the official Vamos App Store listing. Representative football photography is from Unsplash: [football player](https://images.unsplash.com/photo-1517466787929-bc90951d0974) and [youth training](https://images.unsplash.com/photo-1526232761682-d26e03ac148e). These photos are illustrative, not endorsements or depictions of the Vamos team.
