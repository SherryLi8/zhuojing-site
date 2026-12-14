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
  const drifting: { x: number; y: number; size: number; alpha: number }[] = [];
  for (let i = 0; i < (night ? 1650 : 490); i++) {
    const x = random() * 1000;
    const y = random() * 800;
    ctx.globalAlpha = Math.min(1, x / 90, (1000 - x) / 90, y / 90, (800 - y) / 90) * (0.15 + random() * 0.67);
    const size = 0.65 + Math.pow(random(), 5) * 2.2;
    if (i % 4 === 0) drifting.push({ x, y, size, alpha: ctx.globalAlpha });
    else ctx.fillRect(x, y, size, size);
  }

  // Keep a fine printed texture underneath a layer of larger orbiting grains.
  const grains: {
    angle: number; radius: number; speed: number; height: number;
    size: number; alpha: number;
  }[] = [];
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
      const height = (random() - 0.5) * 3;
      const y = r * Math.sin(angle) * 0.34 + height;
      const alpha = (0.2 + random() * 0.66) * (0.74 + 0.26 * Math.cos(r * 0.8));
      const w = 0.8 + random() * 1.4, h = 0.7 + random();
      if (i % 6 === 0) {
        grains.push({
          angle, radius: r, speed: .16 * (330 / r) ** 1.5, height,
          size: w + .35, alpha: Math.min(.95, alpha * 1.32),
        });
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = front && x * x + y * y < 182 * 182 ? "#f6eee0" : ink;
        ctx.fillRect(x, y, w, h);
      }
    }
    ctx.restore();
  }

  function sphere(radius: number, moon = false) {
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
    return layer;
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
  ctx.globalAlpha = 1;
  ctx.drawImage(sphere(182), 318, 218, 364, 364);
  rings(true);
  // The planet, fine grain and orbit lines stay on the base canvas.
  const moons = [
    { texture: sphere(32, true), radius: 32, path: 511, angle: -0.87, period: 52 },
    { texture: sphere(17, true), radius: 17, path: 446, angle: 2.32, period: 42.4 },
  ];
  const stars = [[173,296,10],[355,107,6],[848,465,9],[678,659,6],[103,612,5],[870,186,4]];
  const dust = Array.from({ length: 68 }, () => ({
    angle: random() * tau, path: 290 + random() * 76, size: .7 + random() * 1.4,
  }));

  return (sky: CanvasRenderingContext2D, seconds: number) => {
    const resolution = sky.canvas.width / 1000;
    sky.setTransform(resolution, 0, 0, resolution, 0, 0);
    sky.clearRect(0, 0, 1000, 800);
    function star(x: number, y: number, r: number) {
      sky.beginPath();
      sky.moveTo(x, y-r);
      sky.quadraticCurveTo(x, y, x+r, y);
      sky.quadraticCurveTo(x, y, x, y+r);
      sky.quadraticCurveTo(x, y, x-r, y);
      sky.quadraticCurveTo(x, y, x, y-r);
      sky.fill();
    }
    sky.fillStyle = ink;
    for (const speck of drifting) {
      const phase = seconds * (.18 + speck.size * .09) + speck.x;
      const x = speck.x + Math.sin(phase) * 12;
      const y = speck.y + Math.cos(phase * .8) * 8;
      if ((x - 500)**2 + (y - 400)**2 < 184**2) continue;
      sky.globalAlpha = speck.alpha * (.8 + .2 * Math.sin(phase * 3));
      sky.fillRect(x, y, speck.size, speck.size);
    }
    stars.forEach(([x,y,r], i) => {
      const pulse = Math.sin(seconds * (1.2 + i * .15) + i * 4);
      sky.globalAlpha = .78 + .22 * pulse;
      star(x, y, r * (1 + .28 * pulse));
    });

    // Project in ring coordinates so all grains share the same tilt.
    // The same particle keeps its orbit, brightness and size across frames.
    sky.save();
    sky.translate(500, 400);
    sky.rotate(tilt);
    let overPlanet = false;
    for (const grain of grains) {
      const phase = grain.angle + seconds * grain.speed;
      const x = grain.radius * Math.cos(phase);
      const y = grain.radius * Math.sin(phase) * .34 + grain.height;
      const onDisk = x * x + y * y < 182 * 182;
      if (onDisk && y < 0) continue;
      if (onDisk !== overPlanet) {
        sky.fillStyle = onDisk ? "#f6eee0" : ink;
        overPlanet = onDisk;
      }
      sky.globalAlpha = grain.alpha;
      sky.fillRect(x, y, grain.size, grain.size * .82);
    }
    sky.restore();

    // The far side of an ellipse is hidden by the planet. The inner
    // tracks move faster, with pale dust crossing the dark foreground.
    function glint(angle: number, path: number, size: number, flare = false) {
      const { x, y } = orbit(angle, path);
      const onDisk = (x-500)**2 + (y-400)**2 < 182**2;
      if (onDisk && Math.sin(angle) < 0) return;
      sky.fillStyle = onDisk || night ? "#fff3cd" : "#344477";
      if (flare) star(x, y, size);
      else sky.fillRect(x, y, size, size);
    }
    for (const dot of dust) {
      const angle = dot.angle + seconds * .31 * (330 / dot.path)**1.5;
      sky.globalAlpha = .48 + .38 * Math.sin(seconds * 2 + dot.angle * 11);
      glint(angle, dot.path, dot.size);
    }
    for (const [path, start, speed] of [[371, 1.1, .38], [274, 3.7, .6]]) {
      const angle = start + seconds * speed;
      for (let i = 1; i <= 34; i++) {
        sky.globalAlpha = .76 * (1 - i / 35);
        glint(angle - i * .006, path, 2);
      }
      sky.globalAlpha = 1;
      glint(angle, path, 7, true);
    }
    for (const moon of moons) {
      const angle = moon.angle + seconds * tau / moon.period;
      const { x, y } = orbit(angle, moon.path);
      const r = moon.radius;
      sky.save();
      if (Math.sin(angle) < 0) {
        sky.beginPath();
        sky.rect(0, 0, 1000, 800);
        sky.arc(500, 400, 182, 0, tau);
        sky.clip("evenodd");
      }
      sky.drawImage(moon.texture, x-r, y-r, r*2, r*2);
      sky.restore();
    }
  };
}
