// SPDX-License-Identifier: GPL-3.0-or-later
const demo = window.spiceSnapshot,
  asset = window.spiceAsset || ((path) => path);
const $ = (s) => document.querySelector(s),
  E = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  money = (n) => "PKR " + n.toLocaleString("en-US"),
  modal = $("#modal");
const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  bag: "M2 4h3l3 12h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  next: "M3 12h18M14 5l7 7-7 7",
  prev: "M21 12H3m7-7-7 7 7 7",
  down: "M6 9l6 6 6-6",
  close: "M5 5l14 14M19 5 5 19",
  menu: "M3 5h18M3 12h18M3 19h18",
  play: "M7 4l12 8-12 8Z",
  gift: "M3 8h18v4H3zm2 4v9h14v-9M12 8v13M12 8C4 9 4 1 8 3q3 1 4 5 2-5 4-5c5-1 4 6-4 5",
  mail: "M2 5h20v14H2zM2 5l10 8 10-8",
  leaf: "M4 19C-2 4 17 7 21 2c0 13-5 23-17 17zm-2 3L15 10",
  box: "m12 2 10 5v10l-10 5-10-5V7zm0 10L2 7m10 5 10-5M12 12v10M7 4.5l10 5V14",
  pot: "M4 10h16v6q0 5-5 5H9q-5 0-5-5zm-2 3h2m16 0h2M3 7h18M6 7a7 5 0 0 1 12 0M12 2V1",
  tag: "M3 3h9l10 10-9 9L3 12ZM8 8h.1M10 16l6-6",
  truck:
    "M1 17V5h13v12H9M4 17H1m13-8h4l4 5v3h-2m-6 0h2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
};
const I = (k) =>
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="' +
  (k === "play" ? "currentColor" : "none") +
  '"><path d="' +
  paths[k] +
  '"/></svg>';
const B = (action, label, cl = "", name = "", disabled = false) =>
  '<button type="button" data-act="' +
  action +
  '" class="' +
  cl +
  '" ' +
  (name ? 'aria-label="' + E(name) + '"' : "") +
  (disabled ? " disabled" : "") +
  ">" +
  label +
  "</button>";
const arrow = (act, title, cl = "cta") => B(act, E(title) + I("next"), cl);
async function api(path, data) {
  if (demo) {
    if (path === "content") return demo;
    throw Error("Offline demo only.");
  }
  const r = await fetch("/api/" + path, {
    cache: "no-store",
    ...(data
      ? {
          method: "POST",
          headers: { "content-type": "application/json", "x-spice": "1" },
          body: JSON.stringify(data),
        }
      : {}),
  });
  let body = await r.json();
  if (!r.ok) throw Error(body.error || "Please refresh and try again.");
  return body;
}
const get = (k, def) => {
    try {
      return JSON.parse(localStorage.getItem("sn-" + k)) ?? def;
    } catch {
      return def;
    }
  },
  save = (k, v) => {
    try {
      localStorage.setItem("sn-" + k, JSON.stringify(v));
    } catch {}
  };
let data,
  P,
  C,
  S,
  H,
  D,
  version,
  all,
  featured,
  cart = get("cart", {}),
  bundle = [],
  pos = 0,
  rv = 0,
  mode = "home",
  previous = "",
  group = -1,
  term = "",
  sort = "top",
  toastTimer,
  stop = () => {},
  ordering = false;
const price = (i) => Math.round((P[i].price * (100 - P[i].sale)) / 100),
  sku = (s) => [
    ...new Set(
      s
        .split(",")
        .map((x) => Number(x) - 1)
        .filter((i) => P[i]?.available),
    ),
  ],
  totalQty = () => Object.values(cart).reduce((a, b) => a + b, 0);
