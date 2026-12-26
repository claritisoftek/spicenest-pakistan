// SPDX-License-Identifier: GPL-3.0-or-later
export const access = "admin";
export const methods = ["GET"];
export default async function (req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SpiceNest · Client presentation</title>
<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css">
<style>body{background:#ffefdd}.land{width:100%;height:clamp(176px,27vw,360px);background:url(/art/store.webp) center 55%/cover}.sheet{max-width:760px;background:var(--soft);padding:clamp(24px,5vw,50px);border-radius:32px;margin:-55px auto 3rem;box-shadow:var(--shadow)}main{padding-inline:3vw}.sheet p{margin:1em 0}.sheet a{color:#a03a04;text-decoration:underline}.sheet h1{margin:.25em 0 .5em}.sheet .row{flex-wrap:wrap}#note{font-weight:750;color:#8c2d18}</style></head>
<body><div class="land"></div><main><div class="sheet">
<small id="count">SpiceNest Pakistan</small><h1>Client presentation</h1>
<p>Download a copy of your saved store, including product photos, interactive 3D jars and recipes. Send the HTML file to your client or open it in a browser without an internet connection.</p>
<p>The demo shows sample checkout and tracking. It can’t place orders, collect email addresses or open the admin panel.</p>
<div class="row"><button id="file" class="cta" disabled>Download offline demo</button><button id="sheet" class="pill" disabled>Product list · CSV</button></div>
<p id="note" role="status">Reading the latest catalog…</p>
<a href="/admin">Store manager</a> &nbsp; · &nbsp; <a href="/">View live store</a>
</div></main><script src="/export.js" defer></script></body></html>`);
}
