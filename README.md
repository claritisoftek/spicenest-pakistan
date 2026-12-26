# SpiceNest Pakistan

**[View live demo ↗](https://claritisoftek.github.io/spicenest-pakistan/)** · [Admin preview](https://claritisoftek.github.io/spicenest-pakistan/admin/)

The GitHub Pages demo runs in your browser. Explore the catalog and try checkout with sample data. The admin preview is a screenshot. No forms send personal details to a server.

A spice storefront for Pakistani kitchens. Browse 108 products across six categories, search by English, Urdu or Roman Urdu names and add ingredients from a recipe.

**Node.js 24 · JavaScript · Three.js · PostgreSQL · Hatchable**

![SpiceNest Pakistan homepage](docs/preview.jpg)

[Mobile view](docs/mobile.jpg) · [Admin panel](docs/admin.jpg) · [License](LICENSE)

## Try it locally

Use Node.js 24.2 or later with npm.

```sh
npm ci
npm run dev
```

Open [the homepage](http://127.0.0.1:5173/) and [the editor](http://127.0.0.1:5173/admin). Local development simulates an owner on the loopback interface. Keep the server on your own machine and use sample data only.

1. Search for **Haldi** or **ہلدی**. Open Turmeric Powder and choose **View in 3D**. Turn the jar by dragging or using the arrow keys.
2. Combine four different spices to see the 10% bundle discount. Order with fictional details, change the order status in `/admin` and try tracking.
3. Visit `/demo` to export a self-contained presentation or download the product list as a CSV.

## How it works

[The jar renderer](src/jar.js) draws a label from product data and wraps it around a Three.js mesh. It also includes a canvas fallback. [The pricing code](lib/store.js) applies the free-delivery threshold before bundle savings. The included catalog charges PKR 220 below PKR 3,000. Run `npm run build` after changing the renderer to refresh the bundled viewer in `public/jar.js`.

The local server runs the SQL migrations and sample catalog in an in-memory PGlite database. Orders, edits and uploaded images reset when the server stops. The browser may retain your cart. Run `npm test` to check total validation, order tracking, cancellation, stock restoration and conflicting edits.

## Hosting

Deploy the `public/`, `pages/`, `lib/`, `api/` and `migrations/` directories and `seed.sql` to a new Hatchable project. The production handlers use Hatchable’s database, storage and route permissions. Only project admins can use the manager. The local adapter in `scripts/` is for development only.

The demo uses cash on delivery and manual order status updates. Review product details, contact information, sample reviews and prices before launch. There is no card processor or courier integration.

## Build the Pages demo

Run `npm ci` and `npm run pages` with Node.js 24.2 or newer. Serve `dist/pages/` through a local HTTP server to preview the site. The `gh-pages` branch holds the published static files. The full application and its backend remain on `main`.

## License

Copyright © 2026 claritisoftek. The original application code is licensed under the [GNU General Public License](LICENSE), version 3 or any later version (`GPL-3.0-or-later`). It is provided without warranty.

Three.js, DM Sans and Nunito retain their own licenses. See the [Three.js](public/three-license.txt), [DM Sans](public/dm-license.txt) and [Nunito](public/nunito-license.txt) notices. The illustrations and product imagery were generated for this portfolio demonstration.
