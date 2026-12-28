import fs from "node:fs";

fs.mkdirSync("public/real", { recursive: true });

async function fetchPage(u) {
  const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } });
  return r.text();
}

function extractProducts(html) {
  const out = [];
  const prods = [...html.matchAll(/<li[^>]*class="[^"]*product[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)];
  for (const m of prods) {
    const chunk = m[1];
    const title = (chunk.match(/woocommerce-loop-product__title[^>]*>([\s\S]*?)<\/h2>/i) || [])[1]
      ?.replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .trim();
    if (!title) continue;
    // Extract highest-res real URL from srcset / data-lazy-src / src (ignore data:image SVG placeholders)
    const urls = [...chunk.matchAll(/(?:https?:)?\/\/surprisecoffee\.in\/wp-content\/uploads\/[^"'\s,>]+\.(?:png|jpe?g|webp)/gi)].map(
      (x) => (x[0].startsWith("//") ? "https:" + x[0] : x[0])
    );
    const full = urls.find((u) => !/-\d+x\d+\.(png|jpe?g|webp)$/i.test(u)) || urls[0] || null;
    out.push({ title, url: full, sampleUrls: [...new Set(urls)].slice(0, 4) });
  }
  return out;
}

const p1 = await fetchPage("https://surprisecoffee.in/shop/");
const p2 = await fetchPage("https://surprisecoffee.in/shop/page/2/");

// Find all logo-related URLs in p1 (header S mark + SURPRISE Coffee)
const allHeaderLogos = [
  ...p1.matchAll(/(?:https?:)?\/\/surprisecoffee\.in\/wp-content\/uploads\/[^"'\s,>]*logo[^"'\s,>]*\.(?:png|jpe?g|webp|svg)/gi),
].map((m) => (m[0].startsWith("//") ? "https:" + m[0] : m[0]));
console.log("ALL_LOGO_URLS", JSON.stringify([...new Set(allHeaderLogos)]));

const all = [...extractProducts(p1), ...extractProducts(p2)];
for (const item of all) {
  console.log("ITEM", JSON.stringify(item));
}

// Download the 6 combo photos + logo
const combos = [
  { match: "200 gms X 2", file: "combo-200x2.png", exclude: "+" },
  { match: "200 gms X 5", file: "combo-200x5.png" },
  { match: "200gms X 2+", file: "combo-200x2-500.png" },
  { match: "500 gms X 2", file: "combo-500x2.png" },
  { match: "200 gms + Surprise Ultimate", file: "combo-200-ultimate.png" },
  { match: "500 gms + Surprise Ultimate", file: "combo-500-ultimate.png" },
];

for (const c of combos) {
  const found = all.find(
    (x) =>
      x.title.toLowerCase().includes(c.match.toLowerCase()) &&
      (!c.exclude || !x.title.includes(c.exclude))
  );
  if (!found || !found.url) {
    console.log("COMBO_NOT_FOUND", c.file);
    continue;
  }
  const r = await fetch(found.url);
  if (!r.ok) {
    console.log("COMBO_FAIL", c.file, r.status, found.url);
    continue;
  }
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync("public/real/" + c.file, buf);
  console.log("COMBO_OK", c.file, buf.length, found.url);
}

// Download logo.png (pick highest-res matching header logo)
const logoUrl =
  [...new Set(allHeaderLogos)].find((u) => !/-\d+x\d+\./.test(u) && !u.includes("favicon")) ||
  [...new Set(allHeaderLogos)][0];
if (logoUrl) {
  const r = await fetch(logoUrl);
  if (r.ok) {
    const buf = Buffer.from(await r.arrayBuffer());
    fs.writeFileSync("public/real/logo.png", buf);
    console.log("LOGO_OK", logoUrl, buf.length);
  }
}
