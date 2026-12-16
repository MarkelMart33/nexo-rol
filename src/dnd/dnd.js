(() => {
  const KEY = 'nexo-dnd-v1';
  const ARRAY = [15, 14, 13, 12, 10, 8];
  const BUY_BUDGET = 27;
  const BUY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  const SCORE_CAP = 20;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  const ABILITIES = [['fue', 'Fuerza', 'FUE'], ['des', 'Destreza', 'DES'], ['con', 'Constitución', 'CON'], ['int', 'Inteligencia', 'INT'], ['sab', 'Sabiduría', 'SAB'], ['car', 'Carisma', 'CAR']];
  const AB = Object.fromEntries(ABILITIES.map(([k, name, short]) => [k, { name, short }]));
  const SKILLS = {
    acrobacias: ['Acrobacias', 'des'], atletismo: ['Atletismo', 'fue'], arcano: ['Conocimiento Arcano', 'int'], engano: ['Engaño', 'car'],
    historia: ['Historia', 'int'], interpretacion: ['Interpretación', 'car'], intimidacion: ['Intimidación', 'car'], investigacion: ['Investigación', 'int'],
    juego_manos: ['Juego de Manos', 'des'], medicina: ['Medicina', 'sab'], naturaleza: ['Naturaleza', 'int'], percepcion: ['Percepción', 'sab'],
    perspicacia: ['Perspicacia', 'sab'], persuasion: ['Persuasión', 'car'], religion: ['Religión', 'int'], sigilo: ['Sigilo', 'des'],
    supervivencia: ['Supervivencia', 'sab'], trato_animales: ['Trato con Animales', 'sab']
  };
  const ALL_SKILLS = Object.keys(SKILLS).sort((a, b) => SKILLS[a][0].localeCompare(SKILLS[b][0], 'es'));

  // Clases del Player's Handbook 2024: dado de golpe, salvaciones, habilidades a elegir [cantidad, lista] y característica de conjuros.
  const CLASSES = {
    barbaro: { name: 'Bárbaro', die: 12, primary: 'Fuerza', saves: ['fue', 'con'], skills: [2, ['trato_animales', 'atletismo', 'intimidacion', 'naturaleza', 'percepcion', 'supervivencia']], armor: 'Ligera, intermedia y escudos', weapons: 'Sencillas y marciales', cast: null, unarmored: 'con', features: 'Furia, Defensa sin armadura, Maestría con armas' },
    bardo: { name: 'Bardo', die: 8, primary: 'Carisma', saves: ['des', 'car'], skills: [3, null], armor: 'Ligera', weapons: 'Sencillas', cast: 'car', features: 'Inspiración bárdica, Lanzamiento de conjuros' },
    brujo: { name: 'Brujo', die: 8, primary: 'Carisma', saves: ['sab', 'car'], skills: [2, ['arcano', 'engano', 'historia', 'intimidacion', 'investigacion', 'naturaleza', 'religion']], armor: 'Ligera', weapons: 'Sencillas', cast: 'car', features: 'Invocaciones sobrenaturales, Magia del pacto' },
    clerigo: { name: 'Clérigo', die: 8, primary: 'Sabiduría', saves: ['sab', 'car'], skills: [2, ['historia', 'perspicacia', 'medicina', 'persuasion', 'religion']], armor: 'Ligera, intermedia y escudos', weapons: 'Sencillas', cast: 'sab', features: 'Lanzamiento de conjuros, Orden divina' },
    druida: { name: 'Druida', die: 8, primary: 'Sabiduría', saves: ['int', 'sab'], skills: [2, ['arcano', 'trato_animales', 'perspicacia', 'medicina', 'naturaleza', 'percepcion', 'religion', 'supervivencia']], armor: 'Ligera y escudos', weapons: 'Sencillas', cast: 'sab', features: 'Lanzamiento de conjuros, Druídico, Orden primigenia' },
    explorador: { name: 'Explorador', die: 10, primary: 'Destreza y Sabiduría', saves: ['fue', 'des'], skills: [3, ['trato_animales', 'atletismo', 'perspicacia', 'investigacion', 'naturaleza', 'percepcion', 'sigilo', 'supervivencia']], armor: 'Ligera, intermedia y escudos', weapons: 'Sencillas y marciales', cast: 'sab', features: 'Lanzamiento de conjuros, Enemigo predilecto, Maestría con armas' },
    guerrero: { name: 'Guerrero', die: 10, primary: 'Fuerza o Destreza', saves: ['fue', 'con'], skills: [2, ['acrobacias', 'trato_animales', 'atletismo', 'historia', 'perspicacia', 'intimidacion', 'persuasion', 'percepcion', 'supervivencia']], armor: 'Todas y escudos', weapons: 'Sencillas y marciales', cast: null, features: 'Estilo de combate, Tomar aliento, Maestría con armas' },
    hechicero: { name: 'Hechicero', die: 6, primary: 'Carisma', saves: ['con', 'car'], skills: [2, ['arcano', 'engano', 'perspicacia', 'intimidacion', 'persuasion', 'religion']], armor: 'Ninguna', weapons: 'Sencillas', cast: 'car', features: 'Lanzamiento de conjuros, Hechicería innata' },
    mago: { name: 'Mago', die: 6, primary: 'Inteligencia', saves: ['int', 'sab'], skills: [2, ['arcano', 'historia', 'perspicacia', 'investigacion', 'medicina', 'naturaleza', 'religion']], armor: 'Ninguna', weapons: 'Sencillas', cast: 'int', features: 'Lanzamiento de conjuros, Ritualista, Recuperación arcana' },
    monje: { name: 'Monje', die: 8, primary: 'Destreza y Sabiduría', saves: ['fue', 'des'], skills: [2, ['acrobacias', 'atletismo', 'historia', 'perspicacia', 'religion', 'sigilo']], armor: 'Ninguna', weapons: 'Sencillas y marciales ligeras', cast: null, unarmored: 'sab', features: 'Artes marciales, Defensa sin armadura' },
    paladin: { name: 'Paladín', die: 10, primary: 'Fuerza y Carisma', saves: ['sab', 'car'], skills: [2, ['atletismo', 'perspicacia', 'intimidacion', 'medicina', 'persuasion', 'religion']], armor: 'Todas y escudos', weapons: 'Sencillas y marciales', cast: 'car', features: 'Imposición de manos, Lanzamiento de conjuros, Maestría con armas' },
    picaro: { name: 'Pícaro', die: 8, primary: 'Destreza', saves: ['des', 'int'], skills: [4, ['acrobacias', 'atletismo', 'engano', 'perspicacia', 'intimidacion', 'investigacion', 'percepcion', 'persuasion', 'juego_manos', 'sigilo']], armor: 'Ligera', weapons: 'Sencillas y marciales con Sutil o Ligera', cast: null, features: 'Pericia, Ataque furtivo, Jerga de ladrones, Maestría con armas' }
  };

  const FEATS = {
    alerta: ['Alerta', 'Suma tu bonificador de competencia a la iniciativa y puedes intercambiarla con un aliado.'],
    artesano: ['Artesano', 'Competencia con tres herramientas de artesano y un 20 % de descuento en objetos no mágicos.'],
    afortunado: ['Afortunado', 'Tienes tantos puntos de suerte como tu bonificador de competencia por descanso largo.'],
    atacante_salvaje: ['Atacante salvaje', 'Una vez por turno, tira dos veces los dados de daño de un arma y quédate con el mejor.'],
    camorrista: ['Camorrista de taberna', 'Golpe sin armas de 1d4 + FUE, repites los 1 de daño y puedes empujar al impactar.'],
    duro: ['Duro', 'Tus puntos de golpe máximos aumentan en 2 por cada nivel.'],
    habilidoso: ['Habilidoso', 'Competencia en tres habilidades o herramientas a tu elección.'],
    iniciado_clerigo: ['Iniciado en la magia (clérigo)', 'Dos trucos y un conjuro de nivel 1 de la lista de clérigo.'],
    iniciado_druida: ['Iniciado en la magia (druida)', 'Dos trucos y un conjuro de nivel 1 de la lista de druida.'],
    iniciado_mago: ['Iniciado en la magia (mago)', 'Dos trucos y un conjuro de nivel 1 de la lista de mago.'],
    musico: ['Músico', 'Competencia con tres instrumentos; tras un descanso das Inspiración heroica a aliados.'],
    sanador: ['Sanador', 'Usas un botiquín para curar con dados de golpe y repites los 1 al curar.']
  };

  // Trasfondos de 2024: las tres características que puede mejorar, su dote de origen, dos habilidades y una herramienta.
  const BACKGROUNDS = {
    acolito: { name: 'Acólito', abil: ['int', 'sab', 'car'], feat: 'iniciado_clerigo', skills: ['perspicacia', 'religion'], tool: 'Útiles de calígrafo' },
    artesano: { name: 'Artesano', abil: ['fue', 'des', 'int'], feat: 'artesano', skills: ['investigacion', 'persuasion'], tool: 'Unas herramientas de artesano' },
    artista: { name: 'Artista', abil: ['fue', 'des', 'car'], feat: 'musico', skills: ['acrobacias', 'interpretacion'], tool: 'Un instrumento musical' },
    charlatan: { name: 'Charlatán', abil: ['des', 'con', 'car'], feat: 'habilidoso', skills: ['engano', 'juego_manos'], tool: 'Útiles de falsificador' },
    criminal: { name: 'Criminal', abil: ['des', 'con', 'int'], feat: 'alerta', skills: ['juego_manos', 'sigilo'], tool: 'Herramientas de ladrón' },
    ermitano: { name: 'Ermitaño', abil: ['con', 'sab', 'car'], feat: 'sanador', skills: ['medicina', 'religion'], tool: 'Útiles de herborista' },
    escriba: { name: 'Escriba', abil: ['des', 'int', 'sab'], feat: 'habilidoso', skills: ['investigacion', 'percepcion'], tool: 'Útiles de calígrafo' },
    granjero: { name: 'Granjero', abil: ['fue', 'con', 'sab'], feat: 'duro', skills: ['trato_animales', 'naturaleza'], tool: 'Herramientas de carpintero' },
    guardia: { name: 'Guardia', abil: ['fue', 'int', 'sab'], feat: 'alerta', skills: ['atletismo', 'percepcion'], tool: 'Un juego' },
    guia: { name: 'Guía', abil: ['des', 'con', 'sab'], feat: 'iniciado_druida', skills: ['sigilo', 'supervivencia'], tool: 'Herramientas de cartógrafo' },
    marinero: { name: 'Marinero', abil: ['fue', 'des', 'sab'], feat: 'camorrista', skills: ['acrobacias', 'percepcion'], tool: 'Herramientas de navegante' },
    mercader: { name: 'Mercader', abil: ['con', 'int', 'car'], feat: 'afortunado', skills: ['trato_animales', 'persuasion'], tool: 'Herramientas de navegante' },
    noble: { name: 'Noble', abil: ['fue', 'int', 'car'], feat: 'habilidoso', skills: ['historia', 'persuasion'], tool: 'Un juego' },
    sabio: { name: 'Sabio', abil: ['con', 'int', 'sab'], feat: 'iniciado_mago', skills: ['arcano', 'historia'], tool: 'Útiles de calígrafo' },
    soldado: { name: 'Soldado', abil: ['fue', 'des', 'con'], feat: 'atacante_salvaje', skills: ['atletismo', 'intimidacion'], tool: 'Un juego' },
    vagabundo: { name: 'Vagabundo', abil: ['des', 'sab', 'car'], feat: 'afortunado', skills: ['perspicacia', 'sigilo'], tool: 'Herramientas de ladrón' }
  };

  const SPECIES = {
    aasimar: { name: 'Aasimar', sizes: ['Mediano', 'Pequeño'], speed: 30, dv: 60, traits: 'Resistencia celestial (necrótico y radiante), Manos curativas, Portador de luz, Revelación celestial (nivel 3)' },
    draconido: { name: 'Dracónido', sizes: ['Mediano'], speed: 30, dv: 60, variantLabel: 'Linaje dracónico', variants: [['negro', 'Negro · ácido'], ['azul', 'Azul · relámpago'], ['laton', 'Latón · fuego'], ['bronce', 'Bronce · relámpago'], ['cobre', 'Cobre · ácido'], ['oro', 'Oro · fuego'], ['verde', 'Verde · veneno'], ['rojo', 'Rojo · fuego'], ['plata', 'Plata · frío'], ['blanco', 'Blanco · frío']], traits: 'Arma de aliento, Resistencia al daño de tu linaje, Vuelo dracónico (nivel 5)' },
    elfo: { name: 'Elfo', sizes: ['Mediano'], speed: 30, dv: 60, variantLabel: 'Linaje élfico', variants: [['drow', 'Drow', { dv: 120 }], ['alto', 'Alto elfo'], ['silvano', 'Elfo silvano', { speed: 35 }]], skillPick: [1, ['perspicacia', 'percepcion', 'supervivencia']], traits: 'Ascendencia feérica, Sentidos agudos, Trance' },
    enano: { name: 'Enano', sizes: ['Mediano'], speed: 30, dv: 120, hpPerLevel: 1, traits: 'Resistencia enana (veneno), Dureza enana (+1 PG por nivel), Afinidad con la piedra' },
    gnomo: { name: 'Gnomo', sizes: ['Pequeño'], speed: 30, dv: 60, variantLabel: 'Linaje gnomo', variants: [['bosque', 'Gnomo de los bosques'], ['roca', 'Gnomo de las rocas']], traits: 'Astucia gnoma (ventaja en salvaciones de INT, SAB y CAR)' },
    goliat: { name: 'Goliat', sizes: ['Mediano'], speed: 35, dv: 0, variantLabel: 'Ascendencia gigante', variants: [['nube', 'Nube · salto de las nubes'], ['fuego', 'Fuego · ardor'], ['escarcha', 'Escarcha · frío glacial'], ['colina', 'Colina · derribo'], ['piedra', 'Piedra · aguante de la piedra'], ['tormenta', 'Tormenta · trueno']], traits: 'Forma grande (nivel 5), Complexión poderosa' },
    humano: { name: 'Humano', sizes: ['Mediano', 'Pequeño'], speed: 30, dv: 0, skillPick: [1, null], originFeat: true, traits: 'Ingenioso (Inspiración heroica tras un descanso largo), Hábil, Versátil' },
    mediano: { name: 'Mediano', sizes: ['Pequeño'], speed: 30, dv: 0, traits: 'Valiente, Agilidad mediana, Suerte, Sigilo natural' },
    orco: { name: 'Orco', sizes: ['Mediano'], speed: 30, dv: 120, traits: 'Descarga de adrenalina, Aguante incansable' },
    tiefling: { name: 'Tiefling', sizes: ['Mediano', 'Pequeño'], speed: 30, dv: 60, variantLabel: 'Legado infernal', variants: [['abisal', 'Abisal · veneno'], ['ctonico', 'Ctónico · necrótico'], ['infernal', 'Infernal · fuego']], traits: 'Presencia sobrenatural (Taumaturgia)' }
  };
  const LANGUAGES = ['Común de signos', 'Dracónico', 'Élfico', 'Enano', 'Gigante', 'Gnomo', 'Goblin', 'Mediano', 'Orco'];
  const LANG_PICKS = 2;
  // Progresión por niveles (datos en dnd-progresion.js)
  const P = window.NEXO_DND_PROGRESSION || { features: {}, subclasses: {}, story: {} };
  const MAX_LEVEL = 20;
  const SUBCLASS_LEVEL = 3;
  const BOON_LEVEL = 19;
  const EXTRA_ASI = { guerrero: [6, 14], picaro: [10] };
  const CAPSTONES = { barbaro: ['fue', 'con'], monje: ['des', 'sab'] };
  const FULL_CASTERS = ['bardo', 'clerigo', 'druida', 'hechicero', 'mago'];
  const HALF_CASTERS = ['paladin', 'explorador'];
  const FULL_SLOTS = [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  const ALIGNMENTS = ['Legal bueno', 'Neutral bueno', 'Caótico bueno', 'Legal neutral', 'Neutral', 'Caótico neutral', 'Legal malvado', 'Neutral malvado', 'Caótico malvado'];

  let host = null;
  let store = load();
  let current = null;
  let exitHandler = null;
  let saveTimer = 0;
  let manualBook = null;

  // Apartados: Personajes, Campañas y Manual (src/nexo/apartados.js y el manual de este sistema).
  // Tarjeta de una ficha, propia o recibida de otro jugador: nombre, resumen e iniciativa.
  const cardOf = ch => ({ id: ch.id, name: ch.name || 'Aventurero sin nombre', summary: describe(ch), init: mod(ch, 'des') + (hasFeat(ch, 'alerta') ? profBonus(ch) : 0) });
  const ap = window.NEXO_APARTADOS?.create({
    prefix: 'dnd', system: () => 'dnd', home: true, frame: body => frame(body),
    leave: () => { flushSave(); current = null; }, renderCharacters: () => renderList(),
    characters: () => store.characters.map(cardOf),
    // Campaña compartida (src/nexo/grupo.js): la ficha que se deja ver y cómo se lee la de otro jugador.
    shared: { raw: id => store.characters.find(ch => ch.id === id) || null, card: ch => ({ ...cardOf(ch), play: juego?.brief(ch) || '' }), accept: raw => window.NEXO_FICHA.accept('dnd', raw), view: (ch, opts) => kit?.view(ch, opts) },
    openCharacter: id => { const ch = store.characters.find(item => item.id === id); if (ch) openEditor(ch); else renderList(); },
    currentId: () => current?.id,
    manual: () => manualBook || (manualBook = window.NEXO_MANUALS?.dnd?.({ AB, SKILLS, CLASSES, FEATS, BACKGROUNDS, SPECIES, P }) || null),
    words: { characters: 'aventureros', character: 'aventurero' }
  });
  const manualLink = (id, label) => ap?.link(id, label) || '';
  // Nombre de un rasgo que, al tocarlo, asoma su regla del manual.
  const term = (id, text) => ap?.term(id, text) || esc(text);

  // Ficha común: exportar, importar e imprimir (src/nexo/ficha.js).
  const kit = window.NEXO_FICHA?.create({
    prefix: 'dnd', system: 'dnd', label: 'Dungeons & Dragons',
    current: () => current, sheet: ch => sheetData(ch), template: newCharacter, before: () => flushSave(), flash: text => flash(text),
    accept: ch => accept(ch), exists: id => store.characters.some(ch => ch.id === id),
    put: ch => { store.characters = [ch, ...store.characters.filter(item => item.id !== ch.id)]; persist(); renderList(); }
  });

  // En juego: puntos de golpe, dados de golpe, espacios, recursos de clase, estados y descansos (src/nexo/juego.js).
  const juego = window.NEXO_JUEGO?.create({
    prefix: 'dnd', title: '<span>⚔</span> En juego <small>lo que cambia durante la partida</small>',
    current: () => current, model: ch => playModel(ch), save: () => scheduleSave(), term, ready: ch => isComplete(ch),
    act: (id, a, done, before) => playAction(id, a, done, before),
    // Concentración: al recibir daño, la CD de la salvación y un botón para tirarla; a 0 PG se pierde.
    onDelta: (a, c, delta) => {
      if (c.id !== 'hp' || delta >= 0 || !a.cond('concentracion')) return null;
      if (a.get('hp') === 0) { a.setCond('concentracion', 0); return { text: 'Pierdes la concentración.' }; }
      concDc = Math.min(30, Math.max(10, Math.floor(-delta / 2)));
      return { text: `Concentración: salvación de Constitución CD ${concDc}.`, act: { id: 'conc', label: `Tirar CON (CD ${concDc})` } };
    },
    // Al volver a tener puntos de golpe, las salvaciones contra muerte se borran.
    onChange: () => { const a = current && juego.api(current); if (a?.model && a.get('hp') > 0 && (a.get('ds') || a.get('df'))) juego.change(current, x => { x.set('ds', 0); x.set('df', 0); }); }
  });

  // Modo partida: la ficha en pequeño para jugar con el móvil, con la pantalla encendida (src/nexo/partida.js).
  const partida = window.NEXO_PARTIDA?.create({
    prefix: 'dnd', host: () => host, juego, current: () => current, term,
    can: ch => Boolean(playModel(ch)), view: ch => partidaView(ch), roll: (key, opts) => rollFromSheet(key, opts),
    back: () => { if (current) juego?.render(host.querySelector('[data-play]')); }
  });

  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '{}');
      return { characters: Array.isArray(parsed.characters) ? parsed.characters.map(normalize) : [] };
    } catch { return { characters: [] }; }
  }
  function normalize(ch) {
    ch.levels ||= {};
    ch.subclass ||= '';
    return ch;
  }
  // Ficha que llega de un archivo: se ajusta a lo que el creador sabe manejar.
  function accept(ch) {
    normalize(ch);
    ch.level = Math.max(1, Math.min(MAX_LEVEL, Math.trunc(ch.level) || 1));
    if (!CLASSES[ch.cls]) ch.cls = '';
    if (!SPECIES[ch.species]) ch.species = '';
    if (!BACKGROUNDS[ch.bg]) ch.bg = '';
    if (!['array', 'buy', 'roll'].includes(ch.method)) ch.method = 'roll';
    if (!['21', '111'].includes(ch.bonusMode)) ch.bonusMode = '21';
    if (!FEATS[ch.humanFeat]) ch.humanFeat = '';
    const lo = ch.method === 'buy' ? 8 : 3;
    const hi = ch.method === 'buy' ? 15 : 18;
    ch.base = Object.fromEntries(ABILITIES.map(([k]) => {
      const n = Math.trunc(Number(ch.base?.[k]));
      return [k, ch.base?.[k] == null || !Number.isFinite(n) ? (ch.method === 'buy' ? 8 : null) : Math.max(lo, Math.min(hi, n))];
    }));
    ch.picks = Object.fromEntries(['class', 'species', 'feat', 'featH'].map(id => [id, Array.isArray(ch.picks?.[id]) ? ch.picks[id].filter(k => SKILLS[k]) : []]));
    ch.langs = (Array.isArray(ch.langs) ? ch.langs : []).filter(l => LANGUAGES.includes(l)).slice(0, LANG_PICKS);
    const keys = ABILITIES.map(([k]) => k);
    const levels = {};
    for (let l = 2; l <= MAX_LEVEL; l += 1) {
      const e = ch.levels?.[l];
      if (!e || typeof e !== 'object') continue;
      const roll = Math.trunc(Number(e.roll));
      levels[l] = { hp: e.hp === 'roll' ? 'roll' : 'avg' };
      if (Number.isFinite(roll) && roll >= 1 && roll <= 12 && e.roll !== null && e.roll !== '') levels[l].roll = roll;
      if (['asi2', 'asi11', 'feat'].includes(e.mode)) levels[l].mode = e.mode;
      if (keys.includes(e.a)) levels[l].a = e.a;
      if (keys.includes(e.b)) levels[l].b = e.b;
      if (typeof e.feat === 'string') levels[l].feat = e.feat.slice(0, 60);
    }
    ch.levels = levels;
    sanitize(ch);
    return ch;
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { return false; }
    window.NEXO_CLOUD?.save('dnd', KEY, store).then(ok => {
      if (ok !== null) setStatus(ok ? 'GUARDADO EN LA NUBE' : window.NEXO_CLOUD.failText('dnd'));
    });
    return true;
  }
  // Trae las fichas de la cuenta sin perder la que se esté editando.
  async function pullFromCloud() {
    const synced = await window.NEXO_CLOUD?.syncCharacters('dnd', KEY, store).catch(error => { console.error('NEXO sync error', error); return null; });
    if (!synced) return;
    store = { characters: synced.characters.map(normalize) };
    if (current) {
      const index = store.characters.findIndex(ch => ch.id === current.id);
      if (index >= 0) store.characters[index] = current;
      else store.characters.unshift(current);
    } else if (host && !host.hidden) renderList();
  }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const signed = n => (n < 0 ? '−' + Math.abs(n) : '+' + n);

  function newCharacter() {
    return {
      id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      name: '', player: '', campaign: '', alignment: '', level: 1, cls: '', species: '', variant: '', size: '', bg: '',
      method: 'array', base: emptyBase('array'), bonusMode: '21', bonus2: '', bonus1: '',
      picks: { class: [], species: [], feat: [], featH: [] }, humanFeat: '', langs: [], notes: '', subclass: '', levels: {}
    };
  }
  function emptyBase(method) {
    return Object.fromEntries(ABILITIES.map(([k]) => [k, method === 'buy' ? 8 : null]));
  }

  // Características y valores derivados
  function bonus(ch, key) {
    const bg = BACKGROUNDS[ch.bg];
    if (!bg || !bg.abil.includes(key)) return 0;
    if (ch.bonusMode === '111') return 1;
    return key === ch.bonus2 ? 2 : key === ch.bonus1 ? 1 : 0;
  }
  // Niveles que dan Mejora de característica (y el Don épico a nivel 19) ya alcanzados.
  function asiLevels(cls) { return [4, 8, 12, 16, ...(EXTRA_ASI[cls] || [])].sort((a, b) => a - b); }
  function improvementLevels(ch) {
    if (!CLASSES[ch.cls]) return [];
    return [...asiLevels(ch.cls), BOON_LEVEL].filter(l => l <= ch.level);
  }
  function levelBonus(ch, key, boon) {
    let total = 0;
    improvementLevels(ch).forEach(l => {
      const e = ch.levels[l] || {};
      if ((l === BOON_LEVEL) !== boon) return;
      if (boon) { if (e.a === key) total += 1; return; }
      if (e.mode === 'asi2' && e.a === key) total += 2;
      if ((e.mode === 'asi11' || e.mode === 'feat') && e.a === key) total += 1;
      if (e.mode === 'asi11' && e.b === key && e.b !== e.a) total += 1;
    });
    return total;
  }
  function score(ch, key) {
    const base = ch.base[key];
    if (base == null) return null;
    let s = Math.min(SCORE_CAP, base + bonus(ch, key) + levelBonus(ch, key, false));
    s = Math.min(30, s + levelBonus(ch, key, true));
    if (ch.level >= MAX_LEVEL && CAPSTONES[ch.cls]?.includes(key)) s = Math.min(Math.max(25, s), s + 4);
    return s;
  }
  function mod(ch, key) {
    const s = score(ch, key);
    return s == null ? 0 : Math.floor((s - 10) / 2);
  }
  const profBonus = ch => Math.ceil(ch.level / 4) + 1;
  function originFeats(ch) {
    const list = [];
    if (BACKGROUNDS[ch.bg]) list.push(BACKGROUNDS[ch.bg].feat);
    if (ch.species === 'humano' && ch.humanFeat) list.push(ch.humanFeat);
    return list;
  }
  const hasFeat = (ch, feat) => originFeats(ch).includes(feat);
  function speciesInfo(ch) {
    const sp = SPECIES[ch.species];
    if (!sp) return null;
    const variant = sp.variants?.find(([k]) => k === ch.variant);
    return { ...sp, ...(variant?.[2] || {}), variantName: variant?.[1] || '' };
  }
  function levelHp(ch, l) {
    const die = CLASSES[ch.cls].die;
    const e = ch.levels[l];
    return e?.hp === 'roll' && Number.isInteger(e.roll) ? e.roll : die / 2 + 1;
  }
  function hitPoints(ch) {
    const cls = CLASSES[ch.cls];
    if (!cls) return null;
    const con = mod(ch, 'con');
    let hp = Math.max(1, cls.die + con);
    for (let l = 2; l <= ch.level; l += 1) hp += Math.max(1, levelHp(ch, l) + con);
    if (hasSub(ch, 'hechicero', 'draconica')) hp += ch.level;
    hp += (SPECIES[ch.species]?.hpPerLevel || 0) * ch.level;
    if (hasFeat(ch, 'duro')) hp += 2 * ch.level;
    return hp;
  }
  const hasSub = (ch, cls, sub) => ch.cls === cls && ch.subclass === sub && ch.level >= SUBCLASS_LEVEL;
  function unarmoredExtra(ch) {
    if (CLASSES[ch.cls]?.unarmored) return CLASSES[ch.cls].unarmored;
    if (hasSub(ch, 'hechicero', 'draconica') || hasSub(ch, 'bardo', 'danza')) return 'car';
    return null;
  }
  function armorClass(ch) {
    const extra = unarmoredExtra(ch);
    return 10 + mod(ch, 'des') + (extra ? mod(ch, extra) : 0);
  }
  const step = (level, pairs) => pairs.reduce((v, [l, val]) => (level >= l ? val : v), null);
  function speed(ch, sp) {
    let total = sp.speed;
    if (ch.cls === 'barbaro' && ch.level >= 5) total += 10;
    if (ch.cls === 'explorador' && ch.level >= 6) total += 10;
    if (ch.cls === 'monje' && ch.level >= 2) total += step(ch.level, [[2, 10], [6, 15], [10, 20], [14, 25], [18, 30]]);
    return total;
  }
  function saveProficiencies(ch) {
    const cls = CLASSES[ch.cls];
    if (!cls) return [];
    if (ch.cls === 'monje' && ch.level >= 14) return ABILITIES.map(([k]) => k);
    if (ch.cls === 'picaro' && ch.level >= 15) return [...cls.saves, 'sab', 'car'];
    return cls.saves;
  }
  function spellSlots(ch) {
    if (FULL_CASTERS.includes(ch.cls)) return FULL_SLOTS[ch.level - 1];
    if (HALF_CASTERS.includes(ch.cls)) return FULL_SLOTS[Math.ceil(ch.level / 2) - 1];
    return null;
  }
  function resources(ch) {
    const L = ch.level;
    const out = [];
    switch (ch.cls) {
      case 'barbaro': out.push(['Usos de furia', step(L, [[1, 2], [3, 3], [6, 4], [12, 5], [17, 6]])], ['Daño de furia', '+' + step(L, [[1, 2], [9, 3], [16, 4]])]); break;
      case 'bardo': out.push(['Inspiración bárdica', `${Math.max(1, mod(ch, 'car'))} × d${step(L, [[1, 6], [5, 8], [10, 10], [15, 12]])}`]); break;
      case 'brujo': out.push(['Invocaciones', step(L, [[1, 1], [2, 3], [5, 5], [7, 6], [9, 7], [12, 8], [15, 9], [18, 10]])], ['Espacios de pacto', `${step(L, [[1, 1], [2, 2], [11, 3], [17, 4]])} de nivel ${step(L, [[1, 1], [3, 2], [5, 3], [7, 4], [9, 5]])}`]); break;
      case 'clerigo': if (L >= 2) out.push(['Canalizar divinidad', step(L, [[2, 2], [6, 3], [18, 4]])]); break;
      case 'druida': if (L >= 2) out.push(['Forma salvaje', step(L, [[2, 2], [6, 3], [17, 4]])]); break;
      case 'explorador': out.push(['Marca del cazador gratis', step(L, [[1, 2], [5, 3], [9, 4], [13, 5], [17, 6]])]); break;
      case 'guerrero':
        out.push(['Tomar aliento', step(L, [[1, 2], [4, 3], [10, 4]])]);
        if (L >= 2) out.push(['Oleada de acción', L >= 17 ? 2 : 1]);
        if (L >= 9) out.push(['Indomable', step(L, [[9, 1], [13, 2], [17, 3]])]);
        break;
      case 'hechicero': out.push(['Hechicería innata', 2]); if (L >= 2) out.push(['Puntos de hechicería', L]); break;
      case 'monje': out.push(['Dado de artes marciales', 'd' + step(L, [[1, 6], [5, 8], [11, 10], [17, 12]])]); if (L >= 2) out.push(['Puntos de concentración', L]); break;
      case 'paladin': out.push(['Imposición de manos', 5 * L + ' PG']); if (L >= 3) out.push(['Canalizar divinidad', L >= 11 ? 3 : 2]); break;
      case 'picaro': out.push(['Ataque furtivo', Math.ceil(L / 2) + 'd6']); break;
      default: break;
    }
    let attacks = 1;
    if (ch.cls === 'guerrero') attacks = step(L, [[1, 1], [5, 2], [11, 3], [20, 4]]);
    else if (['barbaro', 'monje', 'paladin', 'explorador'].includes(ch.cls) && L >= 5) attacks = 2;
    else if (hasSub(ch, 'bardo', 'valor') && L >= 6) attacks = 2;
    if (attacks > 1) out.push(['Ataques por acción', attacks]);
    return out;
  }

  // ── En juego
  // Estados del manual (dnd-estado-…) con lo que hacen a tus propias tiradas.
  const PLAY_CONDITIONS = [
    ['agarrado', 'Agarrado', 'Velocidad 0. Desventaja en ataques contra quien no sea el que te agarra (aplícala tú: depende del objetivo).'],
    ['apresado', 'Apresado', 'Velocidad 0. Desventaja en tus ataques y en salvaciones de Destreza.'],
    ['asustado', 'Asustado', 'Desventaja en pruebas y ataques mientras veas la fuente del miedo.'],
    ['aturdido', 'Aturdido', 'Incapacitado: no actúas. Fallas las salvaciones de Fuerza y Destreza.'],
    ['cegado', 'Cegado', 'Desventaja en tus ataques. Fallas las pruebas que dependan de la vista.'],
    ['derribado', 'Derribado', 'Desventaja en tus ataques. Levantarte cuesta la mitad de la velocidad.'],
    ['ensordecido', 'Ensordecido', 'Fallas las pruebas que dependan del oído.'],
    ['envenenado', 'Envenenado', 'Desventaja en tiradas de ataque y pruebas de característica.'],
    ['hechizado', 'Hechizado', 'No puedes atacar ni dañar a quien te hechiza.'],
    ['incapacitado', 'Incapacitado', 'Sin acciones, acciones adicionales ni reacciones. Desventaja en la iniciativa.'],
    ['inconsciente', 'Inconsciente', 'Incapacitado y derribado. Fallas las salvaciones de Fuerza y Destreza.'],
    ['invisible', 'Invisible', 'Ventaja en tus ataques y en la iniciativa.'],
    ['paralizado', 'Paralizado', 'Incapacitado, velocidad 0. Fallas las salvaciones de Fuerza y Destreza.'],
    ['petrificado', 'Petrificado', 'Incapacitado. Fallas las salvaciones de Fuerza y Destreza. Resistencia a todo el daño.']
  ];
  const CONDITION_NAME = Object.fromEntries(PLAY_CONDITIONS.map(([k, name]) => [k, name]));
  function playModel(ch) {
    const cls = CLASSES[ch.cls];
    if (!cls) return null;
    const L = ch.level;
    const con = mod(ch, 'con');
    const LONG = { long: 'all' }, SHORT = { short: 'all' }, ONE = { short: 1, long: 'all' };
    const use = (id, label, max, rest, hint = '') => ({ id, label, max, rest, hint, group: 'Recursos de clase' });
    const res = [];
    switch (ch.cls) {
      case 'barbaro': res.push(use('furia', 'Usos de furia', step(L, [[1, 2], [3, 3], [6, 4], [12, 5], [17, 6]]), ONE)); break;
      case 'bardo': res.push(use('inspiracion', 'Inspiración bárdica', Math.max(1, mod(ch, 'car')), L >= 5 ? SHORT : LONG, `d${step(L, [[1, 6], [5, 8], [10, 10], [15, 12]])}`)); break;
      case 'brujo': res.push({ ...use('pacto', 'Espacios de pacto', step(L, [[1, 1], [2, 2], [11, 3], [17, 4]]), SHORT, `nivel ${step(L, [[1, 1], [3, 2], [5, 3], [7, 4], [9, 5]])}`), term: 'dnd-espacios' }); break;
      case 'clerigo': if (L >= 2) res.push(use('canalizar', 'Canalizar divinidad', step(L, [[2, 2], [6, 3], [18, 4]]), ONE)); break;
      case 'druida': if (L >= 2) res.push(use('forma', 'Forma salvaje', step(L, [[2, 2], [6, 3], [17, 4]]), ONE)); break;
      case 'explorador': res.push(use('marca', 'Marca del cazador gratis', step(L, [[1, 2], [5, 3], [9, 4], [13, 5], [17, 6]]), LONG)); break;
      case 'guerrero':
        res.push(use('aliento', 'Tomar aliento', step(L, [[1, 2], [4, 3], [10, 4]]), ONE));
        if (L >= 2) res.push(use('oleada', 'Oleada de acción', L >= 17 ? 2 : 1, SHORT));
        if (L >= 9) res.push(use('indomable', 'Indomable', step(L, [[9, 1], [13, 2], [17, 3]]), LONG));
        break;
      case 'hechicero': res.push(use('innata', 'Hechicería innata', 2, LONG)); if (L >= 2) res.push(use('hechiceria', 'Puntos de hechicería', L, LONG)); break;
      case 'mago': res.push(use('recuperacion', 'Recuperación arcana', 1, LONG)); break;
      case 'monje': if (L >= 2) res.push(use('concentracion', 'Puntos de concentración', L, SHORT)); break;
      case 'paladin': res.push(use('manos', 'Imposición de manos', 5 * L, LONG, 'PG')); if (L >= 3) res.push(use('canalizar', 'Canalizar divinidad', L >= 11 ? 3 : 2, ONE)); break;
      default: break;
    }
    if (hasFeat(ch, 'afortunado')) res.push(use('suerte', 'Puntos de suerte', profBonus(ch), LONG));
    const slots = (spellSlots(ch) || []).map((n, i) => ({ id: `slot${i + 1}`, label: `Nivel ${i + 1}`, name: `Espacios de nivel ${i + 1}`, max: n, rest: LONG, group: 'Espacios de conjuro' }));
    const dead = { kind: 'value', start: 0, cap: 3, showAt: { id: 'hp', is: 0 }, group: 'Salvaciones contra muerte', rest: { long: { set: 0 } } };
    return {
      counters: [
        { id: 'hp', label: 'Puntos de golpe', max: hitPoints(ch), big: true, temp: 'thp', verbs: ['Daño', 'Curar'], rest: LONG, zero: 'A 0 puntos de golpe caes inconsciente y tiras una salvación contra muerte al empezar cada turno.' },
        { id: 'thp', label: 'PG temporales', kind: 'value', start: 0, cap: 999, inside: 'hp', term: 'dnd-pg-temporales', rest: { long: { set: 0 } } },
        { ...dead, id: 'ds', label: 'Éxitos', actions: [{ id: 'death', label: 'Tirar salvación' }] },
        { ...dead, id: 'df', label: 'Fallos' },
        { id: 'hd', label: 'Dados de golpe', hint: `d${cls.die}`, max: L, rest: LONG, term: 'dnd-descansos', group: 'General', actions: [{ id: 'hd', label: `Gastar uno: d${cls.die}${con ? signed(con) : ''}` }] },
        { id: 'insp', label: 'Inspiración heroica', kind: 'value', start: 0, cap: 1, term: 'dnd-inspiracion', group: 'General' },
        ...slots, ...res
      ],
      groupTerms: { 'Espacios de conjuro': 'dnd-espacios', 'Salvaciones contra muerte': 'dnd-salvaciones-muerte' },
      conditions: [
        { id: 'concentracion', label: 'Concentrado', term: 'dnd-concentracion', rest: { long: 'clear' }, effect: 'Mantienes un conjuro de concentración. Si recibes daño, salvación de Constitución (CD 10 o la mitad del daño, la mayor) para no perderlo; a 0 PG se pierde solo. Solo uno a la vez.' },
        ...PLAY_CONDITIONS.map(([k, label, effect]) => ({ id: k, label, effect, term: `dnd-estado-${k}` })),
        { id: 'agotamiento', label: 'Agotamiento', max: 6, term: 'dnd-estado-agotamiento', rest: { long: -1 }, effect: n => (n >= 6 ? 'Con 6 niveles, tu personaje muere.' : `−${2 * n} a todas tus pruebas d20 y −${5 * n} pies de velocidad.`) }
      ],
      rests: [
        { id: 'short', label: 'Descanso corto', hint: '1 hora · gasta dados de golpe para curarte' },
        { id: 'long', label: 'Descanso largo', hint: '8 horas · recuperas puntos de golpe, dados y espacios', covers: ['short'] }
      ]
    };
  }
  let concDc = 10;
  function playAction(id, a, done, before) {
    const ch = a.ch;
    if (id === 'conc') {
      rollFromSheet('sv:con', { note: `Concentración: necesitas ${concDc} o más; si fallas, quítate «Concentrado».` });
      return;
    }
    const dice = window.NEXO_DICE;
    if (id === 'hd') {
      if (!a.get('hd')) { done('No te quedan dados de golpe.'); return; }
      const die = CLASSES[ch.cls].die;
      const con = mod(ch, 'con');
      const rolled = dice?.roll('dnd', { mode: 'damage', expr: `1d${die}${con ? (con > 0 ? '+' : '-') + Math.abs(con) : ''}`, label: 'Dado de golpe' });
      const healed = Math.max(1, Number.isFinite(Number(rolled?.total)) ? Number(rolled.total) : 1 + Math.floor(Math.random() * die) + con);
      a.add('hd', -1);
      a.add('hp', healed);
      done(`Dado de golpe: recuperas ${healed} ${healed === 1 ? 'punto' : 'puntos'} de golpe.`, before);
    } else if (id === 'death') {
      const rolled = dice?.roll('dnd', { label: 'Salvación contra muerte', dc: 10 });
      const d20 = Number(rolled?.total) || 1 + Math.floor(Math.random() * 20);
      let text;
      if (d20 === 20) { a.set('hp', 1); a.set('ds', 0); a.set('df', 0); text = '20 natural: recuperas 1 punto de golpe y vuelves en ti.'; }
      else if (d20 >= 10) { a.add('ds', 1); text = a.get('ds') >= 3 ? `Un ${d20}: tercer éxito. Quedas estable.` : `Un ${d20}: éxito.`; }
      else { a.add('df', d20 === 1 ? 2 : 1); text = a.get('df') >= 3 ? `Un ${d20}: tercer fallo. Tu personaje muere.` : d20 === 1 ? 'Un 1 natural: dos fallos.' : `Un ${d20}: fallo.`; }
      done(`Salvación contra muerte. ${text}`, before);
    }
  }
  // Cómo cambian los estados activos una tirada de la ficha: modificador, ventaja o desventaja y la nota que lo explica.
  function rollEffects(ch, key, manual = '') {
    const has = id => juego?.cond(ch, id) || 0;
    const kind = key === 'spell' ? 'attack' : key.startsWith('sv:') ? 'save' : 'check';
    const adv = [], dis = [], notes = [];
    let bonus = 0;
    const tired = has('agotamiento');
    if (tired) { bonus -= 2 * tired; notes.push(`Agotamiento ${tired}: −${2 * tired}`); }
    const push = (list, ids) => ids.forEach(id => { if (has(id)) list.push(CONDITION_NAME[id]); });
    if (kind === 'attack') { push(dis, ['apresado', 'asustado', 'cegado', 'derribado', 'envenenado']); push(adv, ['invisible']); }
    else if (kind === 'check') {
      push(dis, ['asustado', 'envenenado']);
      if (key === 'init') { push(adv, ['invisible']); push(dis, ['incapacitado']); }
    } else {
      const ability = key.slice(3);
      if (ability === 'des') push(dis, ['apresado']);
      if (ability === 'fue' || ability === 'des') ['aturdido', 'inconsciente', 'paralizado', 'petrificado'].forEach(id => { if (has(id)) notes.push(`${CONDITION_NAME[id]}: fallas esta salvación sin tirar`); });
    }
    if (manual === 'adv') adv.push('tu elección');
    if (manual === 'dis') dis.push('tu elección');
    if (adv.length && dis.length) notes.push(`La ventaja (${adv.join(', ')}) y la desventaja (${dis.join(', ')}) se anulan`);
    else if (adv.length) notes.push(`Ventaja por ${adv.join(', ')}`);
    else if (dis.length) notes.push(`Desventaja por ${dis.join(', ')}`);
    return { bonus, adv: adv.length && !dis.length ? 'adv' : dis.length && !adv.length ? 'dis' : 'normal', note: notes.length ? notes.join('. ') + '.' : '' };
  }

  // Rasgos de clase y subclase con su nivel, más los hitos de elección.
  const subclassOf = ch => (P.subclasses[ch.cls] || []).find(s => s.key === ch.subclass) || null;
  function classFeatures(ch) {
    if (!CLASSES[ch.cls]) return [];
    const list = (P.features[ch.cls] || []).map(([level, name, narr, mech]) => ({ level, name, narr, mech, kind: 'clase' }));
    list.push({ level: SUBCLASS_LEVEL, name: 'Subclase', narr: 'Eliges el camino que define tu clase.', mech: 'Eliges una subclase y ganas sus rasgos a nivel 3 y en niveles posteriores.', kind: 'hito' });
    asiLevels(ch.cls).forEach(level => list.push({ level, name: 'Mejora de característica', narr: 'Tu entrenamiento da sus frutos.', mech: 'Ganas la dote Mejora de característica (+2 a una o +1 a dos, máximo 20) u otra dote general cuyos requisitos cumplas.', kind: 'hito' }));
    list.push({ level: BOON_LEVEL, name: 'Don épico', narr: 'Alcanzas un poder legendario.', mech: 'Ganas una dote de Don épico, que además suma +1 a una característica (máximo 30).', kind: 'hito' });
    const sub = subclassOf(ch);
    if (sub) sub.features.forEach(([level, name, narr, mech]) => list.push({ level, name, narr, mech, kind: 'subclase', sub: sub.name }));
    return list.sort((a, b) => a.level - b.level);
  }
  function levelPending(ch) {
    let n = 0;
    improvementLevels(ch).forEach(l => {
      const e = ch.levels[l] || {};
      if (l === BOON_LEVEL) { if (!e.feat?.trim() || !e.a) n += 1; return; }
      if (e.mode === 'asi2' && e.a) return;
      if (e.mode === 'asi11' && e.a && e.b && e.a !== e.b) return;
      if (e.mode === 'feat' && e.feat?.trim()) return;
      n += 1;
    });
    for (let l = 2; l <= ch.level; l += 1) if (ch.levels[l]?.hp === 'roll' && !Number.isInteger(ch.levels[l].roll)) n += 1;
    return n;
  }
  function proficientSkills(ch) {
    const set = new Set(BACKGROUNDS[ch.bg]?.skills || []);
    Object.values(ch.picks).forEach(list => list.forEach(k => set.add(k)));
    return set;
  }
  const skillTotal = (ch, key, prof) => mod(ch, SKILLS[key][1]) + (prof.has(key) ? profBonus(ch) : 0);

  // Elecciones de habilidades: cada fuente tiene un número de elecciones y una lista permitida.
  function pickSources(ch) {
    const out = [];
    const cls = CLASSES[ch.cls];
    if (cls) out.push({ id: 'class', label: 'Clase · ' + cls.name, count: cls.skills[0], list: cls.skills[1] || ALL_SKILLS });
    const sp = SPECIES[ch.species];
    if (sp?.skillPick) out.push({ id: 'species', label: 'Especie · ' + sp.name, count: sp.skillPick[0], list: sp.skillPick[1] || ALL_SKILLS });
    if (BACKGROUNDS[ch.bg]?.feat === 'habilidoso') out.push({ id: 'feat', label: 'Dote Habilidoso · trasfondo', count: 3, list: ALL_SKILLS });
    if (ch.species === 'humano' && ch.humanFeat === 'habilidoso') out.push({ id: 'featH', label: 'Dote Habilidoso · humano', count: 3, list: ALL_SKILLS });
    return out;
  }
  function sanitize(ch) {
    const sp = SPECIES[ch.species];
    if (!sp?.variants?.some(([k]) => k === ch.variant)) ch.variant = '';
    if (!sp) ch.size = '';
    else if (sp.sizes.length === 1) ch.size = sp.sizes[0];
    else if (!sp.sizes.includes(ch.size)) ch.size = '';
    if (ch.species !== 'humano') ch.humanFeat = '';
    ch.levels ||= {};
    if (!(P.subclasses[ch.cls] || []).some(sub => sub.key === ch.subclass)) ch.subclass = '';
    const abil = BACKGROUNDS[ch.bg]?.abil || [];
    if (!abil.includes(ch.bonus2)) ch.bonus2 = '';
    if (!abil.includes(ch.bonus1) || ch.bonus1 === ch.bonus2) ch.bonus1 = '';
    const taken = new Set(BACKGROUNDS[ch.bg]?.skills || []);
    const sources = pickSources(ch);
    Object.keys(ch.picks).forEach(id => { if (!sources.some(s => s.id === id)) ch.picks[id] = []; });
    sources.forEach(s => {
      ch.picks[s.id] = ch.picks[s.id].filter(k => {
        if (!s.list.includes(k) || taken.has(k)) return false;
        taken.add(k);
        return true;
      }).slice(0, s.count);
    });
  }

  function buySpent(ch) {
    return ABILITIES.reduce((t, [k]) => t + (BUY_COST[ch.base[k]] ?? 0), 0);
  }
  function summary(ch) {
    const rows = [];
    rows.push({ label: 'Clase', left: ch.cls ? 0 : 1, budget: 1 });
    const sp = SPECIES[ch.species];
    const spNeeds = 1 + (sp?.variants ? 1 : 0) + (sp && sp.sizes.length > 1 ? 1 : 0);
    const spLeft = !sp ? 1 : (sp.variants && !ch.variant ? 1 : 0) + (sp.sizes.length > 1 && !ch.size ? 1 : 0);
    rows.push({ label: 'Especie', left: spLeft, budget: sp ? spNeeds : 1 });
    rows.push({ label: 'Trasfondo', left: ch.bg ? 0 : 1, budget: 1 });
    if (ch.method === 'buy') rows.push({ label: 'Compra de puntos', left: BUY_BUDGET - buySpent(ch), budget: BUY_BUDGET });
    else rows.push({ label: ch.method === 'array' ? 'Matriz estándar' : 'Tiradas', left: ABILITIES.filter(([k]) => ch.base[k] == null).length, budget: 6 });
    if (ch.bg) {
      const left = ch.bonusMode === '111' ? 0 : (ch.bonus2 ? 0 : 1) + (ch.bonus1 ? 0 : 1);
      rows.push({ label: 'Mejora de trasfondo', left, budget: ch.bonusMode === '111' ? 3 : 2 });
    }
    const sources = pickSources(ch);
    if (sources.length) {
      const budget = sources.reduce((t, s) => t + s.count, 0);
      rows.push({ label: 'Habilidades', left: budget - sources.reduce((t, s) => t + ch.picks[s.id].length, 0), budget });
    }
    if (ch.species === 'humano') rows.push({ label: 'Dote de origen', left: ch.humanFeat ? 0 : 1, budget: 1 });
    rows.push({ label: 'Idiomas', left: LANG_PICKS - ch.langs.length, budget: LANG_PICKS });
    if (CLASSES[ch.cls] && ch.level >= SUBCLASS_LEVEL) rows.push({ label: 'Subclase', left: ch.subclass ? 0 : 1, budget: 1 });
    const rolls = Object.entries(ch.levels).filter(([l, e]) => Number(l) <= ch.level && e?.hp === 'roll').length;
    const levelBudget = improvementLevels(ch).length + rolls;
    if (levelBudget) rows.push({ label: 'Subida de nivel', left: levelPending(ch), budget: levelBudget });
    return rows;
  }
  function isComplete(ch) { return summary(ch).every(row => row.left === 0); }

  // Acciones
  function update(fn) {
    fn(current);
    sanitize(current);
    changed();
  }
  function setBase(key, value) {
    const ch = current;
    if (ch.method === 'array') {
      const n = value === '' ? null : Number(value);
      const owner = ABILITIES.find(([k]) => k !== key && ch.base[k] === n);
      if (n != null && owner) ch.base[owner[0]] = ch.base[key];
      ch.base[key] = n;
    } else if (ch.method === 'roll') {
      const n = Math.trunc(Number(value));
      ch.base[key] = value === '' || !Number.isFinite(n) ? null : Math.max(3, Math.min(18, n));
    }
    changed();
  }
  function stepBuy(key, delta) {
    const ch = current;
    const next = ch.base[key] + delta;
    if (next < 8 || next > 15) return flash(next < 8 ? 'Con la compra de puntos ninguna característica baja de 8.' : 'Con la compra de puntos ninguna característica sube de 15 antes de la mejora del trasfondo.');
    const cost = BUY_COST[next] - BUY_COST[ch.base[key]];
    if (buySpent(ch) + cost > BUY_BUDGET) return flash(`Subir a ${next} cuesta ${cost} puntos y no te quedan suficientes.`);
    ch.base[key] = next;
    changed();
  }
  function roll4d6() {
    const dice = Array.from(crypto.getRandomValues(new Uint32Array(4)), n => (n % 6) + 1).sort((a, b) => b - a);
    return dice[0] + dice[1] + dice[2];
  }
  function setMethod(method) {
    if (current.method === method) return;
    current.method = method;
    current.base = emptyBase(method);
    changed();
  }
  function togglePick(sourceId, skill) {
    const ch = current;
    const source = pickSources(ch).find(s => s.id === sourceId);
    if (!source) return;
    const list = ch.picks[sourceId];
    if (list.includes(skill)) list.splice(list.indexOf(skill), 1);
    else if (proficientSkills(ch).has(skill)) return flash(`Ya eres competente en ${SKILLS[skill][0]}. Elige otra habilidad.`);
    else if (list.length >= source.count) return flash(`${source.label}: ya has elegido ${source.count}. Quita una para cambiarla.`);
    else list.push(skill);
    changed();
  }
  function toggleLang(lang) {
    const list = current.langs;
    if (list.includes(lang)) list.splice(list.indexOf(lang), 1);
    else if (list.length >= LANG_PICKS) return flash(`Empiezas con el Común y ${LANG_PICKS} idiomas más. Quita uno para cambiarlo.`);
    else list.push(lang);
    changed();
  }

  function changed() {
    scheduleSave();
    renderSheet();
  }
  function scheduleSave() {
    if (!current) return;
    current.updatedAt = new Date().toISOString();
    if (!store.characters.some(ch => ch.id === current.id)) store.characters.unshift(current);
    setStatus('GUARDANDO…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveTimer = 0; setStatus(persist() ? 'GUARDADO EN ESTE DISPOSITIVO' : 'NO SE PUDO GUARDAR'); }, 300);
  }
  function flushSave() {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = 0;
    persist();
  }
  function setStatus(text) { host?.querySelectorAll('[data-save-status]').forEach(node => { node.textContent = text; }); }
  let flashTimer = 0;
  function flash(text) {
    const node = host.querySelector('[data-flash]');
    if (!node) return;
    node.textContent = text;
    node.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { node.hidden = true; }, 3800);
  }

  // Vistas
  function frame(body, status = 'REINOS OLVIDADOS Y POR FORJAR') {
    host.innerHTML = `<header class="dnd-top"><button class="dnd-brand" data-exit aria-label="Volver al selector de sistemas"><span class="dnd-seal">${window.NEXO_ICONS?.dnd || ''}</span><span><b>NEXO</b><small>DUNGEONS &amp; DRAGONS · 5.5</small></span></button><span class="dnd-status" data-save-status>${esc(status)}</span></header><main class="dnd-main"><div class="dnd-book"><span class="dnd-strap" aria-hidden="true"></span><div class="dnd-page">${body}</div></div></main><button class="nd-fab" data-dice aria-label="Abrir los dados"><span aria-hidden="true">⚄</span><b>Dados</b></button><div class="dnd-flash" data-flash hidden role="status"></div>`;
    host.querySelectorAll('[data-exit]').forEach(button => button.addEventListener('click', close));
    host.querySelector('[data-dice]').addEventListener('click', () => window.NEXO_DICE?.tray('dnd', { sources: diceSources }));
  }

  // Dados: pruebas de d20 con los modificadores de la ficha abierta.
  function diceItems(ch) {
    const pb = profBonus(ch);
    const prof = proficientSkills(ch);
    const saveProf = saveProficiencies(ch);
    const items = [
      ...ABILITIES.map(([k, name]) => ['ab:' + k, `Prueba de ${name}`, mod(ch, k)]),
      ...ABILITIES.map(([k, name]) => ['sv:' + k, `Salvación de ${name}`, mod(ch, k) + (saveProf.includes(k) ? pb : 0)]),
      ...ALL_SKILLS.map(k => ['sk:' + k, SKILLS[k][0], skillTotal(ch, k, prof)]),
      ['init', 'Iniciativa', mod(ch, 'des') + (hasFeat(ch, 'alerta') ? pb : 0)]
    ];
    const cast = CLASSES[ch.cls]?.cast;
    if (cast) items.push(['spell', 'Ataque de conjuro', pb + mod(ch, cast)]);
    return items;
  }
  function diceSources() { return current ? [{ label: 'Tirada de la ficha', items: diceItems(current), show: signed }] : []; }
  function rollFromSheet(key, opts = {}) {
    const item = diceItems(current).find(([k]) => k === key);
    if (!item) return;
    const fx = rollEffects(current, key, opts.adv);
    window.NEXO_DICE?.roll('dnd', { mod: item[2] + fx.bonus, adv: fx.adv, note: [fx.note, opts.note].filter(Boolean).join(' '), label: item[1], kind: key === 'spell' ? 'attack' : 'check' });
  }

  // Lo que enseña el modo partida: los números de la mesa y las tiradas de la ficha.
  // Ayudas para quien empieza (resúmenes propios): qué es cada habilidad y salvación, el papel de cada clase y las reglas básicas.
  const SKILL_HINT = {
    acrobacias: 'Equilibrio, piruetas, caer de pie.', atletismo: 'Trepar, nadar, saltar, empujar o agarrar.', arcano: 'Magia, conjuros y objetos mágicos.',
    engano: 'Mentir de forma convincente, disfrazarte.', historia: 'Reinos, guerras, leyendas y ruinas.', interpretacion: 'Cantar, bailar, actuar, contar historias.',
    intimidacion: 'Asustar o presionar con amenazas.', investigacion: 'Buscar pistas, deducir, revisar trampas.', juego_manos: 'Robar bolsillos, esconder objetos pequeños.',
    medicina: 'Estabilizar a un moribundo, ver enfermedades.', naturaleza: 'Plantas, animales, terreno y clima.', percepcion: 'Ver, oír u oler: emboscadas, puertas ocultas.',
    perspicacia: 'Saber si alguien miente o qué pretende.', persuasion: 'Convencer con buenas maneras, negociar.', religion: 'Dioses, cultos, rituales y no muertos.',
    sigilo: 'Moverte sin que te vean ni te oigan.', supervivencia: 'Rastrear, orientarte, cazar, acampar.', trato_animales: 'Calmar o manejar animales, montar.'
  };
  const SAVE_HINT = { fue: 'Empujones y agarres.', des: 'Esquivar explosiones y trampas.', con: 'Venenos y mantener la concentración.', int: 'Ilusiones y ataques a la mente.', sab: 'Miedo y magia que controla la mente.', car: 'Posesiones y destierros.' };
  const ABILITY_HELP = {
    fue: 'Fuerza física: ataques cuerpo a cuerpo, trepar, empujar y cargar peso.', des: 'Agilidad y reflejos: armas a distancia y ligeras, iniciativa y CA.',
    con: 'Aguante: da tus puntos de golpe y te ayuda a no perder la concentración.', int: 'Razonamiento y memoria: saber cosas e investigar.',
    sab: 'Intuición y percepción: darte cuenta de lo que pasa y leer a la gente.', car: 'Personalidad y presencia: convencer, mentir, intimidar.'
  };
  const CLASS_GUIDE = {
    barbaro: ['Eres la primera línea: aguantas golpes que tumbarían a cualquiera y pegas muy fuerte de cerca.', ['Al empezar el combate, entra en Furia con tu acción adicional: resistes el daño contundente, cortante y perforante y sumas daño con tus ataques de Fuerza.', 'Ve a por el enemigo más peligroso y ataca con tu arma (desde nivel 5, dos ataques).', 'Si te compensa, usa Ataque temerario: ventaja en tus ataques de Fuerza, pero también contra ti hasta tu siguiente turno.', 'La Furia sigue mientras ataques a un enemigo o le obligues a hacer una salvación cada turno.']],
    bardo: ['Eres el apoyo del grupo: inspiras, curas, controlas con magia y hablas por todos.', ['Acción adicional: da Inspiración bárdica a un aliado; si falla una tirada d20, puede sumar ese dado.', 'Acción: un conjuro que controle a los enemigos o un truco de daño.', 'Si un aliado cae a 0 PG, Palabra de curación (acción adicional) lo levanta desde lejos.', 'Fuera del combate, eres quien convence, engaña o actúa.']],
    brujo: ['Tu magia viene de un patrón: daño constante a distancia y pocos espacios que vuelven con un descanso corto.', ['Acción: tu truco de daño principal (Estallido sobrenatural, si lo tienes), que gana rayos al subir de nivel.', 'Gasta tus espacios de pacto sin miedo: todos son del nivel más alto que tienes y vuelven con un descanso corto.', 'Usa tus invocaciones: son poderes permanentes o a voluntad.', 'Cuando te quedes sin espacios, pide al grupo un descanso corto.']],
    clerigo: ['Curas, proteges y castigas con el poder de tu dios.', ['Al empezar, lanza un conjuro de concentración que dure todo el combate (Bendición, Espíritus guardianes…).', 'Acción: un truco de daño o un ataque con arma.', 'Acción adicional: Palabra de curación si alguien cae a 0 PG; levantar a un caído vale más que curar poco a poco.', 'Canalizar divinidad: el poder de tu dios para los momentos clave.']],
    druida: ['Magia de la naturaleza: controlas el terreno, curas y puedes transformarte en bestia.', ['Al empezar, un conjuro de control con concentración, como Enmarañar.', 'Forma salvaje con acción adicional: te conviertes en bestia y ganas PG temporales.', 'Cuando no haya nada mejor, un truco de daño.', 'Palabra de curación levanta desde lejos a quien haya caído.']],
    explorador: ['Cazas, rastreas y luchas con arco o espada; nadie se mueve mejor por la naturaleza.', ['Acción adicional: Marca del cazador sobre un enemigo; sumas 1d6 a cada impacto contra él (concentración).', 'Acción: ataca con tu arma (desde nivel 5, dos ataques).', 'Si el marcado cae, pasa la marca a otro con tu acción adicional.', 'Fuera del combate, guías al grupo, rastreas y buscas comida.']],
    guerrero: ['Eres el experto en armas: el que más ataques hace y el más difícil de tumbar.', ['Acción: Atacar (dos ataques desde nivel 5, tres a nivel 11).', 'Acción adicional: Tomar aliento para curarte 1d10 + tu nivel cuando estés herido.', 'Oleada de acción: una acción más en el turno que haga falta rematar.', 'Cada arma tiene su maestría: un efecto extra que aplicas al usarla.']],
    hechicero: ['La magia nace de ti: conoces menos conjuros que un mago, pero puedes retorcerlos con metamagia.', ['Mantente a distancia y usa tu mejor truco de daño.', 'Antes de un combate difícil, Hechicería innata (acción adicional): tu CD sube y tienes ventaja en tus ataques de conjuro.', 'Puntos de hechicería: conviértelos en espacios o paga metamagia (por ejemplo, para no herir a tus aliados con un conjuro de área).', 'Tus PG son pocos: quédate detrás de tus aliados.']],
    mago: ['Tienes el libro de conjuros más amplio: hay una respuesta para casi cualquier problema.', ['Cada día prepara conjuros variados: daño, control, defensa y utilidad.', 'Contra grupos, un conjuro de área o de control para dividir a los enemigos.', 'Quédate lejos y detrás de tus aliados; tus PG son pocos.', 'Recuperación arcana: una vez al día, en un descanso corto, recuperas algunos espacios.']],
    monje: ['Luchas sin armas, rápido y ágil, con puntos de concentración para golpes especiales.', ['Acción: ataca con golpes sin armas o armas de monje; acción adicional: otro golpe sin armas.', 'Gasta 1 punto de concentración en Ráfaga de golpes (más golpes), Defensa paciente o Paso del viento.', 'Tu velocidad es alta: entra y sal del combate.', 'Los puntos de concentración vuelven con un descanso corto.']],
    paladin: ['Guerrero sagrado: armadura pesada, golpes divinos, curación y auras para el grupo.', ['Acción: ataca con tu arma (dos ataques desde nivel 5).', 'Tras impactar, puedes lanzar Golpe divino (acción adicional, gasta un espacio) para sumar daño radiante.', 'Imposición de manos (acción adicional): una reserva de PG para curar.', 'Mantente cerca de tus aliados: tus auras les ayudan.']],
    picaro: ['Sigilo, habilidades y un golpe preciso que hace mucho daño.', ['Busca ventaja, o un aliado junto al objetivo, para sumar tu Ataque furtivo (una vez por turno).', 'Acción adicional: Acción astuta para correr, retirarte o esconderte.', 'Ataca con un arma sutil o a distancia y luego ponte a cubierto.', 'Fuera del combate, abres cerraduras, desactivas trampas y te cuelas donde nadie llega.']]
  };
  const RULES_BASICS = pb => [
    ['Cómo se tira', 'Casi todo se resuelve con un d20 más un número de tu ficha. Si igualas o superas la dificultad que dice el máster, lo consigues. Aquí basta con tocar el número.'],
    ['Tu turno', 'En tu turno puedes moverte hasta tu velocidad, hacer una acción (atacar, lanzar un conjuro, correr, ayudar…) y, si algo te lo permite, una acción adicional. Además tienes una reacción por ronda, incluso en el turno de otro.'],
    ['Acción adicional', 'Algo rápido que solo puedes hacer si una regla lo dice. Una por turno. Si lanzas un conjuro con espacio como acción adicional, con tu acción solo puedes lanzar un truco.'],
    ['Reacción', 'Una respuesta instantánea a algo que pasa, como un ataque de oportunidad. Una por ronda; vuelve al empezar tu turno.'],
    ['Ataque de oportunidad', 'Si un enemigo que tienes al lado se aleja de ti, puedes atacarle una vez con tu reacción. Para evitarlo tú, usa la acción Destrabarse.'],
    ['Tirada de ataque y CA', 'Para atacar tiras d20 más tu bonificador de ataque. Si igualas o superas la CA del objetivo, le das y tiras el daño.'],
    ['Crítico', 'Un 20 natural en un ataque siempre impacta y es crítico: tiras el doble de dados de daño. Un 1 natural siempre falla.'],
    ['Ventaja y desventaja', 'Con ventaja tiras dos d20 y te quedas el mayor; con desventaja, el menor. Elígelo arriba antes de tirar; los estados que la dan ya se cuentan solos.'],
    ['Competencia', `Tu bonificador de competencia es ${signed(pb)}. Se suma a lo que dominas: las salvaciones y habilidades marcadas, tus armas y tus conjuros.`],
    ['Salvación y CD', 'Una salvación es un d20 para resistir algo (un veneno, una explosión, un hechizo). La CD es el número que tienes que igualar. Cuando un enemigo resiste uno de tus conjuros, tira contra tu CD.'],
    ['Conjuros, espacios y trucos', 'Los trucos son gratis e ilimitados. Los conjuros de nivel 1 o más gastan un espacio de ese nivel o mayor; uno mayor suele hacerlos más potentes. Los espacios vuelven al descansar.'],
    ['Concentración', 'Algunos conjuros duran mientras te concentres, y solo puedes mantener uno. Márcate «Concentrado» en Estados: si te hieren, el modo partida te dice la CD de la salvación de CON y te deja tirarla.'],
    ['Ritual', 'Algunos conjuros se pueden lanzar como ritual: tardan 10 minutos más pero no gastan espacio.'],
    ['Descansos', 'Descanso corto: 1 hora; gastas dados de golpe para curarte y recuperas algunos recursos. Descanso largo: 8 horas, una vez al día; lo recuperas casi todo.'],
    ['PG temporales', 'Un colchón de vida que se pierde primero. No se suman: si te dan más, te quedas con el número mayor.'],
    ['Caer a 0 PG', 'Caes inconsciente. En cada turno haces una salvación contra muerte: con 10 o más, éxito; con menos, fallo. Tres éxitos: estable. Tres fallos: mueres. Cualquier curación te levanta.'],
    ['Inspiración heroica', 'Si la tienes, puedes gastarla para repetir una tirada d20. Márcala en el panel cuando el máster te la dé.'],
    ['Distancias', '5 pies son una casilla (1,5 m). 30 pies son 6 casillas.'],
    ['Luz y oscuridad', 'Con luz tenue cuesta ver (desventaja en Percepción con la vista). En la oscuridad no ves nada, salvo con visión en la oscuridad.']
  ];

  // Lo que enseña el modo partida: los números de la mesa, las tiradas de la ficha y la guía para quien empieza.
  function partidaView(ch) {
    const cls = CLASSES[ch.cls];
    const sp = speciesInfo(ch);
    const pb = profBonus(ch);
    const prof = proficientSkills(ch);
    const saveProf = saveProficiencies(ch);
    const feet = sp ? speed(ch, sp) : 0;
    const stats = [
      { label: 'CA', value: armorClass(ch), term: 'dnd-clase-armadura', hint: 'sin armadura' },
      { label: 'Iniciativa', value: signed(mod(ch, 'des') + (hasFeat(ch, 'alerta') ? pb : 0)), roll: 'init', hint: 'quién actúa antes' },
      { label: 'Velocidad', value: sp ? `${feet} p` : '—', hint: sp ? `${feet / 5} casillas` : '' },
      { label: 'Perc. pasiva', value: 10 + skillTotal(ch, 'percepcion', prof), hint: 'lo que notas sin buscar' },
      { label: 'Competencia', value: signed(pb), term: 'dnd-competencia', hint: 'a lo que dominas' }
    ];
    if (cls?.cast) stats.push({ label: 'CD conjuros', value: 8 + pb + mod(ch, cls.cast), term: 'dnd-cd-conjuros', hint: 'tiran contra esto' }, { label: 'Atq. conjuro', value: signed(pb + mod(ch, cls.cast)), roll: 'spell', hint: 'contra la CA' });
    const guide = CLASS_GUIDE[ch.cls];
    return {
      title: ch.name || 'Aventurero sin nombre', sub: describe(ch), adv: true, stats,
      rolls: [
        { id: 'sv', title: 'Salvaciones', note: 'Cuando el máster te pida resistir algo («haz una salvación de Destreza»), toca esa.', help: ABILITIES.map(([k, name]) => [name, ABILITY_HELP[k]]),
          items: ABILITIES.map(([k, name]) => ({ key: 'sv:' + k, label: name, value: signed(mod(ch, k) + (saveProf.includes(k) ? pb : 0)), prof: saveProf.includes(k), hint: SAVE_HINT[k] })) },
        { id: 'sk', title: 'Habilidades', note: 'Cuando el máster te pida una prueba («tira Sigilo»), toca la habilidad. Las que dominas suman tu competencia.',
          items: ALL_SKILLS.map(k => ({ key: 'sk:' + k, label: SKILLS[k][0], value: signed(skillTotal(ch, k, prof)), prof: prof.has(k), hint: SKILL_HINT[k] })) },
        { id: 'ab', title: 'Pruebas de característica', open: false, note: 'Para lo que no encaja en ninguna habilidad: levantar una reja (Fuerza), aguantar sin dormir (Constitución)…', items: ABILITIES.map(([k, name]) => ({ key: 'ab:' + k, label: name, value: signed(mod(ch, k)) })) }
      ],
      guide: [
        guide && { title: `Tu papel · ${cls.name}`, open: true, lead: guide[0] },
        guide && { title: 'Tu turno, paso a paso', open: true, steps: guide[1] },
        { title: 'Cómo usar el modo partida', list: [
          'Puntos de golpe: escribe la cantidad y pulsa Daño o Curar. Los temporales se gastan primero. Cada cambio se puede deshacer.',
          'Toca un número con «toca para tirar», una salvación o una habilidad: se tira con los dados de NEXO.',
          'Elige Ventaja o Desventaja arriba antes de tirar; vuelve sola a Normal después.',
          'Recursos y espacios: toca las casillas para gastarlos; los descansos los recuperan.',
          'Estados: márcalos y verás qué significan. Las tiradas ya los tienen en cuenta.',
          'Las palabras subrayadas abren su regla del manual.'
        ] },
        { title: 'Reglas básicas', gloss: RULES_BASICS(pb) }
      ].filter(Boolean)
    };
  }

  function describe(ch) {
    const parts = [SPECIES[ch.species]?.name, CLASSES[ch.cls] ? CLASSES[ch.cls].name + ' ' + ch.level : '', BACKGROUNDS[ch.bg]?.name].filter(Boolean);
    return parts.length ? parts.join(' · ') : 'Sin origen elegido';
  }
  function renderList() {
    flushSave();
    current = null;
    const rows = store.characters;
    const cards = rows.length ? rows.map(ch => {
      const done = isComplete(ch);
      return `<button class="dnd-card" data-open="${esc(ch.id)}"><span class="dnd-card-seal">${esc((ch.name || '?').trim().charAt(0).toUpperCase() || '?')}</span><span class="dnd-card-copy"><b>${esc(ch.name || 'Aventurero sin nombre')}</b><small>${esc(describe(ch))}</small>${juego?.brief(ch) ? `<i class="dnd-card-play">${esc(juego.brief(ch))}</i>` : ''}</span><span class="dnd-badge ${done ? 'is-done' : ''}">${done ? 'LISTO' : 'EN CREACIÓN'}</span></button>`;
    }).join('') : '<div class="dnd-empty"><span>⚔</span><b>La taberna está vacía</b><small>Pulsa «Forjar un nuevo aventurero» para crear tu primer personaje.</small></div>';
    frame(`${ap?.tabs('personajes') || ''}<h1>Tus aventureros</h1><p class="dnd-intro">Crea personajes con el Manual del Jugador de 2024: clase, especie y trasfondo, puntuaciones de característica con su mejora de trasfondo, habilidades e idiomas. NEXO calcula modificadores, puntos de golpe, salvaciones y habilidades, y guarda las fichas en este dispositivo.</p><div class="dnd-actions"><button class="dnd-button" data-new>✚ FORJAR UN NUEVO AVENTURERO</button>${kit?.importButton() || ''}<button class="dnd-button ghost" data-exit>← TODOS LOS SISTEMAS</button></div><div class="dnd-list">${cards}</div>`);
    host.querySelector('[data-new]').addEventListener('click', () => openEditor(newCharacter()));
    host.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
      const ch = store.characters.find(item => item.id === button.dataset.open);
      if (ch) openEditor(ch);
    }));
    host.scrollTop = 0;
  }

  function field(label, prop, opts = {}) {
    const list = opts.list ? ` list="${opts.list}"` : '';
    return `<label class="dnd-field"><span>${label}</span><input data-prop="${prop}" value="${esc(current[prop])}" maxlength="80" autocomplete="off"${list} placeholder="${esc(opts.placeholder || '')}"></label>`;
  }
  function options(entries, selected, empty) {
    return (empty ? `<option value="" ${selected ? '' : 'selected'}>${esc(empty)}</option>` : '') + entries.map(([value, label]) => `<option value="${esc(value)}" ${String(value) === String(selected) ? 'selected' : ''}>${esc(label)}</option>`).join('');
  }
  const sorted = obj => Object.entries(obj).map(([k, v]) => [k, v.name]).sort((a, b) => a[1].localeCompare(b[1], 'es'));

  function openEditor(ch) {
    current = ch;
    const saved = store.characters.some(item => item.id === ch.id);
    frame(`<div class="dnd-editor-head"><button class="dnd-button ghost" data-back>← TUS AVENTUREROS</button>${partida?.button('dnd-button') || ''}${kit?.tools() || ''}<button class="dnd-button danger" data-delete ${saved ? '' : 'hidden'}>ELIMINAR</button></div>
      <div data-play></div>
      <section class="dnd-panel"><h2><span>I</span> Identidad</h2><div class="dnd-fields">
        ${field('Nombre', 'name', { placeholder: 'Nombre del personaje' })}${field('Jugador', 'player')}${field('Campaña', 'campaign')}${field('Alineamiento', 'alignment', { list: 'dndAlignments' })}
      </div><datalist id="dndAlignments">${ALIGNMENTS.map(a => `<option value="${esc(a)}">`).join('')}</datalist></section>
      <div data-sheet></div>
      <section class="dnd-panel"><h2><span>VIII</span> Equipo y notas</h2><p class="dnd-note">El equipo inicial depende de la clase y el trasfondo (o 50 po del trasfondo en su lugar). Anota aquí lo que elijas, conjuros, rasgos de personalidad e historia.</p><textarea class="dnd-notes" data-prop="notes" rows="6" placeholder="Equipo, conjuros, historia…">${esc(ch.notes)}</textarea></section>
      <div class="dnd-modal" data-lvmodal hidden><div class="dnd-modal-card dnd-levelup-card" role="dialog" aria-modal="true" aria-labelledby="dndLvTitle"><div data-lvbody></div><div class="dnd-actions"><button class="dnd-button ghost" data-lvclose>CERRAR</button><button class="dnd-button" data-lvgo>IR A LAS ELECCIONES</button></div></div></div>
      <div class="dnd-modal" data-modal hidden><div class="dnd-modal-card" role="alertdialog" aria-modal="true" aria-labelledby="dndDelTitle"><h3 id="dndDelTitle">¿Retirar a este aventurero?</h3><p>La ficha se borrará de este dispositivo y no se podrá recuperar.</p><div class="dnd-actions"><button class="dnd-button ghost" data-cancel>CANCELAR</button><button class="dnd-button danger" data-confirm>ELIMINAR FICHA</button></div></div></div>`, saved ? 'GUARDADO EN ESTE DISPOSITIVO' : 'FICHA NUEVA · SIN GUARDAR');

    host.querySelector('[data-back]').addEventListener('click', renderList);
    partida?.bind(host);
    host.querySelectorAll('[data-prop]').forEach(input => input.addEventListener('input', () => {
      current[input.dataset.prop] = input.value;
      scheduleSave();
      host.querySelector('[data-delete]').hidden = false;
    }));
    const lvModal = host.querySelector('[data-lvmodal]');
    host.querySelector('[data-lvclose]').addEventListener('click', () => { lvModal.hidden = true; });
    host.querySelector('[data-lvgo]').addEventListener('click', () => {
      lvModal.hidden = true;
      host.querySelector('#dndLvl' + current.level)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const modal = host.querySelector('[data-modal]');
    host.querySelector('[data-delete]').addEventListener('click', () => { modal.hidden = false; host.querySelector('[data-cancel]').focus(); });
    host.querySelector('[data-cancel]').addEventListener('click', () => { modal.hidden = true; });
    host.querySelector('[data-confirm]').addEventListener('click', () => {
      clearTimeout(saveTimer);
      saveTimer = 0;
      store.characters = store.characters.filter(item => item.id !== current.id);
      persist();
      current = null;
      renderList();
    });
    renderSheet();
    host.scrollTop = 0;
  }

  function info(rows) {
    return `<dl class="dnd-info">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  }
  function originPanel(ch) {
    const cls = CLASSES[ch.cls];
    const sp = speciesInfo(ch);
    const bg = BACKGROUNDS[ch.bg];
    const featChoices = Object.entries(FEATS).map(([k, [name]]) => [k, name]);
    return `<section class="dnd-panel"><h2><span>II</span> Origen <small>Clase · Especie · Trasfondo</small></h2><div class="dnd-cols">
      <div class="dnd-col"><div class="dnd-col-head"><h3>Clase</h3></div>
        <label class="dnd-field"><span>Clase</span><select data-choice="cls">${options(sorted(CLASSES), ch.cls, 'Elige una clase…')}</select></label>
        <div class="dnd-level"><span class="dnd-level-num"><small>Nivel</small><b>${ch.level}</b></span><button class="dnd-button" data-levelup ${ch.level >= MAX_LEVEL ? 'disabled' : ''}>▲ SUBIR DE NIVEL</button><button class="dnd-button ghost" data-leveldown ${ch.level <= 1 ? 'disabled' : ''} aria-label="Bajar un nivel">▼</button></div>
        ${cls ? `<p class="dnd-narr">${esc(P.story[ch.cls] || '')} ${manualLink(`dnd-cls-${ch.cls}`, 'Clase en el manual')}</p>` : ''}
        ${cls ? info([['Subclase', subclassOf(ch)?.name || (ch.level >= SUBCLASS_LEVEL ? 'Por elegir' : 'A nivel 3')], ['Dado de golpe', 'd' + cls.die], ['Característica principal', cls.primary], ['Salvaciones', cls.saves.map(k => AB[k].name).join(' y ')], ['Armadura', cls.armor], ['Armas', cls.weapons], ['Rasgos de nivel 1', cls.features]]) : '<p class="dnd-note">La clase fija tu dado de golpe, tus tiradas de salvación y las habilidades entre las que eliges.</p>'}
      </div>
      <div class="dnd-col"><div class="dnd-col-head"><h3>Especie</h3></div>
        <label class="dnd-field"><span>Especie</span><select data-choice="species">${options(sorted(SPECIES), ch.species, 'Elige una especie…')}</select></label>
        ${sp?.variants ? `<label class="dnd-field"><span>${esc(sp.variantLabel)}</span><select data-choice="variant">${options(sp.variants, ch.variant, 'Elige…')}</select></label>` : ''}
        ${sp && sp.sizes.length > 1 ? `<label class="dnd-field"><span>Tamaño</span><select data-choice="size">${options(sp.sizes.map(s => [s, s]), ch.size, 'Elige…')}</select></label>` : ''}
        ${ch.species === 'humano' ? `<label class="dnd-field"><span>Dote de origen (Versátil)</span><select data-choice="humanFeat">${options(featChoices, ch.humanFeat, 'Elige una dote…')}</select></label>` : ''}
        ${sp ? info([['Tamaño', ch.size || sp.sizes.join(' o ')], ['Velocidad', sp.speed + ' pies'], ['Visión en la oscuridad', sp.dv ? sp.dv + ' pies' : 'No'], ['Rasgos', sp.traits], ch.humanFeat && ['Dote', FEATS[ch.humanFeat][1]]]) + manualLink(`dnd-esp-${ch.species}`, 'Especie en el manual') : '<p class="dnd-note">En 2024 la especie no mejora características: da rasgos, tamaño, velocidad y visión.</p>'}
      </div>
      <div class="dnd-col"><div class="dnd-col-head"><h3>Trasfondo</h3></div>
        <label class="dnd-field"><span>Trasfondo</span><select data-choice="bg">${options(sorted(BACKGROUNDS), ch.bg, 'Elige un trasfondo…')}</select></label>
        ${bg ? info([['Características', bg.abil.map(k => AB[k].name).join(', ')], ['Dote de origen', FEATS[bg.feat][0]], ['Efecto', FEATS[bg.feat][1]], ['Habilidades', bg.skills.map(k => SKILLS[k][0]).join(' y ')], ['Herramienta', bg.tool]]) + manualLink(`dnd-tra-${ch.bg}`, 'Trasfondo en el manual') : '<p class="dnd-note">El trasfondo mejora tres características, da una dote de origen, dos habilidades y una herramienta.</p>'}
      </div>
    </div></section>`;
  }

  function abilityControl(ch, key) {
    const base = ch.base[key];
    if (ch.method === 'array') {
      return `<select class="dnd-base" data-base="${key}" aria-label="Puntuación base de ${AB[key].name}">${options(ARRAY.map(n => [n, ch.base[key] === n || !ABILITIES.some(([k]) => ch.base[k] === n) ? String(n) : n + ' (cambiar)']), base ?? '', '—')}</select>`;
    }
    if (ch.method === 'buy') {
      return `<span class="dnd-stepper"><button data-step="${key}" data-d="-1" aria-label="Bajar ${AB[key].name}">−</button><b>${base}</b><button data-step="${key}" data-d="1" aria-label="Subir ${AB[key].name}">+</button></span><small class="dnd-cost">coste ${BUY_COST[base]}</small>`;
    }
    return `<span class="dnd-roll"><input class="dnd-base" type="number" min="3" max="18" data-base="${key}" value="${base ?? ''}" aria-label="Tirada de ${AB[key].name}"><button data-roll="${key}" aria-label="Tirar 4d6 para ${AB[key].name}">🎲</button></span>`;
  }
  function abilitiesPanel(ch) {
    const bg = BACKGROUNDS[ch.bg];
    const methods = [['array', 'Matriz estándar'], ['buy', 'Compra de puntos'], ['roll', 'Tirar 4d6']];
    const help = { array: 'Asigna 15, 14, 13, 12, 10 y 8, una vez cada valor.', buy: `Todas empiezan en 8. Tienes ${BUY_BUDGET} puntos; el máximo antes de la mejora es 15 (13 cuesta 5, 14 cuesta 7 y 15 cuesta 9).`, roll: 'Tira 4d6 por característica y suma los tres más altos, o escribe tus tiradas.' }[ch.method];
    const bonusUi = bg ? `<div class="dnd-bonus"><span class="dnd-bonus-label">Mejora de ${esc(bg.name)}:</span><select data-choice="bonusMode" aria-label="Reparto de la mejora">${options([['21', '+2 y +1'], ['111', '+1, +1 y +1']], ch.bonusMode)}</select>${ch.bonusMode === '21' ? `<select data-choice="bonus2" aria-label="Característica con +2">${options(bg.abil.map(k => [k, '+2 a ' + AB[k].name]), ch.bonus2, '+2 a…')}</select><select data-choice="bonus1" aria-label="Característica con +1">${options(bg.abil.filter(k => k !== ch.bonus2).map(k => [k, '+1 a ' + AB[k].name]), ch.bonus1, '+1 a…')}</select>` : `<span class="dnd-note">+1 a ${bg.abil.map(k => AB[k].name).join(', ')}</span>`}</div>` : '<p class="dnd-note">Elige un trasfondo para aplicar su mejora de +2/+1 o +1/+1/+1 (máximo 20).</p>';
    const cards = ABILITIES.map(([key, name]) => {
      const s = score(ch, key);
      const b = bonus(ch, key);
      return `<div class="dnd-ability ${CLASSES[ch.cls]?.saves.includes(key) ? 'is-save' : ''}"><span class="dnd-ability-name">${name}</span><div class="dnd-ability-mod">${s == null ? '—' : `<button class="nd-roll-btn" data-dnd-roll="ab:${key}" aria-label="Tirar prueba de ${name}">${signed(mod(ch, key))}</button>`}</div><div class="dnd-ability-score">${s ?? '—'}${b ? `<i>+${b}</i>` : ''}</div><div class="dnd-ability-ctl">${abilityControl(ch, key)}</div></div>`;
    }).join('');
    return `<section class="dnd-panel"><h2><span>III</span> Características</h2>
      <div class="dnd-method" role="tablist" aria-label="Método de generación">${methods.map(([k, l]) => `<button role="tab" aria-selected="${ch.method === k}" data-method="${k}">${l}</button>`).join('')}</div>
      <p class="dnd-note dnd-method-help">${help}${ch.method === 'roll' ? ' <button class="dnd-link" data-roll-all>Tirar las seis</button>' : ''}</p>
      ${bonusUi}<div class="dnd-abilities">${cards}</div></section>`;
  }

  function proficiencyPanel(ch) {
    const sources = pickSources(ch);
    const bg = BACKGROUNDS[ch.bg];
    const prof = proficientSkills(ch);
    const blocks = sources.map(s => {
      const picked = ch.picks[s.id];
      const left = s.count - picked.length;
      const chips = s.list.map(k => {
        const mine = picked.includes(k);
        const other = !mine && prof.has(k);
        return `<button class="dnd-chip ${mine ? 'is-on' : ''}" data-pick="${s.id}" data-skill="${k}" ${other ? 'disabled title="Ya eres competente"' : ''} aria-pressed="${mine}">${esc(SKILLS[k][0])}</button>`;
      }).join('');
      return `<div class="dnd-pick"><div class="dnd-pick-head"><b>${esc(s.label)}</b><span class="dnd-left ${left === 0 ? 'is-done' : ''}">${left === 0 ? 'Completo' : `Elige ${left} más`}</span></div><div class="dnd-chips">${chips}</div></div>`;
    }).join('');
    const fixed = bg ? `<div class="dnd-pick"><div class="dnd-pick-head"><b>Trasfondo · ${esc(bg.name)}</b><span class="dnd-left is-done">Fijas</span></div><div class="dnd-chips">${bg.skills.map(k => `<span class="dnd-chip is-on is-fixed">${esc(SKILLS[k][0])}</span>`).join('')}</div></div>` : '';
    const langLeft = LANG_PICKS - ch.langs.length;
    const langs = `<div class="dnd-pick"><div class="dnd-pick-head"><b>Idiomas · Común y ${LANG_PICKS} más</b><span class="dnd-left ${langLeft === 0 ? 'is-done' : ''}">${langLeft === 0 ? 'Completo' : `Elige ${langLeft} más`}</span></div><div class="dnd-chips"><span class="dnd-chip is-on is-fixed">Común</span>${LANGUAGES.map(l => `<button class="dnd-chip ${ch.langs.includes(l) ? 'is-on' : ''}" data-lang="${esc(l)}" aria-pressed="${ch.langs.includes(l)}">${esc(l)}</button>`).join('')}</div></div>`;
    const hint = sources.length || bg ? '' : '<p class="dnd-note">Elige clase, especie y trasfondo para ver qué habilidades te corresponden.</p>';
    return `<section class="dnd-panel"><h2><span>IV</span> Competencias <small>habilidades e idiomas</small></h2>${hint}<div class="dnd-picks">${fixed}${blocks}${langs}</div></section>`;
  }

  function sheetPanel(ch) {
    const cls = CLASSES[ch.cls];
    const sp = speciesInfo(ch);
    const pb = profBonus(ch);
    const prof = proficientSkills(ch);
    const hp = hitPoints(ch);
    const perception = 10 + skillTotal(ch, 'percepcion', prof);
    const init = mod(ch, 'des') + (hasFeat(ch, 'alerta') ? pb : 0);
    const stats = [
      ['Bonif. competencia', signed(pb)], ['Puntos de golpe', hp ?? '—'], ['Dados de golpe', cls ? `${ch.level}d${cls.die}` : '—'],
      ['CA sin armadura', armorClass(ch)], ['Iniciativa', signed(init)], ['Velocidad', sp ? speed(ch, sp) + ' pies' : '—'],
      ['Percepción pasiva', perception], ['Visión oscuridad', sp ? (sp.dv ? sp.dv + ' pies' : 'No') : '—']
    ];
    if (cls?.cast) stats.push(['CD de conjuros', 8 + pb + mod(ch, cls.cast)], ['Ataque de conjuro', signed(pb + mod(ch, cls.cast))]);
    if (hasFeat(ch, 'afortunado')) stats.push(['Puntos de suerte', pb]);
    stats.push(...resources(ch));
    const slots = spellSlots(ch);
    const saveProf = saveProficiencies(ch);
    const saves = ABILITIES.map(([k, name]) => {
      const p = saveProf.includes(k);
      return `<li class="${p ? 'is-prof' : ''}"><i></i><span>${name}</span><button class="nd-roll-btn" data-dnd-roll="sv:${k}" aria-label="Tirar salvación de ${name}"><b>${signed(mod(ch, k) + (p ? pb : 0))}</b></button></li>`;
    }).join('');
    const skills = ALL_SKILLS.map(k => `<li class="${prof.has(k) ? 'is-prof' : ''}"><i></i><span>${term(`dnd-hab-${k}`, SKILLS[k][0])} <small>${AB[SKILLS[k][1]].short}</small></span><button class="nd-roll-btn" data-dnd-roll="sk:${k}" aria-label="Tirar ${esc(SKILLS[k][0])}"><b>${signed(skillTotal(ch, k, prof))}</b></button></li>`).join('');
    const extra = unarmoredExtra(ch);
    const unarmored = extra ? `Defensa sin armadura: 10 + DES + ${AB[extra].short}.` : 'Sin armadura: 10 + DES.';
    return `<section class="dnd-panel"><h2><span>V</span> Hoja calculada <small>${esc(describe(ch))}</small></h2>
      <div class="dnd-stats">${stats.map(([k, v]) => `<div><small>${STAT_RULES[k] ? term(STAT_RULES[k], k) : k}</small><b>${esc(v)}</b></div>`).join('')}</div>
      ${slots ? `<p class="dnd-slots"><b>${term('dnd-espacios', 'Espacios de conjuro')}</b>${slots.map((n, i) => `<span>${i + 1}º <b>${n}</b></span>`).join('')}</p>` : ''}
      <p class="dnd-note dnd-stats-note">${unarmored} Puntos de golpe: máximo del dado + CON a nivel 1 y, en cada nivel siguiente, la media (${cls ? cls.die / 2 + 1 : '—'}) o tu tirada + CON${SPECIES[ch.species]?.hpPerLevel ? ', +1 por nivel (enano)' : ''}${hasFeat(ch, 'duro') ? ', +2 por nivel (Duro)' : ''}.</p>
      <div class="dnd-cols dnd-cols-2"><div class="dnd-col"><div class="dnd-col-head"><h3>${term('dnd-salvaciones', 'Tiradas de salvación')}</h3></div><ul class="dnd-rolls">${saves}</ul></div><div class="dnd-col"><div class="dnd-col-head"><h3>Habilidades</h3></div><ul class="dnd-rolls dnd-rolls-2">${skills}</ul></div></div></section>`;
  }

  // Casillas de la hoja calculada que asoman su regla al tocarlas.
  const STAT_RULES = { 'Bonif. competencia': 'dnd-competencia', 'Dados de golpe': 'dnd-descansos', 'CA sin armadura': 'dnd-clase-armadura', 'Iniciativa': 'dnd-iniciativa', 'CD de conjuros': 'dnd-cd-conjuros', 'Ataque de conjuro': 'dnd-ataque' };

  // Hoja de solo lectura: lo que se imprime y lo que ve el narrador de una campaña compartida.
  function sheetData(ch) {
    const cls = CLASSES[ch.cls];
    const sp = speciesInfo(ch);
    const pb = profBonus(ch);
    const prof = proficientSkills(ch);
    const saveProf = saveProficiencies(ch);
    const sub = subclassOf(ch);
    const combat = [
      { label: 'Puntos de golpe', value: hitPoints(ch) ?? '—' }, { label: 'CA sin armadura', value: armorClass(ch) },
      { label: 'Iniciativa', value: signed(mod(ch, 'des') + (hasFeat(ch, 'alerta') ? pb : 0)) }, { label: 'Velocidad', value: sp ? speed(ch, sp) + ' pies' : '—' },
      { label: 'Competencia', value: signed(pb) }, { label: 'Dados de golpe', value: cls ? `${ch.level}d${cls.die}` : '—' },
      { label: 'Percepción pasiva', value: 10 + skillTotal(ch, 'percepcion', prof) }
    ];
    if (cls?.cast) combat.push({ label: 'CD de conjuros', value: 8 + pb + mod(ch, cls.cast) }, { label: 'Ataque de conjuro', value: signed(pb + mod(ch, cls.cast)) });
    const slots = spellSlots(ch);
    const improvements = improvementLevels(ch).map(l => {
      const e = ch.levels[l] || {};
      const name = k => AB[k]?.name || '';
      if (l === BOON_LEVEL) return e.feat || e.a ? { name: e.feat || 'Don épico', tag: `Nivel ${l} · don épico`, text: e.a ? `+1 a ${name(e.a)}.` : '' } : null;
      if (e.mode === 'asi2' && e.a) return { name: 'Mejora de característica', tag: `Nivel ${l}`, text: `+2 a ${name(e.a)}.` };
      if (e.mode === 'asi11' && e.a) return { name: 'Mejora de característica', tag: `Nivel ${l}`, text: `+1 a ${name(e.a)}${e.b ? ` y +1 a ${name(e.b)}` : ''}.` };
      if (e.mode === 'feat' && (e.feat || e.a)) return { name: e.feat || 'Dote', tag: `Nivel ${l} · dote`, text: e.a ? `+1 a ${name(e.a)}.` : '' };
      return null;
    });
    const features = [
      ...originFeats(ch).map(k => ({ name: FEATS[k][0], tag: 'Dote de origen', text: FEATS[k][1] })),
      ...classFeatures(ch).filter(f => f.level <= ch.level && f.kind !== 'hito').map(f => ({ name: f.name, tag: `Nivel ${f.level}${f.kind === 'subclase' ? ' · ' + f.sub : ''}`, text: f.mech })),
      ...improvements
    ];
    return {
      system: 'Dungeons & Dragons · reglas de 2024', accent: '#8a5a0b', name: ch.name || 'Aventurero sin nombre',
      subtitle: [describe(ch), sub?.name].filter(Boolean).join(' · '),
      meta: [['Jugador', ch.player], ['Campaña', ch.campaign], ['Alineamiento', ch.alignment], ['Tamaño', ch.size]],
      blocks: [
        { title: 'Características', kind: 'stats', items: ABILITIES.map(([k, name]) => ({ label: name, value: score(ch, k) ?? '—', sub: score(ch, k) == null ? '' : signed(mod(ch, k)) })) },
        { title: 'Combate', kind: 'stats', items: combat },
        { title: 'Tiradas de salvación', kind: 'list', cols: 3, items: ABILITIES.map(([k, name]) => ({ name, value: signed(mod(ch, k) + (saveProf.includes(k) ? pb : 0)), mark: saveProf.includes(k) })) },
        { title: 'Habilidades', kind: 'list', cols: 3, note: 'El punto marca las habilidades y salvaciones con competencia.', items: ALL_SKILLS.map(k => ({ name: `${SKILLS[k][0]} (${AB[SKILLS[k][1]].short})`, value: signed(skillTotal(ch, k, prof)), mark: prof.has(k) })) },
        { title: 'Recursos de clase', kind: 'pairs', items: resources(ch) },
        slots && { title: 'Espacios de conjuro', kind: 'tracks', items: slots.map((n, i) => ({ label: `Nivel ${i + 1}`, value: n, boxes: n })) },
        { title: 'Competencias e idiomas', kind: 'pairs', items: [['Armaduras', cls?.armor], ['Armas', cls?.weapons], ['Herramienta', BACKGROUNDS[ch.bg]?.tool], ['Idiomas', ['Común', ...ch.langs].join(', ')], ['Visión en la oscuridad', sp ? (sp.dv ? sp.dv + ' pies' : 'No') : ''], ['Rasgos de especie', sp?.traits]] },
        { title: 'Dotes y rasgos', kind: 'features', items: features },
        { title: 'Equipo y notas', kind: 'text', text: ch.notes }
      ]
    };
  }

  const openFeats = new Set();
  function featuresPanel(ch) {
    const cls = CLASSES[ch.cls];
    if (!cls) return '<section class="dnd-panel"><h2><span>VI</span> Rasgos de clase</h2><p class="dnd-note">Elige una clase para ver sus rasgos del nivel 1 al 20 y sus subclases.</p></section>';
    const subs = P.subclasses[ch.cls] || [];
    const cards = subs.map(sub => `<button class="dnd-sub ${sub.key === ch.subclass ? 'is-on' : ''}" data-subclass="${sub.key}" aria-pressed="${sub.key === ch.subclass}"><b>${esc(sub.name)}</b><small>${esc(sub.story)}</small></button>`).join('');
    const items = classFeatures(ch).map(f => {
      const key = `${f.level}|${f.kind}|${f.name}`;
      const locked = f.level > ch.level;
      return `<details class="dnd-feat ${locked ? 'is-locked' : ''} is-${f.kind}" data-feat="${esc(key)}" ${openFeats.has(key) ? 'open' : ''}><summary><span class="dnd-feat-lvl">Nv ${f.level}</span><b>${esc(f.name)}</b>${f.kind === 'subclase' ? `<small>${esc(f.sub)}</small>` : ''}${locked ? '<small class="dnd-feat-lock">próximo</small>' : ''}</summary><p class="dnd-narr">${esc(f.narr)}</p><p>${esc(f.mech)}</p></details>`;
    }).join('');
    const subNote = ch.level >= SUBCLASS_LEVEL ? (ch.subclass ? 'Puedes cambiarla si tu mesa lo permite.' : 'Ya puedes elegir tu subclase.') : 'Se elige a nivel 3; puedes echar un vistazo ya.';
    return `<section class="dnd-panel"><h2><span>VI</span> Rasgos de clase <small>${esc(cls.name)} · niveles 1 a 20</small></h2>
      <div class="dnd-col-head"><h3>Subclase</h3></div><p class="dnd-note">${subNote}</p><div class="dnd-subs">${cards}</div>
      <div class="dnd-col-head dnd-feats-head"><h3>Rasgos</h3><span class="dnd-note">Pulsa un rasgo para leer su explicación narrativa y mecánica.</span></div><div class="dnd-feats">${items}</div></section>`;
  }
  function improvementCtl(ch, l) {
    const e = ch.levels[l] || {};
    const abil = ABILITIES.map(([k, n]) => [k, n]);
    if (l === BOON_LEVEL) {
      return `<div class="dnd-impr"><span>Don épico</span><input data-lvl-feat="${l}" value="${esc(e.feat || '')}" placeholder="Nombre del don" maxlength="60" aria-label="Nombre del don épico"><select data-lvl-a="${l}" aria-label="Característica del don">${options(abil, e.a, '+1 a…')}</select></div>`;
    }
    let extra = '';
    if (e.mode === 'asi2') extra = `<select data-lvl-a="${l}" aria-label="Característica con +2">${options(abil, e.a, '+2 a…')}</select>`;
    if (e.mode === 'asi11') extra = `<select data-lvl-a="${l}" aria-label="Primera característica con +1">${options(abil, e.a, '+1 a…')}</select><select data-lvl-b="${l}" aria-label="Segunda característica con +1">${options(abil.filter(([k]) => k !== e.a), e.b, '+1 a…')}</select>`;
    if (e.mode === 'feat') extra = `<input data-lvl-feat="${l}" value="${esc(e.feat || '')}" placeholder="Nombre de la dote" maxlength="60" aria-label="Nombre de la dote"><select data-lvl-a="${l}" aria-label="Característica que mejora la dote">${options(abil.map(([k, n]) => [k, '+1 a ' + n]), e.a, 'Sin +1')}</select>`;
    return `<div class="dnd-impr"><span>Mejora</span><select data-lvl-mode="${l}" aria-label="Tipo de mejora">${options([['asi2', '+2 a una característica'], ['asi11', '+1 a dos características'], ['feat', 'Otra dote']], e.mode, 'Elige mejora…')}</select>${extra}</div>`;
  }
  function progressionPanel(ch) {
    const cls = CLASSES[ch.cls];
    if (!cls) return '<section class="dnd-panel"><h2><span>VII</span> Subida de nivel</h2><p class="dnd-note">Elige una clase para poder subir de nivel.</p></section>';
    const feats = classFeatures(ch);
    const con = mod(ch, 'con');
    const improvements = improvementLevels(ch);
    const rows = [];
    for (let l = ch.level; l >= 1; l -= 1) {
      const e = ch.levels[l] || {};
      const chips = feats.filter(f => f.level === l && f.kind !== 'hito').map(f => `<span class="dnd-chip is-fixed ${f.kind === 'subclase' ? 'is-sub' : ''}">${esc(f.name)}</span>`).join('');
      let hpCtl;
      let gain;
      if (l === 1) {
        hpCtl = `<span class="dnd-note">Máximo del dado (${cls.die}) + CON</span>`;
        gain = Math.max(1, cls.die + con);
      } else {
        const rolling = e.hp === 'roll';
        hpCtl = `<select data-lvl-hp="${l}" aria-label="Puntos de golpe del nivel ${l}">${options([['avg', `Media (${cls.die / 2 + 1})`], ['roll', `Tirar d${cls.die}`]], rolling ? 'roll' : 'avg')}</select>${rolling ? `<input type="number" min="1" max="${cls.die}" data-lvl-roll="${l}" value="${e.roll ?? ''}" aria-label="Resultado del d${cls.die}"><button class="dnd-dice" data-lvl-dice="${l}" aria-label="Tirar d${cls.die}">🎲</button>` : ''}`;
        gain = rolling && !Number.isInteger(e.roll) ? '?' : Math.max(1, levelHp(ch, l) + con);
      }
      const subCtl = l === SUBCLASS_LEVEL ? `<div class="dnd-impr"><span>Subclase</span><select data-sub-select aria-label="Subclase">${options((P.subclasses[ch.cls] || []).map(sub => [sub.key, sub.name]), ch.subclass, 'Elige subclase…')}</select></div>` : '';
      rows.push(`<li class="dnd-lvl ${l === ch.level ? 'is-current' : ''}" id="dndLvl${l}"><div class="dnd-lvl-head"><b>Nivel ${l}</b><small>Competencia +${Math.ceil(l / 4) + 1}</small><span class="dnd-lvl-hp">+${gain} PG</span></div>${chips ? `<div class="dnd-chips">${chips}</div>` : ''}<div class="dnd-lvl-ctl"><div class="dnd-impr"><span>PG</span>${hpCtl}</div>${subCtl}${improvements.includes(l) ? improvementCtl(ch, l) : ''}</div></li>`);
    }
    const next = ch.level < MAX_LEVEL ? feats.filter(f => f.level === ch.level + 1).map(f => f.name) : [];
    const nextNote = ch.level < MAX_LEVEL ? `<p class="dnd-note"><b>En el nivel ${ch.level + 1}:</b> ${next.length ? esc(next.join(', ')) : 'mejoran tus recursos y conjuros'}.</p>` : '<p class="dnd-note">Has alcanzado el nivel máximo.</p>';
    return `<section class="dnd-panel"><h2><span>VII</span> Subida de nivel <small>${esc(cls.name)} ${ch.level}</small></h2>
      <div class="dnd-level dnd-level-inline"><button class="dnd-button" data-levelup ${ch.level >= MAX_LEVEL ? 'disabled' : ''}>▲ SUBIR AL NIVEL ${Math.min(MAX_LEVEL, ch.level + 1)}</button><button class="dnd-button ghost" data-leveldown ${ch.level <= 1 ? 'disabled' : ''}>▼ BAJAR UN NIVEL</button></div>
      ${nextNote}<p class="dnd-note">En cada nivel ganas la media del dado de golpe o lo que saques en la tirada, más tu CON. Las mejoras de característica se suman a tus puntuaciones (máximo 20).</p><ol class="dnd-timeline">${rows.join('')}</ol></section>`;
  }

  function levelEntry(l) {
    current.levels[l] ||= { hp: 'avg' };
    return current.levels[l];
  }
  function levelUp() {
    const ch = current;
    if (!CLASSES[ch.cls]) return flash('Elige primero una clase para poder subir de nivel.');
    if (ch.level >= MAX_LEVEL) return flash('Ya estás en el nivel 20, el máximo.');
    ch.level += 1;
    levelEntry(ch.level);
    changed();
    showLevelUp(ch.level);
  }
  function levelDown() {
    if (current.level <= 1) return;
    current.level -= 1;
    changed();
  }
  function showLevelUp(l) {
    const ch = current;
    const cls = CLASSES[ch.cls];
    const modal = host.querySelector('[data-lvmodal]');
    const gained = classFeatures(ch).filter(f => f.level === l);
    const todo = [];
    if (l === SUBCLASS_LEVEL && !ch.subclass) todo.push('elige tu subclase');
    if (asiLevels(ch.cls).includes(l)) todo.push('elige tu mejora de característica o una dote');
    if (l === BOON_LEVEL) todo.push('elige tu don épico');
    const list = gained.length ? `<ul class="dnd-lv-list">${gained.map(f => `<li><b>${esc(f.name)}</b>${f.kind === 'subclase' ? ` <small>${esc(f.sub)}</small>` : ''}<p class="dnd-narr">${esc(f.narr)}</p><p>${esc(f.mech)}</p></li>`).join('')}</ul>` : '<p class="dnd-note">En este nivel no ganas rasgos nuevos, pero mejoran tus recursos y tus conjuros.</p>';
    modal.querySelector('[data-lvbody]').innerHTML = `<p class="dnd-kicker">¡SUBIDA DE NIVEL!</p><h3 id="dndLvTitle">${esc(cls.name)} · nivel ${l}</h3><p class="dnd-note">Competencia +${profBonus(ch)} · ${hitPoints(ch)} puntos de golpe (se aplica la media del d${cls.die}; puedes cambiarla por una tirada).</p>${list}${todo.length ? `<p class="dnd-lv-todo"><b>Pendiente:</b> ${todo.join(', ')}.</p>` : ''}`;
    modal.hidden = false;
    modal.querySelector('[data-lvgo]').focus();
  }

  function renderSheet() {
    const ch = current;
    const sheet = host?.querySelector('[data-sheet]');
    if (!ch || !sheet) return;
    sanitize(ch);
    const rows = summary(ch);
    const pending = rows.reduce((t, r) => t + Math.max(0, r.left), 0);
    sheet.innerHTML = `
      <section class="dnd-tracker"><div class="dnd-tracker-head"><b>${pending ? `Te quedan ${pending} elecciones` : 'Personaje completo'}</b><span>Manual del Jugador 2024</span></div>
        <ul class="dnd-pools">${rows.map(r => `<li class="${r.left === 0 ? 'is-done' : r.left < 0 ? 'is-over' : ''}"><span>${r.label}</span><b>${r.left === 0 ? '✓' : r.left}</b><small>/ ${r.budget}</small></li>`).join('')}</ul></section>
      ${originPanel(ch)}${abilitiesPanel(ch)}${proficiencyPanel(ch)}${sheetPanel(ch)}${featuresPanel(ch)}${progressionPanel(ch)}`;

    sheet.querySelectorAll('[data-choice]').forEach(select => select.addEventListener('change', () => update(c => {
      const prop = select.dataset.choice;
      c[prop] = prop === 'level' ? Number(select.value) : select.value;
    })));
    sheet.querySelectorAll('[data-method]').forEach(button => button.addEventListener('click', () => setMethod(button.dataset.method)));
    sheet.querySelectorAll('select[data-base]').forEach(select => select.addEventListener('change', () => setBase(select.dataset.base, select.value)));
    sheet.querySelectorAll('input[data-base]').forEach(input => input.addEventListener('change', () => setBase(input.dataset.base, input.value)));
    sheet.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => stepBuy(button.dataset.step, Number(button.dataset.d))));
    sheet.querySelectorAll('[data-roll]').forEach(button => button.addEventListener('click', () => { current.base[button.dataset.roll] = roll4d6(); changed(); }));
    sheet.querySelector('[data-roll-all]')?.addEventListener('click', () => { ABILITIES.forEach(([k]) => { current.base[k] = roll4d6(); }); changed(); });
    sheet.querySelectorAll('[data-dnd-roll]').forEach(button => button.addEventListener('click', () => rollFromSheet(button.dataset.dndRoll)));
    sheet.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => togglePick(button.dataset.pick, button.dataset.skill)));
    sheet.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => toggleLang(button.dataset.lang)));
    sheet.querySelectorAll('[data-levelup]').forEach(button => button.addEventListener('click', levelUp));
    sheet.querySelectorAll('[data-leveldown]').forEach(button => button.addEventListener('click', levelDown));
    sheet.querySelectorAll('[data-subclass]').forEach(button => button.addEventListener('click', () => { current.subclass = button.dataset.subclass; changed(); }));
    sheet.querySelector('[data-sub-select]')?.addEventListener('change', event => { current.subclass = event.target.value; changed(); });
    sheet.querySelectorAll('[data-feat]').forEach(node => node.addEventListener('toggle', () => { if (node.open) openFeats.add(node.dataset.feat); else openFeats.delete(node.dataset.feat); }));
    sheet.querySelectorAll('[data-lvl-hp]').forEach(select => select.addEventListener('change', () => { levelEntry(select.dataset.lvlHp).hp = select.value; changed(); }));
    sheet.querySelectorAll('[data-lvl-roll]').forEach(input => input.addEventListener('change', () => {
      const n = Math.trunc(Number(input.value));
      levelEntry(input.dataset.lvlRoll).roll = input.value === '' || !Number.isFinite(n) ? null : Math.max(1, Math.min(CLASSES[current.cls].die, n));
      changed();
    }));
    sheet.querySelectorAll('[data-lvl-dice]').forEach(button => button.addEventListener('click', () => {
      const die = CLASSES[current.cls].die;
      const shown = window.NEXO_DICE?.roll('dnd', { mode: 'damage', expr: `1d${die}`, label: `Puntos de golpe · nivel ${button.dataset.lvlDice}` });
      levelEntry(button.dataset.lvlDice).roll = shown?.dice?.[0]?.value || (crypto.getRandomValues(new Uint32Array(1))[0] % die) + 1;
      changed();
    }));
    sheet.querySelectorAll('[data-lvl-mode]').forEach(select => select.addEventListener('change', () => {
      const e = levelEntry(select.dataset.lvlMode);
      e.mode = select.value;
      e.a = '';
      e.b = '';
      changed();
    }));
    sheet.querySelectorAll('[data-lvl-a]').forEach(select => select.addEventListener('change', () => { const e = levelEntry(select.dataset.lvlA); e.a = select.value; if (e.b === e.a) e.b = ''; changed(); }));
    sheet.querySelectorAll('[data-lvl-b]').forEach(select => select.addEventListener('change', () => { levelEntry(select.dataset.lvlB).b = select.value; changed(); }));
    sheet.querySelectorAll('[data-lvl-feat]').forEach(input => {
      input.addEventListener('input', () => { levelEntry(input.dataset.lvlFeat).feat = input.value; scheduleSave(); });
      input.addEventListener('change', () => changed());
    });
    if (store.characters.some(item => item.id === ch.id)) host.querySelector('[data-delete]').hidden = false;
    juego?.render(host.querySelector('[data-play]'));
    host.querySelectorAll('[data-np-open]').forEach(button => { button.hidden = !playModel(ch); });
  }

  function ensureHost() {
    if (host) return;
    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@500;700&family=Alegreya:wght@400;600&display=swap';
    document.head.append(fonts);
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = './src/dnd/dnd.css?v=9';
    document.head.append(stylesheet);
    host = document.createElement('section');
    host.id = 'nexoDnd';
    host.className = 'dnd';
    host.hidden = true;
    host.setAttribute('aria-label', 'NEXO Dungeons & Dragons');
    document.body.append(host);
    ap?.mount(host);
    kit?.mount(host);
    host.addEventListener('keydown', event => {
      if (event.key === 'Escape') host.querySelectorAll('.dnd-modal').forEach(modal => { modal.hidden = true; });
    });
  }
  function open(options = {}) {
    ensureHost();
    exitHandler = options.onExit || null;
    store = load();
    ap?.reset();
    renderList();
    const requested = options.characterId && store.characters.find(ch => ch.id === options.characterId);
    if (requested) { openEditor(requested); ap?.at(requested.id); }
    host.hidden = false;
    pullFromCloud();
    document.documentElement.classList.add('nexo-dnd-open');
  }
  function close() {
    flushSave();
    window.NEXO_DICE?.close();
    window.NEXO_NAV?.reset?.();
    current = null;
    host.hidden = true;
    document.documentElement.classList.remove('nexo-dnd-open');
    if (exitHandler) exitHandler();
  }
  window.addEventListener('pagehide', flushSave);

  // Resumen de las fichas para el perfil.
  const list = () => load().characters.map(ch => ({ id: ch.id, name: ch.name, summary: describe(ch) }));

  window.NEXO_DND = { open, close, list };
})();
