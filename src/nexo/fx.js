/*
 * NEXO · Efectos comunes de todas las secciones (src/nexo/fx.css pone el aspecto).
 * - Entrada de cada vista nueva, distinta en cada sistema en las portadas y un fundido corto en las fichas.
 * - Brillo que sigue al puntero e inclinación suave en tarjetas, casillas y botones.
 * - Onda al pulsar y sombra de la cabecera al desplazar la página.
 * - La lámpara de la mesa sigue al puntero.
 * Con movimiento reducido no se anima nada: solo quedan las sombras y el relieve del CSS.
 */
(() => {
  const root = document.documentElement;
  root.classList.add('fx');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const PREFIXES = ['dnd', 'vtm', 'tor', 'cth', 'pf'];
  const HOSTS = PREFIXES.map(p => `.${p}`).join(',');
  const each = suffix => PREFIXES.map(p => `.${p}-${suffix}`).join(',');
  // Piezas que entran escalonadas al cambiar de vista.
  const PIECES = [each('editor-head'), each('panel'), each('card'), each('empty'), each('tracker'), '.ap-hero', '.ap-tile', '.ap-appbar', '.jg-panel', each('actions')].join(',');
  // Piezas con brillo bajo el puntero; las de TILT además se inclinan.
  const TILT = [each('card'), '.ap-tile', '.app-tile', '.trv-card'].join(',');
  const LIT = [TILT, each('button'), '.nd-fab', '.confirm-button', '.cancel-button', '.small-action', '.nexo-button'].join(',');
  const PRESS = [LIT, '.ap-tab', each('chip'), '.ap-appbar-home'].join(',');

  // ───────────── Entrada de vistas: cada sistema trae sus piezas a su manera ─────────────
  const EASE = 'cubic-bezier(.16,.84,.24,1)';
  const seen = new WeakMap();
  const prefixOf = host => host.matches('.vtm-da') ? 'da' : PREFIXES.find(p => host.classList.contains(p));
  // Sin fotograma final, la pieza acaba en su postura de reposo (las tarjetas de D&D están algo torcidas).
  const ENTRANCES = {
    // Una hoja que gira desde el lomo del cuaderno.
    dnd: () => [{ opacity: 0, transformOrigin: 'left center', transform: 'perspective(1200px) rotateY(-58deg)' }, { opacity: 1, transformOrigin: 'left center', offset: .5 }, { transformOrigin: 'left center' }],
    // Cae como una gota: se descubre de arriba abajo.
    vtm: () => [{ clipPath: 'inset(0 -10% 100% -10%)', transform: 'translateY(-18px)' }, { clipPath: 'inset(0 -10% -40% -10%)' }],
    // Un pergamino que se desenrolla.
    da: () => [{ clipPath: 'inset(-10% 100% -20% 0)' }, { clipPath: 'inset(-10% -10% -20% 0)' }],
    // La luz tormentosa la enciende.
    tor: () => [{ opacity: 0, filter: 'brightness(4) saturate(.3)' }, { opacity: 1, filter: 'brightness(2.2)', offset: .25 }, { filter: 'brightness(1)' }],
    // Un papel que cae sobre la mesa.
    cth: n => [{ opacity: 0, transform: `translate(${n % 2 ? 34 : -28}px,-70px) rotate(${n % 2 ? 9 : -7}deg) scale(1.14)` }, { opacity: 1, offset: .45 }, {}],
    // Una carta de navegación que se despliega.
    pf: () => [{ opacity: 0, transformOrigin: 'center top', transform: 'perspective(1000px) rotateX(-82deg)' }, { opacity: 1, transformOrigin: 'center top', offset: .4 }, { transformOrigin: 'center top' }]
  };
  const TITLES = {
    dnd: ['inset(-20% 100% -20% 0)', 1000, 'cubic-bezier(.5,.1,.3,1)'],
    vtm: ['inset(-20% 0 120% 0)', 900, 'cubic-bezier(.6,0,.2,1)'],
    da: ['inset(-20% 100% -20% 0)', 1200, 'cubic-bezier(.5,.1,.3,1)'],
    tor: null,
    // Letra a letra, como la máquina de escribir.
    cth: ['inset(-20% 100% -20% 0)', 900, 'steps(18)'],
    pf: ['inset(-20% 50% -20% 50%)', 900, 'cubic-bezier(.5,0,.2,1)']
  };
  function signature(host) {
    const tab = host.querySelector('.ap-tab.is-active')?.dataset.apTab || '';
    const sheet = host.querySelector(each('editor-head')) ? 'ficha' : '';
    const tool = host.querySelector('.ap-appbar-copy b')?.textContent || (host.querySelector('.ap-hero') ? 'inicio' : '');
    return `${tab}|${sheet}|${tool}`;
  }
  function enter(host, sign) {
    if (still.matches) return;
    const name = prefixOf(host);
    // En una ficha o una herramienta se viene a trabajar: solo un fundido corto.
    const quick = sign.includes('ficha') || (sign.split('|')[2] && !sign.endsWith('inicio')) || sign.startsWith('manual');
    const limit = host.clientHeight || innerHeight;
    let n = 0;
    host.querySelectorAll(PIECES).forEach(node => {
      // Las piezas anidadas entran con su contenedor, y lo que queda fuera de la pantalla ya está puesto.
      if (node.parentElement?.closest(PIECES) || node.getBoundingClientRect().top > limit) return;
      const i = Math.min(n++, 9);
      if (quick) node.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 220, delay: i * 20, easing: EASE, fill: 'backwards' });
      else node.animate(ENTRANCES[name](i), { duration: 680, delay: 120 + i * 70, easing: EASE, fill: 'backwards' });
    });
    const title = host.querySelector('h1');
    if (quick || !title) return;
    const wipe = TITLES[name];
    if (wipe) title.animate([{ clipPath: wipe[0] }, { clipPath: 'inset(-20% 0 -20% 0)' }], { duration: wipe[1], easing: wipe[2] });
    else title.animate(ENTRANCES.tor(), { duration: 900, easing: 'linear' });
  }
  function watch(host) {
    if (seen.has(host)) return;
    seen.set(host, '');
    const check = () => {
      if (host.hidden) { seen.set(host, ''); return; }
      const now = signature(host);
      if (now === seen.get(host)) return;
      seen.set(host, now);
      enter(host, now);
    };
    // Las pestañas y herramientas cambian dentro de la página sin tocar los hijos directos.
    new MutationObserver(check).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    check();
  }
  const scan = () => document.querySelectorAll(HOSTS).forEach(node => { if (node.parentElement === document.body) watch(node); });
  new MutationObserver(scan).observe(document.body, { childList: true });
  scan();

  // ───────────── Brillo e inclinación bajo el puntero ─────────────
  let lit = null;
  function unlight() {
    if (!lit) return;
    lit.node.querySelector(':scope > .fx-glare')?.remove();
    if (lit.tilt) lit.node.style.removeProperty('transform');
    lit = null;
  }
  function anchor(node) {
    if (getComputedStyle(node).position === 'static') node.style.position = 'relative';
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !hover.matches || still.matches) return;
    root.style.setProperty('--fx-lx', `${(event.clientX / innerWidth * 100).toFixed(1)}%`);
    root.style.setProperty('--fx-ly', `${(event.clientY / innerHeight * 100).toFixed(1)}%`);
    const node = event.target.closest?.(LIT);
    if (node !== lit?.node) {
      unlight();
      if (node && !node.disabled) {
        anchor(node);
        const glare = document.createElement('span');
        glare.className = 'fx-glare';
        glare.setAttribute('aria-hidden', 'true');
        node.append(glare);
        lit = { node, glare, tilt: node.matches(TILT) };
      }
    }
    if (!lit) return;
    const box = lit.node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    lit.glare.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    lit.glare.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    if (lit.tilt) lit.node.style.transform = `perspective(900px) rotateX(${((.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - .5) * 7).toFixed(2)}deg) translateY(-4px)`;
  }, { passive: true });
  root.addEventListener('mouseleave', unlight);
  window.addEventListener('blur', unlight);

  // ───────────── Onda al pulsar ─────────────
  document.addEventListener('pointerdown', event => {
    if (still.matches || event.button > 0) return;
    const node = event.target.closest?.(PRESS);
    if (!node || node.disabled) return;
    anchor(node);
    const box = node.getBoundingClientRect();
    const wave = document.createElement('span');
    wave.className = 'fx-ripple';
    wave.setAttribute('aria-hidden', 'true');
    const size = Math.max(box.width, box.height) * 2.2;
    wave.style.setProperty('--rx', `${event.clientX - box.left}px`);
    wave.style.setProperty('--ry', `${event.clientY - box.top}px`);
    wave.style.setProperty('--rs', `${size}px`);
    node.append(wave);
    setTimeout(() => wave.remove(), 650);
  }, { passive: true });

  // ───────────── Cabecera con sombra al desplazar ─────────────
  document.addEventListener('scroll', event => {
    const node = event.target;
    if (node?.nodeType !== 1 || !node.matches(`${HOSTS},.nexo-profile`)) return;
    node.classList.toggle('fx-scrolled', node.scrollTop > 12);
  }, { capture: true, passive: true });
})();
