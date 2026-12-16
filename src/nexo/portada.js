/*
 * NEXO · Portada (window.NEXO_PORTADA). La vista principal: un inicio y una pantalla por sistema que se recorren con el
 * desplazamiento, con su objeto 3D en el centro (portada-3d.js) y un menú fijo para ir directo a cualquiera.
 * Aquí viven el marcado, el menú y la medida del desplazamiento. Quién abre cada sistema lo decide terminal-shell.js.
 */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // «title» va en las letras propias de cada sistema, una línea por elemento.
  const SYSTEMS = [
    { id: 'traveller', short: 'Traveller', icon: 'traveller', title: ['Traveller'], tag: 'Ciencia ficción lejana',
      text: 'Compra barato en un mundo y vende caro en el siguiente. Aquí llevas la cartera, la bodega, el hangar y el mapa estelar.',
      count: () => window.NEXO_TRAVELLER?.campaigns().length, unit: ['partida guardada', 'partidas guardadas'] },
    { id: 'dnd', short: 'D&D', icon: 'dnd', title: ['Dungeons', '& Dragons'], tag: 'Reglas de 2024',
      text: 'Elige clase, especie y trasfondo, y sube de nivel sin hacer cuentas. El d20 lo pones tú.',
      count: () => window.NEXO_DND?.list().length },
    { id: 'vampire', short: 'Vampiro', icon: 'vampire', title: ['Vampiro', 'La Mascarada'], tag: 'Noches modernas, V20',
      text: 'La ciudad duerme y la Bestia no. Abraza a tu vástago, elige su clan y vigila cuánta sangre le queda.',
      count: () => window.NEXO_VAMPIRE?.list().filter(ch => ch.era !== 'da').length },
    { id: 'vampire-da', short: 'Edad Oscura', icon: 'codex', title: ['Edad', 'Oscura'], tag: 'Anno Domini 1242, V20',
      text: 'Los mismos monstruos, ocho siglos antes. Clanes y sendas para cuando la noche aún tenía señores.',
      count: () => window.NEXO_VAMPIRE?.list().filter(ch => ch.era === 'da').length },
    { id: 'tormentas', short: 'Tormentas', icon: 'tormentas', title: ['El Archivo', 'de las', 'Tormentas'], tag: 'Juego de rol del Cosmere',
      text: 'Carga tus esferas antes de que pase la tormenta. Tu héroe empieza en el nivel 1 y crece hasta el 20.',
      count: () => window.NEXO_TORMENTAS?.list().length },
    { id: 'cthulhu', short: 'Cthulhu', icon: 'cthulhu', title: ['La llamada', 'de Cthulhu'], tag: 'Séptima edición',
      text: 'Tu investigador empieza cuerdo. La ficha lleva la cuenta de todo lo que va a dejar de estarlo.',
      count: () => window.NEXO_CTHULHU?.list().length },
    { id: 'pathfinder', short: 'Pathfinder', icon: 'pathfinder', title: ['Pathfinder'], tag: 'Segunda edición Remaster',
      text: 'Golarion es enorme y tienes tres acciones por turno. Ascendencia, clase y dotes, del nivel 1 al 20.',
      count: () => window.NEXO_PATHFINDER?.list().length }
  ];
  const SHEETS = ['personaje guardado', 'personajes guardados'];

  // Letras de los títulos: son las mismas que usa cada sistema por dentro.
  const fontSheet = document.createElement('link');
  fontSheet.rel = 'stylesheet';
  fontSheet.href = 'https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@700&family=Almendra:wght@700&family=Bodoni+Moda:opsz,wght@6..96,500&family=Marcellus&family=Oxanium:wght@600&family=Special+Elite&family=UnifrakturMaguntia&display=swap';
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  // El dado, el códice y la brújula llevan letras pintadas: esperan a su fuente, pero nunca más de un momento.
  const fonts = Promise.race([wait(1500), new Promise(resolve => { fontSheet.onload = fontSheet.onerror = resolve; })
    .then(() => Promise.all(["700 40px 'Alegreya SC'", "700 40px Almendra", "40px UnifrakturMaguntia"].map(font => document.fonts.load(font, 'VNESO0123456789')))).catch(() => {})]);
  document.head.append(fontSheet);

  let hub, pages, actions, stage = null;
  let metrics = { w: 0, h: 0, tops: [], dwell: .6, stages: [] };
  let current = -1;
  let jump = false;
  let busy = false;
  // Mientras la portada está oculta el navegador pone su desplazamiento a cero: no cuenta como haber vuelto al inicio.
  let gone = false;

  // Cada letra lleva su turno (--c) para la entrada del título.
  const letters = title => {
    let turn = 0;
    return title.map(line => `<span aria-hidden="true">${[...line].map(char => char === ' ' ? ' ' : `<i style="--c:${turn++}">${esc(char)}</i>`).join('')}</span>`).join('');
  };
  function markup() {
    const icons = window.NEXO_ICONS || {};
    const screen = (system, i) => `<section class="pt-sistema" id="pt-${system.id}" data-sistema="${system.id}" aria-labelledby="pt-t-${system.id}">
      <div class="pt-pantalla">
        <div class="pt-izq"><h2 class="pt-nombre" id="pt-t-${system.id}" aria-label="${esc(system.title.join(' '))}">${letters(system.title)}</h2>
          <p class="pt-edicion">${esc(system.tag)}</p></div>
        <div class="pt-hueco" aria-hidden="true">${icons[system.icon] || ''}</div>
        <div class="pt-der"><p class="pt-cuerpo">${esc(system.text)}</p>
          <div class="pt-accion"><button class="pt-boton" type="button" data-open="${i}">Abrir ${esc(system.short)}</button><p class="pt-cuenta" data-count="${i}" hidden></p></div></div>
      </div></section>`;
    return `<div class="pt">
      <div class="pt-luz" aria-hidden="true"></div>
      <p class="pt-marca" aria-hidden="true">${[...'NEXO'].map((char, i) => `<span style="--c:${i}">${char}</span>`).join('')}</p>
      <canvas class="pt-lienzo" aria-hidden="true"></canvas>
      <header class="pt-cabecera">
        <button class="pt-enlace pt-logo" type="button" data-go="0" aria-label="NEXO, volver al inicio">NEXO</button>
        <div><button class="pt-enlace" type="button" data-dice aria-haspopup="dialog">Dados</button>
          <button class="pt-enlace pt-perfil" type="button" data-profile aria-label="Abrir tu perfil"><span dir="auto" data-profile-name>Perfil</span></button></div>
      </header>
      <p class="pt-lateral" aria-hidden="true">NEXO 7 sistemas</p>
      <main class="pt-paginas">
        <section class="pt-inicio" data-sistema="inicio" aria-labelledby="ptTitulo">
          <h1 id="ptTitulo">¿A qué jugamos esta noche?</h1>
          <div class="pt-ficha"><h2>Siete sistemas de rol en un solo sitio</h2><p>Fichas, campañas, manual y dados. Baja para verlos uno a uno o ve directo al tuyo desde el menú.</p></div>
        </section>
        ${SYSTEMS.map(screen).join('')}
      </main>
      <nav class="pt-menu" aria-label="Ir a un sistema">${SYSTEMS.map((system, i) => `<button type="button" data-go="${i + 1}" data-sistema="${system.id}" aria-label="${esc(system.title.join(' '))}">${icons[system.icon] || ''}<span aria-hidden="true">${esc(system.short)}</span></button>`).join('')}</nav>
    </div>`;
  }

  // Todo en alturas de pantalla: la cuenta la comparten el texto, el menú y el lienzo.
  function measure() {
    const w = hub.clientWidth, h = hub.clientHeight;
    if (!w || !h) return;
    hub.style.setProperty('--alto', h + 'px');
    const sections = [...pages.querySelectorAll('.pt-sistema')];
    metrics = {
      w, h,
      tops: sections.map(section => section.offsetTop / h),
      dwell: sections[0].offsetHeight / h - 1,
      // El hueco de cada objeto: en vertical depende de lo que ocupe el texto de su pantalla.
      stages: sections.map(section => {
        const box = section.querySelector('.pt-pantalla').getBoundingClientRect();
        const rect = section.querySelector('.pt-hueco').getBoundingClientRect();
        return { cx: rect.left - box.left + rect.width / 2, cy: rect.top - box.top + rect.height / 2, r: Math.min(rect.width * .42, rect.height * .385) };
      })
    };
    follow();
    stage?.wake();
  }
  const visible = () => !hub.hidden && hub.getClientRects().length > 0;
  function read() {
    if (!visible()) return null;
    const view = { ...metrics, y: hub.scrollTop / metrics.h, jump };
    jump = false;
    return view;
  }
  // Qué pantalla se está viendo: enciende su texto, su luz y su botón del menú.
  function follow() {
    if (gone) return;
    const y = hub.scrollTop / (metrics.h || 1);
    hub.style.setProperty('--y', Math.min(1.2, y).toFixed(4));
    const at = metrics.tops.findLastIndex(top => y - top > -.45) + 1;
    if (at === current) return;
    current = at;
    const root = hub.querySelector('.pt');
    root.dataset.sistema = at ? SYSTEMS[at - 1].id : 'inicio';
    pages.querySelectorAll(':scope>section').forEach((section, i) => section.classList.toggle('is-on', i === at));
    hub.querySelectorAll('.pt-menu button').forEach((button, i) => {
      if (i === at - 1) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    });
  }

  // Viaje animado hasta una pantalla. Cualquier gesto de quien navega lo corta.
  let trip = 0;
  const stop = () => { cancelAnimationFrame(trip); trip = 0; };
  function go(index, instant = false) {
    stop();
    const target = (index ? metrics.tops[index - 1] + metrics.dwell * .55 : 0) * metrics.h;
    const from = hub.scrollTop;
    if (instant || still.matches) { hub.scrollTop = target; jump = true; follow(); stage?.wake(); return; }
    const time = Math.min(1700, 650 + Math.abs(target - from) / metrics.h * 170);
    const start = performance.now();
    const travel = now => {
      const f = Math.min(1, (now - start) / time);
      hub.scrollTop = from + (target - from) * (f < .5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2);
      trip = f < 1 ? requestAnimationFrame(travel) : 0;
    };
    trip = requestAnimationFrame(travel);
  }

  // El objeto se acerca a la cámara y el sistema se abre a su manera (los umbrales de escenas.js).
  function open(index) {
    if (busy) return;
    const system = SYSTEMS[index].id;
    if (still.matches || !stage) { actions.open(system); return; }
    busy = true;
    stop();
    hub.querySelector('.pt').classList.add('is-abriendo');
    stage.open();
    setTimeout(() => {
      busy = false;
      if (!hub.hidden) actions.open(system);
      // El sistema ya tapa la portada: se deja lista para la vuelta.
      setTimeout(rest, 400);
    }, 460);
  }
  function rest() {
    hub.querySelector('.pt').classList.remove('is-abriendo');
    stage?.reset();
  }

  function refresh() {
    const user = window.NEXO_CLOUD?.user;
    const name = String(user?.user_metadata?.display_name || '').trim();
    hub.querySelector('[data-profile-name]').textContent = name || 'Perfil';
    SYSTEMS.forEach((system, i) => {
      const node = hub.querySelector(`[data-count="${i}"]`);
      let count = 0;
      try { count = system.count() || 0; } catch (error) { console.warn('NEXO: no se han podido contar las fichas', error); }
      node.hidden = !count;
      node.textContent = count ? `${count} ${(system.unit || SHEETS)[count === 1 ? 0 : 1]}` : '';
    });
  }

  async function raise() {
    const root = hub.querySelector('.pt');
    try {
      const { createStage } = await import('./portada-3d.js?v=1');
      const canvas = hub.querySelector('.pt-lienzo');
      canvas.addEventListener('webglcontextlost', () => { root.classList.add('sin-3d'); stage = null; });
      stage = await createStage({ canvas, order: SYSTEMS.map(system => system.id), read, still, fonts });
      root.classList.add('con-3d');
    } catch (error) {
      // Sin WebGL queda el emblema de cada sistema en el centro de su pantalla.
      console.warn('NEXO: la portada se queda sin 3D', error);
      root.classList.add('sin-3d');
    }
  }

  function mount(node, handlers) {
    hub = node;
    actions = handlers;
    hub.innerHTML = markup();
    pages = hub.querySelector('.pt-paginas');
    hub.addEventListener('scroll', () => { follow(); stage?.wake(); }, { passive: true });
    ['wheel', 'touchstart', 'keydown'].forEach(type => hub.addEventListener(type, stop, { passive: true }));
    hub.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button) {
        if ('go' in button.dataset) go(Number(button.dataset.go));
        else if ('open' in button.dataset) open(Number(button.dataset.open));
        else if ('dice' in button.dataset) window.NEXO_BOLSA?.open();
        else if ('profile' in button.dataset) actions.profile();
        return;
      }
      // Tocar un objeto: en el inicio lleva a su pantalla; en la suya, abre el sistema.
      const found = getSelection()?.isCollapsed === false ? -1 : stage?.pick(event.clientX, event.clientY) ?? -1;
      if (found < 0) return;
      if (current === found + 1) open(found); else go(found + 1);
    });
    hub.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !stage) return;
      hub.classList.toggle('is-tocable', !event.target.closest('button') && stage.pick(event.clientX, event.clientY) >= 0);
    }, { passive: true });
    // Flechas del menú: de un sistema al siguiente.
    hub.querySelector('.pt-menu').addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const buttons = [...event.currentTarget.children];
      const next = buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length];
      next.focus({ preventScroll: true });
    });
    new ResizeObserver(() => {
      // Al cambiar de tamaño se sigue viendo la misma pantalla.
      if (!hub.clientWidth) { gone = true; return; }
      const before = current;
      const changed = gone || metrics.h && (metrics.h !== hub.clientHeight || metrics.w !== hub.clientWidth);
      if (gone) { measure(); gone = false; } else measure();
      if (changed && before > 0) go(before, true);
    }).observe(hub);
    ['nexo:account-ready', 'nexo:cloud-pulled', 'nexo:signed-out', 'nexo:saved'].forEach(type => document.addEventListener(type, () => { if (visible()) refresh(); }));
    still.addEventListener?.('change', () => stage?.wake());
    measure();
    refresh();
    raise();
  }

  // Al volver de un sistema se vuelve a su pantalla, no al inicio.
  function back() {
    const place = Math.max(0, current);
    refresh();
    rest();
    // Si aún no se ve, la coloca el ResizeObserver en cuanto aparezca.
    if (!visible()) return;
    measure();
    gone = false;
    go(place, true);
  }
  window.NEXO_PORTADA = { mount, back };
})();
