// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-License-Identifier: GPL-3.0-or-later
import test from "node:test";
import { once } from "node:events";
import assert from "node:assert/strict";
import { start } from "./dev.mjs";
import { db } from "./runtime.mjs";

test("Storefront, order lifecycle and catalog editing", async (t) => {
  const app = start(0);
  await once(app, "listening");
  t.after(async () => {
    app.close();
    await db.close();
  });
  const origin = "http://127.0.0.1:" + app.address().port;
  const call = async (path, body, status = 200) => {
    const r = await fetch(
      origin + "/api/" + path,
      body
        ? {
            method: "POST",
            headers: {
              origin,
              "content-type": "application/json",
              "x-spice": "1",
            },
            body: JSON.stringify(body),
          }
        : {},
    );
    const result = await r.json();
    assert.equal(r.status, status, result.error);
    return result;
  };
  assert.equal((await fetch(origin + "/")).status, 200);
  assert.equal((await fetch(origin + "/admin")).status, 200);
  const initial = await call("content");
  const { data, version } = initial;
  assert.equal(data.products.length, 108);
  assert.equal(new Set(data.products.map((p) => p.title)).size, 108);
  const { price, sale, stock } = data.products[0];
  const subtotal = Math.round((price * (100 - sale)) / 100);
  const total = subtotal + (subtotal < data.shop.free ? data.shop.fee : 0);
  const email = "test@example.invalid";
  const order = {
    name: "Example",
    phone: "03000000000",
    email,
    city: "Karachi",
    address: "Example street",
    version,
    cart: { 0: 1 },
    total,
  };
  await call("orders", { ...order, total: total + 1 }, 409);
  const placed = await call("orders", order);
  assert.equal(placed.total, total);
  assert.equal((await call("content")).data.products[0].stock, stock - 1);
  await call("orders", order, 409);
  const id = placed.id;
  await call("track", { id, email: "someone-else@example.invalid" }, 404);
  await call("admin/status", { id, status: "Packing" });
  assert.equal((await call("track", { id, email })).status, "Packing");
  await call("admin/status", { id, status: "Cancelled" });
  await call("admin/status", { id, status: "Cancelled" }, 409);
  const next = await call("content");
  assert.equal(next.data.products[0].stock, stock);
  await call("admin/content", initial, 409);
  next.data.products[0].price = price + 1;
  await call("admin/content", next);
  assert.equal((await call("content")).data.products[0].price, price + 1);
});
