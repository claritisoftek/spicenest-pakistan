// SPDX-License-Identifier: GPL-3.0-or-later
import { db } from "hatchable";
const seed = {
  shop: {
    name: "SpiceNest",
    eyebrow: "Premium Pakistani spices",
    headline: "A World of\nFlavour Awaits",
    tagline: "Whole spices • Fresh blends • Local favourites",
    button: "Shop Spices",
    storyButton: "Our Story",
    hero: "",
    logo: "",
    free: 3000,
    fee: 220,
    acceptOrders: true,
    shipping:
      "We deliver across Pakistan. Pay cash on delivery. Keep your order number and email address to check its status. Delivery times depend on your city.",
    returns:
      "Please check your parcel on arrival. If a product is missing or damaged, keep the packaging and your order number so we can help.",
    contact:
      "For order enquiries, use Track Order with your order number and email address.",
    storage:
      "Keep sealed in a cool, dry cupboard away from sunlight. Always check the pack for ingredients and allergens before use.",
  },
  home: {
    explore: "Explore by Category",
    caption: "Find the perfect spice for every dish.",
    best: "Our Bestsellers",
    bestText: "Everyday favourites for your masala dabba.",
    featured: "19,20,21,37,38,8,1,56,77,90,91,99",
    bundleTitle: "Spice Bundle",
    bundleText: "Mix, match and save on your favourite spices.",
    bundleImage: "",
    bundleMin: 4,
    percent: 10,
    story: "From Soil to Your Kitchen",
    storyText:
      "From a sizzle of zeera in ghee to a pinch of garam masala at the end, spices tell the story of a Pakistani kitchen.",
    storyImage: "",
    about:
      "SpiceNest started with a simple idea. Shopping for spices should feel as familiar as opening the masala dabba at home. Look up a spice by its English or Urdu name, discover what to pair it with, and put together a box that suits the way you cook.",
    reviewsTitle: "Loved by Home Cooks",
    signup: "Get Recipes, Deals & New Arrivals",
    footer: "Pure spices. Better meals.",
  },
  design: {
    ink: "#431c16",
    orange: "#df580c",
    berry: "#bc2e47",
    cream: "#fff1dd",
    motion: true,
    spinSpeed: 46,
    showStory: true,
    showReviews: true,
    showNewsletter: true,
  },
  categories: [{ title: "Whole Spices", image: "", color: "#ffdbb7" }],
  products: [
    {
      title: "Green Cardamom",
      local: "Choti Elaichi",
      urdu: "چھوٹی الائچی",
      price: 620,
      weight: 25,
      stock: 50,
      group: "Whole Spices",
      details: "Crack two pods into doodh patti or simmer with rice for kheer.",
      tile: 0,
      image: "",
      available: true,
      sale: 0,
    },
  ],
  recipes: [
    {
      title: "Karachi Chicken Biryani",
      time: "65 min",
      serves: 4,
      products: "38,1,6,55",
      ingredients:
        "500 g chicken, 350 g basmati rice, 2 onions, 2 tomatoes, 1 potato, 125 g yogurt, 2 tbsp biryani masala, 3 green cardamoms, 1 cinnamon stick, 1 tsp dried mint, 3 tbsp oil and salt.",
      steps:
        "Brown sliced onions in oil and reserve a handful. Sear the chicken and potato, then stir in tomatoes, yogurt and biryani masala.\nCover and simmer for 25 minutes until the potato is tender and chicken reaches 74°C. Separately parboil the rice with salt, cardamom and cinnamon, then drain.\nLayer the rice over the chicken, sprinkle with mint and the reserved onions, then cover tightly. Steam on low heat for 15 minutes and fluff gently.",
    },
  ],
  reviews: [
    {
      name: "Aisha R.",
      city: "Karachi",
      text: "The biryani blend took me straight back to Sunday lunch at home.",
      rating: 5,
      sample: true,
    },
  ],
};
export function check(ok, msg = "Invalid data", status = 400) {
  if (!ok) throw Object.assign(new Error(msg), { status });
}
export async function current() {
  const {
    rows: [r],
  } = await db.query("SELECT version,body FROM store_catalog WHERE id=1");
  return { version: Number(r.version), data: JSON.parse(r.body) };
}
export async function respond(req, res, action) {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    if (req.method === "POST")
      check(
        req.headers["x-spice"] === "1",
        "Refresh the page before trying again.",
        403,
      );
    const result = await action(req.body || {});
    res.json(result);
  } catch (e) {
    if (!e.status) throw e;
    res.status(e.status).json({ error: e.message });
  }
}
export const statuses = [
  "Received",
  "Packing",
  "Dispatched",
  "Delivered",
  "Cancelled",
];
function validate(v, t, k = "") {
  if (Array.isArray(t)) {
    check(
      Array.isArray(v) &&
        v.length >= 1 &&
        v.length <= (k === "products" ? 300 : 40),
      "Check " + k,
    );
    if (k === "shelves" || k === "ages" || k === "benefits")
      check(v.length === t.length);
    for (let a of v) validate(a, t[0]);
    return;
  }
  if (typeof t === "object") {
    check(
      v &&
        typeof v === "object" &&
        !Array.isArray(v) &&
        Object.keys(v).length === Object.keys(t).length,
    );
    for (let key of Object.keys(t)) validate(v[key], t[key], key);
    return;
  }
  check(typeof v === typeof t, "Check " + k);
  if (typeof t === "string") {
    if (["image", "hero", "logo", "bundleImage", "storyImage"].includes(k))
      check(!v || /^\/api\/media\/[a-f0-9]{32}$/.test(v), "Invalid upload");
    else check(v.trim() && v.length <= 1600, "Check " + k);
    if (t.startsWith("#")) check(/^#[a-f0-9]{6}$/i.test(v), "Check " + k);
    if (k === "code")
      check(
        /^[A-Z0-9_-]{1,30}$/.test(v),
        "Use letters, digits, dash or underscore for the code",
      );
  }
  if (typeof t === "number")
    check(
      Number.isSafeInteger(v) &&
        v >=
          (["price", "rating", "weight", "bundleMin", "serves"].includes(k)
            ? 1
            : 0) &&
        v <=
          ({
            sale: 90,
            percent: 75,
            rating: 5,
            age: 18,
            minimum: 18,
            startModel: 3,
            spinSpeed: 200,
            tile: 107,
            bundleMin: 20,
            serves: 40,
            weight: 100000,
          }[k] ?? 999999),
      "Check " + k,
    );
}
export function validData(v) {
  validate(v, seed);
  check(
    v.categories.every((c) => !["All", "Sale", "Wishlist"].includes(c.title)) &&
      new Set(v.categories.map((c) => c.title)).size === v.categories.length,
    "Check category names",
  );
  check(
    v.products.every((p) => v.categories.some((c) => c.title === p.group)),
    "Assign each product to an existing category",
  );
  check(
    [...v.recipes, { products: v.home.featured }].every((s) =>
      s.products
        .split(",")
        .every(
          (id) => Number.isInteger(+id) && +id >= 1 && +id <= v.products.length,
        ),
    ),
    "Check product numbers in bestsellers and recipes",
  );
  check(JSON.stringify(v).length < 600000, "Catalog too large");
}
export function receipt(b, data, used) {
  let cfg = data.shop;
  check(cfg.acceptOrders, "Checkout is paused.", 409);
  let customer = {};
  for (let k of ["name", "email", "address", "city", "phone"]) {
    check(
      typeof b[k] === "string" && b[k].trim() && b[k].length <= 220,
      "Check " + k,
    );
    customer[k] = b[k].trim();
  }
  customer.email = customer.email.toLowerCase();
  check(
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email) &&
      /^[0-9+() .-]{7,30}$/.test(customer.phone) &&
      /^(?:92|0)[1-9]\d{8,9}$/.test(customer.phone.replace(/\D/g, "")),
    "Check email and phone",
  );
  check(
    b.cart && Object.keys(b.cart).length && Object.keys(b.cart).length <= 300,
    "Check your cart",
  );
  let sub = 0;
  let lines = Object.entries(b.cart).map(([k, qty]) => {
    let p = data.products[k];
    check(
      /^(0|[1-9]\d{0,2})$/.test(k) &&
        p?.available &&
        Number.isInteger(qty) &&
        qty > 0 &&
        qty <= 99 &&
        qty <= p.stock,
      "An item is unavailable. Refresh your cart.",
      409,
    );
    let price = Math.round((p.price * (100 - p.sale)) / 100);
    sub += qty * price;
    return { sku: +k, title: p.title + " · " + p.weight + " g", qty, price };
  });
  let shipping = sub >= cfg.free ? 0 : cfg.fee,
    saving =
      lines.length >= data.home.bundleMin
        ? Math.round((sub * data.home.percent) / 100)
        : 0,
    total = sub + shipping - saving;
  check(b.total === total, "The total changed. Refresh your cart.", 409);
  return { currency: "PKR", customer, lines, shipping, saving, total };
}

export function updated(result) {
  check(result.rows.length, "The catalog changed. Refresh and try again.", 409);
  return result.rows[0];
}
