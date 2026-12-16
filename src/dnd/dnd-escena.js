/*
 * NEXO · Escena de D&D: un icosaedro grabado a tinta sobre la página, con sus líneas de construcción, como en un
 * tratado de geometría. Las sombras son líneas que engordan (talla dulce) y la cara que mira al lector lleva pan de oro.
 * Al tocarlo tira un d20 de verdad (NEXO_DICE) y se para en la cara que ha salido.
 */
(() => {
  const { clamp, ease } = window.NEXO_ESCENAS.tools;
  const PHI = (1 + Math.sqrt(5)) / 2;
  const V = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const size = Math.hypot(1, PHI);
  V.forEach(v => v.forEach((c, i) => { v[i] = c / size; }));
  const sub = (a, b) => a.map((c, i) => c - b[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const n = Math.hypot(...a) || 1; return a.map(c => c / n); };
  const FACES = [];
  const edge = 2 / size + .01;
  for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) {
    if ([[a, b], [b, c], [a, c]].some(([x, y]) => Math.hypot(...sub(V[x], V[y])) > edge)) continue;
    const mid = [0, 1, 2].map(i => (V[a][i] + V[b][i] + V[c][i]) / 3);
    const n = cross(sub(V[b], V[a]), sub(V[c], V[a]));
    FACES.push({ v: dot(n, mid) > 0 ? [a, b, c] : [a, c, b], mid, n: unit(mid) });
  }
  // Como en un dado de verdad, las caras opuestas suman 21.
  let next = 20;
  FACES.forEach(face => {
    if (face.num) return;
    face.num = next--;
    const other = FACES.find(f => !f.num && dot(f.n, face.n) < -.99);
    if (other) other.num = 21 - face.num;
  });

  // Cuaterniones [x, y, z, w].
  const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const about = (axis, angle) => { const s = Math.sin(angle / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)]; };
  const norm = q => { const n = Math.hypot(...q); return q.map(c => c / n); };
  const turn = (q, v) => { const t = cross(q, v).map(c => c * 2); const u = cross(q, t); return [0, 1, 2].map(i => v[i] + q[3] * t[i] + u[i]); };
  const slerp = (a, b, f) => { let d = a.reduce((s, c, i) => s + c * b[i], 0); if (d < 0) { b = b.map(c => -c); d = -d; } if (d > .9995) return norm(a.map((c, i) => c + (b[i] - c) * f)); const o = Math.acos(d); return a.map((c, i) => (Math.sin((1 - f) * o) * c + Math.sin(f * o) * b[i]) / Math.sin(o)); };
  const between = (a, b) => { const d = dot(a, b); if (d < -.9999) return [1, 0, 0, 0]; return norm([...cross(a, b), 1 + d]); };
  // Orientación con una cara hacia el lector y su número derecho.
  function facing(num) {
    const face = FACES.find(f => f.num === num) || FACES[0];
    const q = between(face.n, unit([-.12, -.1, 1]));
    const up = turn(q, unit(sub(V[face.v[0]], face.mid)));
    return norm(mul(about([0, 0, 1], -Math.PI / 2 - Math.atan2(up[1], up[0])), q));
  }

  window.NEXO_ESCENAS.register('dnd', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const light = unit([-.55, -.7, .62]);
    let q = facing(20);
    let spin = null;
    let hold = 0;
    let button = null;

    // La tirada la hace el lanzador de siempre; el grabado se para en la cara que ha salido.
    function roll() {
      let num = 0;
      const listen = event => { num = Number(event.detail?.result?.dice?.find(d => d.sides === 20)?.value) || 0; };
      document.addEventListener('nexo:roll', listen);
      window.NEXO_DICE?.roll('dnd', { mod: 0, label: 'Tirada libre' });
      document.removeEventListener('nexo:roll', listen);
      spin = { at: 0, from: q, to: facing(num || 20), axis: unit([Math.random() - .5, Math.random() - .5, .35]) };
    }
    return {
      place: host => host.querySelector('.dnd-page'),
      sync(host, mode) {
        const page = host.querySelector('.dnd-page');
        if (!['portada', 'campanas'].includes(mode) || !page || page.querySelector('.esc-d20')) return;
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'esc-d20';
        button.setAttribute('aria-label', 'Tirar un d20');
        button.title = 'Tirar un d20';
        button.addEventListener('click', roll);
        const actions = page.querySelector('.dnd-actions');
        if (actions) actions.after(button); else page.append(button);
      },
      draw(s) {
        const { w, h, k } = s;
        const cx = w / 2;
        const cy = h * .48;
        const R = Math.min(w * .4, h * .39);
        if (spin) {
          spin.at += s.dt / (s.still ? .01 : 1.5);
          const f = ease(spin.at);
          q = slerp(mul(about(spin.axis, (1 - f) * 14), spin.from), spin.to, clamp(f * 1.02));
          if (spin.at >= 1) { q = spin.to; spin = null; hold = 6; }
        } else if (hold > 0) hold -= s.dt;
        else if (!s.still) {
          const tx = (s.px - cx) / innerWidth;
          const ty = (s.py - cy) / innerHeight;
          q = norm(mul(about(unit([-.35 - ty, 1 + tx, .12]), s.dt * (.22 + Math.abs(tx) * .5)), q));
        }

        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.clearRect(0, 0, w, h);
        pen.lineCap = 'round';
        // Líneas de construcción: se trazan al entrar.
        const g = ease(s.age / 1.8);
        pen.strokeStyle = '#8a5a0b';
        pen.lineWidth = .9;
        pen.globalAlpha = .42;
        const arc = (r, from, part) => { pen.beginPath(); pen.arc(cx, cy, r, from, from + Math.PI * 2 * part * g); pen.stroke(); };
        arc(R * 1.1, -Math.PI / 2, 1);
        pen.globalAlpha = .26;
        arc(R * 1.19, Math.PI / 2, 1);
        arc(R * .62, 0, 1);
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI / 3 + Math.PI / 6;
          const l = R * 1.3 * g;
          pen.beginPath(); pen.moveTo(cx - Math.cos(a) * l, cy - Math.sin(a) * l); pen.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); pen.stroke();
        }
        pen.beginPath();
        for (let i = 0; i <= 6 * g; i++) { const a = i * Math.PI / 3 + Math.PI / 6; pen[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 1.1); }
        pen.stroke();
        pen.globalAlpha = .5;
        for (let i = 0; i < 72 * g; i++) {
          const a = i * Math.PI / 36 - Math.PI / 2;
          const l = i % 6 ? 1.15 : 1.1;
          pen.beginPath(); pen.moveTo(cx + Math.cos(a) * R * l, cy + Math.sin(a) * R * l); pen.lineTo(cx + Math.cos(a) * R * 1.19, cy + Math.sin(a) * R * 1.19); pen.stroke();
        }
        // Sombra rayada sobre el papel.
        pen.strokeStyle = '#4f3306';
        for (let i = 0; i < 15; i++) {
          const y = i / 14 * 2 - 1;
          const half = Math.sqrt(Math.max(0, 1 - y * y)) * R * .82 * g;
          pen.globalAlpha = .34 * (1 - Math.abs(y) * .6);
          pen.beginPath(); pen.moveTo(cx + R * .16 - half, cy + R * 1.2 + y * R * .11); pen.lineTo(cx + R * .16 + half, cy + R * 1.2 + y * R * .11); pen.stroke();
        }
        pen.globalAlpha = 1;

        const P = V.map(v => { const r = turn(q, v); const z = 4.2 / (4.2 - r[2]); return [cx + r[0] * R * z, cy + r[1] * R * z]; });
        const ink = ease((s.age - .35) / 1.5);
        FACES.map(face => ({ face, n: turn(q, face.n) })).filter(item => item.n[2] > .16).sort((a, b) => a.n[2] - b.n[2]).forEach(({ face, n }) => {
          const [A, B, C] = face.v.map(i => P[i]);
          const shade = clamp(.94 - dot(n, light) * .95);
          pen.beginPath(); pen.moveTo(...A); pen.lineTo(...B); pen.lineTo(...C); pen.closePath();
          pen.fillStyle = '#f7eed7';
          pen.fill();
          const front = clamp((n[2] - .86) / .12);
          if (front > 0) {
            const gold = pen.createLinearGradient(A[0], A[1], (B[0] + C[0]) / 2, (B[1] + C[1]) / 2);
            gold.addColorStop(0, '#f5dc93'); gold.addColorStop(.45, '#d1a92e'); gold.addColorStop(1, '#f0cf74');
            pen.globalAlpha = front * .85 * ink; pen.fillStyle = gold; pen.fill(); pen.globalAlpha = 1;
          }
          // Talla dulce: el grosor de la línea da la sombra.
          pen.strokeStyle = '#4a2c0c';
          const lines = Math.round(clamp(R / 9, 12, 26));
          const at = (X, Y, f) => [X[0] + (Y[0] - X[0]) * f, X[1] + (Y[1] - X[1]) * f];
          pen.lineWidth = .25 + shade * shade * 2.3;
          pen.globalAlpha = (.28 + shade * .62) * (1 - front * .75);
          pen.beginPath();
          for (let i = 1; i < lines * ink; i++) { pen.moveTo(...at(A, B, i / lines)); pen.lineTo(...at(A, C, i / lines)); }
          pen.stroke();
          if (shade > .52) {
            pen.globalAlpha = (shade - .52) * 1.5;
            pen.lineWidth = .8;
            pen.beginPath();
            for (let i = 1; i < lines * ink; i++) { pen.moveTo(...at(B, A, i / lines)); pen.lineTo(...at(B, C, i / lines)); }
            pen.stroke();
          }
          pen.globalAlpha = ink;
          pen.lineWidth = 1.7;
          pen.lineJoin = 'round';
          pen.strokeStyle = '#3a2108';
          pen.beginPath(); pen.moveTo(...A); pen.lineTo(...B); pen.lineTo(...C); pen.closePath(); pen.stroke();
          // Número en el plano de la cara, sobre un hueco limpio.
          const mid = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
          const up = [A[0] - mid[0], A[1] - mid[1]];
          const right = [(C[0] - B[0]) / 2 * 1.155, (C[1] - B[1]) / 2 * 1.155];
          const flip = right[0] * -up[1] + right[1] * up[0] < 0 ? -1 : 1;
          pen.save();
          pen.transform(right[0] / 100 * flip, right[1] / 100 * flip, -up[0] / 100, -up[1] / 100, mid[0], mid[1]);
          if (front < .5) { pen.globalAlpha = .9 * ink; pen.fillStyle = '#f7eed7'; pen.beginPath(); pen.ellipse(0, 2, 34, 29, 0, 0, 7); pen.fill(); }
          pen.globalAlpha = clamp((n[2] - .16) * 2.4) * ink;
          pen.fillStyle = '#3a2108';
          pen.font = "400 58px 'IM Fell English SC',Georgia,serif";
          pen.textAlign = 'center';
          pen.textBaseline = 'middle';
          pen.fillText(face.num, 0, 2);
          if (face.num === 6 || face.num === 9) pen.fillRect(-13, 28, 26, 3.5);
          pen.restore();
          pen.globalAlpha = 1;
        });
      }
    };
  });
})();
