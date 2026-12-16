/*
 * NEXO · Escena de Traveller: salida de salto y mundo en proyección. Las estrellas se estiran un instante al llegar y
 * el planeta se dibuja por puntos, con su órbita y una nave que la recorre.
 */
(() => {
  const { random, clamp, ease } = window.NEXO_ESCENAS.tools;

  window.NEXO_ESCENAS.register('trv', ({ canvas }) => {
    const pen = canvas.getContext('2d');
    if (!pen) return null;
    const rnd = random(1977);
    const stars = Array.from({ length: 240 }, () => ({ a: rnd() * Math.PI * 2, d: .05 + rnd() ** .6, z: .3 + rnd() * .7 }));
    // Continentes: suma de ondas sobre la esfera, siempre los mismos.
    const waves = Array.from({ length: 7 }, () => [(rnd() - .5) * 9, (rnd() - .5) * 9, (rnd() - .5) * 9, rnd() * 7]);
    const dots = [];
    const N = innerWidth < 700 ? 1100 : 2300;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const p = [Math.cos(a) * r, y, Math.sin(a) * r];
      const land = waves.reduce((sum, [fx, fy, fz, f]) => sum + Math.sin(p[0] * fx + p[1] * fy + p[2] * fz + f), 0) > .15;
      if (land || i % 3 === 0) dots.push([...p, land ? 1 : .42]);
    }

    return {
      draw(s) {
        const { w, h, k, t } = s;
        const front = s.mode === 'portada';
        pen.setTransform(k, 0, 0, k, 0, 0);
        pen.globalAlpha = 1;
        pen.clearRect(0, 0, w, h);
        const vx = s.small ? w * .5 : w * .74;
        const vy = s.small ? s.by : h * .5;
        const jump = s.still ? 0 : (1 - clamp(s.age / 1.15)) ** 2;
        const reach = Math.hypot(w, h) * .8;
        pen.strokeStyle = jump > .05 ? '#a6f2ec' : '#dff4f2';
        pen.lineCap = 'round';
        for (const star of stars) {
          if (!s.still) {
            star.d += s.dt * star.z * (.004 + jump * 2.4) * (.3 + star.d);
            if (star.d > 1.15) star.d = .04 + Math.random() * .1;
          }
          const cos = Math.cos(star.a) * reach;
          const sin = Math.sin(star.a) * reach;
          const tail = star.d * (1 - jump * .34 * star.z);
          pen.globalAlpha = clamp(star.d * 2.4) * star.z * (front ? .8 : .5);
          pen.lineWidth = .7 + star.z * .9;
          pen.beginPath();
          pen.moveTo(vx + cos * star.d, vy + sin * star.d);
          pen.lineTo(vx + cos * tail + .1, vy + sin * tail);
          pen.stroke();
        }
        const show = ease((s.age - .35) / 1.3);
        if (!front || show <= 0) return;

        const R = (s.small ? Math.min(w * .3, s.band * .39) : Math.min(h * .36, w * .24)) * (.6 + .4 * show);
        const cx = s.small ? w * .5 : w * .79;
        const cy = vy;
        const air = pen.createRadialGradient(cx, cy, R * .7, cx, cy, R * 1.5);
        air.addColorStop(0, 'rgba(40,130,134,.2)');
        air.addColorStop(.36, 'rgba(117,231,223,.15)');
        air.addColorStop(1, 'rgba(117,231,223,0)');
        pen.globalAlpha = show;
        pen.fillStyle = air;
        pen.beginPath(); pen.arc(cx, cy, R * 1.5, 0, 7); pen.fill();

        // Órbita con la nave: la mitad de atrás pasa por detrás del mundo.
        const orbit = a => {
          const x = Math.cos(a) * 1.42;
          const y = Math.sin(a) * 1.42 * .26;
          return [cx + (x * .94 - y * .34) * R, cy + (x * .2 + y) * R];
        };
        const arc = (from, to) => {
          pen.beginPath();
          for (let i = 0; i <= 60; i++) pen[i ? 'lineTo' : 'moveTo'](...orbit(from + (to - from) * i / 60));
          pen.stroke();
        };
        const ship = t * .22;
        const behind = Math.sin(ship) < 0;
        const craft = () => {
          pen.lineWidth = 2;
          for (let i = 1; i < 26; i++) {
            pen.globalAlpha = (1 - i / 26) * show;
            pen.beginPath(); pen.moveTo(...orbit(ship - i * .018)); pen.lineTo(...orbit(ship - (i - 1) * .018)); pen.stroke();
          }
          const p = orbit(ship);
          const n = orbit(ship + .02);
          pen.save();
          pen.globalAlpha = show;
          pen.translate(...p);
          pen.rotate(Math.atan2(n[1] - p[1], n[0] - p[0]));
          pen.fillStyle = '#eafffd';
          pen.beginPath(); pen.moveTo(11, 0); pen.lineTo(-7, -5.5); pen.lineTo(-4, 0); pen.lineTo(-7, 5.5); pen.fill();
          pen.restore();
        };
        pen.strokeStyle = '#75e7df';
        pen.lineWidth = 1;
        pen.globalAlpha = .28 * show;
        arc(Math.PI, Math.PI * 2);
        if (behind) craft();

        pen.fillStyle = '#07141c';
        pen.globalAlpha = .8 * show;
        pen.beginPath(); pen.arc(cx, cy, R * .985, 0, 7); pen.fill();
        const turn = t * .09 + (s.still ? 0 : (s.px / innerWidth - .5) * .35);
        const cos = Math.cos(turn);
        const sin = Math.sin(turn);
        const ct = Math.cos(.38);
        const st = Math.sin(.38);
        const scan = t * .16 % 1.4 * 2 - 1.4;
        for (const [x0, y0, z0, land] of dots) {
          const x = x0 * cos + z0 * sin;
          const z1 = z0 * cos - x0 * sin;
          const y = y0 * ct - z1 * st;
          const z = y0 * st + z1 * ct;
          if (z < .02) continue;
          const day = clamp(.28 - x * .6 - y * .5 + z * .35);
          pen.globalAlpha = clamp(land * (.16 + day * .95) + (Math.abs(y - scan) < .03 ? .6 : 0)) * show;
          pen.fillStyle = land > .5 ? '#9ff5ee' : '#3f9aa0';
          const r = (land > .5 ? 1.5 : 1) * (.5 + z * .7) * (R / 300 + .4);
          pen.fillRect(cx + x * R - r / 2, cy + y * R - r / 2, r, r);
        }
        pen.lineWidth = 1.2;
        pen.globalAlpha = .5 * show;
        pen.beginPath(); pen.arc(cx, cy, R, 0, 7); pen.stroke();
        pen.lineWidth = 1;
        pen.globalAlpha = .6 * show;
        arc(0, Math.PI);
        if (!behind) craft();
        pen.globalAlpha = 1;
      }
    };
  });
})();
