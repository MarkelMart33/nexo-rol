/*
 * NEXO · Escena de Edad Oscura: la orla iluminada del códice. Un tallo ondulado crece por el margen, cada curva
 * se enrosca en una voluta con hojas y una flor, y el pan de oro brilla donde está el puntero, como a la luz de una vela.
 */
(() => {
  const { random, clamp, ease } = window.NEXO_ESCENAS.tools;
  const INK = '#3b2412';
  const RED = '#a31a1a';
  const BLUE = '#2f4f7d';
  const GOLD = 'gold';

  window.NEXO_ESCENAS.register('da', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const paint = document.createElement('canvas');
    const gilt = document.createElement('canvas');
    let plan = null;
    let done = false;
    let lying = false;
    let last;

    // Traza la orla: tallos (listas de puntos) y piezas (hojas, flores, puntas de oro), con el momento en que nacen.
    function layout(w, h, small) {
      const rnd = random(1242);
      const L = small ? 128 : Math.max(210, Math.min(310, h / 2.75));
      const A = L * .46;
      const cx = small ? w / 2 : w - Math.max(L * .78, 40);
      const stems = [];
      const bits = [];
      const lobes = Math.ceil((h + L * .4) / L);
      const top = -L * .2;
      const main = [];
      for (let i = 0; i <= lobes * 26; i++) { const f = i / 26; main.push([cx + Math.sin(f * Math.PI) * A, top + f * L]); }
      stems.push({ pts: main, width: small ? 4 : 7, color: BLUE, from: 0, to: .8 });
      for (let n = 0; n < lobes; n++) {
        const side = n % 2 ? -1 : 1;
        // La voluta nace del tallo y se enrosca hacia dentro de la curva contraria.
        const ox = cx - side * A * .34;
        const oy = top + (n + .5) * L;
        const R = L * .41;
        const start = n / lobes * .62 + .1;
        const pts = [];
        const turns = Math.PI * 3.5;
        const a0 = side > 0 ? -Math.PI * .36 : -Math.PI * .64;
        for (let i = 0; i <= 90; i++) {
          const f = i / 90;
          const r = R * (1 - f) ** .78 + 6 * f;
          const a = a0 - side * f * turns;
          pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
        }
        stems.push({ pts, width: small ? 3 : 5.2, color: n % 2 ? BLUE : RED, from: start, to: start + .26 });
        for (let i = 5; i < 78; i += small ? 8 : 5) {
          const [x, y] = pts[i];
          const [x2, y2] = pts[i + 1];
          const out = side * (i % 2 ? 1 : -1);
          const size = (small ? 8 : 15) * (1 - i / 120) * (.85 + rnd() * .35);
          bits.push({ kind: 'leaf', x, y, a: Math.atan2(y2 - y, x2 - x) + out * 1.05, size, color: [GOLD, n % 2 ? RED : BLUE, GOLD][Math.floor(rnd() * 3)], at: start + i / 90 * .26 });
        }
        bits.push({ kind: 'flower', x: pts[90][0], y: pts[90][1], a: rnd() * 6, size: small ? 13 : 27, color: n % 2 ? RED : BLUE, at: start + .27 });
      }
      // Puntas de oro con rasgueo de pluma, por fuera del tallo.
      for (let i = 8; i < main.length - 4; i += small ? 9 : 6) {
        const [x, y] = main[i];
        const [x2, y2] = main[i + 1];
        const side = Math.sin(i / 26 * Math.PI) > 0 ? -1 : 1;
        bits.push({ kind: 'spray', x, y, a: Math.atan2(y2 - y, x2 - x) + side * (1.25 + rnd() * .5), size: (small ? 9 : 20) + rnd() * 10, color: GOLD, at: i / main.length * .78 + .04 });
      }
      return { stems, bits, left: small ? 0 : Math.max(0, cx - L * 1.15) };
    }

    function leafPath(c, r) {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(r * .1, -r * .55, r * .5, -r * .95, r * .78, -r * .7);
      c.bezierCurveTo(r * .82, -r * .42, r * .95, -r * .34, r * 1.5, 0);
      c.bezierCurveTo(r * .95, r * .34, r * .82, r * .42, r * .78, r * .7);
      c.bezierCurveTo(r * .5, r * .95, r * .1, r * .55, 0, 0);
    }
    const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };

    // Dibuja la orla hasta «grow» en dos hojas: la pintura y la máscara del oro.
    function drawPlan(grow, k) {
      const c = paint.getContext('2d');
      const g = gilt.getContext('2d');
      for (const p of [c, g]) {
        p.setTransform(1, 0, 0, 1, 0, 0);
        p.clearRect(0, 0, paint.width, paint.height);
        p.setTransform(k, 0, 0, k, -plan.left * k, 0);
        p.lineCap = 'round';
        p.lineJoin = 'round';
      }
      for (const stem of plan.stems) {
        const count = Math.floor(clamp((grow - stem.from) / (stem.to - stem.from)) * stem.pts.length);
        if (count < 2) continue;
        const line = (color, width) => {
          c.strokeStyle = color;
          c.lineWidth = width;
          c.beginPath();
          for (let i = 0; i < count; i++) c[i ? 'lineTo' : 'moveTo'](...stem.pts[i]);
          c.stroke();
        };
        line(INK, stem.width + 2);
        line(stem.color, stem.width);
        c.globalAlpha = .6;
        c.setLineDash([5, 4]);
        line('#f7ecd0', 1);
        c.setLineDash([]);
        c.globalAlpha = 1;
      }
      for (const bit of plan.bits) {
        const f = ease((grow - bit.at) / .09);
        if (f <= 0) continue;
        const r = bit.size;
        for (const p of [c, g]) { p.save(); p.translate(bit.x, bit.y); p.rotate(bit.a); p.scale(f, f); }
        c.strokeStyle = INK;
        c.lineWidth = 1.1;
        if (bit.kind === 'leaf') {
          c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .5, 0); c.stroke();
          c.translate(r * .45, 0);
          g.translate(r * .45, 0);
          if (bit.color === GOLD) { leafPath(g, r); g.fill(); } else { leafPath(c, r); c.fillStyle = bit.color; c.fill(); }
          leafPath(c, r); c.stroke();
          c.strokeStyle = bit.color === GOLD ? '#6b4508' : '#f7ecd0';
          c.globalAlpha = .75;
          c.beginPath(); c.moveTo(r * .15, 0); c.lineTo(r * 1.15, 0); c.stroke();
        } else if (bit.kind === 'spray') {
          c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .5, r * .22, r, 0); c.stroke();
          for (const s of [-1, 1]) {
            c.beginPath(); c.moveTo(r * .55, r * .1); c.quadraticCurveTo(r * .8, s * r * .3, r * .72, s * r * .5); c.stroke();
            dot(g, r * .72, s * r * .52, 2.2); g.fill();
          }
          dot(g, r + 3, 0, 3.6); g.fill();
          dot(c, r + 3, 0, 3.6); c.stroke();
        } else {
          for (let i = 0; i < 6; i++) {
            c.rotate(Math.PI / 3);
            c.beginPath(); c.ellipse(r * .62, 0, r * .46, r * .34, 0, 0, 7);
            c.fillStyle = bit.color; c.fill();
            c.strokeStyle = INK; c.stroke();
            c.beginPath(); c.ellipse(r * .66, 0, r * .24, r * .16, 0, 0, 7);
            c.strokeStyle = '#f7ecd0'; c.stroke();
          }
          dot(g, 0, 0, r * .34); g.fill();
          c.strokeStyle = INK;
          dot(c, 0, 0, r * .34); c.stroke();
        }
        c.restore();
        g.restore();
      }
    }

    return {
      resize(w, h, k) {
        // En pantallas estrechas la orla va tumbada, en la banda que hay sobre el título.
        lying = w < 960;
        const wide = lying ? 196 : w;
        const long = lying ? w : h;
        plan = layout(wide, long, lying);
        paint.width = gilt.width = Math.max(1, Math.round((wide - plan.left) * k));
        paint.height = gilt.height = Math.max(1, Math.round(long * k));
        done = false;
      },
      sync(host, mode) {
        if (mode === 'portada' && last !== mode) done = false;
        last = mode;
      },
      draw(s) {
        const { w, h, k } = s;
        // Crece en la portada; en las demás vistas ya está pintada.
        const grow = s.mode === 'portada' && !s.still ? clamp(s.age / 2.8) : 1;
        if (!done) { drawPlan(1.02 - (1 - grow) ** 1.8, k); done = grow >= 1; }
        const x = Math.round(plan.left * k);
        const lay = () => (lying ? pen.setTransform(0, 1, 1, 0, 0, Math.round((s.by - s.band / 2) * k)) : pen.setTransform(1, 0, 0, 1, 0, 0));
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.globalCompositeOperation = 'source-over';
        pen.clearRect(0, 0, canvas.width, canvas.height);
        lay();
        // La máscara del oro recibe un brillo que depende de dónde está la vela (el puntero).
        pen.drawImage(gilt, x, 0);
        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.globalCompositeOperation = 'source-in';
        const base = pen.createLinearGradient(plan.left, 0, w, h);
        for (let i = 0; i <= 6; i++) base.addColorStop(i / 6, i % 2 ? '#e0bb5c' : '#a97b23');
        pen.fillStyle = base;
        pen.fillRect(0, 0, w, h);
        pen.globalCompositeOperation = 'source-atop';
        const lx = s.still ? w * .8 : s.px;
        const ly = s.still ? h * .3 : s.py;
        const glow = pen.createRadialGradient(lx, ly, 0, lx, ly, 360 + Math.sin(s.t * 7) * 8 + Math.sin(s.t * 2.3) * 14);
        glow.addColorStop(0, 'rgba(255,250,214,1)');
        glow.addColorStop(.35, 'rgba(255,232,150,.72)');
        glow.addColorStop(1, 'rgba(255,220,120,0)');
        pen.fillStyle = glow;
        pen.fillRect(0, 0, w, h);
        pen.globalCompositeOperation = 'source-over';
        lay();
        pen.drawImage(paint, x, 0);
      }
    };
  });
})();
