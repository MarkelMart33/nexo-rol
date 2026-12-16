/*
 * NEXO · Escena de Pathfinder: el cielo de Golarion y un astrolabio de latón con una piedra de éter en el centro.
 * Cada anillo gira a su ritmo y la aguja busca el puntero, como un orientador. Las constelaciones se van uniendo.
 */
(() => {
  const { random, clamp, ease } = window.NEXO_ESCENAS.tools;
  const TAU = Math.PI * 2;

  window.NEXO_ESCENAS.register('pf', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const RINGS = [
      { r: 1, x: 1.24, z: .3, v: .07, ticks: 72, wide: .085, at: 0 },
      { r: .84, x: -.9, z: 1.15, v: -.12, ticks: 48, wide: .06, at: .15 },
      { r: .7, x: .5, z: -.8, v: .18, ticks: 36, wide: .05, at: .3 },
      { r: .55, x: 1.45, z: 1.9, v: -.26, ticks: 24, wide: .04, at: .45 }
    ];
    let stars = [];
    let lines = [];
    let angle = -2.4;
    let speed = 0;
    const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    return {
      resize(w, h) {
        const rnd = random(12);
        stars = Array.from({ length: Math.round(w * h / 6800) }, () => ({ x: rnd() * w, y: rnd() * h, r: .4 + rnd() ** 4 * 1.9, p: rnd() * 7, warm: rnd() < .22 }));
        // Cada constelación enlaza una estrella brillante con sus vecinas más cercanas.
        lines = [];
        const used = new Set();
        const bright = stars.filter(star => star.r > .8);
        for (let c = 0; c < 7 && bright.length > 6; c++) {
          let here = bright[Math.floor(rnd() * bright.length)];
          if (used.has(here)) continue;
          used.add(here);
          for (let i = 0; i < 5; i++) {
            const near = bright.filter(star => !used.has(star)).sort((a, b) => far(a, here) - far(b, here))[0];
            if (!near || far(near, here) > 210) break;
            lines.push({ a: here, b: near, at: c * .5 + i * .34 });
            used.add(near);
            here = rnd() < .75 ? near : here;
          }
        }
      },
      draw(s) {
        const { w, h, k, t } = s;
        const front = s.mode === 'portada' || s.mode === 'campanas';
        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.clearRect(0, 0, w, h);
        for (const star of stars) {
          pen.globalAlpha = (.35 + .5 * Math.abs(Math.sin(t * .6 + star.p))) * (front ? 1 : .65);
          pen.fillStyle = star.warm ? '#f0cf8a' : '#d8cbe3';
          pen.beginPath(); pen.arc(star.x, star.y, star.r, 0, 7); pen.fill();
        }
        pen.strokeStyle = '#e0b65a';
        pen.lineWidth = .9;
        pen.globalAlpha = front ? .34 : .16;
        for (const { a, b, at } of lines) {
          const f = ease((s.age - .6 - at) / .7);
          if (f <= 0) continue;
          pen.beginPath(); pen.moveTo(a.x, a.y); pen.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); pen.stroke();
        }
        pen.globalAlpha = 1;
        if (!front) return;

        const cx = s.small ? w * .5 : w * .77;
        const cy = s.small ? s.by : h * .46;
        const R = s.small ? Math.min(w * .27, s.band * .42) : Math.min(w * .19, h * .35);
        const dark = pen.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
        dark.addColorStop(0, 'rgba(95,214,198,.2)');
        dark.addColorStop(.35, 'rgba(90,50,120,.26)');
        dark.addColorStop(1, 'rgba(30,14,44,0)');
        pen.fillStyle = dark;
        pen.fillRect(0, 0, w, h);
        const dx = s.still || s.small ? 0 : (s.px - cx) / w;
        const dy = s.still || s.small ? 0 : (s.py - cy) / h;

        // Anillos en dos pasadas: la mitad de atrás, la piedra y la aguja, y la mitad de delante.
        const ring = (item, ahead) => {
          const f = ease((s.age - item.at) / 1.5);
          if (f <= 0) return;
          const turn = t * item.v + (1 - f) * 3;
          const N = 72;
          // Punto del anillo, girado primero en X y luego en Z; los giros son los mismos para todos sus puntos.
          const rx = item.x + dy * .5 + turn * .6;
          const rz = item.z + dx * .6 + turn;
          const [cosX, sinX, cosZ, sinZ] = [Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)];
          const place = (a, r) => {
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            const y2 = y * cosX;
            const depth = y * sinX;
            const z = R * 3.6 / (3.6 - depth);
            return [cx + (x * cosZ - y2 * sinZ) * z, cy + (x * sinZ + y2 * cosZ) * z, depth];
          };
          for (let i = 0; i < N * f; i++) {
            const a = i / N * TAU;
            const b = (i + 1.15) / N * TAU;
            const A = place(a, item.r);
            const C = place(b, item.r - item.wide);
            if (A[2] + C[2] > 0 !== ahead) continue;
            const B = place(b, item.r);
            const D = place(a, item.r - item.wide);
            const shine = clamp(.5 + .5 * Math.cos(Math.atan2(A[1] - cy, A[0] - cx) + 2.2 + turn * .4)) ** 2;
            const depth = clamp(.62 + A[2] * .4, .25, 1);
            pen.fillStyle = `rgb(${[96 + shine * 159, 62 + shine * 160, 26 + shine * 122].map(v => Math.round(v * depth)).join()})`;
            pen.beginPath(); pen.moveTo(A[0], A[1]); pen.lineTo(B[0], B[1]); pen.lineTo(C[0], C[1]); pen.lineTo(D[0], D[1]); pen.fill();
          }
          pen.strokeStyle = '#2a1508';
          pen.lineWidth = .9;
          pen.globalAlpha = .75;
          pen.beginPath();
          for (let i = 0; i < item.ticks * f; i++) {
            const a = i / item.ticks * TAU;
            const A = place(a, item.r - item.wide * .08);
            const B = place(a, item.r - item.wide * (i % 6 ? .42 : .85));
            if (A[2] + B[2] > 0 === ahead) { pen.moveTo(A[0], A[1]); pen.lineTo(B[0], B[1]); }
          }
          pen.stroke();
          pen.globalAlpha = 1;
        };
        RINGS.forEach(item => ring(item, false));

        // La aguja llega con inercia y tiembla un poco antes de fijarse.
        if (s.still) angle = -2.2; else {
          const gap = Math.atan2(s.py - cy, s.px - cx) - angle;
          speed += (Math.atan2(Math.sin(gap), Math.cos(gap)) * 26 - speed * 4.2) * s.dt;
          angle += speed * s.dt;
        }
        const show = ease((s.age - .7) / .8);
        pen.save();
        pen.translate(cx, cy);
        pen.rotate(angle);
        pen.scale(show, show);
        for (const [dir, light, deep] of [[1, '#e5603f', '#8f2a18'], [-1, '#f3e2b8', '#a9853f']]) {
          const L = R * .5 * dir;
          const W = R * .062;
          pen.fillStyle = light;
          pen.beginPath(); pen.moveTo(L, 0); pen.lineTo(0, -W); pen.lineTo(0, 0); pen.fill();
          pen.fillStyle = deep;
          pen.beginPath(); pen.moveTo(L, 0); pen.lineTo(0, W); pen.lineTo(0, 0); pen.fill();
        }
        pen.restore();
        const r = R * .15 * show + .01;
        const aura = pen.createRadialGradient(cx, cy, 0, cx, cy, r * 4 * (1 + Math.sin(t * 1.4) * .05));
        aura.addColorStop(0, 'rgba(140,255,238,.6)');
        aura.addColorStop(1, 'rgba(95,214,198,0)');
        pen.fillStyle = aura;
        pen.fillRect(cx - R, cy - R, R * 2, R * 2);
        const stone = pen.createRadialGradient(cx - r * .35, cy - r * .4, 0, cx, cy, r);
        stone.addColorStop(0, '#fff');
        stone.addColorStop(.25, '#d8fff8');
        stone.addColorStop(.65, '#5fd6c6');
        stone.addColorStop(1, '#1f5f64');
        pen.fillStyle = stone;
        pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.fill();
        RINGS.forEach(item => ring(item, true));
      }
    };
  });
})();
