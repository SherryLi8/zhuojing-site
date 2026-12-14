import { createHash } from "node:crypto";
import { readdir, mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const { trails, portraits, covers } = JSON.parse(await readFile("app/lib/home-images.json", "utf8"));
const small = new Set([...trails, ...portraits].map(decodeURIComponent));
const large = new Set(covers.map(decodeURIComponent));
const index = {};
const output = "public/portfolio-images";
await mkdir(output, { recursive: true });
sharp.concurrency(2);

// Record the original proportions so offscreen galleries keep their place while loading.
async function visit(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      await visit(file);
      continue;
    }
    if (!/\.(png|jpe?g|webp)$/i.test(entry.name)) continue;
    const url = file.slice("public".length).normalize("NFC");
    try {
      // The two high-resolution exhibition strips exceed typical photo dimensions.
      const strip = url.startsWith("/Images/The Moon Going Through My Body/Body Speak - long");
      const options = strip ? { limitInputPixels: 650_000_000 } : {};
      const { width, height, orientation } = await sharp(file, options).metadata();
      const rotated = orientation >= 5 && orientation <= 8;
      const dimensions = rotated ? [height, width] : [width, height];
      const record = { width: dimensions[0], height: dimensions[1] };
      index[url] = record;
      if (!small.has(url) && !large.has(url) && !strip) continue;
      const widths = new Set();
      if (small.has(url)) widths.add(384);
      if (strip) {
        for (const width of [640, 1280, 1920]) widths.add(Math.min(width, record.width));
      }
      if (large.has(url)) {
        for (const width of [800, 1280, 1920, 2400]) widths.add(Math.min(width, record.width));
      }
      record.files = {};
      for (const width of widths) {
        const resized = sharp(file, { ...options, failOn: "error" }).rotate()
          .resize({ width, withoutEnlargement: true });
        const buffer = strip
          ? await resized.jpeg({ quality: 87, progressive: true }).toBuffer()
          : await resized.webp({ quality: width === 384 ? 81 : 87, effort: 3 }).toBuffer();
        const id = createHash("sha256").update(buffer).digest("hex").slice(0, 18);
        const name = id + (strip ? ".jpg" : ".webp");
        await writeFile(join(output, name), buffer);
        record.files[width] = "/portfolio-images/" + name;
      }
    } catch (error) {
      // Keep the original available through the image optimizer for unsupported source files.
      console.warn("Image fallback:", url, error.message);
    }
  }
}

await visit("public/Images");
await writeFile("app/lib/image-index.json", JSON.stringify(index));
const entries = Object.values(index);
console.log("Portfolio images:", entries.length, "measured,", entries.filter(item => item.files?.[384]).length, "trail images,", entries.filter(item => Object.keys(item.files ?? {}).length > 1).length, "responsive image sets.");

