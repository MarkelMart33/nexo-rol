import { THREE, TAU, breathe, canvasTexture, clamp, glow, lathe, mesh, randomSequence, step } from '../nexo/portada-materiales.js?v=1';

// Pathfinder: un orientador que llega desmontado y encaja pieza a pieza. La aguja busca el puntero.
function dialMap() {
  return canvasTexture(1024, 1024, (pen, w) => {
    const c = w / 2, GOLD = '#e0b65a';
    const sky = pen.createRadialGradient(c, c, 0, c, c, c);
    sky.addColorStop(0, '#3b2355'); sky.addColorStop(.6, '#241338'); sky.addColorStop(1, '#140b1e');
    pen.fillStyle = sky;
    pen.fillRect(0, 0, w, w);
    const random = randomSequence(6);
    for (let i = 0; i < 260; i++) {
      pen.fillStyle = `rgba(${random() > .75 ? '240,207,138' : '224,212,240'},${.2 + random() * .6})`;
      pen.beginPath(); pen.arc(random() * w, random() * w, random() ** 4 * 2.6 + .6, 0, 7); pen.fill();
    }
    pen.translate(c, c);
    for (const [r, width] of [[496, 8], [440, 3], [300, 2], [120, 3]]) { pen.strokeStyle = GOLD; pen.lineWidth = width; pen.beginPath(); pen.arc(0, 0, r, 0, 7); pen.stroke(); }
    for (let i = 0; i < 180; i++) {
      pen.save();
      pen.rotate(i * TAU / 180);
      pen.fillStyle = GOLD;
      const big = !(i % 15);
      pen.fillRect(big ? -3 : -1.4, -486, big ? 6 : 2.8, big ? 42 : i % 5 ? 16 : 28);
      pen.restore();
    }
    // Rosa de ocho puntas, con media punta en sombra.
    for (let i = 0; i < 8; i++) {
      const long = i < 4 ? 250 : 330, wide = i < 4 ? 34 : 46;
      pen.save();
      pen.rotate((i + (i < 4 ? .5 : 0)) * TAU / 4);
      for (const [dir, fill] of [[1, '#f3d491'], [-1, '#8a6326']]) { pen.fillStyle = fill; pen.beginPath(); pen.moveTo(0, -long); pen.lineTo(wide * dir, -wide * 1.35); pen.lineTo(0, 0); pen.fill(); }
      pen.restore();
    }
    pen.fillStyle = '#f7e3b4';
    pen.font = "700 76px 'Almendra','Palatino Linotype',Georgia,serif";
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    ['N', 'E', 'S', 'O'].forEach((letter, i) => { pen.save(); pen.rotate(i * TAU / 4); pen.fillText(letter, 0, -386); pen.restore(); });
  });
}

// Las piezas torneadas se hacen de pie y se tumban para mirar a la cámara.
const turned = geometry => geometry.rotateX(Math.PI / 2);

function makeCase(parent, brass) {
  const box = mesh(parent, turned(lathe([[0, -.15], [.7, -.15], [.92, -.11], [1.03, -.03], [1.05, .06], [1.02, .1], [.97, .1], [.95, .04], [0, .04]])), brass);
  // Canto moleteado.
  const ridge = new THREE.InstancedMesh(new THREE.CylinderGeometry(.013, .013, .1, 6), brass, 110);
  const pose = new THREE.Object3D();
  for (let i = 0; i < 110; i++) {
    const a = i / 110 * TAU;
    pose.position.set(Math.cos(a) * 1.047, Math.sin(a) * 1.047, .02);
    pose.rotation.x = Math.PI / 2;
    pose.updateMatrix();
    ridge.setMatrixAt(i, pose.matrix);
  }
  ridge.frustumCulled = false;
  box.add(ridge);
  mesh(box, lathe([[0, .2], [.06, .2], [.085, .16], [.085, .05], [.12, .02], [.12, -.04], [0, -.04]], 40), brass, 0, 1.06, 0);
  const bow = mesh(box, new THREE.TorusGeometry(.17, .026, 14, 48), brass, 0, 1.4, 0);
  return { box, bow };
}

