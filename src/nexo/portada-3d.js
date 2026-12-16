import { ADD, THREE, breathe, clamp, makeMaterials, mix, randomSequence, smooth } from './portada-materiales.js?v=1';
import traveller from '../traveller/traveller-objeto.js?v=1';
import dnd from '../dnd/dnd-objeto.js?v=1';
import vampire from '../vampiro/vampire-objeto.js?v=1';
import vampireDa from '../vampiro/vampire-da-objeto.js?v=1';
import tormentas from '../tormentas/tormentas-objeto.js?v=1';
import cthulhu from '../cthulhu/cthulhu-objeto.js?v=1';
import pathfinder from '../pathfinder/pathfinder-objeto.js?v=1';

/*
 * Escenario 3D de la portada: un solo lienzo detrás del texto con los siete objetos.
 * portada.js mide la página y da, en read(), por dónde va el desplazamiento; aquí se decide dónde está cada objeto.
 * Nada de bucles largos: los objetos se fabrican en trozos (breathe) y sus shaders se preparan antes de dibujar.
 */
const MAKERS = { traveller, dnd, vampire, 'vampire-da': vampireDa, tormentas, cthulhu, pathfinder };
const DISTANCE = 11;
const FOV = 24;
// Lugar de cada objeto en el inicio: fracción de la pantalla desde el centro y tamaño respecto al de su pantalla.
const HERO = {
  wide: [[.02, .30, .50], [.37, .26, .42], [.205, -.04, .46], [.41, -.22, .40], [-.02, -.21, .44], [.215, -.35, .36], [-.175, .09, .34]],
  tall: [[-.02, .115, .44], [.31, .165, .33], [-.32, .04, .36], [.31, .03, .33], [-.02, -.07, .38], [-.31, -.125, .33], [.28, -.12, .29]]
};
// Luz de cada sistema, y hacia dónde va el polvo de su pantalla.
const MOODS = [
  { light: 0xffc98a, dust: 0xffedd7, drift: [.02, .03, 0], size: .7, amount: .5 },
  { light: 0x53d6d0, dust: 0xd8fffb, drift: [-.05, .004, 0], size: .55, amount: 1 },
  { light: 0xf0a03a, dust: 0xffb24d, drift: [.03, .22, 0], size: .8, amount: .9 },
  { light: 0xd3122f, dust: 0xc0182e, drift: [0, -.16, 0], size: .7, amount: .75 },
  { light: 0xffb052, dust: 0xf5d791, drift: [.05, .035, 0], size: .7, amount: .9 },
  { light: 0x62c4f2, dust: 0xa6e6ff, drift: [.5, -.34, 0], size: .8, amount: 1 },
  { light: 0x7fc24f, dust: 0x9ccf7a, drift: [.015, .07, 0], size: 1.5, amount: .6 },
  { light: 0x9a63d8, dust: 0xf0cf8a, drift: [.012, 0, 0], size: .7, amount: 1 }
];

// Un plató en miniatura: las superficies claras que se reflejan en el metal y el cristal.
function studio(renderer) {
  const room = new THREE.Scene();
  const panel = (color, power, w, h, x, y, z) => {
    const node = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    node.position.set(x, y, z);
    node.lookAt(0, 0, 0);
    room.add(node);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1b120b, side: THREE.BackSide })));
  panel(0xffe6c4, 9, 5, 3.4, 5, 6, 5);
  panel(0xffd9ac, 3.2, 1.2, 9, -7, 1, 2.5);
  panel(0xfff1de, 2.2, 8, .7, 0, 2, 8);
  panel(0x8c5a34, 1.6, 12, 5, 0, -7, 2);
  panel(0xffe0b8, 5, 2, 6, 4, 2, -7);
  const maker = new THREE.PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, .035);
  maker.dispose();
  return texture;
}

