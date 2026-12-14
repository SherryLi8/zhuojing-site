import { createDecipheriv, scrypt } from "node:crypto";
import { promisify } from "node:util";

export const runtime = "nodejs";
const derive = promisify(scrypt);
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && (origin === "null" || new URL(origin).host !== request.headers.get("host"))) {
    return new Response(null, { status: 403, headers });
  }
  if (!request.headers.get("content-type")?.startsWith("text/plain")) {
    return new Response(null, { status: 415, headers });
  }
  const password = await request.text();
  if (password.length === 0 || Buffer.byteLength(password) > 256) {
    return new Response(null, { status: 400, headers });
  }
  const payload = process.env.PORTFOLIO_FRAGMENTS_SEALED;
  if (!payload) return new Response(null, { status: 503, headers });
  const sealed = JSON.parse(payload);
  const key = await derive(password, Buffer.from(sealed.salt, "base64"), 32) as Buffer;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
    decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
    const data = Buffer.concat([decipher.update(Buffer.from(sealed.body, "base64")), decipher.final()]);
    return new Response(data.toString("utf8"), { headers: { ...headers, "Content-Type": "application/json" } });
  } catch {
    return new Response(null, { status: 401, headers });
  } finally {
    key.fill(0);
  }
}
