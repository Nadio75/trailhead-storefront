# Hydrogen React Router template

[![Deploy to Oxygen](../../.github/images/deploy-to-oxygen.svg)](https://admin.shopify.com/hydrogen/new?template=react-router)

A React Router 7 (framework mode, SSR) storefront built on
[`@shopify/hydrogen`](https://www.npmjs.com/package/@shopify/hydrogen) and the
Oxygen runtime through Vite and Mini Oxygen. It's a starting point you can clone
and build your store on top of â€” five pages on a shared layout, with a real cart,
analytics, and a consent banner wired up.

## Pages

- `/` â€” home (editorial hero, new arrivals, shop by category)
- `/products/:handle` â€” product detail (gallery, variants, add to cart, Shop Pay)
- `/collections` â€” all collections
- `/collections/:handle` â€” collection with filters, sort, and pagination
- `/search` â€” product search with the same filtering (also the no-JS fallback for the
  predictive search drawer)
- `/cart` â€” cart with Shop Pay (also the no-JS fallback for the cart drawer)
- `/account` â€” Customer Account sign-in, log out, and order history

## What it demonstrates

- Server `loader`s as the data path; each route owns its GraphQL query (typed via
  `gql.tada`).
- A real cart: storefront client + request handlers + `/api/cart` + an accessible
  cart drawer wired to Shopify Standard Actions.
- A shared layout (header with mobile nav, footer, optional announcement bar).
- Predictive search: Hydrogen's `/api/predictive-search` handler + an accessible
  search drawer that suggests products as you type and falls back to the
  `/search` page without JavaScript.
- Analytics + a consent banner.
- Customer Accounts: Hydrogen's `/account/login`, `/account/authorize`,
  `/account/refresh`, and `/account/logout` handlers, backed by a signed cookie
  session (`app/lib/session.ts`). Needs a real store, `SHOP_ID`,
  `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID`, `SESSION_SECRET`, and HTTPS.
- The design tokens in `app/tokens.css` and SVG icons in `public/icons/`.

## Run it

Requires Node.js 22 (22.12 or later) or Node.js 24.

```bash
npm install
```

**Zero-config demo** â€” runs against `mock.shop` (a public mock Storefront API, no
account or token needed):

```bash
cp .env.example .env
# uncomment MOCK_SHOP=1 in .env
npm run dev
```

`mock.shop` is a catalog of fictional stores, each on its own host. The default at
`mock.shop` sells apparel basics; the directory at
[mock.shop/llms.txt](https://mock.shop/llms.txt) lists every other store with what it
sells. To build against one of them, set `PUBLIC_STORE_DOMAIN` to its host (for
example `pets.mock.shop`) and leave the token empty.

**Against a real store** â€” link a Hydrogen storefront and pull its environment
variables into `.env`, then run normally:

```bash
npx shopify hydrogen link       # skip if the project is already linked
npx shopify hydrogen env pull   # writes the storefront's variables to .env
npm run dev                     # Vite/Mini Oxygen loads .env into the worker environment
```

Oxygen creates `PUBLIC_STORE_DOMAIN`, `PUBLIC_STOREFRONT_ID`, and
`PRIVATE_STOREFRONT_API_TOKEN` for a linked storefront, so you don't copy them by
hand. If `env pull` reports secret values it couldn't pull, set those in `.env`. To
use an existing **private** Storefront API token without linking, copy `.env.example`
to `.env` and set `PUBLIC_STORE_DOMAIN` and `PRIVATE_STOREFRONT_API_TOKEN`.
`PUBLIC_STOREFRONT_ID` is optional; providing it enables Shopify analytics for real
stores.

Customer Account OAuth requires trusted local HTTPS. Run:

```bash
npm run dev:https
```

Open <https://local.tryhydrogen.dev:5173>.

The local HTTPS plugin provisions and reuses a trusted certificate under `~/.shopify/hydrogen/certs/` (on first run, it may prompt to install the local certificate authority), links an unlinked Hydrogen storefront, and pushes the Customer Account callback, JavaScript origin, and logout URLs. See the `hydrogen-local-https` skill for CI and manual fallback behavior.

Mode is **auto-detected**: when a `PRIVATE_STOREFRONT_API_TOKEN` is present the
app talks to the real store (`PUBLIC_STORE_DOMAIN`, falling back to the default in
`app/lib/shop.ts`); with none it falls back to the `mock.shop` demo, so a fresh
deploy always renders. **On Oxygen, a linked storefront injects these env vars
automatically** â€” the deployed site connects to your store with no extra config
(and shows the `mock.shop` demo until it's linked). `MOCK_SHOP=1` forces mock, and so
does a `mock.shop` host in `PUBLIC_STORE_DOMAIN`.
(`mock.shop` and the Hydrogen Preview store are different data sources.)

## Announcement bar (optional)

Add entries to `ANNOUNCEMENTS` in `app/components/AnnouncementBar.tsx`. An empty
list hides the bar. Each entry's `content` is a React element, so it can include links:

```tsx
import { Link } from "react-router";

const ANNOUNCEMENTS: Announcement[] = [
  {
    content: (
      <p>
        Discover our <Link to="/collections" className="underline">latest collections</Link>.
      </p>
    ),
  },
];
```

You can connect metafields or a CMS later with your own data loading and rendering.
No specific metafield format is required.

## Trailhead Gear implementation

This storefront is connected to the Trailhead Gear Shopify store and uses
Shopify Storefront API data rather than a static product catalogue.

### Product specifications

Product pages retrieve these product metafields:

| Specification | Metafield |
| --- | --- |
| Weight | `custom.weight` |
| Waterproof rating | `custom.waterproof_rating` |
| Materials | `custom.materials` |

The specifications formatter is located in
`app/lib/specifications/format-specifications.ts`.

It parses Shopify JSON metafield values, displays readable measurements,
and omits missing or invalid specifications.

### Collection filtering

Collection pages use Shopify Storefront API filter data.

Enabled filters include:
- Availability
- Price
- Waterproof rating
- Product type

Filter values and counts are retrieved dynamically from Shopify.
Selections are represented in the URL and can be combined.

### Storefront presentation

- Prices use South African Rand formatting (`en-ZA`).
- Product SEO titles and descriptions use Shopify SEO fields with fallbacks.
- Product specifications are displayed only when values are available.

### Validation and security

- Specifications unit tests: 14 tests passing.
- Production build: successful.
- TypeScript compilation: successful.
- Deliberate invalid product field: detected by generated TypeScript types.
- Deliberately broken weight formatter: detected by unit tests and restored.
- Disabled Weight Storefront API access: Weight disappeared while other
  specifications remained available; access was restored.
- Private Storefront API token: not found in `dist/client`.

## Scripts

| Script | Does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with Mini Oxygen. |
| `npm run dev:https` | Start the Vite dev server with trusted local HTTPS. |
| `npm run build` | Production React Router build for Oxygen. |
| `npm run preview` | Build and preview locally with Vite and Mini Oxygen. |
| `npm run deploy` | Deploy to Oxygen with the Shopify CLI. |
| `npm run typecheck` | React Router typegen + TypeScript + Hydrogen GraphQL checks. |

## Where to start

- Swap the store in `app/lib/shop.ts` + `.env`.
- Routes live in `app/routes/`; shared UI in `app/components/`; data/query helpers
  in `app/lib/`.
- The design is yours to change â€” `app/tokens.css` holds the design tokens; the
  components use them via semantic classes.

## License

MIT â€” see [LICENSE](./LICENSE).
## Assignment 14.4 – Ready to Launch

### Launch configuration
- Shopify analytics consent country configured as `ZA` in `app/lib/shop.ts`.
- Shopify's default locale remains `US`.
- Oxygen's "Comment on pull requests with deployment preview links" setting is enabled. The pull request preview link will be added after the PR is created.

### Performance work
- Added image width and height attributes to ProductCard images using dimensions returned by the Storefront API. This helps the browser reserve image space while loading.
- Production build completed successfully.

Lighthouse mobile performance medians (three runs per page):

| Page | Before | After |
| --- | ---: | ---: |
| Home | 93 | 91 |
| Collection | 94 | 94 |
| Product | 92 | 92 |

The results remained broadly stable, with no measured performance improvement. Further optimisation should be guided by another Lighthouse investigation rather than assuming this change improved the scores.

### Security checks
- Searched `dist/client` for `PRIVATE_STOREFRONT`; no matches were returned.
- Checked the three project repositories for selected secret patterns in Git history. The only match was the `.env.example` template.
- Confirmed configured values in `.env.example` were blank or placeholders.
- These checks are targeted screening, not a guarantee that every possible secret has been excluded.

### Production follow-up
Before a real launch, run a final security review across all repositories and their full histories, investigate the remaining Lighthouse opportunities, and verify the live storefront's checkout, customer account, and analytics consent behaviour. Complete the production deployment checks and confirm that the deployed experience works on mobile and desktop.