function makeDust() {
  const COUNT = 320;
  const random = randomSequence(77);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3).map(() => random()), 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(COUNT).map(() => random()), 1));
  const uniforms = { shift: { value: new THREE.Vector3() }, box: { value: new THREE.Vector3(8, 6, 7) }, tint: { value: new THREE.Color() }, pixels: { value: 500 }, size: { value: 1 }, amount: { value: 1 }, clock: { value: 0 } };
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `attribute float seed;uniform vec3 shift;uniform vec3 box;uniform float pixels;uniform float size;uniform float clock;uniform float amount;varying float a;
      void main(){vec3 p=(fract(position+shift*(.5+seed))-.5)*box;vec4 v=viewMatrix*vec4(p.xy,p.z-1.5,1.);gl_Position=projectionMatrix*v;
      gl_PointSize=max(1.5,pixels*size*(.008+pow(seed,5.)*.05)/-v.z);
      a=(.25+.75*abs(sin(clock*(.3+seed)+seed*40.)))*step(seed,amount)*mix(.75,.3,pow(seed,5.));}`,
    fragmentShader: 'uniform vec3 tint;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint*pow(max(0.,1.-d),1.6)*a,1.);}',
    transparent: true, depthWrite: false, ...ADD
  }));
  points.frustumCulled = false;
  return { points, uniforms };
}

