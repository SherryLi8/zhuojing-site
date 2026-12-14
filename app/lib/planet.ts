// The chart uses a 1000 × 800 coordinate system, with the front half of the rings drawn last.
const tau = Math.PI * 2;
const tilt = -0.44;
export function orbit(angle: number, radius: number) {
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius * 0.34;
  return {
    x: 500 + x * Math.cos(tilt) - y * Math.sin(tilt),
    y: 400 + x * Math.sin(tilt) + y * Math.cos(tilt),
  };
}

export function drawPlanet(ctx: CanvasRenderingContext2D, night: boolean) {
  let seed = 12345;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const scale = ctx.canvas.width / 1000;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 1000, 800);
  const ink = night ? "#d9e4ff" : "#263243";
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  for (let i = 0; i < (night ? 1650 : 490); i++) {
    const x = random() * 1000;
    const y = random() * 800;
    ctx.globalAlpha = Math.min(1, x / 90, (1000 - x) / 90, y / 90, (800 - y) / 90) * (0.15 + random() * 0.67);
    const size = 0.65 + Math.pow(random(), 5) * 2.2;
    ctx.fillRect(x, y, size, size);
  }

  function rings(front: boolean) {
    const start = front ? 0 : Math.PI;
    ctx.save();
    ctx.translate(500, 400);
    ctx.rotate(tilt);
    for (const radius of [245, 274, 342, 371, 446, 511]) {
      ctx.globalAlpha = radius === 446 ? 0.52 : 0.28;
      ctx.setLineDash(radius === 511 || radius === 274 ? [2, 6] : []);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.34, 0, start, start + Math.PI);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 19500; i++) {
      const u = random();
      const r = u < 0.62 ? 292 + 48 * random() : u < 0.94 ? 350 + 15 * random() : 240 + 176 * random();
      const angle = start + Math.PI * random();
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle) * 0.34 + (random() - 0.5) * 3;
      ctx.globalAlpha = (0.2 + random() * 0.66) * (0.74 + 0.26 * Math.cos(r * 0.8));
      ctx.fillStyle = front && x * x + y * y < 182 * 182 ? "#f6eee0" : ink;
      ctx.fillRect(x, y, 0.8 + random() * 1.4, 0.7 + random());
    }
    ctx.restore();
  }

  function sphere(cx: number, cy: number, radius: number, moon = false) {
    const n = Math.round(2 * radius * scale);
    const pixels = ctx.createImageData(n, n);
    const color = pixels.data;
    for (let j = 0; j < n; j++) {
      const y = (2 * j + 1) / n - 1;
      for (let i = 0; i < n; i++) {
        const x = (2 * i + 1) / n - 1;
        const d = x * x + y * y;
        if (d >= 1) continue;
        const z = Math.sqrt(1 - d);
        const latitude = 0.4 * x + 0.846 * y - 0.34 * z;
        const light = Math.max(0, -0.73 * x - 0.50 * y + 0.46 * z);
        const wave = latitude * 55 + Math.sin(latitude * 16 + x * 2) + 0.35 * Math.sin(x * 22 + y * 18);
        const bands = moon ? 0 : 0.055 * Math.sin(wave) + 0.03 * Math.sin(wave * 3.7) + 0.055 * Math.sin(latitude * 12);
        const rim = Math.pow(1 - z, 3);
        const tone = Math.pow(light, 0.72) * (0.96 + bands) + 0.27 * rim;
        const grain = (random() + random() - 1) * (moon ? 50 : 36);
        const p = (j * n + i) * 4;
        color[p] = 15 + 222 * tone + grain;
        color[p + 1] = 23 + 214 * tone + grain;
        color[p + 2] = 41 + 191 * tone + grain + 45 * Math.sin(tone * Math.PI);
        color[p + 3] = 255;
      }
    }
    // Blend a transparent square over the star field without erasing the rings behind it.
    const layer = document.createElement("canvas");
    layer.width = layer.height = n;
    layer.getContext("2d")!.putImageData(pixels, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(layer, cx - radius, cy - radius, radius * 2, radius * 2);
  }

  rings(false);
  if (night) {
    const halo = ctx.createRadialGradient(470, 380, 148, 500, 400, 362);
    halo.addColorStop(0, "rgba(102,151,228,.38)");
    halo.addColorStop(1, "rgba(66,106,182,0)");
    ctx.fillStyle = halo;
    ctx.globalAlpha = 1;
    ctx.fillRect(0, 0, 1000, 800);
  }
  sphere(500, 400, 182);
  rings(true);
  sphere(736, 111, 32, true);
  sphere(274, 672, 17, true);
  ctx.fillStyle = ink;
  for (const [x,y,r] of [[173,296,10],[355,107,6],[848,465,9],[678,659,6],[103,612,5],[870,186,4]]) {
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    ctx.quadraticCurveTo(x, y, x+r, y);
    ctx.quadraticCurveTo(x, y, x, y+r);
    ctx.quadraticCurveTo(x, y, x-r, y);
    ctx.quadraticCurveTo(x, y, x, y-r);
    ctx.fill();
  }
}
