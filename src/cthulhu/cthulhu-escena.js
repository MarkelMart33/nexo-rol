/*
 * NEXO · Escena de La llamada de Cthulhu: algo enorme despierta en la oscuridad. En la portada abre un ojo que sigue
 * al puntero y, si te quedas quieto, se fija en ti. Con una ficha abierta solo asoman los tentáculos por los bordes,
 * y se acercan más cuanta menos Cordura le queda al investigador (NEXO_CTHULHU.sanity).
 */
(() => {
  const { random, clamp, mix, ease, sheet } = window.NEXO_ESCENAS.tools;

  function iris(size) {
    const rnd = random(7);
    return sheet(size, size, 1, pen => {
      const c = size / 2;
      const base = pen.createRadialGradient(c, c, size * .05, c, c, c);
      base.addColorStop(0, '#d6f5c8');
      base.addColorStop(.28, '#7fd1a8');
      base.addColorStop(.68, '#22674f');
      base.addColorStop(.93, '#08221a');
      base.addColorStop(1, '#030c09');
      pen.fillStyle = base;
      pen.beginPath(); pen.arc(c, c, c, 0, 7); pen.fill(); pen.clip();
      for (let i = 0; i < 260; i++) {
        const a = rnd() * 7;
        const from = c * (.16 + rnd() * .16);
        const to = c * (.55 + rnd() * .42);
        const bend = a + (rnd() - .5) * .22;
        pen.strokeStyle = rnd() < .5 ? `rgba(220,255,214,${.06 + rnd() * .22})` : `rgba(4,30,22,${.14 + rnd() * .32})`;
        pen.lineWidth = .5 + rnd() * 1.7;
        pen.beginPath();
        pen.moveTo(c + Math.cos(a) * from, c + Math.sin(a) * from);
        pen.quadraticCurveTo(c + Math.cos(bend) * (from + to) / 2, c + Math.sin(bend) * (from + to) / 2, c + Math.cos(a) * to, c + Math.sin(a) * to);
        pen.stroke();
      }
    });
  }

  window.NEXO_ESCENAS.register('cth', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const glass = iris(420);
    const rnd = random(31);
    const arms = Array.from({ length: 15 }, () => ({ phase: rnd() * 9, pace: .35 + rnd() * .35, curl: (rnd() - .5) * 2, size: rnd() }));
    let lid = 0;
    let blink = 4;
    let shut = 0;
    let gx = 0;
    let gy = 0;
    let dread = .35;
    let sanity = null;

    function tentacle(arm, x, y, angle, length, width, s, tone) {
      const N = 30;
      const left = [];
      const right = [];
      const suckers = [];
      let a = angle;
      for (let i = 0; i <= N; i++) {
        const f = i / N;
        const pull = s.still ? 0 : Math.sin(Math.atan2(s.py - y, s.px - x) - a);
        a += (Math.sin(s.t * arm.pace + i * .23 + arm.phase) * .05 + arm.curl * .055 * f + pull * .014 * f) * (1 + f);
        x += Math.cos(a) * length / N;
        y += Math.sin(a) * length / N;
        const r = width * (1 - f) ** .82 * .5 + .6;
        const nx = -Math.sin(a);
        const ny = Math.cos(a);
        left.push([x + nx * r, y + ny * r]);
        right.push([x - nx * r, y - ny * r]);
        if (i % 2 && f < .94) suckers.push([x + nx * r * .55, y + ny * r * .55, r * .36, a]);
      }
      pen.beginPath();
      left.forEach((p, i) => pen[i ? 'lineTo' : 'moveTo'](...p));
      for (let i = N; i >= 0; i--) pen.lineTo(...right[i]);
      pen.closePath();
      const skin = pen.createLinearGradient(...left[0], ...left[N]);
      skin.addColorStop(0, '#030807');
      skin.addColorStop(.6, tone > .5 ? '#0d2a22' : '#081a15');
      skin.addColorStop(1, tone > .5 ? '#1a4a3b' : '#0e2b23');
      pen.fillStyle = skin;
      pen.fill();
      // Canto iluminado por la luz espectral y ventosas por dentro.
      pen.strokeStyle = `rgba(127,209,168,${.14 + tone * .42})`;
      pen.lineWidth = 1.2;
      pen.beginPath();
      right.forEach((p, i) => pen[i ? 'lineTo' : 'moveTo'](...p));
      pen.stroke();
      for (const [sx, sy, r, turn] of suckers) {
        pen.fillStyle = `rgba(143,196,168,${.1 + tone * .24})`;
        pen.beginPath(); pen.ellipse(sx, sy, r * 1.05, r * .72, turn, 0, 7); pen.fill();
        pen.fillStyle = 'rgba(2,10,8,.75)';
        pen.beginPath(); pen.ellipse(sx, sy, r * .5, r * .34, turn, 0, 7); pen.fill();
      }
    }

    function eye(s, cx, cy, R) {
      const { w, h } = s;
      const ry = R * .62 * lid;
      const glow = pen.createRadialGradient(cx, cy, R * .2, cx, cy, R * 2.3);
      glow.addColorStop(0, `rgba(95,190,146,${.26 * lid})`);
      glow.addColorStop(1, 'rgba(20,70,54,0)');
      pen.fillStyle = glow;
      pen.fillRect(0, 0, w, h);
      const shape = () => {
        pen.beginPath();
        pen.moveTo(cx - R, cy + R * .06);
        pen.bezierCurveTo(cx - R * .5, cy - ry * 1.28, cx + R * .5, cy - ry * 1.34, cx + R, cy - R * .05);
        pen.bezierCurveTo(cx + R * .5, cy + ry * 1.16, cx - R * .55, cy + ry * 1.2, cx - R, cy + R * .06);
        pen.closePath();
      };
      pen.save();
      shape();
      pen.clip();
      const white = pen.createRadialGradient(cx - R * .15, cy - R * .12, R * .1, cx, cy, R);
      white.addColorStop(0, '#9fb79a');
      white.addColorStop(.6, '#3d5b49');
      white.addColorStop(1, '#07130f');
      pen.fillStyle = white;
      pen.fillRect(cx - R, cy - R, R * 2, R * 2);
      const follow = s.still ? 1 : 1 - Math.exp(-s.dt * 4);
      gx += ((s.still ? -.5 : clamp((s.px - cx) / (w * .5), -1, 1)) - gx) * follow;
      gy += ((s.still ? .1 : clamp((s.py - cy) / (h * .5), -1, 1)) - gy) * follow;
      const ix = cx + gx * R * .34;
      const iy = cy + gy * R * .16;
      const ir = R * .5;
      pen.drawImage(glass, ix - ir, iy - ir, ir * 2, ir * 2);
      // Pupila horizontal, de cefalópodo; se dilata cuando el puntero se queda quieto.
      const fixed = s.quiet > 3;
      const wide = ir * (fixed ? .68 : .56);
      const tall = ir * (fixed ? .3 : .17) * (1 + Math.sin(s.t * 1.3) * .05);
      pen.fillStyle = '#010403';
      pen.beginPath();
      pen.moveTo(ix - wide, iy - tall * .4);
      pen.bezierCurveTo(ix - wide * .6, iy - tall * 1.5, ix - wide * .2, iy - tall * .5, ix, iy - tall * .55);
      pen.bezierCurveTo(ix + wide * .2, iy - tall * .5, ix + wide * .6, iy - tall * 1.5, ix + wide, iy - tall * .4);
      pen.bezierCurveTo(ix + wide * .8, iy + tall * 1.5, ix - wide * .8, iy + tall * 1.5, ix - wide, iy - tall * .4);
      pen.fill();
      pen.fillStyle = 'rgba(232,255,240,.8)';
      pen.beginPath(); pen.ellipse(cx - R * .16, cy - R * .2, R * .075, R * .045, -.5, 0, 7); pen.fill();
      const dark = pen.createLinearGradient(0, cy - ry, 0, cy + ry);
      dark.addColorStop(0, 'rgba(0,6,4,.92)');
      dark.addColorStop(.38, 'rgba(0,6,4,0)');
      dark.addColorStop(.8, 'rgba(0,6,4,0)');
      dark.addColorStop(1, 'rgba(0,6,4,.6)');
      pen.fillStyle = dark;
      pen.fillRect(cx - R, cy - R, R * 2, R * 2);
      pen.restore();
      pen.strokeStyle = 'rgba(127,209,168,.5)';
      pen.lineWidth = 1.6;
      shape();
      pen.stroke();
      // Pliegues del párpado.
      for (let i = 1; i < 7; i++) {
        const up = ry * (1.3 + i * .22) + R * .05 * i;
        const spread = R * (1 + i * .035);
        pen.strokeStyle = `rgba(90,160,128,${.2 - i * .026})`;
        pen.lineWidth = 2.4 - i * .22;
        pen.beginPath();
        pen.moveTo(cx - spread, cy + R * .05);
        pen.bezierCurveTo(cx - R * .55, cy - up, cx + R * .55, cy - up * 1.04, cx + spread, cy - R * .06);
        pen.stroke();
        if (i > 4) continue;
        pen.beginPath();
        pen.moveTo(cx - spread, cy + R * .08);
        pen.bezierCurveTo(cx - R * .55, cy + up * .9, cx + R * .5, cy + up * .88, cx + spread, cy - R * .03);
        pen.stroke();
      }
    }

    return {
      // Se llama con cada cambio de la ficha, así que perder Cordura se nota al momento.
      sync(host, mode) { sanity = mode === 'ficha' ? window.NEXO_CTHULHU?.sanity?.() ?? null : null; },
      draw(s) {
        const { w, h, k } = s;
        const front = s.mode === 'portada' || s.mode === 'campanas';
        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.globalAlpha = 1;
        pen.clearRect(0, 0, w, h);
        const goal = sanity === null ? .35 : clamp(1 - sanity / 75);
        dread += (goal - dread) * (s.still ? 1 : Math.min(1, s.dt * .9));
        // Parpadea de vez en cuando; si nadie se mueve, se abre del todo.
        if (!s.still && (blink -= s.dt) < 0) { shut = .22; blink = 4 + Math.random() * 7; }
        shut -= s.dt;
        let open = 0;
        if (front) open = s.still ? .85 : shut > 0 ? 0 : clamp((s.age - .9) / 1.6) * (s.quiet > 3 ? 1 : .78);
        lid += (open - lid) * (s.still ? 1 : 1 - Math.exp(-s.dt * (shut > 0 ? 22 : 5)));
        if (lid > .02) {
          if (s.small) eye(s, w * .5, s.by, Math.min(w * .42, s.band * .9));
          else eye(s, w * .77, h * .44, Math.min(w * .185, h * .34));
        }
        const grow = ease(s.age / 2.4);
        const unit = s.small ? .5 : 1;
        if (front) {
          const list = arms.slice(0, s.small ? 6 : 10);
          list.forEach((arm, i) => {
            const f = i / (list.length - 1);
            const tone = .25 + arm.size * .75;
            const length = h * mix(.3, .66, arm.size) * mix(.7, 1.15, f) * grow * (s.small ? .55 : 1);
            pen.globalAlpha = .55 + tone * .45;
            tentacle(arm, mix(w * (s.small ? .55 : .5), w * 1.04, f), h + 24, -Math.PI / 2 + arm.curl * .16 - f * .28, length, (40 + arm.size * 46) * unit, s, tone);
          });
        } else {
          // Por los bordes, hacia la ficha.
          arms.forEach((arm, i) => {
            if (i / arms.length > .34 + dread) return;
            const right = i % 2;
            const length = (70 + dread * 330) * (.6 + arm.size * .6) * grow * unit;
            pen.globalAlpha = .9;
            tentacle(arm, right ? w + 16 : -16, h * (.16 + Math.floor(i / 2) / 7 * .86), right ? Math.PI : 0, length, (26 + arm.size * 26) * unit, s, .3 + arm.size * .5);
          });
        }
        pen.globalAlpha = 1;
      }
    };
  });
})();
