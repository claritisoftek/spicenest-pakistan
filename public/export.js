// SPDX-License-Identifier: GPL-3.0-or-later
(async () => {
  const $ = (id) => document.getElementById(id),
    note = (s) => ($("note").textContent = s);
  function save(blob, filename) {
    let a = document.createElement("a");
    a.download = filename;
    a.href = URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 45000);
  }
  async function get(path) {
    let response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw Error("Unable to fetch " + path);
    return response;
  }
  function start(data, files) {
    let urls = Object.create(null);
    for (const [path, [type, base64]] of Object.entries(files)) {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      urls[path] = URL.createObjectURL(new Blob([bytes], { type }));
      if (path === "/style.css") urls.css = new TextDecoder().decode(bytes);
    }
    window.spiceAsset = (p) => urls[p] || p;
    window.spiceSnapshot = JSON.parse(JSON.stringify(data), (k, v) =>
      typeof v === "string" && v.startsWith("/api/media/")
        ? window.spiceAsset(v)
        : v,
    );
    const css = document.createElement("style");
    css.textContent = urls.css
      .replace(/url\((\/[^)]+)\)/g, (_, p) => "url(" + urls[p] + ")")
      .replaceAll("/art/box.webp", urls["/art/box.webp"]);
    document.head.append(css);
    let script = document.createElement("script");
    script.type = "module";
    script.src = urls["/shop.js"];
    document.body.append(script);
  }
  async function pack() {
    $("file").disabled = true;
    try {
      const data = await (await get("/api/content")).json(),
        files = {},
        paths = new Set([
          "/mark.svg",
          "/style.css",
          "/shop.js",
          "/jar.js",
          "/nunito.woff2",
          "/dm.woff2",
          "/three-license.txt",
          "/nunito-license.txt",
          "/dm-license.txt",
          ...[
            "store",
            "chef",
            "box",
            "jars",
            "categories",
            "g0",
            "g1",
            "g2",
            "g3",
            "g4",
            "g5",
          ].map((n) => "/art/" + n + ".webp"),
          ...(JSON.stringify(data).match(/\/api\/media\/[a-f0-9]{32}/g) || []),
        ]);
      let tasks = Array.from(paths),
        count = 0;
      note("Preparing photos and 3D models…");
      async function next() {
        while (tasks.length) {
          let p = tasks.shift(),
            b = await (await get(p)).blob(),
            type = p.endsWith(".js")
              ? "text/javascript"
              : p.endsWith(".woff2")
                ? "font/woff2"
                : p.endsWith(".webp")
                  ? "image/webp"
                  : p.endsWith(".svg")
                    ? "image/svg+xml"
                    : b.type;
          let text = await new Promise((resolve, reject) => {
            let rd = new FileReader();
            rd.onload = () => resolve(rd.result.split(",")[1]);
            rd.onerror = reject;
            rd.readAsDataURL(b);
          });
          files[p] = [type, text];
          note(
            "Preparing demo · " +
              Math.round((++count * 100) / paths.size) +
              "%",
          );
        }
      }
      await Promise.all([next(), next(), next(), next()]);
      const payload = JSON.stringify([data, files]).replaceAll("<", "\\u003c");
      const html =
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SpiceNest · Offline demo</title></head><body><main id="page"></main><dialog id="modal" aria-labelledby="heading"></dialog><div id="toast" role="status"></div><script>(' +
        start.toString() +
        ")(..." +
        payload +
        ")</script></body></html>";
      save(
        new Blob([html], { type: "text/html;charset=utf-8" }),
        "SpiceNest-Demo.html",
      );
      note(
        "Your demo is ready. Open SpiceNest-Demo.html in a browser to present it.",
      );
    } catch (e) {
      note("Download interrupted. Refresh the page and try again.");
    } finally {
      $("file").disabled = false;
    }
  }
  try {
    const data = (await (await get("/api/content")).json()).data,
      rows = data.products.filter((p) => p.available);
    $("count").textContent = data.shop.name + " · " + rows.length + " products";
    $("file").disabled = $("sheet").disabled = false;
    note("");
    $("file").onclick = pack;
    $("sheet").onclick = () => {
      const cells = [
        ["Product", "Roman Urdu", "Urdu", "Category", "Grams", "Price (PKR)"],
        ...rows.map((p) => [
          p.title,
          p.local,
          p.urdu,
          p.group,
          p.weight,
          Math.round((p.price * (100 - p.sale)) / 100),
        ]),
      ];
      const q = (v) =>
        '"' +
        String(v)
          .replace(/^(?=\s*[=+@-])/, "'")
          .replaceAll('"', '""') +
        '"';
      save(
        new Blob(
          ["\ufeff", cells.map((r) => r.map(q).join(",")).join("\r\n")],
          { type: "text/csv;charset=utf-8" },
        ),
        "SpiceNest-Price-List.csv",
      );
      note(
        "The price list includes all visible products and current discounts.",
      );
    };
  } catch (e) {
    note("The catalog could not be reached. Refresh and try again.");
  }
})();
