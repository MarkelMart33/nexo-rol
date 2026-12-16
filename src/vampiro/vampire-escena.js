/*
 * NEXO · Escena de Vampiro, noches modernas: luna de sangre sobre la ciudad. Llueve, pasan nubes por delante
 * de la luna y las ventanas se encienden y se apagan: los mortales no saben quién más está despierto.
 */
(() => {
  const { random, clamp, mix, ease, sheet } = window.NEXO_ESCENAS.tools;
  const noiseOf = seed => {
    const rnd = random(seed);
    const grid = Array.from({ length: 4096 }, rnd);
    const at = (x, y) => grid[(x & 63) + (y & 63) * 64];
    const one = (x, y) => { const X = Math.floor(x); const Y = Math.floor(y); let a = x - X; let b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mix(mix(at(X, Y), at(X + 1, Y), a), mix(at(X, Y + 1), at(X + 1, Y + 1), a), b); };
    return (x, y) => one(x, y) * .5 + one(x * 2.1 + 7, y * 2.1) * .26 + one(x * 4.3, y * 4.3 + 3) * .15 + one(x * 8.7, y * 8.7) * .09;
  };
  function moon(size) {
    const noise = noiseOf(17);
    return sheet(size, size, 1, pen => {
      const img = pen.createImageData(size, size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const u = x / size * 2 - 1; const v = y / size * 2 - 1; const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2);
        const sea = clamp((noise(u * 2.2 + 9, v * 2.2 + 4) - .42) * 4.2);
        const grain = noise(u * 9 + 3, v * 9) - .5;
        const lit = clamp((-u * .5 - v * .42 + z * .8) * 1.02) ** 1.15;
        const tone = lit * (1 - sea * .5) + grain * .18 * lit;
        const i = (y * size + x) * 4;
        img.data[i] = 34 + tone * 214; img.data[i + 1] = 4 + tone * tone * 92; img.data[i + 2] = 10 + tone * tone * 74;
        img.data[i + 3] = 255 * clamp((1 - Math.sqrt(r2)) * size / 2.4);
      }
      pen.putImageData(img, 0, 0);
    });
  }
  function clouds(w, h) {
    const noise = noiseOf(41);
    return sheet(w, h, 1, pen => {
      const img = pen.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        // Se cruza consigo misma en los bordes para poder repetirla sin costura.
        const f = clamp((x / w - .8) / .2);
        const n = mix(noise(x / 34, y / 13), noise((x - w) / 34, y / 13), f);
        const i = (y * w + x) * 4;
        img.data[i] = 20; img.data[i + 1] = 5; img.data[i + 2] = 11;
        img.data[i + 3] = 235 * clamp((n - .46) * 4.4) * Math.sin(Math.PI * (y + .5) / h);
      }
      pen.putImageData(img, 0, 0);
    });
  }
  function skyline(w, h, depth, seed) {
    const rnd = random(seed);
    const windows = [];
    const roofs = [];
    let x = -20;
    while (x < w + 20) {
      const near = depth / 2;
      const bw = mix(24, 58, near) + rnd() * mix(26, 62, near);
      // Más baja a la izquierda, donde va el texto; crece hacia la luna.
      const rise = mix(.42, 1, clamp((x / w - .12) / .55));
      const bh = h * mix(.5, .3, near) * (.35 + rnd() * .65) * rise;
      roofs.push({ x, bw, bh, type: rnd(), k: rnd() });
      x += bw + (rnd() < .2 ? rnd() * 12 : 0);
    }
    const cathedral = depth === 1 ? w * .66 : -1;
    const image = sheet(w, h, 1, pen => {
      pen.fillStyle = ['#2a0a13', '#16060c', '#080306'][depth];
      roofs.forEach(({ x: bx, bw, bh, type, k }) => {
        if (cathedral > 0 && Math.abs(bx + bw / 2 - cathedral) < 88) return;
        const top = h - bh;
        pen.fillRect(bx, top, bw + 1, bh);
        const mid = bx + bw / 2;
        pen.beginPath();
        if (type < .24) { pen.moveTo(bx + bw * .2, top); pen.lineTo(mid, top - bh * .34 - 12); pen.lineTo(bx + bw * .8, top); }
        else if (type < .42) { pen.rect(bx + bw * .18, top - 14, bw * .64, 15); pen.rect(bx + bw * .34, top - 27, bw * .32, 14); pen.rect(mid - .8, top - 56 - k * 26, 1.6, 40 + k * 26); }
        else if (type < .56) { pen.rect(bx + bw * .56, top - 15, 1.5, 15); pen.rect(bx + bw * .8, top - 15, 1.5, 15); pen.rect(bx + bw * .5, top - 31, bw * .4, 17); pen.moveTo(bx + bw * .48, top - 31); pen.lineTo(bx + bw * .7, top - 41); pen.lineTo(bx + bw * .92, top - 31); }
        else if (type < .7) { pen.moveTo(bx, top); pen.lineTo(bx + bw * .5, top - 18); pen.lineTo(bx + bw, top); }
        else if (type < .8) pen.rect(bx + bw * .7, top - 34 - k * 30, 1.5, 34 + k * 30);
        pen.fill();
        for (let wy = top + 12; wy < h - 12; wy += 12) for (let wx = bx + 6; wx < bx + bw - 7; wx += 9) {
          if (rnd() < [.05, .085, .06][depth]) windows.push({ x: wx, y: wy, on: rnd() < .62, next: rnd() * 22, red: rnd() < .16, lit: 0 });
        }
      });
      if (cathedral > 0) {
        const c = cathedral; const base = h; const t = h * .47;
        pen.fillRect(c - 52, base - t * .62, 104, t * .62);
        pen.beginPath(); pen.moveTo(c - 42, base - t * .62); pen.lineTo(c, base - t * .86); pen.lineTo(c + 42, base - t * .62); pen.fill();
        for (const side of [-1, 1]) {
          const cx = c + side * 58;
          pen.fillRect(cx - 15, base - t, 30, t);
          pen.beginPath(); pen.moveTo(cx - 17, base - t); pen.lineTo(cx, base - t * 1.52); pen.lineTo(cx + 17, base - t); pen.fill();
          for (const p of [-14, 14]) { pen.beginPath(); pen.moveTo(cx + p - 4, base - t + 2); pen.lineTo(cx + p, base - t * 1.14); pen.lineTo(cx + p + 4, base - t + 2); pen.fill(); }
        }
        // Rosetón encendido.
        pen.strokeStyle = '#e0213f'; pen.lineWidth = 1.6; pen.globalAlpha = .85;
        const ry = base - t * .5;
        pen.beginPath(); pen.arc(c, ry, 15, 0, 7); pen.stroke();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; pen.beginPath(); pen.arc(c + Math.cos(a) * 8.5, ry + Math.sin(a) * 8.5, 4.2, 0, 7); pen.stroke(); }
        pen.globalAlpha = 1;
      }
    });
    return { image, windows };
  }

  window.NEXO_ESCENAS.register('vtm', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const disc = moon(420);
    const mist = clouds(420, 110);
    const rnd = random(5);
    const rain = Array.from({ length: 150 }, () => ({ x: rnd(), y: rnd(), v: .9 + rnd() * .9, l: 12 + rnd() * 20 }));
    let layers = [];
    return {
      resize(w, h) {
        const wide = Math.max(w * 1.08, 900);
        layers = [0, 1, 2].map(depth => ({ depth, wide, ...skyline(wide, Math.min(h * .62, 560), depth, 90 + depth * 7) }));
      },
      draw(s) {
        const { w, h, k, t } = s;
        const front = s.mode === 'portada' || s.mode === 'campanas';
        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.clearRect(0, 0, w, h);
        const dx = (s.px / innerWidth - .5) * (s.still || s.small ? 0 : 1);
        const R = s.small ? Math.min(w * .25, s.band * .44) : Math.min(w * .165, h * .27);
        const rise = ease(s.age / 2.2);
        const mx = (s.small ? w * .7 : w * .775) - dx * 14;
        const my = (s.small ? s.by : h * .36) + (1 - rise) * R * .9;
        pen.globalAlpha = front ? rise : .5 * rise;
        const halo = pen.createRadialGradient(mx, my, R * .8, mx, my, R * 3.4);
        halo.addColorStop(0, 'rgba(200,24,48,.42)'); halo.addColorStop(.3, 'rgba(130,12,32,.2)'); halo.addColorStop(1, 'rgba(60,4,16,0)');
        pen.fillStyle = halo;
        pen.fillRect(0, 0, w, h);
        pen.drawImage(disc, mx - R, my - R, R * 2, R * 2);
        // Nubes por delante de la luna.
        for (const [speed, y, scale, alpha] of [[9, my - R * .5, 1, .85], [15, my + R * .62, 1.25, 1]]) {
          const cw = Math.max(w, 900) * 1.1 * scale; const ch = R * 1.15 * scale;
          const off = (t * speed) % cw;
          pen.globalAlpha = alpha * (front ? 1 : .6);
          pen.drawImage(mist, -off, y - ch / 2, cw, ch);
          pen.drawImage(mist, cw - off, y - ch / 2, cw, ch);
        }
        const drop = front ? 0 : h * .08;
        for (const layer of layers) {
          const lh = layer.image.height;
          const x = -(layer.wide - w) / 2 - dx * (10 + layer.depth * 16);
          const y = h - lh + drop + (1 - rise) * (30 + layer.depth * 34);
          pen.globalAlpha = front ? 1 : .62;
          pen.drawImage(layer.image, x, y);
          for (const win of layer.windows) {
            if (!s.still && (win.next -= s.dt) < 0) { win.on = !win.on; win.next = 5 + Math.random() * 26; }
            win.lit += ((win.on ? 1 : 0) - win.lit) * (s.still ? 1 : .12);
            if (win.lit < .04) continue;
            pen.globalAlpha = win.lit * (front ? .8 : .4) * (.5 + layer.depth * .22);
            pen.fillStyle = win.red ? '#ff3350' : '#e9b9a4';
            pen.fillRect(x + win.x, y + win.y, 2.6, 4.2);
          }
          pen.globalAlpha = 1;
          const fog = pen.createLinearGradient(0, h - lh * .5, 0, h);
          fog.addColorStop(0, 'rgba(60,6,18,0)'); fog.addColorStop(1, `rgba(44,5,14,${.34 - layer.depth * .08})`);
          pen.fillStyle = fog;
          pen.fillRect(0, h - lh * .5, w, lh * .5);
        }
        if (!s.still) {
          pen.strokeStyle = '#f3c9c4';
          pen.lineWidth = .8;
          pen.globalAlpha = front ? .17 : .08;
          pen.beginPath();
          for (const drop2 of rain) {
            drop2.y += s.dt * drop2.v;
            if (drop2.y > 1.04) { drop2.y = -.05; drop2.x = Math.random(); }
            const rx = drop2.x * w * 1.15 - drop2.y * h * .1; const ry = drop2.y * h;
            pen.moveTo(rx, ry); pen.lineTo(rx - drop2.l * .13, ry + drop2.l);
          }
          pen.stroke();
        }
        pen.globalAlpha = 1;
      }
    };
  });
})();