export async function createStage({ canvas, order, read, still, fonts }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 60);
  camera.position.z = DISTANCE;
  const key = new THREE.DirectionalLight(0xffecd2, 2.5);
  key.position.set(6.2, 5, 6);
  const accent = new THREE.DirectionalLight(0xffffff, 2.2);
  accent.position.set(-6, -1.5, -2.5);
  const fill = new THREE.DirectionalLight(0xffffff, .5);
  fill.position.set(-5, 2, 5);
  scene.add(key, accent, fill);
  const { points, uniforms: dust } = makeDust();
  scene.add(points);

  await fonts;
  const materials = await makeMaterials();
  const actors = [];
  for (const name of order) {
    const actor = await MAKERS[name](materials);
    // Dos grupos: el de fuera lo coloca el escenario y el de dentro lo mueve el propio objeto.
    actor.holder = new THREE.Group();
    actor.holder.add(actor.group);
    actor.s = { t: 0, in: 1, out: 0, hero: 1, px: 0, py: 0, cx: 0, cy: 0, pixels: 500, still: false };
    actor.update(actor.s);
    scene.add(actor.holder);
    actors.push(actor);
    await breathe(true);
  }
  await renderer.compileAsync(scene, camera);

  const size = { w: 0, h: 0, ratio: 0 };
  let sharp = 1.75, slow = 0;
  const viewH = 2 * DISTANCE * Math.tan(FOV * Math.PI / 360);
  function resize(w, h) {
    const ratio = Math.min(Math.max(devicePixelRatio || 1, 1.5), sharp);
    if (size.w === w && size.h === h && size.ratio === ratio) return;
    Object.assign(size, { w, h, ratio });
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dust.box.value.set(viewH * camera.aspect * 1.5, viewH * 1.5, 7);
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = event => { pointer.tx = event.clientX / innerWidth * 2 - 1; pointer.ty = 1 - event.clientY / innerHeight * 2; };
  addEventListener('pointermove', onPointer, { passive: true });

  const tintA = new THREE.Color(), tintB = new THREE.Color();
  let frame = 0, last = 0, clock = 0, smoothY = null, zoom = 0, zoomTo = 0;

  function draw(now) {
    frame = 0;
    const view = read();
    if (!view) return;
    const gap = now - last;
    const dt = clamp(gap / 1000, 0, .05);
    last = now;
    // Si el equipo no llega a unas 40 imágenes por segundo durante un segundo, baja la nitidez un escalón.
    if (sharp > 1 && gap < 1000) { slow = Math.max(0, slow + (gap > 25 ? gap : -gap * 2)); if (slow > 1000) { sharp = sharp > 1.3 ? 1.3 : 1; slow = 0; } }
    resize(view.w, view.h);
    const quiet = still.matches;
    clock = quiet ? 12 : clock + dt;
    // El objeto llega un poco después que el texto: la inercia está aquí, nunca en el desplazamiento de la página.
    smoothY = smoothY === null || quiet || view.jump ? view.y : smoothY + (view.y - smoothY) * (1 - Math.exp(-clamp(gap / 1000, 0, .25) * 9));
    const ease = 1 - Math.exp(-dt * 5);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    zoom += (zoomTo - zoom) * (1 - Math.exp(-dt * 6));

    // f: 0 en el inicio, n en la pantalla del sistema n; entre medias, la transición.
    const { tops, dwell, stages } = view;
    let f = 0;
    const at = tops.map(top => smoothY - top);
    at.forEach((l, i) => { if (l > -1) f = i + (quiet ? clamp(l + 1) : smooth(clamp(l + 1))); });
    const heroWeight = 1 - clamp(f);
    const unitW = viewH * camera.aspect;
    const hero = HERO[view.w > view.h * 1.1 ? 'wide' : 'tall'];

    actors.forEach((actor, i) => {
      const l = at[i];
      const offset = f - (i + 1);
      const near = Math.abs(offset) < 1;
      actor.holder.visible = heroWeight > 0 || near;
      if (!actor.holder.visible) return;
      const { s } = actor;
      const stage = stages[i];
      const radius = stage.r / view.h * viewH;
      const cx = (stage.cx / view.w - .5) * unitW;
      const cy = (.5 - stage.cy / view.h) * viewH;
      const [hx, hy, hs] = hero[i];
      const float = quiet ? 0 : Math.sin(clock * .6 + i * 1.9) * .05;
      const x = mix(cx, hx * unitW + Math.cos(clock * .21 + i * 2.3) * .05, heroWeight);
      // En el inicio los objetos se van con la página; después, cada uno sube cuando llega el siguiente.
      const y = mix(cy + offset * viewH * 1.04, hy * viewH + smoothY * viewH * .35, heroWeight) + float;
      const big = radius * actor.size * mix(1, hs, heroWeight) * (1 + (near && !heroWeight ? zoom * 2.4 : 0));
      actor.holder.position.set(x, y, near ? zoom * 1.5 : 0);
      actor.holder.scale.setScalar(big);
      s.t = clock;
      s.still = quiet;
      s.hero = heroWeight;
      s.in = quiet ? 1 : Math.max(clamp((l + .5) / .75), heroWeight);
      s.out = quiet ? 0 : clamp((l - dwell - .05) / .65);
      s.px = quiet ? 0 : pointer.x;
      s.py = quiet ? 0 : pointer.y;
      s.cx = x / unitW * 2;
      s.cy = y / viewH * 2;
      s.pixels = size.h * size.ratio * big * 1.15;
      actor.update(s);
    });

    const from = MOODS[Math.floor(f)], to = MOODS[Math.min(MOODS.length - 1, Math.floor(f) + 1)], part = f % 1;
    accent.color.copy(tintA.set(from.light)).lerp(tintB.set(to.light), part);
    dust.tint.value.copy(tintA.set(from.dust)).lerp(tintB.set(to.dust), part);
    dust.size.value = mix(from.size, to.size, part);
    dust.amount.value = mix(from.amount, to.amount, part);
    dust.clock.value = clock;
    dust.pixels.value = size.h * size.ratio * 2.2;
    if (!quiet) ['x', 'y', 'z'].forEach((axis, i) => { dust.shift.value[axis] += mix(from.drift[i], to.drift[i], part) * dt * .22; });
    renderer.render(scene, camera);
    // Con movimiento reducido solo se dibuja cuando algo cambia.
    if (!quiet) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(draw); }

  const ray = new THREE.Raycaster();
  const spot = new THREE.Vector2();
  const ball = new THREE.Sphere();
  const hit = new THREE.Vector3();
  // Qué objeto hay bajo un punto de la pantalla: basta con una esfera por objeto.
  function pick(clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    spot.set((clientX - box.left) / box.width * 2 - 1, 1 - (clientY - box.top) / box.height * 2);
    ray.setFromCamera(spot, camera);
    let found = -1, best = Infinity;
    actors.forEach((actor, i) => {
      if (!actor.holder.visible) return;
      ball.set(actor.holder.position, actor.holder.scale.x * 1.02);
      if (!ray.ray.intersectSphere(ball, hit)) return;
      const away = hit.distanceTo(camera.position);
      if (away < best) { best = away; found = i; }
    });
    return found;
  }

  wake();
  return {
    wake, pick,
    open() { zoomTo = 1; wake(); },
    reset() { zoomTo = zoom = 0; smoothY = null; wake(); }
  };
}
