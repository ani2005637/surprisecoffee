import fs from "node:fs";

fs.mkdirSync("public/real", { recursive: true });

// 1. Download the 4 explicitly listed blend pack photos
const blends = [
  ["flame-n.png", "https://surprisecoffee.in/wp-content/uploads/2023/04/flame-n.png"],
  ["red-n.png", "https://surprisecoffee.in/wp-content/uploads/2023/04/red-n.png"],
  ["greater-n.png", "https://surprisecoffee.in/wp-content/uploads/2023/04/greater-n.png"],
  ["olive-n.png", "https://surprisecoffee.in/wp-content/uploads/2023/04/olive-n.png"],
];
for (const [name, u] of blends) {
  const r = await fetch(u);
  if (!r.ok) {
    console.log("BLEND_FAIL", name, r.status);
    continue;
  }
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync("public/real/" + name, buf);
  console.log("BLEND_OK", name, buf.length);
}

// 2. Inspect shop page safely for ONLY logo URL, product titles, prices, and image URLs
const res = await fetch("https://surprisecoffee.in/shop/", {
  headers: { "User-Agent": "Mozilla/5.0" },
});
const html = await res.text();
console.log("SHOP_STATUS", res.status);

const logos = [...html.matchAll(/<img[^>]+src="([^"]*logo[^"]*)"[^>]*>/gi)]
  .map((m) => m[1])
  .filter((u) => u.includes("surprisecoffee.in/wp-content/uploads/"));
console.log("LOGO_URLS", JSON.stringify([...new Set(logos)]));

// Also check all header img URLs if logo filename didn't contain 'logo'
const headerMatch = html.match(/<header[\s\S]*?<\/header>/i);
if (headerMatch) {
  const hImgs = [...headerMatch[0].matchAll(/<img[^>]+src="([^"]+)"[^>]*>/gi)]
    .map((m) => m[1])
    .filter((u) => u.includes("surprisecoffee.in/wp-content/uploads/"));
  console.log("HEADER_IMGS", JSON.stringify([...new Set(hImgs)]));
}

const prods = [...html.matchAll(/<li[^>]*class="[^"]*product[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)];
console.log("PRODUCT_COUNT", prods.length);
for (const m of prods) {
  const chunk = m[1];
  const title = (chunk.match(/woocommerce-loop-product__title[^>]*>([\s\S]*?)<\/h2>/i) || [])[1]
    ?.replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#215;/g, "×")
    .replace(/&#8211;/g, "-")
    .trim();
  const img = (chunk.match(/<img[^>]+(?:data-src|src)="([^"]+)"/i) || [])[1];
  const srcset = (chunk.match(/srcset="([^"]+)"/i) || [])[1];
  const prices = [...chunk.matchAll(/woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/gi)].map((x) =>
    x[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&#8377;/g, "₹")
      .trim()
  );
  const delMatch = chunk.match(/<del[\s\S]*?woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/i);
  const insMatch = chunk.match(/<ins[\s\S]*?woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/i);
  const cleanPrice = (mm) =>
    mm
      ? mm[1]
          .replace(/<[^>]+>/g, "")
          .replace(/&#8377;/g, "₹")
          .trim()
      : null;
  if (title) {
    console.log(
      "PROD",
      JSON.stringify({
        title,
        img,
        hasSrcset: Boolean(srcset),
        oldPrice: cleanPrice(delMatch),
        newPrice: cleanPrice(insMatch),
        prices,
      })
    );
  }
}

// Check if pagination exists on /shop/
const hasPage2 = /\/shop\/page\/2\//i.test(html);
console.log("HAS_PAGE_2", hasPage2);
if (hasPage2) {
  const res2 = await fetch("https://surprisecoffee.in/shop/page/2/", {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const html2 = await res2.text();
  const prods2 = [...html2.matchAll(/<li[^>]*class="[^"]*product[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)];
  console.log("PAGE2_PRODUCT_COUNT", prods2.length);
  for (const m of prods2) {
    const chunk = m[1];
    const title = (chunk.match(/woocommerce-loop-product__title[^>]*>([\s\S]*?)<\/h2>/i) || [])[1]
      ?.replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&#215;/g, "×")
      .trim();
    const img = (chunk.match(/<img[^>]+(?:data-src|src)="([^"]+)"/i) || [])[1];
    const delMatch = chunk.match(/<del[\s\S]*?woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/i);
    const insMatch = chunk.match(/<ins[\s\S]*?woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/i);
    const prices = [...chunk.matchAll(/woocommerce-Price-amount[^>]*>([\s\S]*?)<\/bdi>/gi)].map((x) =>
      x[1]
        .replace(/<[^>]+>/g, "")
        .replace(/&#8377;/g, "₹")
        .trim()
    );
    const cleanPrice = (mm) =>
      mm
        ? mm[1]
            .replace(/<[^>]+>/g, "")
            .replace(/&#8377;/g, "₹")
            .trim()
        : null;
    if (title) {
      console.log(
        "PROD2",
        JSON.stringify({
          title,
          img,
          oldPrice: cleanPrice(delMatch),
          newPrice: cleanPrice(insMatch),
          prices,
        })
      );
    }
  }
}
