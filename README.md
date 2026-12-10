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

## Assignment 14.3 - The Trail Club

### Club decisions

#### 1. Order journey and Shopify responsibilities
- The Hydrogen storefront manages the cart interface and displays discount-code feedback.
- The Shopify Storefront API manages cart creation, updates, quantities and discount codes through `/api/cart`.
- The Customer Account API manages customer sign-in and retrieves the signed-in customer's orders.
- Shopify Checkout handles payment, shipping, taxes and final discount validation.
- Shopify Flow reacts to completed orders and inventory changes.
- Customer Accounts display customer order history. Per-order savings and discount explanations remain unfinished.
- Custom application code does not manually assign club membership.

#### 2. Discount-code status
- A newly submitted code is shown as checking while Shopify processes the request.
- The cart only reports a code as applied when Shopify returns `applicable: true`.
- Codes that Shopify rejects are shown as not applicable.
- Pending status takes priority over the previous applicability value.
- A pure, independently tested function determines the displayed status.
- Applying or removing one code must preserve the other existing codes.

#### 3. CLUB10 eligibility
- CLUB10 provides 10% off and is restricted through Shopify discount eligibility.
- A Shopify customer segment identifies customers with the `club-member` tag.
- Customers qualify for the tag after their total spend reaches R5 000.
- Guests may not have an identifiable customer at cart stage. Their code status must therefore say that membership eligibility is confirmed at checkout where necessary.
- Signed-in non-members and signed-in members must be tested separately.
- Shopify Checkout is the final authority on discount eligibility.

#### 4. Workflow decisions
- Workflow 1 currently uses the Order paid trigger. The assignment requested Order created, so this remains a documented deviation. It checks that a customer exists and their total spend is at least R5 000 before adding `club-member`.
- Workflow 2 uses Product variant inventory quantity changed. It checks that the new quantity is below 5 and the previous quantity was at least 5 before sending an internal email.
- Guest orders, customers below the threshold and customers already tagged must not cause incorrect changes.
- Repeated sales while stock remains below 5 must not generate repeated emails.
- Restocking and dropping below 5 again must generate a new warning.

#### 5. Choosing the right Shopify tool
- Shopify Flow handles merchant-managed automation such as customer tagging and low-stock notifications.
- Shopify Functions handle checkout pricing and discount logic.
- Webhooks are appropriate when custom server-side code or an external service must react to Shopify events.
- Hydrogen handles the storefront presentation and customer interaction.
- Flow is preferred for these workflows because store staff can change the conditions and actions without a code deployment.

#### 6. HTTPS and customer sign-in
- Customer Account API authentication requires HTTPS on a hostname other than localhost.
- Local development will use `npm run dev:https`.
- The first run may require installation of a local certificate authority.
- The Oxygen deployment provides HTTPS for the deployed storefront.
- If the local certificate cannot be installed because of device restrictions, use an authorised development machine or the deployed HTTPS environment for authentication testing.

#### 7. Test customers and orders
| Test buyer | Customer state | Expected CLUB10 behaviour | Expected Flow behaviour |
|---|---|---|---|
| Guest buyer | Not signed in | Eligibility confirmed at checkout | No customer tag |
| Non-member | Signed in, total spend below R5 000 | Code rejected when Shopify confirms ineligibility | No club tag |
| Club member | Signed in with `club-member` tag | 10% discount applies | Existing tag remains unchanged |
| Qualifying buyer | First order takes total spend to R5 000 or more | Membership begins after Flow adds the tag | `club-member` is added |
| Low-stock product | Quantity drops from 5 or more to below 5 | Not applicable | One internal email |
| Continuing low stock | Quantity remains below 5 after another sale | Not applicable | No second email |
| Restocked product | Quantity rises to 5 or more, then drops below 5 | Not applicable | A new internal email |

The warehouse email recipient will be configured directly in Shopify Flow before enabling the low-stock workflow.
## Assignment 14.4 – Ready to Launch

### Launch configuration
- Shopify analytics consent country configured as `ZA` in `app/lib/shop.ts`.
- Shopify's default locale remains `US`.
- Oxygen's "Comment on pull requests with deployment preview links" setting is enabled.

### Performance work
- Added image width and height attributes to ProductCard images using dimensions returned by the Storefront API.
- Production build completed successfully.

Lighthouse mobile performance medians (three runs per page):

| Page | Before | After |
| --- | ---: | ---: |
| Home | 93 | 91 |
| Collection | 94 | 94 |
| Product | 92 | 92 |

The results remained broadly stable, with no measured performance improvement.

### Security checks
- Searched `dist/client` for `PRIVATE_STOREFRONT`; no matches were returned.
- Targeted Git history screening found one pattern match in `.env.example`.
- Confirmed configured values in `.env.example` were blank or placeholders.
- These checks are targeted screening, not a guarantee that every possible secret has been excluded.

### Production follow-up
Before a real launch, run a comprehensive security review across all repositories and their histories, investigate further Lighthouse opportunities, and verify checkout, customer account, and analytics consent behaviour in production.