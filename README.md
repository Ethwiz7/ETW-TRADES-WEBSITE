# ETW Trades website

The public site at ethwiz.it.com and its admin at `/admin`. Every piece of text, every image, link and price shown on the site is edited from the admin. Nothing on the site needs a code change to update.

## Running it

```bash
npm install
npm run dev        # local site at http://localhost:5173
npm test           # unit tests
npm run build      # production build in dist/
```

Deploy the contents of `dist/` to the static host. `public/_redirects` sends every path to the app and forwards the old addresses (`/trading-journal`, `/blog-admin`, `/legal-center.html` and so on) to their new homes.

## Configuration

`.env` holds the Firebase web config and the Cloudinary upload preset. These values are public by design. Access is controlled by the rules in `firebase/`, not by keeping these values secret. To point the site at another project, change `.env` and rebuild.

## Where things live

```
src/
  pages/        One file per page: Home, Education, Blog, Brokers, Legal, NotFound
  sections/     Home page sections (Hero, Alpha Quant, Books, Mentorship, …)
  components/   Header, footer and shared pieces
  content/      Data types, starter content, and the hooks that read Firestore
  admin/        The admin: sign-in, list and form editors, inbox
  lib/          Firebase, uploads, auth, formatting
public/         Logo, favicon, share image, partner logos
firebase/       Firestore and Storage security rules (see firebase/README.md)
```

## How content is stored

Content lives in Firestore, using the same collections and documents as the previous site, so existing posts, lessons and settings carry over without a migration.

| What | Where in Firestore |
| --- | --- |
| Blog posts, lessons, brokers | `posts`, `lessons`, `brokers` collections |
| Mentorship applications, newsletter sign-ups | `mentorshipApplications`, `newsletterSubscribers` |
| Everything else (home page, programs, books, PDFs, promotions, legal pages, menu, footer) | one document each in `settings` |

`src/content/defaults.ts` holds the starting text for each settings document. The site only uses it when that document doesn't exist yet. The first save from the admin writes the edited version to Firestore.

## Adding a field

Admin forms are generated from field lists in `src/admin/screens.tsx`. To make something new editable, add its type to `src/content/types.ts`, give it a starting value in `defaults.ts`, show it on the page, and add one line to the right screen in `screens.tsx`.