function makeNeedle(parent, gold) {
  const needle = new THREE.Group();
  parent.add(needle);
  for (const [dir, color] of [[1, 0xc43d22], [-1, 0xf0ddb0]]) {
    const tip = [0, .68 * dir, 0], left = [-.075, 0, 0], right = [.075, 0, 0], ridge = [0, 0, .045], under = [0, 0, -.02];
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([tip, left, ridge, tip, ridge, right, tip, right, under, tip, under, left].flat(), 3));
    geometry.computeVertexNormals();
    mesh(needle, geometry, new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: .35, clearcoat: .8, flatShading: true, side: THREE.DoubleSide }));
  }
  mesh(needle, turned(lathe([[0, .07], [.06, .07], [.1, .04], [.11, 0], [0, 0]], 40)), gold);
  return needle;
}

export default async function build(m) {
  const group = new THREE.Group();
  const layers = new THREE.Group();
  group.add(layers);
  const face = dialMap();
  await breathe(true);
  const { box, bow } = makeCase(layers, m.brass);
  const dial = mesh(layers, new THREE.CircleGeometry(.95, 96), new THREE.MeshPhysicalMaterial({ map: face, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: .12 }));
  const scale = new THREE.Group();
  layers.add(scale);
  mesh(scale, new THREE.TorusGeometry(.73, .012, 8, 96), m.gold);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU;
    mesh(scale, new THREE.BoxGeometry(i % 6 ? .035 : .07, .012, .014), m.gold, Math.cos(a) * .755, Math.sin(a) * .755, 0).rotation.z = a;
  }
  const needle = makeNeedle(layers, m.gold);
  const bezel = mesh(layers, turned(lathe([[.93, -.03], [1.04, -.03], [1.07, .01], [1.05, .05], [.99, .075], [.93, .05], [.93, -.03]])), m.brass);
  const dome = mesh(layers, turned(new THREE.SphereGeometry(1.7, 64, 16, 0, TAU, 0, .58).translate(0, -1.42, 0)), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .07, roughness: .02, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }));
  dome.renderOrder = 3;
  // Piedra de éter: gira alrededor, como las que se engarzan en un orientador.
  const stone = mesh(group, new THREE.OctahedronGeometry(.1, 0).scale(.8, 1.35, .8), new THREE.MeshPhysicalMaterial({ color: 0x8ff0e2, emissive: 0x2fc4b2, emissiveIntensity: 1.1, roughness: .08, clearcoat: 1, flatShading: true }));
  const aura = glow(stone, 0x5fd6c6, .75, .75);
  let angle = .6, speed = 0, before = 0;

  return {
    group, size: .95,
    update(s) {
      const apart = (1 - step(.15, 1, s.in)) * (1 - s.hero) + step(0, 1, s.out) * .7;
      box.position.z = -apart * .75;
      dial.position.z = .045 - apart * .28;
      scale.position.z = .06 + apart * .18;
      needle.position.z = .085 + apart * .6;
      bezel.position.z = .11 + apart;
      dome.position.z = .10 + apart * 1.35;
      scale.rotation.z = -s.t * .05 - apart * 1.5;
      bezel.rotation.z = apart * 1.2;
      bow.rotation.y = Math.sin(s.t * 1.1) * .3;
      // La aguja llega con inercia y tiembla un poco antes de fijarse.
      const dt = clamp(s.t - before, 0, .05);
      before = s.t;
      if (s.still) angle = .6;
      else {
        const gap = Math.atan2(s.py - s.cy, s.px - s.cx) - Math.PI / 2 - angle;
        speed += (Math.atan2(Math.sin(gap), Math.cos(gap)) * 24 - speed * 3.6) * dt;
        angle += speed * dt;
      }
      needle.rotation.z = angle;
      group.rotation.set(-.42 - apart * .25 - s.py * .1, -.34 - apart * .75 + s.px * .2 + Math.sin(s.t * .5) * .06, .06);
      const a = s.still ? .8 : s.t * .6;
      stone.position.set(Math.cos(a) * 1.36, Math.sin(a * .8) * .3 + .1, Math.sin(a) * 1.1);
      stone.rotation.y = s.t * 1.4;
      aura.material.opacity = .55 + Math.sin(s.t * 2.2) * .15;
    }
  };
}