function notice(s) {
  let t = $("#toast") || document.createElement("div");
  t.id = "toast";
  t.role = "status";
  (modal.open ? modal : document.body).append(t);
  t.textContent = s;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2400);
}
function brand() {
  return (
    '<img src="' + (S.logo || asset("/mark.svg")) + '" alt="">' + E(S.name)
  );
}
function picture(i, jar = false) {
  const p = P[i],
    n = p.tile,
    j = [18, 19, 20, 36].indexOf(n),
    x = (n % 6) * 20,
    y = Math.floor((n % 18) / 6) * 50;
  if (p.image)
    return (
      '<img class="custom" alt="' + E(p.title) + '" src="' + p.image + '">'
    );
  if (
    jar &&
    j >= 0 &&
    S.name === "SpiceNest" &&
    p.title ===
      [
        "Turmeric Powder",
        "Red Chilli Powder",
        "Coriander Powder",
        "Garam Masala",
      ][j]
  )
    return (
      '<span class="pic jar" role="img" aria-label="' +
      E(p.title) +
      '" style="background-position:' +
      (j % 2) * 100 +
      "% " +
      Math.floor(j / 2) * 100 +
      '%"></span>'
    );
  return (
    '<span class="pic" role="img" aria-label="' +
    E(p.title) +
    '" style="background-image:url(' +
    asset("/art/g" + Math.floor(n / 18) + ".webp") +
    ");background-position:" +
    x +
    "% " +
    y +
    '%"></span>'
  );
}
function bowls() {
  return C.map((c, i) =>
    B(
      "cat:" + i,
      (c.image
        ? '<img alt="" src="' + c.image + '">'
        : '<span class="bowl" style="background-position:' +
          (i % 3) * 50 +
          "% " +
          Math.floor((i % 6) / 3) * 100 +
          '%"></span>') +
        "<span>" +
        E(c.title) +
        "</span>",
      "category c" + i,
    ).replace('type="button"', 'style="--shade:' + c.color + '" type="button"'),
  ).join("");
}
const pictures = new Map();
function onShelf(node, p) {
  const n = p.tile,
    j = node.classList.contains("jar") ? [18, 19, 20, 36].indexOf(n) : -1,
    jar = j >= 0;
  const path = jar ? "/art/jars.webp" : "/art/g" + Math.floor(n / 18) + ".webp";
  if (!pictures.has(path)) {
    const img = new Image();
    img.src = asset(path);
    pictures.set(
      path,
      img.decode().then(() => img),
    );
  }
  pictures
    .get(path)
    .then((img) => {
      if (!node.isConnected) return;
      const tile = jar ? j : n % 18,
        cols = jar ? 2 : 6,
        size = img.width / cols,
        c = document.createElement("canvas");
      c.width = c.height = size;
      c.setAttribute("aria-hidden", "true");
      const ctx = c.getContext("2d");
      ctx.drawImage(
        img,
        (tile % cols) * size,
        Math.floor(tile / cols) * size,
        size,
        size,
        0,
        0,
        size,
        size,
      );
      let image = ctx.getImageData(0, 0, size, size),
        d = image.data;
      let seen = new Uint8Array(size * size),
        q = [0];
      for (let t = 0; t < q.length; t++) {
        let u = q[t];
        if (u < 0 || u >= seen.length || seen[u]) continue;
        seen[u] = 1;
        let k = 4 * u,
          m = Math.min(d[k], d[k + 1], d[k + 2]);
        if (m < 212) continue;
        d[k + 3] = Math.max(0, Math.min(255, (249 - m) * 7.5));
        q.push(u + 1, u - 1, u + size, u - size);
      }
      ctx.putImageData(image, 0, 0);
      node.replaceWith(c);
    })
    .catch(() => {});
}
function carousel() {
  let ids = featured.slice(pos).concat(featured.slice(0, pos)).slice(0, 4);
  $("#best").innerHTML = ids
    .map(
      (i) =>
        '<article class="pod">' +
        B(
          "product:" + i,
          '<span class="sway">' + picture(i, true) + "</span>",
          "jarBtn",
          "View " + P[i].title,
        ) +
        '<div class="base"><div>' +
        B("product:" + i, E(P[i].title), "pname") +
        "<strong>" +
        money(price(i)) +
        "</strong></div>" +
        B(
          "add:" + i,
          I("bag"),
          "round orange",
          "Add " + P[i].title + " to cart",
          !P[i].stock,
        ) +
        "</div></article>",
    )
    .join("");
  $("#best")
    .querySelectorAll(".jarBtn")
    .forEach((b, k) => {
      let pic = b.querySelector(".pic");
      if (pic) onShelf(pic, P[ids[k]]);
    });
}
function quotes() {
  let list = data.reviews;
  $("#quotes").innerHTML = Array.from(
    { length: Math.min(list.length, 3) },
    (_, k) => list[(rv + k) % list.length],
  )
    .map(
      (r) =>
        '<article><span class="avatar">' +
        E(r.name[0]) +
        "</span><div><b>" +
        E(r.name) +
        "</b> · " +
        E(r.city) +
        '<div class="stars">' +
        "★".repeat(r.rating) +
        "</div><p>“" +
        E(r.text) +
        "”</p>" +
        (r.sample ? "<small>Sample review</small>" : "") +
        "</div></article>",
    )
    .join("");
}
function render() {
  const nav =
    B("shop", "Shop " + I("down")) +
    B("bundle", "Bundles") +
    B("recipes", "Recipes") +
    B("story", "Our Story");
  $("#page").innerHTML = `
<section class="hero" style="--hero:url(${S.hero || asset("/art/store.webp")})">
<div class="petals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
<header class="wrap">${B("home", brand(), "brand glass")}<nav class="glass">${nav}</nav>
<div class="glass actions">${B("search", I("search"), "", "Search products") + B("track", I("user"), "", "Track order") + B("cart", I("bag") + '<span id="count">' + totalQty() + "</span>", "cart", "Shopping cart") + B("menu", I("menu"), "mobile", "Menu")}</div></header>
<div class="copy"><small>${E(S.eyebrow)}</small><h1>${E(S.headline)}</h1><p>${E(S.tagline)}</p>
<div class="row">${arrow("shop", S.button) + B("about", "<span>" + I("play") + "</span>" + E(S.storyButton), "watch")}</div></div>
</section>
<div id="categories" class="wrap"><div><h2>${E(H.explore)}</h2><p>${E(H.caption)}</p></div>${bowls()}</div>
<section class="featured"><div class="wrap"><div class="bestTitle"><div><h2>${E(H.best)}</h2><p>${E(H.bestText)}</p></div><div class="row">${B("prev", I("prev"), "round", "Previous products") + B("next", I("next"), "round", "Next products")}</div></div><div id="best"></div></div></section>
<section class="bundle wrap" id="bundle"><img alt="Gift box of spices" src="${H.bundleImage || asset("/art/box.webp")}"><div><small>Build your own</small><h2>${E(H.bundleTitle)}</h2><p>${E(H.bundleText)}</p>${arrow("bundle", "Create Your Bundle", "cta red")}</div>
<div class="steps">${["box", "tag", "pot"].map((icon, i) => "<div>" + I(icon) + "<b>" + (i + 1) + "</b>" + ["Choose " + H.bundleMin + " items", "Save " + H.percent + "%", "Enjoy & cook"][i] + "</div>").join(I("next"))}</div></section>
${
  D.showStory
    ? `<section id="story" class="story"><div class="storyPic" style="background-image:url(${H.storyImage || asset("/art/chef.webp")})"></div><div class="storyCopy"><small>Our Story</small><h2>${E(H.story)}</h2><p>${E(H.storyText)}</p>${arrow("about", "Read Our Story")}</div><div class="badges">${[
        ["leaf", "Local favourites", "From karahi to korma"],
        ["truck", "Delivery across Pakistan", "Free from " + money(S.free)],
        ["gift", "Custom bundles", "Mix and match your picks"],
      ]
        .map(
          ([k, a, b]) =>
            "<div>" + I(k) + "<div><b>" + a + "</b>" + b + "</div></div>",
        )
        .join("")}</div></section>`
    : ""
}
${D.showReviews ? `<section class="reviews wrap"><h2>${E(H.reviewsTitle)}</h2>${B("rprev", I("prev"), "round", "Previous reviews")}<div id="quotes"></div>${B("rnext", I("next"), "round", "Next reviews")}</section>` : ""}
${D.showNewsletter ? `<section class="signup"><div class="wrap">${I("mail")}<h2>${E(H.signup)}</h2><form id="signup"><input name="email" type="email" aria-label="Email for newsletter" placeholder="Enter your email" required maxlength="175"><button class="cta">Subscribe</button></form></div></section>` : ""}
<footer class="wrap"><div>${B("home", brand(), "brand")}<p>${E(H.footer)}</p></div><div><b>Shop</b>${B("shop", "All Spices") + B("bundle", "Bundles") + B("bests", "Bestsellers")}</div><div><b>Help</b>${B("track", "Track Order") + B("shipping", "Shipping & Returns") + B("contact", "Contact Us")}</div><div><b>Explore</b>${B("recipes", "Recipes") + B("about", "Our Story")}${demo ? "Offline demo" : '<a href="/admin">Store Admin</a>'}</div></footer><div class="copyright">© ${new Date().getFullYear()} ${E(S.name)} · Pakistan</div>`;
  carousel();
  if (D.showReviews) quotes();
  if (demo && $("#signup"))
    $("#signup").innerHTML = "<p>Newsletter preview · Offline demo</p>";
}
function setup(x) {
  version = x.version;
  data = x.data;
  ({ products: P, categories: C, shop: S, home: H, design: D } = data);
  all = P.map((p, i) => i).filter((i) => P[i].available);
  featured = sku(H.featured);
  if (!featured.length) featured = all.slice(0, 8);
  document.title = S.name + " Pakistan | Spices & masalas";
  for (let k of ["orange", "berry", "ink", "cream"])
    document.documentElement.style.setProperty("--" + k, D[k]);
  document.body.classList.toggle("still", !D.motion);
  cart = Object.fromEntries(
    Object.entries(cart).filter(
      ([k, n]) => P[k]?.available && Number.isInteger(n) && n > 0 && n <= 99,
    ),
  );
  render();
}
api("content")
  .then(setup)
  .catch(
    () =>
      ($("#page").innerHTML =
        '<p class="loading">The store could not load. <a href="/">Try again</a></p>'),
  );
