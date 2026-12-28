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
- Privacy notice at `/privacy-notice`, editable by the content administrator
- Admin workspace at `/admin` for creating, editing, and publishing program updates
- Homepage hero, app page with first-time setup guide, and privacy notice managed in the same workspace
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

Netlify caches homepage and Instagram HTML separately for each language cookie value. Responses are fresh for 60 seconds and can be served for another five minutes while Netlify refreshes them in the background. The first request for an uncached variant still renders at the origin. Browser caching, client-side navigation responses, and admin and API routes are unchanged. After deploying, request `/` and `/instagram` twice and check `Cache-Status` for a Netlify cache hit.

Deploy previews and branch deploys also run migrations against the database configured for that context. Use an appropriate database for each context, verify the target, and back up existing databases before applying schema changes. Databases previously created with `db:push` need their migration history baselined before the Netlify build runs migrations.

On other platforms, run `bun run db:migrate` separately before deploying unless the build is configured to run it.

SQLite tuning is applied only to local file databases during development, not to Turso or production deployments.

## Branding and publishing

- Shared colors, responsive layouts, and reduced-motion behavior live in `app/globals.css`.
- `app/components/brand.tsx` renders the reusable wordmark and football symbol.
- The supplied `public/vamos-orange.svg`, `public/vamos-white.svg`, and `public/vamos-black.svg` are the source artwork. `Logo` places the original lettering to the right of the ball: orange ball and white lettering on dark surfaces, black artwork on the orange login panel. `FootballMark` references the SVG's ball, rings, and orbit groups directly so they rotate independently, with reduced-motion support. Its optional `variant` preserves the supplied colors; without it, the mark inherits `currentColor` for decorative uses. The older `public/logo.svg`, `public/logo-symbol.svg`, and `lib/logo-paths.ts` are retained as legacy artwork.
- `lib/brand.ts` holds the verified App Store, Google Play, and Instagram links.
- Visitors can change languages in the footer or mobile menu. The choice is remembered in a one-year cookie; Swedish is the default. The URL stays the same when switching languages. Interface copy is maintained in `lib/i18n.ts`.
- Sign in at `/admin`, choose **Program updates**, and create an update. English title and content are required; Swedish title and content are optional. If a Swedish field is empty, the corresponding English text is shown instead. Existing updates are preserved and are not translated automatically.
- Use the Tiptap formatting toolbar to add headings, bold or italic text, lists, and links to program updates, training notes, and the privacy notice. Existing plain-text updates keep their original formatting until edited. Rich text is stored as Markdown.
- In **Program updates**, optionally paste a direct Instagram media file link in **Instagram media URL**. Use an HTTPS Instagram CDN URL ending in an image extension such as `.jpg` or a video extension such as `.mp4`. For example, use the `media_url` returned by Instagram's API, not an `instagram.com/p/...` or `/reel/...` page link. The media displays below the article in both languages in a native image or video element. It does not require gallery credentials, but Instagram CDN links can expire and may need to be updated.
- Leave **Publish on the website** unchecked to save a private draft. Check it and save to publish.
- The existing secondary collection is retained as **Training notes**. It is managed by the content administrator and is not displayed on the public website.
- Choose **Homepage hero** to update its English and Swedish text and upload a JPEG, PNG, or WebP image up to 4 MiB. Images are resized and optimized, then saved in the database; the original image can be restored. Empty Swedish fields fall back individually to English.
- Choose **App page** to edit the heading and feature rows at `/services`, and to write a first-time setup guide in English and optionally Swedish. The guide appears on the page (with a jump link, also reachable at `/services#getting-started`) once it has text. Empty Swedish fields fall back individually to English.
- Choose **Privacy notice** to edit the notice in English and optionally Swedish. If the Swedish notice is empty, visitors see the English notice. The imported notice dates from 2020 and contains differing contact addresses, so its owner should review it before relying on it.
- Run the localization tests with `bun test`.

### Instagram gallery

The `/instagram` page, linked in navigation and the footer, displays the account's photos, videos/reels and every item in carousel posts. **Show more posts** follows the API's pagination rather than limiting the gallery to the latest posts. Media is loaded from Instagram's CDN; videos use native playback controls.

Automatic account access requires a professional Instagram account (Business or Creator) and Meta's **Instagram API with Instagram Login**:

1. Add Instagram to a Meta Business app and connect `@vamos_football_fitness` in **Instagram > API setup with Instagram business login**.
2. Generate an Instagram user access token with `instagram_business_basic` permission. Obtain the account's numeric Instagram ID from the API's `/me?fields=user_id,username` endpoint.
3. Set `INSTAGRAM_ACCOUNT_ID` and `INSTAGRAM_ACCESS_TOKEN` in the server's environment, locally and in your deployment provider. Never use `NEXT_PUBLIC_` variables or commit the token.
4. Restart or redeploy. The server requests Graph API v27.0 and caches successful feed requests for five minutes. Only sanitized media data and an opaque pagination cursor reach the browser, never the token or upstream pagination URLs.

Dashboard-generated long-lived tokens expire after 60 days. Refresh or replace the token before expiry according to [Meta's authentication guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login). Standard Access is sufficient for accounts you own/manage and have added to the app; other accounts require the appropriate access review.

Without credentials the page explicitly says the gallery is not connected and links to the account. Expired tokens or API failures show an unavailable state with retry; already-loaded posts are retained. Posts or carousel items without a media URL are skipped without interrupting pagination. Personal accounts and Stories are not included. No scraping is used. The article and gallery load media directly from Instagram's CDN.

### Image sources

The app previews in `public/images/app-*.png` are from the official Vamos App Store listing. Representative football photography is from Unsplash: [football player](https://images.unsplash.com/photo-1517466787929-bc90951d0974) and [youth training](https://images.unsplash.com/photo-1526232761682-d26e03ac148e). These photos are illustrative, not endorsements or depictions of the Vamos team.
