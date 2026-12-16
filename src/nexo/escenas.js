/*
 * NEXO · Escenas vivas (window.NEXO_ESCENAS). Cada sistema es un lugar distinto:
 * - una escena dibujada detrás del contenido (src/<sistema>/<sistema>-escena.js, que se carga al abrirlo);
 * - una forma propia de abrirse desde la portada («umbral»);
 * - en el inicio de campaña, lo que une las casillas (hilo rojo, ruta…).
 * El motor pone en la raíz del sistema data-modo: portada, campanas, campana, manual o ficha. En la portada la escena
 * manda; en una ficha se aparta, y en pantallas táctiles se queda quieta para no gastar batería.
 * Con movimiento reducido se dibuja una sola imagen fija y no hay umbral.
 */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');
  const FILES = {
    dnd: './src/dnd/dnd-escena.js?v=1',
    vtm: './src/vampiro/vampire-escena.js?v=1',
    da: './src/vampiro/vampire-da-escena.js?v=1',
    tor: './src/tormentas/tormentas-escena.js?v=1',
    cth: './src/cthulhu/cthulhu-escena.js?v=1',
    pf: './src/pathfinder/pathfinder-escena.js?v=2',
    trv: './src/traveller/traveller-escena.js?v=1'
  };
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = './src/nexo/escenas.css?v=1';
  document.head.append(css);

  const makers = {};
  const asked = new Set();
  function ask(name) {
    if (asked.has(name) || !FILES[name]) return;
    asked.add(name);
    const script = document.createElement('script');
    script.src = FILES[name];
    script.onerror = () => asked.delete(name);
    document.head.append(script);
  }

  // Puntero suavizado, de 0 a 1 sobre la ventana. «quiet» son los segundos que lleva parado.
  const pointer = { x: .7, y: .4, tx: .7, ty: .4, at: 0 };
  document.addEventListener('pointermove', event => {
    pointer.tx = event.clientX / innerWidth;
    pointer.ty = event.clientY / innerHeight;
    pointer.at = performance.now();
  }, { passive: true });

  // ───────────── Un escenario por raíz de sistema ─────────────
  const stages = new Map();
  const BAND = 196;
  let running = 0;
  let last = 0;

  function modeOf(host) {
    if (host.id === 'gameSelector') return host.querySelector('.ap-manual,.ap-search') ? 'manual' : 'portada';
    if (host.querySelector('.dnd-editor-head,.vtm-editor-head,.tor-editor-head,.cth-editor-head,.pf-editor-head')) return 'ficha';
    if (host.querySelector('.ap-manual,.ap-search')) return 'manual';
    const tab = host.querySelector('.ap-tab.is-active')?.dataset.apTab;
    if (tab === 'campanas') return host.querySelector('[data-ap-new]') ? 'campanas' : 'campana';
    return tab ? 'portada' : 'ficha';
  }
  const nameOf = host => host.matches('.dnd') ? 'dnd' : host.matches('.vtm-da') ? 'da' : host.matches('.vtm') ? 'vtm'
    : host.matches('.tor') ? 'tor' : host.matches('.cth') ? 'cth' : host.matches('.pf') ? 'pf' : 'trv';
  const shown = host => host.isConnected && !host.hidden && host.getClientRects().length > 0;

  function build(stage, name) {
    stage.layer?.remove();
    const layer = document.createElement('div');
    layer.className = `esc esc-${name}`;
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    Object.assign(stage, { name, layer, canvas, scene: null, w: 0, h: 0, born: 0 });
    try { stage.scene = makers[name]({ canvas, host: stage.host, layer }); } catch (error) { console.warn('NEXO: la escena no se puede dibujar aquí', error); }
    // Sin escena (por ejemplo, sin WebGL) se queda el fondo de siempre.
    stage.host.classList.toggle('esc-on', Boolean(stage.scene));
  }
  function sync(host) {
    const stage = stages.get(host);
    if (!shown(host)) { stage.mode = ''; return; }
    const name = nameOf(host);
    const mode = modeOf(host);
    if (host.dataset.modo !== mode) host.dataset.modo = mode;
    if (mode === 'campana' && !host.querySelector('.esc-links')) links(host);
    if (!makers[name]) { ask(name); return; }
    if (stage.name !== name) build(stage, name);
    if (!stage.scene) return;
    const place = stage.scene.place?.(host) || host;
    if (stage.layer.parentNode !== place) place.prepend(stage.layer);
    if (stage.mode !== mode) {
      // Entre portada y campañas la escena sigue donde estaba; en lo demás vuelve a empezar.
      const front = ['portada', 'campanas'];
      if (!front.includes(stage.mode) || !front.includes(mode)) stage.born = performance.now();
      stage.mode = mode;
      stage.layer.dataset.modo = mode;
      stage.painted = false;
    }
    stage.scene.sync?.(host, mode);
    wake();
  }
  function add(host) {
    if (stages.has(host)) return;
    stages.set(host, { host, mode: '' });
    new MutationObserver(() => sync(host)).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    sync(host);
  }

  function measure(stage) {
    const w = stage.layer.clientWidth;
    const h = stage.layer.clientHeight;
    if (!w || !h) return false;
    const scale = stage.scene.scale ? stage.scene.scale() : lite ? 1 : Math.min(devicePixelRatio || 1, 1.5);
    if (stage.w !== w || stage.h !== h || stage.k !== scale) {
      Object.assign(stage, { w, h, k: scale, painted: false });
      stage.canvas.width = Math.round(w * scale);
      stage.canvas.height = Math.round(h * scale);
      stage.scene.resize?.(w, h, scale);
    }
    return true;
  }
  // Si durante un par de segundos el navegador no llega a unas 40 imágenes por segundo, la escena baja el ritmo y la
  // nitidez y ya no vuelve a subirlos. Los huecos largos son pausas (otra pestaña, otra vista) y no cuentan.
  let lite = false;
  let slow = 0;
  function tire(gap) {
    if (lite || gap > 250) return;
    slow = Math.max(0, slow + (gap > 25 ? gap : -gap * 2));
    if (slow > 2000) { lite = true; stages.forEach(stage => { stage.painted = false; }); }
  }
  function tick(now) {
    running = 0;
    let alive = false;
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    tire(now - last);
    last = now;
    const ease = 1 - Math.exp(-dt * 5);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    for (const stage of stages.values()) {
      if (!stage.scene || !shown(stage.host)) continue;
      // Fuera de las portadas basta con la mitad de imágenes por segundo, y también en un equipo que va justo.
      const pace = !lite && (stage.mode === 'portada' || stage.mode === 'campanas') ? 14 : 30;
      if (stage.painted && now - stage.drawn < pace) { alive = true; continue; }
      if (!measure(stage)) continue;
      const age = (now - stage.born) / 1000;
      const frozen = still.matches || (touch.matches && stage.mode === 'ficha' && age > 1.2);
      if (frozen && stage.painted) continue;
      alive ||= !frozen;
      const step = Math.min(.1, (now - (stage.drawn || now)) / 1000);
      stage.drawn = now;
      const view = stage.layer.getBoundingClientRect();
      if (view.bottom < 0 || view.top > innerHeight) continue;
      // En pantallas estrechas la portada reserva una banda bajo las pestañas (escenas.css) y la escena se mueve con ella.
      const small = stage.w < 960;
      const cover = small && (stage.mode === 'portada' || stage.mode === 'campanas');
      const heading = cover && stage.host.querySelector('.selector-heading');
      const tabs = cover && stage.host.querySelector('.ap-tabs');
      const top = heading ? heading.getBoundingClientRect().top : tabs ? tabs.getBoundingClientRect().bottom : null;
      stage.scene.draw({
        w: stage.w, h: stage.h, k: stage.k, dt: step, t: still.matches ? 40 : now / 1000, age: still.matches ? 40 : age,
        mode: stage.mode, still: still.matches, small, by: top !== null ? top - view.top + BAND / 2 : stage.h * .17, band: BAND,
        px: pointer.x * innerWidth - view.left, py: pointer.y * innerHeight - view.top, quiet: pointer.at ? (now - pointer.at) / 1000 : 0
      });
      stage.painted = true;
    }
    if (alive) wake();
  }
  function wake() { if (!running) running = requestAnimationFrame(tick); }
  addEventListener('resize', () => { stages.forEach(stage => { stage.painted = false; if (stage.mode === 'campana') links(stage.host); }); wake(); });
  // Sin animación, la imagen fija solo se repinta para seguir a su banda al desplazarse.
  document.addEventListener('scroll', () => {
    if (!still.matches || innerWidth >= 960) return;
    stages.forEach(stage => { stage.painted = false; });
    wake();
  }, { capture: true, passive: true });
  still.addEventListener?.('change', () => { stages.forEach(stage => { stage.painted = false; }); wake(); });

  // ───────────── Inicio de campaña: lo que une las casillas ─────────────
  // Cthulhu las une con hilo rojo y chinchetas; Pathfinder, con la ruta de la expedición; Tormentas, con luz.
  const LINKED = ['cth', 'pf', 'tor'];
  function links(host) {
    host.querySelector('.esc-links')?.remove();
    const name = nameOf(host);
    const grid = host.querySelector('.ap-tiles');
    if (!grid || !LINKED.includes(name)) return;
    const tiles = [...grid.children].filter(node => node.matches('.ap-tile'));
    const pins = tiles.map(tile => {
      const lift = parseFloat(getComputedStyle(tile).translate.split(' ')[1]) || 0;
      return [tile.offsetLeft + tile.offsetWidth / 2, tile.offsetTop + lift + (name === 'cth' ? 12 : tile.offsetHeight / 2)];
    });
    const reach = tiles[0].offsetWidth * (innerWidth < 960 ? .66 : .82);
    if (pins.length < 2) return;
    // Recorrido en zigzag: cada fila en sentido contrario a la anterior.
    const rows = [];
    pins.forEach(pin => { const row = rows.find(r => Math.abs(r[0][1] - pin[1]) < 40); if (row) row.push(pin); else rows.push([pin]); });
    const path = rows.flatMap((row, i) => (i % 2 ? [...row].reverse() : row));
    const sag = name === 'cth' ? 16 : name === 'pf' ? 26 : 0;
    const d = path.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [a, b] = path[i - 1];
      if (Math.abs(a - x) > 4) return `Q${(a + x) / 2} ${(b + y) / 2 + sag} ${x} ${y}`;
      const side = name === 'cth' ? (x > grid.clientWidth / 2 ? reach : -reach) : 0;
      return `C${x + side} ${b + (y - b) * .25} ${x + side} ${b + (y - b) * .75} ${x} ${y}`;
    }).join('');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `esc-links esc-links-${name}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<path class="esc-links-shade" d="${d}" pathLength="1"/><path class="esc-links-line" d="${d}" pathLength="1"/>${path.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" style="--i:${i}"/>`).join('')}`;
    grid.append(svg);
  }

  // ───────────── Umbral: cada sistema se abre a su manera ─────────────
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  function curtain(className, markup, frames, options) {
    const node = document.createElement('div');
    node.className = `esc-umbral ${className}`;
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = markup;
    document.body.append(node);
    const run = (frames ? node : node.firstElementChild).animate(frames || [{ opacity: 1 }, { opacity: 1 }], options);
    run.finished.catch(() => {}).then(() => node.remove());
    return node;
  }
  // Borde inferior con goterones para la cortina de sangre.
  function drips() {
    let d = 'M0 0H100V70';
    for (let i = 10; i > 0; i--) { const x = i * 10; const drop = 72 + ((i * 37) % 28); d += `C${x - 1} ${drop} ${x - 4} ${drop} ${x - 5} 74S${x - 9} 66 ${x - 10} 70`; }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}Z"/></svg>`;
  }
  function bolt() {
    let x = 62; let y = 0; let d = `M${x} 0`; let fork = '';
    while (y < 100) { y += 5 + Math.random() * 8; x += (Math.random() - .55) * 11; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; if (!fork && y > 34) fork = `M${x.toFixed(1)} ${y.toFixed(1)}l9 8l3 9l10 7`; }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}${fork}"/></svg>`;
  }
  const THRESHOLDS = {
    dnd(host) {
      const book = host.querySelector('.dnd-book');
      if (!book) return;
      const cover = document.createElement('div');
      cover.className = 'esc-tapa';
      cover.setAttribute('aria-hidden', 'true');
      cover.innerHTML = `<span>${window.NEXO_ICONS?.dnd || ''}</span>`;
      book.append(cover);
      cover.animate([
        { transform: 'perspective(2400px) rotateY(0deg)', filter: 'brightness(1)' },
        { transform: 'perspective(2400px) rotateY(-96deg)', filter: 'brightness(.45)' }
      ], { duration: 900, delay: 120, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).finished.catch(() => {}).then(() => cover.remove());
    },
    vtm(host) {
      curtain('esc-umbral-vtm', drips(), [{ transform: 'translateY(-12%)' }, { transform: 'translateY(112%)' }], { duration: 1050, easing: 'cubic-bezier(.55,0,.35,1)' });
      host.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 900, easing: 'cubic-bezier(.55,0,.35,1)' });
    },
    da(host) {
      host.animate([{ clipPath: 'inset(0 50% 0 50%)', filter: 'brightness(.7)' }, { clipPath: 'inset(0 0% 0 0%)', filter: 'none' }], { duration: 900, easing: 'cubic-bezier(.6,0,.15,1)' });
      curtain('esc-umbral-da', '<i></i><i></i>', null, { duration: 900 }).querySelectorAll('i').forEach((rod, i) => rod.animate([
        { transform: 'translateX(0)' }, { transform: `translateX(${i ? 52 : -52}vw)` }
      ], { duration: 900, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both' }));
    },
    tor(host) {
      curtain('esc-umbral-tor', bolt(), [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: .25, offset: .2 }, { opacity: .85, offset: .28 }, { opacity: 0 }], { duration: 850, easing: 'linear' });
      host.animate([{ filter: 'brightness(0)' }, { filter: 'brightness(2.4)', offset: .1 }, { filter: 'brightness(.5)', offset: .24 }, { filter: 'brightness(1.5)', offset: .34 }, { filter: 'none' }], { duration: 950, easing: 'linear' });
    },
    cth(host) {
      host.animate([
        { clipPath: 'ellipse(75% 0% at 50% 48%)', filter: 'blur(5px)' }, { clipPath: 'ellipse(75% 16% at 50% 48%)', filter: 'blur(4px)', offset: .26 },
        { clipPath: 'ellipse(75% 1% at 50% 48%)', filter: 'blur(4px)', offset: .42 }, { clipPath: 'ellipse(130% 130% at 50% 48%)', filter: 'none' }
      ], { duration: 1150, easing: 'cubic-bezier(.4,0,.2,1)' });
    },
    pf(host) {
      const size = Math.hypot(innerWidth, innerHeight);
      host.animate([{ clipPath: 'circle(0px at 72% 42%)' }, { clipPath: `circle(${size}px at 72% 42%)` }], { duration: 1000, easing: 'cubic-bezier(.6,0,.25,1)' });
      curtain('esc-umbral-pf', '<i></i>', null, { duration: 800 }).querySelector('i').animate([
        { transform: 'scale(0) rotate(-120deg)', opacity: 1 }, { transform: 'scale(1) rotate(20deg)', opacity: 0 }
      ], { duration: 800, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'both' });
    },
    trv(host) {
      // Solo opacidad: un transform o un filter encerraría la escena, que es fija, en la caja del apartado.
      host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: OUT });
    }
  };
  function cross(host) {
    if (still.matches || !Element.prototype.animate) return;
    THRESHOLDS[nameOf(host)]?.(host);
  }

  // Los sistemas se añaden a <body> la primera vez que se abren.
  const HOSTS = '.dnd,.vtm,.tor,.cth,.pf';
  const scan = () => {
    document.querySelectorAll(HOSTS).forEach(node => { if (node.parentElement === document.body) add(node); });
    // El inicio de una partida de Traveller ya lleva su foto del planeta: la escena es solo para la portada.
    const traveller = document.getElementById('gameSelector');
    if (traveller) add(traveller);
  };
  new MutationObserver(scan).observe(document.body, { childList: true });
  scan();

  // «nexo-<sistema>-open» y «nexo-system-selected» los ponen los propios sistemas al abrirse.
  const OPEN = { 'nexo-dnd-open': '.dnd', 'nexo-vampire-open': '.vtm', 'nexo-tormentas-open': '.tor', 'nexo-cthulhu-open': '.cth', 'nexo-pathfinder-open': '.pf', 'nexo-system-selected': '#gameSelector' };
  let before = new Set(root.classList);
  new MutationObserver(() => {
    const now = new Set(root.classList);
    Object.entries(OPEN).forEach(([flag, selector]) => {
      if (!now.has(flag) || before.has(flag)) return;
      const host = [...document.querySelectorAll(selector)].find(shown);
      if (!host) return;
      scan();
      sync(host);
      cross(host);
    });
    before = now;
    stages.forEach((stage, host) => sync(host));
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  // ───────────── Lo que usan las escenas ─────────────
  // Azar repetible: la misma semilla dibuja siempre la misma ciudad, la misma orla o el mismo cielo.
  const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, f) => a + (b - a) * f;
  const ease = f => 1 - (1 - clamp(f)) ** 3;
  const sheet = (w, h, k, paint) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * k));
    canvas.height = Math.max(1, Math.round(h * k));
    const pen = canvas.getContext('2d');
    pen.scale(k, k);
    paint(pen, w, h);
    return canvas;
  };

  window.NEXO_ESCENAS = {
    register(name, make) { makers[name] = make; stages.forEach((stage, host) => sync(host)); },
    tools: { random, clamp, mix, ease, sheet }
  };
})();
