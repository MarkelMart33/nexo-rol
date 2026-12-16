(() => {
  const start = () => {
    if (document.getElementById('nexoSystems')) return;
    const hub = document.createElement('section');
    hub.id = 'nexoSystems';
    hub.className = 'nexo-systems';
    hub.hidden = true;
    hub.setAttribute('aria-label', 'Selector de sistemas NEXO');
    document.body.append(hub);

    // El botón «atrás» del navegador vuelve a la portada en lugar de salir de NEXO.
    // Dentro de un sistema, las vistas (pestañas, campañas, manual, fichas) apilan cómo volver a la anterior
    // sobre una sola entrada «sub» del historial; al vaciarse la pila, «atrás» vuelve a la portada.
    let top = history.state?.nexo || null;
    let skipPop = false;
    let stack = [];
    const away = () => { if (history.state?.nexo !== 'away') { history.pushState({ nexo: 'away' }, ''); top = 'away'; } };
    const sub = back => { stack.push(back); if (top !== 'sub') { history.pushState({ nexo: 'sub' }, ''); top = 'sub'; } };
    const drop = () => { stack.pop(); if (!stack.length && top === 'sub') { skipPop = true; history.back(); } };
    const reset = () => { stack = []; };
    // Cambia el último paso de «atrás» por otro sin tocar el historial del navegador.
    const swap = back => { if (stack.length) stack[stack.length - 1] = back; else sub(back); };
    window.NEXO_NAV = { away, sub, drop, reset, swap };
    window.addEventListener('popstate', event => {
      const left = top;
      top = event.state?.nexo || null;
      if (skipPop) { skipPop = false; return; }
      if (left === 'sub') {
        const back = stack.pop();
        if (back) {
          if (stack.length) { history.pushState({ nexo: 'sub' }, ''); top = 'sub'; }
          back();
        }
        return;
      }
      const root = document.documentElement.classList;
      if (root.contains('nexo-vampire-open')) window.NEXO_VAMPIRE?.close();
      else if (root.contains('nexo-dnd-open')) window.NEXO_DND?.close();
      else if (root.contains('nexo-tormentas-open')) window.NEXO_TORMENTAS?.close();
      else if (root.contains('nexo-cthulhu-open')) window.NEXO_CTHULHU?.close();
      else if (root.contains('nexo-pathfinder-open')) window.NEXO_PATHFINDER?.close();
      else if (document.querySelector('.nexo-profile:not([hidden])')) window.NEXO_PROFILE?.close();
      else if (hub.hidden && document.getElementById('authGate')?.hidden !== false) openHub();
    });

    function openHub() {
      window.NEXO_DICE?.close();
      stack = [];
      if (history.state?.nexo === 'sub') { skipPop = true; history.go(-2); }
      else if (history.state?.nexo === 'away') history.back();
      hub.hidden = false;
      document.documentElement.classList.remove('nexo-system-selected');
      window.NEXO_PORTADA.back();
    }

    // Cómo se abre cada sistema desde la portada (src/nexo/portada.js).
    const launch = {
      traveller: () => { hub.hidden = true; document.documentElement.classList.add('nexo-system-selected'); },
      dnd: () => window.NEXO_DND.open({ onExit: openHub }),
      vampire: () => window.NEXO_VAMPIRE.open({ era: 'v20', onExit: openHub }),
      'vampire-da': () => window.NEXO_VAMPIRE.open({ era: 'da', onExit: openHub }),
      tormentas: () => window.NEXO_TORMENTAS.open({ onExit: openHub }),
      cthulhu: () => window.NEXO_CTHULHU.open({ onExit: openHub }),
      pathfinder: () => window.NEXO_PATHFINDER.open({ onExit: openHub })
    };
    // La portada está lista bajo la pantalla de carga, así que nunca asoma el listado de Traveller.
    // La pantalla de cuenta queda por encima y, al cerrarse, deja ver la portada.
    hub.hidden = false;
    // Las letras esperan a que se desvanezca la carga para entrar.
    const intro = document.getElementById('introScreen');
    if (intro) {
      hub.classList.add('con-intro');
      new MutationObserver((_, observer) => {
        if (intro.isConnected) return;
        observer.disconnect();
        hub.classList.remove('con-intro');
      }).observe(document.body, { childList: true });
    }
    window.NEXO_PORTADA.mount(hub, {
      open: system => { away(); launch[system](); },
      profile: () => { away(); window.NEXO_PROFILE?.open({ onExit: openHub }); }
    });
    const authGate = document.getElementById('authGate');
    if (authGate) new MutationObserver(([change]) => {
      if (change.oldValue === null && authGate.hidden) openHub();
    }).observe(authGate, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });

    const homeBrand = document.getElementById('nexoHome');
    if (homeBrand) {
      homeBrand.addEventListener('click', event => {
        if (hub.hidden) {
          event.preventDefault();
          openHub();
        }
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