function show(view, title, html, cls = "", back = "") {
  stop();
  stop = () => {};
  mode = view;
  modal.className = cls;
  modal.innerHTML =
    "<header>" +
    (back ? B(back, I("prev"), "round", "Back") : "") +
    '<h2 id="heading">' +
    E(title) +
    "</h2>" +
    B("close", I("close"), "round", "Close") +
    '</header><div class="inside">' +
    html +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => {
  stop();
  mode = "home";
};
function close() {
  modal.close();
}
function option(v, label, selected) {
  return (
    '<option value="' +
    v +
    '" ' +
    (selected === v ? "selected" : "") +
    ">" +
    E(label) +
    "</option>"
  );
}
function catalog(isBox = false, reset = false) {
  if (reset) {
    term = "";
    sort = "top";
  }
  show(
    isBox ? "bundle" : "shop",
    isBox ? "Build a Spice Bundle" : "Shop All",
    `
${isBox ? "<p>Choose " + H.bundleMin + " different products to save " + H.percent + "%. The discount applies automatically in your cart.</p>" : ""}
<div class="filter"><label>${I("search")}<input type="search" id="find" placeholder="Search by name or اردو" aria-label="Search spices" value="${E(term)}"></label><select aria-label="Category" id="group">${option(-1, "All categories", group) + C.map((c, i) => option(i, c.title, group)).join("")}</select><select id="sort" aria-label="Sort by">${option("top", "Featured", sort) + option("asc", "Price · low to high", sort) + option("desc", "Price · high to low", sort) + option("abc", "Name · A to Z", sort)}</select></div><div id="found" aria-live="polite"></div><div id="grid"></div><div id="tray"></div>`,
    "wide",
  );
  $("#find").oninput = (e) => {
    term = e.target.value;
    results();
  };
  $("#group").onchange = (e) => {
    group = Number(e.target.value);
    results();
  };
  $("#sort").onchange = (e) => {
    sort = e.target.value;
    results();
  };
  results();
}
const action = (i) => {
  let added = mode === "bundle" && bundle.includes(i);
  return B(
    (mode === "bundle" ? "pick:" : "add:") + i,
    P[i].stock
      ? mode === "bundle"
        ? added
          ? "✓ Selected"
          : "+ Select"
        : I("bag")
      : "Sold out",
    added
      ? "pill selected"
      : mode === "bundle" || !P[i].stock
        ? "pill"
        : "orange round",
    (added ? "Remove " : "Add ") + P[i].title,
    !P[i].stock,
  );
};
function card(i) {
  let p = P[i];
  return (
    '<article class="card">' +
    B(
      "product:" + i,
      picture(i) +
        "<b>" +
        E(p.title) +
        "</b><span>" +
        E(p.local) +
        " · " +
        p.weight +
        " g</span>",
      "item",
    ) +
    '<div class="between"><strong>' +
    money(price(i)) +
    "</strong>" +
    action(i) +
    "</div></article>"
  );
}
function results() {
  let q = term.toLowerCase().trim().split(/\s+/),
    list = [...new Set([...featured, ...all])].filter((i) => {
      let p = P[i];
      return (
        (group < 0 || p.group === C[group].title) &&
        q.every((x) =>
          [p.title, p.local, p.urdu, p.group]
            .join(" ")
            .toLowerCase()
            .includes(x),
        )
      );
    });
  if (sort !== "top")
    list.sort((a, b) =>
      sort === "abc"
        ? P[a].title.localeCompare(P[b].title)
        : (price(a) - price(b)) * (sort === "asc" ? 1 : -1),
    );
  $("#found").textContent = list.length + " products";
  $("#grid").innerHTML = list.length
    ? list.map(card).join("")
    : "<p>No matches. Try a different name or category.</p>";
  tray();
}
function tray() {
  let box = mode === "bundle";
  let sum = bundle.reduce((v, i) => v + price(i), 0),
    n = box ? bundle.length : totalQty();
  $("#tray").innerHTML = box
    ? "<div><b>" +
      n +
      " selected · " +
      money(
        n >= H.bundleMin ? sum - Math.round((sum * H.percent) / 100) : sum,
      ) +
      "</b><p>" +
      (n >= H.bundleMin
        ? H.percent + "% off"
        : H.bundleMin - n + " more for " + H.percent + "% off") +
      "</p></div>" +
      B("make", "Add bundle", "cta", "", n < H.bundleMin)
    : "<b>" + n + " in cart</b>" + B("cart", "View cart " + I("bag"), "cta");
}
function product(i) {
  let p = P[i];
  if (mode !== "product") previous = mode;
  show(
    "product",
    p.title,
    `<div class="detail"><div class="preview"><div id="viewer">${picture(i, true)}</div>${B("rotate:" + i, I("box") + " View in 3D", "pill")}</div><div><small>${E(p.group)}</small><h3>${E(p.local)} <span lang="ur" dir="rtl">${E(p.urdu)}</span></h3><p class="price">${money(price(i))} ${p.sale ? "<del>" + money(p.price) + "</del>" : ""} · ${p.weight} g</p><p>${E(p.details)}</p><p class="note">${E(S.storage)}</p><div class="row">${B("put:" + i, p.stock ? "Add to Cart" : "Sold out", "cta", "", !p.stock)}${previous === "bundle" ? B("pick:" + i, bundle.includes(i) ? "Unselect" : "Select for bundle", "pill") : ""}</div></div></div>`,
    "detailwin",
    previous === "home" ? "" : "return",
  );
}
async function rotate(i, button) {
  let host = $("#viewer");
  if (button.dataset.on) {
    stop();
    host.innerHTML = picture(i, true);
    button.innerHTML = I("box") + " View in 3D";
    delete button.dataset.on;
    return;
  }
  button.disabled = true;
  button.textContent = "Loading 3D…";
  try {
    const jar = await import(asset("/jar.js"));
    if (!host.isConnected) return;
    let end = await jar.mount(host, P[i], S.name, D);
    if (!host.isConnected || !modal.open) {
      end();
      return;
    }
    stop = end;
    button.dataset.on = "1";
    button.textContent = "Show photo";
  } catch {
    host.innerHTML = picture(i, true);
    button.textContent = "Retry 3D";
    notice("3D could not load. Try a browser with WebGL.");
  } finally {
    button.disabled = false;
  }
}
function update() {
  save("cart", cart);
  $("#count").textContent = totalQty();
  if ($("#tray")) tray();
}
function add(i) {
  if ((cart[i] || 0) >= Math.min(P[i].stock, 99)) {
    notice("No more units available");
    return false;
  }
  cart[i] = (cart[i] || 0) + 1;
  update();
  return true;
}
function field(k, label, type = "text", value = "") {
  return (
    "<label>" +
    E(label) +
    '<input name="' +
    k +
    '" type="' +
    type +
    '" required maxlength="200" value="' +
    E(value) +
    '"></label>'
  );
}
function bag(pay = false) {
  const entries = Object.entries(cart);
  if (!entries.length)
    return show(
      "cart",
      "Your Cart",
      '<div class="empty">' +
        I("bag") +
        "<h3>Your cart is empty</h3>" +
        arrow("shop", "Explore spices") +
        "</div>",
    );
  let subtotal = entries.reduce((s, [i, n]) => s + price(i) * n, 0),
    shipping = subtotal >= S.free ? 0 : S.fee,
    saving =
      entries.length >= H.bundleMin
        ? Math.round((subtotal * H.percent) / 100)
        : 0,
    total = subtotal + shipping - saving;
  let lines = entries
    .map(
      ([i, n]) =>
        '<div class="line">' +
        picture(+i) +
        "<div><b>" +
        E(P[i].title) +
        "</b><br>" +
        P[i].weight +
        " g × " +
        n +
        "<strong>" +
        money(price(i) * n) +
        "</strong></div>" +
        (pay
          ? ""
          : '<div class="qty">' +
            B("minus:" + i, "−", "", "Subtract one") +
            n +
            B("plus:" + i, "+", "", "Add one") +
            B("del:" + i, I("close"), "", "Remove item") +
            "</div>") +
        "</div>",
    )
    .join("");
  let sum =
    '<div class="totals"><div>Subtotal<b>' +
    money(subtotal) +
    "</b></div>" +
    (saving ? "<div>Bundle savings<b>− " + money(saving) + "</b></div>" : "") +
    "<div>Delivery<b>" +
    (shipping ? money(shipping) : "Free") +
    "</b></div><div>Total<b>" +
    money(total) +
    "</b></div></div>";
  show(
    pay ? "checkout" : "cart",
    pay ? "Delivery details" : "Your Cart",
    lines +
      sum +
      (pay
        ? `<form id="order">${field("name", "Full name") + field("phone", "Pakistani phone number", "tel") + field("email", "Email for order tracking", "email") + field("city", "City") + field("address", "Street address and area")}<p class="note">${E(S.shipping)}</p><p role="alert"></p><button class="cta">Place order · ${money(total)}</button></form>`
        : `<div class="row">${B("shop", "Keep shopping", "pill") + B("checkout", S.acceptOrders ? "Checkout" : "Ordering paused", "cta", "", !S.acceptOrders)}</div><p class="note">Free delivery in Pakistan from ${money(S.free)}. Pay cash on delivery.</p>`),
    "",
    pay ? "cart" : "",
  );
  if (pay && demo) {
    const form = $("#order");
    form.innerHTML =
      '<p class="note">Client demo · Cash on delivery<br>No personal details or payments are collected.</p>' +
      B("confirmDemo", "Simulate order · " + money(total), "cta");
    return;
  }
  if (pay)
    $("#order").onsubmit = async (e) => {
      e.preventDefault();
      if (ordering) return;
      ordering = true;
      let form = e.target,
        b = form.querySelector("button");
      b.disabled = true;
      try {
        let payload = {
            ...Object.fromEntries(new FormData(form)),
            cart: { ...cart },
            version,
            total,
          },
          r = await api("orders", payload);
        version = r.version;
        save("last", r.id);
        for (let [i, n] of entries) P[i].stock -= n;
        cart = {};
        update();
        show(
          "done",
          "Order received",
          "<h3>" +
            E(r.id) +
            "</h3><p>Keep this number and your email to track the order. Pay " +
            money(r.total) +
            " on delivery.</p>" +
            B("track", "Track Order", "cta"),
        );
      } catch (err) {
        form.querySelector("[role=alert]").textContent = err.message;
      } finally {
        ordering = false;
        b.disabled = false;
      }
    };
}
function track() {
  if (demo)
    return show(
      "track",
      "Demo order",
      "<h3>SN-DEMO · Packing</h3><p>This is a sample order. The live store lets customers check an order using their order number and email address.</p>",
    );
  show(
    "track",
    "Track Order",
    '<form id="track">' +
      field("id", "Order number", "text", get("last", "")) +
      field("email", "Email used at checkout", "email") +
      '<button class="cta">Check status</button></form><div aria-live="polite" id="progress"></div>',
  );
  $("#track").onsubmit = async (e) => {
    e.preventDefault();
    let out = $("#progress");
    try {
      let r = await api("track", Object.fromEntries(new FormData(e.target)));
      out.innerHTML =
        "<h3>" +
        E(r.status) +
        "</h3>" +
        r.lines
          .map((i) => "<p>" + i.qty + " × " + E(i.title) + "</p>")
          .join("") +
        "<b>Total · " +
        money(r.total) +
        "</b>";
    } catch (e) {
      out.textContent = e.message;
    }
  };
}
function recipes() {
  show(
    "recipes",
    "Cook with " + S.name,
    data.recipes
      .map((r, i) =>
        B(
          "recipe:" + i,
          picture(sku(r.products)[0] ?? 0) +
            "<span>" +
            E(r.title) +
            "<br><em>" +
            E(r.time) +
            " · Serves " +
            r.serves +
            "</em></span>" +
            I("next"),
          "line recipe",
        ),
      )
      .join(""),
  );
}
let recipeIndex = 0;
function recipe(i) {
  let r = data.recipes[i];
  recipeIndex = i;
  show(
    "recipe",
    r.title,
    "<b>" +
      E(r.time) +
      " · Serves " +
      r.serves +
      "</b><p>" +
      E(r.ingredients) +
      "</p><ol>" +
      r.steps
        .split("\n")
        .map((step) => "<li>" + E(step) + "</li>")
        .join("") +
      '</ol><h3>Shop this recipe</h3><div class="picks">' +
      sku(r.products).map(card).join("") +
      "</div>",
    "",
    "recipes",
  );
}
function about() {
  show(
    "about",
    H.story,
    '<img class="chef" src="' +
      (H.storyImage || asset("/art/chef.webp")) +
      '" alt="SpiceNest kitchen"><p>' +
      E(H.storyText) +
      "</p><p>" +
      E(H.about) +
      "</p>" +
      arrow("recipes", "Explore Recipes"),
  );
}
document.addEventListener("click", async (e) => {
  let b = e.target.closest("[data-act]");
  if (!b || ordering) return;
  let [k, v] = b.dataset.act.split(":"),
    i = Number(v);
  switch (k) {
    case "close":
      close();
      break;
    case "home":
      close();
      scrollTo({ top: 0 });
      break;
    case "menu":
      show(
        "menu",
        S.name,
        '<div class="menu">' +
          [
            ["shop", "Shop all"],
            ["bundle", "Bundles"],
            ["recipes", "Recipes"],
            ["about", "Our story"],
            ["track", "Track Order"],
          ]
            .map((a) => B(...a))
            .join("") +
          "</div>",
      );
      break;
    case "search":
      group = -1;
      catalog(false, true);
      $("#find").focus();
      break;
    case "shop":
    case "cat":
    case "bundle":
      group = k === "cat" ? i : -1;
      catalog(k === "bundle", true);
      break;
    case "story":
      if ($("#story"))
        $("#story").scrollIntoView({ behavior: "smooth", block: "center" });
      else about();
      break;
    case "about":
      about();
      break;
    case "bests":
      $(".featured").scrollIntoView({ behavior: "smooth" });
      break;
    case "next":
    case "prev":
      pos = (pos + (k === "next" ? 1 : -1) + featured.length) % featured.length;
      carousel();
      break;
    case "rprev":
    case "rnext":
      rv =
        (rv + (k === "rnext" ? 1 : -1) + data.reviews.length) %
        data.reviews.length;
      quotes();
      break;
    case "product":
      product(i);
      break;
    case "rotate":
      rotate(i, b);
      break;
    case "return":
      if (previous === "recipe") recipe(recipeIndex);
      else catalog(previous === "bundle");
      break;
    case "pick":
      bundle = bundle.includes(i)
        ? bundle.filter((n) => n !== i)
        : [...bundle, i];
      if (mode === "product") catalog(true);
      else {
        b.outerHTML = action(i);
        tray();
      }
      break;
    case "make":
      if (bundle.some((n) => cart[n] >= Math.min(99, P[n].stock)))
        return notice("Check quantities in your cart first");
      bundle.forEach(add);
      bundle = [];
      bag();
      break;
    case "put":
      if (add(i)) bag();
      break;
    case "add":
      if (add(i)) notice(P[i].title + " added to cart");
      break;
    case "cart":
      bag();
      break;
    case "minus":
    case "del":
      if (k === "del" || --cart[i] < 1) delete cart[i];
      update();
      bag();
      break;
    case "plus":
      add(i);
      bag();
      break;
    case "checkout":
      bag(true);
      break;
    case "confirmDemo":
      if (demo) {
        cart = {};
        update();
        show(
          "done",
          "Demo complete",
          "<h3>SN-DEMO</h3><p>No order was sent.</p>" +
            B("track", "Track Order", "cta"),
        );
      }
      break;
    case "track":
      track();
      break;
    case "recipes":
      recipes();
      break;
    case "recipe":
      recipe(i);
      break;
    case "contact":
      show(
        k,
        "Contact Us",
        "<p>" + E(S.contact) + "</p>" + B("track", "Track Order", "cta"),
      );
      break;
    case "shipping":
      show(
        k,
        "Shipping & Returns",
        "<p>" +
          E(S.shipping) +
          "</p><p>Delivery costs " +
          money(S.fee) +
          " and is free from " +
          money(S.free) +
          ".</p><h3>Returns</h3><p>" +
          E(S.returns) +
          "</p>",
      );
      break;
  }
});
modal.addEventListener("cancel", (e) => {
  if (ordering) e.preventDefault();
});
modal.addEventListener("click", (e) => {
  if (e.target === modal && !ordering) {
    let r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
});
document.addEventListener("submit", async (e) => {
  let f = e.target;
  if (f.id !== "signup") return;
  e.preventDefault();
  try {
    await api("subscribe", { email: f.email.value });
    f.textContent = "Thank you for joining " + S.name + "!";
  } catch (err) {
    notice(err.message);
  }
});
