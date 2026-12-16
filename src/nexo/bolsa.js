/*
 * NEXO · Bolsa de dados (window.NEXO_BOLSA). Tirada libre desde la portada, sin abrir ningún sistema:
 * se eligen dados y un modificador y se lanzan con el lanzador común (NEXO_DICE).
 */
(() => {
  // Bolsa de dados: una ventana para juntar en la mano los dados que se quieren tirar
  // (tipo y cantidad, y un modificador) y lanzarlos con el lanzador común de NEXO_DICE.
  const BAG_SIDES = [4, 6, 8, 10, 12, 20, 100];
  const BAG_MAX = 40;
  const DIE_SHAPES = {
    4: '<polygon points="20,4 36,34 4,34"/><path d="M20 4 20 24M4 34 20 24 36 34"/>',
    6: '<rect x="6" y="6" width="28" height="28" rx="5"/><path d="M12 12h0M28 28h0M20 20h0" stroke-width="5" stroke-linecap="round"/>',
    8: '<polygon points="20,3 36,20 20,37 4,20"/><path d="M4 20h32"/>',
    10: '<polygon points="20,3 35,17 20,37 5,17"/><path d="M5 17 20 23 35 17M20 23v14"/>',
    12: '<polygon points="20,3 37,15 30,35 10,35 3,15"/><polygon points="20,11 28,17 25,27 15,27 12,17"/>',
    20: '<polygon points="20,2 36,11 36,29 20,38 4,29 4,11"/><polygon points="20,9 30,26 10,26"/><path d="M20 2v7M4 29l6-3M36 29l-6-3"/>',
    100: '<polygon points="20,3 35,17 20,37 5,17"/><path d="M5 17 20 23 35 17M20 23v14"/>'
  };
  const dieSvg = sides => `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">${DIE_SHAPES[sides]}</svg>`;
  const bag = { counts: Object.fromEntries(BAG_SIDES.map(sides => [sides, 0])), mod: 0 };
  bag.counts[20] = 1;
  let bagDialog = null;
  function open() {
    if (!bagDialog) bagDialog = buildBag();
    if (bagDialog.open) return;
    paintBag();
    bagDialog.returnValue = '';
    bagDialog.showModal();
    bagDialog.querySelector('[data-add="20"]').focus();
    // «Atrás» cierra la bolsa antes de salir de la portada.
    bagDialog.dataset.byBack = '';
    window.NEXO_NAV.sub(() => { bagDialog.dataset.byBack = '1'; bagDialog.close(); });
  }
  function buildBag() {
    const dialog = document.createElement('dialog');
    dialog.className = 'bolsa';
    dialog.setAttribute('aria-labelledby', 'bolsaTitulo');
    dialog.innerHTML = `<div class="bolsa-panel">
      <header class="bolsa-head"><div><h2 id="bolsaTitulo">Bolsa de dados</h2><p>Toca un dado para cogerlo. Tócalo en la mano para soltarlo.</p></div>
        <button type="button" class="bolsa-cerrar" data-close aria-label="Cerrar la bolsa">×</button></header>
      <ul class="bolsa-dados">${BAG_SIDES.map((sides, i) => `<li style="--i:${i}">
        <button type="button" class="bolsa-dado" data-add="${sides}">${dieSvg(sides)}<b>d${sides === 100 ? '%' : sides}</b><span class="bolsa-cuenta" data-count="${sides}" aria-hidden="true"></span></button>
        <button type="button" class="bolsa-quitar" data-remove="${sides}" aria-label="Soltar un d${sides}">−</button></li>`).join('')}</ul>
      <div class="bolsa-mano" aria-label="Dados en la mano" role="group" data-hand></div>
      <div class="bolsa-pie">
        <div class="bolsa-mod" role="group" aria-label="Modificador"><span>Modificador</span>
          <button type="button" data-mod="-1" aria-label="Restar uno al modificador">−</button><output data-mod-value>+0</output><button type="button" data-mod="1" aria-label="Sumar uno al modificador">+</button></div>
        <p class="bolsa-formula" data-formula aria-live="polite"></p>
        <div class="bolsa-acciones"><button type="button" class="bolsa-vaciar" data-clear>Vaciar</button><button type="button" class="bolsa-tirar" data-throw>Tirar</button></div>
      </div></div>`;
    document.body.append(dialog);
    const total = () => BAG_SIDES.reduce((sum, sides) => sum + bag.counts[sides], 0);
    const change = (sides, delta) => {
      const next = Math.max(0, bag.counts[sides] + delta);
      if (delta > 0 && total() >= BAG_MAX) return;
      bag.counts[sides] = next;
      paintBag(delta > 0 ? sides : null);
    };
    dialog.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (event.target === dialog) { dialog.close(); return; }
      if (!target) return;
      if (target.dataset.add) change(Number(target.dataset.add), 1);
      else if (target.dataset.remove) change(Number(target.dataset.remove), -1);
      else if (target.dataset.drop) change(Number(target.dataset.drop), -1);
      else if (target.dataset.mod) { bag.mod = Math.max(-20, Math.min(20, bag.mod + Number(target.dataset.mod))); paintBag(); }
      else if ('clear' in target.dataset) { BAG_SIDES.forEach(sides => { bag.counts[sides] = 0; }); bag.mod = 0; paintBag(); }
      else if ('close' in target.dataset) dialog.close();
      else if ('throw' in target.dataset) throwBag();
      // Si el botón pulsado desaparece al repintar, el foco vuelve al dado de la bolsa.
      const sides = target.dataset.drop || target.dataset.remove;
      if (sides && (!target.isConnected || target.hidden)) dialog.querySelector(`[data-add="${sides}"]`).focus();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.dataset.byBack) window.NEXO_NAV.drop();
      dialog.dataset.byBack = '';
    });
    return dialog;
  }
  function bagFormula() {
    const parts = BAG_SIDES.filter(sides => bag.counts[sides]).map(sides => `${bag.counts[sides]}d${sides}`);
    if (bag.mod) parts.push(String(Math.abs(bag.mod)));
    return parts.map((part, i) => (i === parts.length - 1 && bag.mod && parts.length > 1 ? (bag.mod < 0 ? ' − ' : ' + ') : i ? ' + ' : '') + part).join('');
  }
  function paintBag(added = null) {
    const dialog = bagDialog;
    const count = BAG_SIDES.reduce((sum, sides) => sum + bag.counts[sides], 0);
    for (const sides of BAG_SIDES) {
      const n = bag.counts[sides];
      const badge = dialog.querySelector(`[data-count="${sides}"]`);
      badge.textContent = n ? '×' + n : '';
      const tile = dialog.querySelector(`[data-add="${sides}"]`);
      tile.classList.toggle('is-picked', n > 0);
      tile.disabled = count >= BAG_MAX;
      tile.setAttribute('aria-label', `Coger un d${sides}${n ? `, llevas ${n}` : ''}`);
      dialog.querySelector(`[data-remove="${sides}"]`).hidden = !n;
    }
    const hand = dialog.querySelector('[data-hand]');
    hand.innerHTML = count ? BAG_SIDES.flatMap(sides => Array.from({ length: bag.counts[sides] }, (_, i) =>
      `<button type="button" class="bolsa-chip${added === sides && i === bag.counts[sides] - 1 ? ' is-new' : ''}" data-drop="${sides}" aria-label="Soltar un d${sides}">${dieSvg(sides)}<small>${sides === 100 ? '%' : sides}</small></button>`)).join('')
      : '<p class="bolsa-vacia">La mano está vacía.</p>';
    dialog.querySelector('[data-mod-value]').textContent = (bag.mod < 0 ? '−' : '+') + Math.abs(bag.mod);
    const formula = bagFormula();
    dialog.querySelector('[data-formula]').textContent = count ? formula : 'Elige al menos un dado.';
    const button = dialog.querySelector('[data-throw]');
    button.disabled = !count;
    button.textContent = count === 1 ? 'Tirar el dado' : count ? `Tirar ${count} dados` : 'Tirar';
  }
  function throwBag() {
    const expr = BAG_SIDES.filter(sides => bag.counts[sides]).map(sides => `${bag.counts[sides]}d${sides}`).join('+')
      + (bag.mod ? (bag.mod > 0 ? '+' : '-') + Math.abs(bag.mod) : '');
    if (!expr || /^[+-]/.test(expr)) return;
    bagDialog.close();
    window.NEXO_DICE?.roll('mesa', { expr, label: 'Bolsa de dados' }, { theme: 'mesa' });
  }

  window.NEXO_BOLSA = { open };
})();
