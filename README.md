# Qal Custom Printing

Custom t-shirt ordering site. TypeScript throughout: React + Vite, TanStack
Router and TanStack Query, Tailwind, Hono on Node, PostgreSQL on Neon with
Drizzle.

## First run

You need Node 22.18 or newer, pnpm, and a free [Neon](https://neon.com) account
for the database.

1. Run `pnpm install`. If it lists TanStack "skills" awaiting approval, you can
   ignore them.
2. Create a project in Neon and click **Connect**. Turn **Connection pooling**
   off and copy the connection string. The API keeps its own connection pool, and
   migrations need a direct connection.
3. Copy `apps/api/.env.example` to `apps/api/.env` and paste the string as
   `DATABASE_URL`. It contains your password, so keep it only in `.env`, which
   Git ignores.
   The `R2_` values are for pictures. Everything else works without them.
4. Create the tables, add two sample shirts and start everything:

```sh
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open http://localhost:5173. The API runs on http://localhost:3000.

## Customer pictures

Customers' pictures are too big to go through Vercel, so the browser sends them
straight to R2 with a link from the API. R2 only accepts that if the bucket
allows it. Do this once: in Cloudflare, open the bucket's **Settings > CORS
Policy**, and add:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"]
  }
]
```

The bucket stays private. Each link works for one file, for ten minutes.

## Payments

Customers pay with Telebirr in their own app, then send the transaction number
on `/pay/<order id>`. The API asks [links.et](https://links.et/docs/verify) if
the owner got the money, and marks the order as paid. It needs three values:

- `TELEBIRR_NAME` and `TELEBIRR_NUMBER`: the owner's account, which customers
  see. Without them, the site takes orders but doesn't ask for payment.
- `LINKS_ET_API_KEY`: keep it secret. Without it, or if links.et doesn't answer,
  the owner sees the transaction number on the Orders page and checks it by hand.

A payment only counts if the receiver and the date fit, and the receipt wasn't used
before. Each order gets five automatic checks.

A customer can pay in parts. The order adds up every payment, the payment page asks
only for what is left, and the order is paid when nothing is left. All of that is in
`apps/api/src/payments/orderMoney.ts`. The owner can also type how much they got
with **Another amount**, such as after giving money back. If somebody paid too much,
both the owner and the customer see how much.

The old `payments` table is not used any more. The payments are in `order_payments`.

If the check fails, the customer can add up to three screenshots or receipts (PNG,
JPG, WebP or PDF, up to 10 MB). They never mark an order as paid, because they are
easy to fake: the owner looks, then marks the order as paid or presses **I didn't
get it**. The files show names and accounts, so they stay private in R2 under
`payment-pictures/`, and only the signed-in owner can open them.

## Telegram alerts

The owner gets a Telegram message for each new order and each payment, with a
button that opens the order. New orders with a pin also get one that opens it in
Google Maps. To set it up:

1. In Telegram, open **@BotFather**, send `/newbot` and follow the steps. It gives
   you the token. Save it as `TELEGRAM_BOT_TOKEN`. Keep it secret.
2. On the owner's phone, open the new bot and press **Start**. A bot can't write
   first.
3. Get the owner's chat ID, a number, for example from **@userinfobot**. Save it as
   `TELEGRAM_CHAT_ID`.
4. Deploy again, then press **Send a test message** at the bottom of
   `/admin/settings`. If it fails, it says why.

Without both values, everything else works and no alerts are sent. Alerts from
previews and your own computer start with "TEST SITE". If the live site's alerts
say that too, turn on **Enable access to System Environment Variables** in Vercel.

If Telegram is down, that alert is lost, but the order is safe on the Orders page.

## The delivery map

Customers pick their sub-city, then put a pin on a map or use their phone's
location. They type a place only if the map doesn't load. The map is
[OpenFreeMap](https://openfreemap.org), drawn with MapLibre. It is free and needs
no key, but nobody promises that it is always online. Keep the credit in the
corner of the map, because the license asks for it.

**A pin can show where somebody lives.** Only that customer and the owner may see
it. The owner's Telegram message has a button with the pin, and the text under the
map tells customers so. Change that text if you send the pin anywhere else.

The API refuses pins outside Addis Ababa. The edges are in
`apps/web/src/lib/places.ts` and `apps/api/src/routes/account/readDetails.ts`, so
change both.

## Correcting an order

The owner presses **Change the order** on the Orders page to change the size and
number of each shirt, the name, the phone and the place, until the order is delivered
or cancelled. Each shirt keeps the price it was ordered at. With another number of
shirts, a paid order can have money missing again, or too much. An own design gets the
print size of its new shirt size, and a new sub-city gets its own delivery price.

## Customer accounts

Customers sign up once at `/sign-up`, or in the cart, with their phone number,
name, place, age group and a password. After that, the cart uses the saved
details, so they only press one button to order. `/account` shows every order with
their number, also older ones.

**Nobody proves that a phone number is theirs**, because we send no code. So
`/account` never shows the name, address, pin, note, payment details or pictures of an
order. Only the account that sent an order gets its payment page, as **Pay now**, on
every phone where they sign in. To show more, first add a code by Telegram or SMS to the sign-up in
`apps/api/src/routes/account/index.ts`.

Each phone number gets 10 tries in 10 minutes, and each internet address 100. If a
customer forgets their password, the owner resets it at `/admin/customers`, and
the page shows a new password to read to them on the phone. They can change it
under My details. That page also shows how many
customers are in each age group.

## Privacy and terms

`/privacy-and-terms` tells customers what the site saves, why, and which services
get it. **Change it whenever that changes**, for example with a new field, a new
service, or something new in the Telegram messages, and change `lastChanged` in
`apps/web/src/components/privacy/PrivacyPage.tsx`. The Amharic is in
`apps/web/src/lib/amharic/privacy.ts`. The rules for exchange, bad prints and
money back come from Settings.

## Two languages

Every page is in English and in Amharic, for the customers and for the owner. The
Amharic is in `apps/web/src/lib/amharic`, with the English sentence as the key:

- `customer.ts` is for the customers' pages, and `owner.ts` for the owner's.
- `server.ts` is for what the API answers, which is always in English.
- `privacy.ts` is for the privacy and terms page.
- `shirts.ts` is for the shirts that `prints.ts` adds.

If you change an English sentence inside `t("...")`, change its key too. Without a
key, the sentence shows in English, and while you work on the site the browser's
console says `No Amharic for:` with the sentence. So open a page in Amharic after
you change it.

The owner can also type Amharic for a shirt and for the texts in Settings. Empty
boxes use `shirts.ts` for the shirts it knows, and the English for the rest.

## White and dark mode

The switch is in the header, and for the owner in the menu. Until somebody uses
it, the site follows their phone or computer. The colors are in
`apps/web/src/styles.css`, where `ink` is the page and `paper` the text on it, so
the same classes work in both modes. Parts that never change, such as everything
on gold and the background behind shirts, have `always-dark`. To start everyone
in one mode, change the small script in `apps/web/index.html` and `handleDevice`
in `apps/web/src/lib/mode.ts`.

## What the browser keeps

Besides the language and white or dark mode, three things are only in the customer's own browser, never on the server until
they order: the cart, designs that are not finished, and small pictures of their
own designs for My orders. On another phone, My orders shows those orders without
pictures.

The browser also makes each order's id and keeps it until the shop answers. If the
connection drops and the customer presses the button again, the API sees the same
id and answers the order it already has, so nobody orders twice by accident.

## The owner's login

Run this once, and type the owner's email and a new password of at least 12
characters:

```sh
pnpm db:create-admin
```

The owner then signs in at http://localhost:5173/admin, which opens the Today page:
who to call, what to print and what to deliver. Only a hash of the
password is saved. If the password is forgotten, run the command again with the
same email. That sets a new one and signs out every browser.

## Where things are

| Path | What it is |
| --- | --- |
| `apps/web/src/routes` | Pages. The file name is the URL. |
| `apps/web/src/components` | One folder per page, plus `layout` for the header and footer |
| `apps/web/src/lib` | Typed API client and TanStack Query options |
| `apps/api/src/routes` | Hono endpoints |
| `apps/api/src/routes/admin` | Endpoints that only the owner can use |
| `apps/api/src/routes/account` | Customer sign-in and order tracking |
| `apps/api/src/auth` | Passwords, sessions and the checks that protect admin and customer endpoints |
| `apps/api/src/payments` | Checks Telebirr payments with links.et |
| `apps/api/src/alerts` | Telegram messages to the owner |
| `apps/api/src/storage.ts` | Saves and reads picture files in Cloudflare R2 |
| `apps/api/src/db/schema.ts` | Database tables |
| `apps/api/drizzle` | Generated migrations. Commit them. |

`routeTree.gen.ts` is generated by TanStack Router. Commit it, but don't edit it.

## Everyday tasks

- **New page:** add a file in `apps/web/src/routes` while `pnpm dev` is running.
- **Phone number, opening hours, links, size chart, exchange rules and photos of
  the steps:** the owner fills them in on `/admin/settings`. The site leaves out
  what is empty.
- **Prices:** the owner changes them on `/admin/prices`, with the price of delivery
  to each sub-city, or for one shirt on `/admin/shirts`. Never write a price in the code. The API works out every total
  from the database, and orders keep the price they were placed at.
- **New endpoint:** add it in `apps/api/src/routes` and chain it in `app.ts`.
  The React client gets its types from there.
- **Change a table:** edit `schema.ts`, then run `pnpm db:generate` and
  `pnpm db:migrate`.
- **Check types:** `pnpm typecheck`
- **Build the site:** `pnpm build`
- **Browse the database:** `pnpm db:studio`

## Deployment

Vercel hosts the site and the API together, set up in `vercel.json`. Every pull
request gets its own preview link, and merging to `main` updates the live site.

- **Database:** Neon's Vercel integration gives each preview its own database
  branch, copied from the live one, so testing a PR can't change live data.
- **Migrations:** every deployment runs `pnpm db:migrate` on its own database
  before going live. Commit the files from `pnpm db:generate` with your schema
  change. If a migration fails, the deployment stops.
- **Merging runs migrations on the live database**, so check any that delete or
  rename something in the PR's preview first.
- **New environment variables:** add them in Vercel under **Settings >
  Environment Variables**, for both Production and Preview. A new or changed
  value, such as `TELEBIRR_NAME` or `TELEGRAM_BOT_TOKEN`, only
  works after the next deployment.
- **pnpm version:** Vercel needs `ENABLE_EXPERIMENTAL_COREPACK=1` to use the
  version in `package.json`. Its default can't read our lockfile.

## Keeping TanStack Start possible

Keep the API separate from the React app, and on public pages use `window` and
`localStorage` only in effects or event handlers, never while rendering.
