// SPDX-License-Identifier: GPL-3.0-or-later
// Build a standalone visitor demo. No hosting credentials or database are used.
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  readdirSync,
  cpSync,
} from "node:fs";

const out = "dist/pages/";
mkdirSync(out, { recursive: true });
const demoFiles = /^(admin|manager|export)\.(css|js|html)$/;
function relative(text) {
  return text.replace(
    /(["'`(])\/(?=(?:art\/|[\w.-]+\.(?:js|woff2|svg|css)\b))/g,
    "$1./",
  );
}
function replace(text, target, replacement) {
  if (!text.includes(target)) throw Error("Update Pages build for " + target);
  return text.replace(target, replacement);
}
const json = read("seed.sql", "utf8")
  .split("SELECT 1,1,'")[1]
  .split("' WHERE NOT EXISTS")[0]
  .replaceAll("''", "'");
const data = JSON.parse(json);
for (const file of readdirSync("public")) {
  if (demoFiles.test(file)) continue;
  if (!/\.(html|css|js)$/.test(file) || file === "jar.js") {
    cpSync("public/" + file, out + file, { recursive: true });
    continue;
  }
  let text = relative(read("public/" + file, "utf8"));
  if (file === "index.html") {
    text = text.replace(
      "<head>",
      `<head>
<meta http-equiv="Content-Security-Policy" content="connect-src 'self'; form-action 'none'; base-uri 'self'">
<meta name="robots" content="noindex">
<script src="./demo.js"></script>`,
    );
  }
  text = text.replace(
    /href="\/admin">[^<]+<\/a>/g,
    'href="./admin/">Admin preview</a>',
  );
  if (file === "shop.js") {
    text = replace(text, 'demo ? "Offline demo" : ', "").replaceAll(
      "Offline demo",
      "Client demo",
    );
  }
  write(out + file, text);
}
write(out + ".nojekyll", "");
cpSync("LICENSE", out + "LICENSE");
mkdirSync(out + "admin/", { recursive: true });
cpSync("docs/admin.jpg", out + "admin/preview.jpg");
const title = read("package.json", "utf8");
const name = JSON.parse(title).name;
write(
  out + "admin/index.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Admin preview · ${name}</title><style>body{background:#f7f7f7;color:#202636;margin:0;font:16px/1.5 system-ui}main{max-width:1320px;margin:auto;padding:24px}header{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}h1{font-size:26px;margin:0}a{color:inherit}img{width:100%;border:1px solid #0001;border-radius:15px;box-shadow:0 6px 28px #17234515}</style></head><body><main><header><h1>Admin preview</h1><a href="../">← Back to the demo</a></header><p>This screenshot shows the manager with sample content. Editing is available in the full application.</p><img src="preview.jpg" alt="Manager interface with example settings"></main></body></html>`,
);
write(
  out + "demo.js",
  "window.spiceSnapshot=" +
    relative(JSON.stringify({ version: 1, data })) +
    ';\nwindow.spiceAsset=path=>path.startsWith("/")?"."+path:path;\n',
);
