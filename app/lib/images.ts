import index from "./image-index.json";

type ImageInfo = { width: number; height: number; files?: Record<number, string> };
const metadata: Record<string, ImageInfo> = index;
const widths = [384, 640, 828, 1080, 1280, 1600, 1920, 2400, 2880];

function pathOf(src: string) {
  try { return decodeURIComponent(src).normalize("NFC"); }
  catch { return src; }
}

function optimized(src: string, width: number) {
  return "/_next/image?url=" + encodeURIComponent(src) + "&w=" + width + "&q=85";
}

export function trailSrc(src: string) {
  const path = pathOf(src);
  return metadata[path]?.files?.[384] ?? optimized(path, 384);
}

export function imageProps(src: string, sizes: string, priority = false) {
  const path = pathOf(src);
  const info = metadata[path];
  const files = info?.files;
  const variants = files && Object.keys(files).length > 1
    ? Object.entries(files).map(([w, url]) => url + " " + w + "w")
    : widths.filter((w, i) => !info || i === 0 || widths[i - 1] < info.width)
        .map(w => optimized(path, w) + " " + w + "w");
  return {
    width: info?.width, height: info?.height,
    loading: priority ? "eager" as const : "lazy" as const,
    fetchPriority: priority ? "high" as const : "auto" as const,
    decoding: "async" as const,
    sizes, srcSet: variants.join(", "),
    src: files?.[1280] ?? optimized(path, 1280),
  };
}

