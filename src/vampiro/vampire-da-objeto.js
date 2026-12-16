import { THREE, TAU, breathe, canvasTexture, lathe, mesh, mix, randomSequence, step } from '../nexo/portada-materiales.js?v=1';

// Edad Oscura: un códice iluminado que se abre al llegar y pasa las hojas.
const W = 1.02, H = 1.42;
const SHEETS = 7, SEGMENTS = 14;
const INK = '#3b2412', RED = '#9b2a1c', BLUE = '#24405e', GOLD = '#c8952e', LEAF = '#4d5a2c';

function page(kind) {
  return canvasTexture(720, 1000, (pen, w, h) => {
    const random = randomSequence({ left: 8, right: 21 }[kind] || 34);
    pen.fillStyle = '#ead7a8';
    pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      pen.fillStyle = `rgba(${random() > .5 ? '120,78,30' : '255,246,214'},${random() * .06})`;
      pen.beginPath(); pen.arc(random() * w, random() * h, 4 + random() * 46, 0, 7); pen.fill();
    }
    const gutter = kind === 'left' ? 1 : 0;
    const shade = pen.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(gutter, 'rgba(58,32,10,.55)');
    shade.addColorStop(Math.abs(gutter - .16), 'rgba(58,32,10,0)');
    pen.fillStyle = shade;
    pen.fillRect(0, 0, w, h);

    // Renglones de trazos góticos: no es texto, solo su ritmo.
    const line = (x, y, width, color = INK, size = 18) => {
      pen.strokeStyle = color;
      const end = x + width;
      while (x < end - 8) {
        const strokes = 2 + random() * 7 | 0;
        for (let i = 0; i < strokes && x < end; i++) {
          const rise = random() > .84 ? size * .62 : 0, fall = random() > .92 ? size * .5 : 0;
          pen.lineWidth = size * .22;
          pen.beginPath(); pen.moveTo(x, y - size - rise); pen.lineTo(x + size * .06, y + fall); pen.stroke();
          pen.lineWidth = size * .09;
          pen.beginPath(); pen.moveTo(x - size * .1, y - size * .82); pen.lineTo(x + size * .42, y - size * 1.04); pen.moveTo(x, y); pen.lineTo(x + size * .36, y - size * .16); pen.stroke();
          x += size * .43;
        }
        x += size * .5;
      }
    };
    const vine = (ax, ay, bx, by) => {
      const length = Math.hypot(bx - ax, by - ay), count = Math.round(length / 46);
      for (let k = 0; k < count; k++) {
        const f = (k + .5) / count, x = mix(ax, bx, f), y = mix(ay, by, f), side = k % 2 ? 1 : -1;
        const nx = -(by - ay) / length * side, ny = (bx - ax) / length * side, a = Math.atan2(ny, nx);
        pen.strokeStyle = LEAF; pen.lineWidth = 4;
        pen.beginPath(); pen.arc(x + nx * 6, y + ny * 6, 17, a - 2.2, a + 2.2); pen.stroke();
        pen.fillStyle = [RED, BLUE, GOLD][k % 3];
        pen.beginPath(); pen.ellipse(x + nx * 21, y + ny * 21, 10, 6, a + .7, 0, 7); pen.fill();
      }
    };
    if (kind === 'right') {
      vine(62, 70, 62, 930);
      vine(90, 934, 640, 934);
      // Capital historiada.
      pen.fillStyle = GOLD; pen.fillRect(126, 96, 232, 244);
      pen.fillStyle = '#7d1f16'; pen.fillRect(138, 108, 208, 220);
      pen.strokeStyle = '#e5b755'; pen.lineWidth = 2.4;
      for (let i = 0; i < 9; i++) { pen.beginPath(); pen.arc(160 + (i % 3) * 82, 134 + (i / 3 | 0) * 84, 26, i, i + 4.4); pen.stroke(); }
      pen.fillStyle = '#f6e3ae';
      pen.font = "210px 'UnifrakturMaguntia','Old English Text MT',Georgia,serif";
      pen.textAlign = 'center';
      pen.fillText('V', 242, 288);
      for (let i = 0; i < 6; i++) line(384, 128 + i * 41, 270, i ? INK : RED);
      for (let i = 0; i < 13; i++) line(126, 388 + i * 40, i === 12 ? 300 : 528, i === 6 ? RED : INK);
    } else if (kind === 'left') {
      vine(w - 62, 70, w - 62, 930);
      // Miniatura: la luna sobre las torres de una ciudad.
      pen.fillStyle = GOLD; pen.fillRect(58, 80, 540, 430);
      pen.fillStyle = '#16263c'; pen.fillRect(72, 94, 512, 402);
      pen.fillStyle = '#e9c873';
      for (let i = 0; i < 46; i++) { const r = 1 + random() * 2.6; pen.fillRect(84 + random() * 488, 104 + random() * 210, r, r); }
      pen.beginPath(); pen.arc(460, 190, 50, 0, 7); pen.fill();
      pen.fillStyle = '#16263c'; pen.beginPath(); pen.arc(440, 180, 44, 0, 7); pen.fill();
      [[110, 330, 62], [196, 290, 46], [268, 350, 120], [412, 300, 54], [488, 344, 74]].forEach(([x, y, width], i) => {
        pen.fillStyle = ['#7d1f16', '#a9803a', '#7d1f16', '#a9803a', '#5c1a13'][i];
        pen.fillRect(x, y, width, 496 - y);
        pen.beginPath();
        if (i === 2) pen.arc(x + width / 2, y, width / 2, Math.PI, 0);
        else { pen.moveTo(x - 6, y); pen.lineTo(x + width / 2, y - 58); pen.lineTo(x + width + 6, y); }
        pen.fill();
        pen.fillStyle = '#f3cf7a'; pen.fillRect(x + width / 2 - 5, y + 44, 10, 26);
      });
      for (let i = 0; i < 9; i++) line(58, 570 + i * 40, 528, i ? INK : BLUE);
    } else for (let i = 0; i < 20; i++) line(84, 112 + i * 40, i % 7 === 6 ? 330 : 552, i % 7 ? INK : RED);
  });
}

// Tapa con las esquinas redondeadas y el canto biselado; el lomo queda en x = 0.
function board(w, h, d, r = .05) {
  const s = new THREE.Shape();
  s.moveTo(0, -h / 2); s.lineTo(w - r, -h / 2); s.quadraticCurveTo(w, -h / 2, w, -h / 2 + r);
  s.lineTo(w, h / 2 - r); s.quadraticCurveTo(w, h / 2, w - r, h / 2); s.lineTo(0, h / 2);
  const geometry = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 });
  geometry.translate(0, 0, -d / 2);
  return geometry;
}

function dressCover(cover, gold) {
  const corner = new THREE.Shape([[0, 0], [.26, 0], [.2, .06], [.1, .1], [.06, .2], [0, .26]].map(([x, y]) => new THREE.Vector2(x, y)));
  const plate = new THREE.ExtrudeGeometry(corner, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 });
  const stud = new THREE.SphereGeometry(.036, 20, 12);
  const middle = W / 2 + .02;
  for (const [x, y, sx, sy] of [[.02, -H / 2 - .03, 1, 1], [W + .03, -H / 2 - .03, -1, 1], [.02, H / 2 + .03, 1, -1], [W + .03, H / 2 + .03, -1, -1]]) {
    const piece = mesh(cover, plate, gold, x, y, .02);
    piece.scale.set(sx, sy, 1);
    mesh(cover, stud, gold, x + sx * .075, y + sy * .075, .045);
  }
  for (const [w, h, x, y] of [[W * .72, .014, middle, H * .37], [W * .72, .014, middle, -H * .37], [.014, H * .74, W * .14 + .02, 0], [.014, H * .74, W * .86 + .02, 0]]) mesh(cover, new THREE.BoxGeometry(w, h, .016), gold, x, y, .034);
  const medal = mesh(cover, lathe([[0, .03], [.13, .03], [.15, .045], [.17, .03], [.19, .05], [.215, .02], [.215, 0], [0, 0]], 8), gold, middle, 0, .026);
  medal.rotation.x = Math.PI / 2;
  const ruby = new THREE.MeshPhysicalMaterial({ color: 0x7d0c14, roughness: .08, clearcoat: 1, emissive: 0x3a0206 });
  mesh(cover, new THREE.SphereGeometry(.085, 32, 18), ruby, middle, 0, .06).scale.z = .55;
  for (let i = 0; i < 4; i++) mesh(cover, stud, gold, middle + Math.cos(i * TAU / 4) * .31, Math.sin(i * TAU / 4) * .31, .03);
}

// Curva una hoja mientras cruza el lomo: p va de 0 (derecha) a 1 (izquierda).
function bend(sheet, p, z) {
  const { position } = sheet.geometry.attributes;
  const curl = Math.sin(p * Math.PI) * 1.15;
  let x = 0, height = z;
  for (let i = 0; i <= SEGMENTS; i++) {
    position.setXYZ(i, x, H / 2, height);
    position.setXYZ(i + SEGMENTS + 1, x, -H / 2, height);
    const a = p * Math.PI + curl * (.55 - i / SEGMENTS);
    x += Math.cos(a) * W / SEGMENTS;
    height += Math.sin(a) * W / SEGMENTS;
  }
  position.needsUpdate = true;
  sheet.geometry.computeVertexNormals();
}

function ribbon() {
  const geometry = new THREE.PlaneGeometry(.06, .5, 1, 12);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = .5 - p.getY(i) / .5;
    p.setX(i, p.getX(i) + Math.sin(f * 4) * .03);
    p.setZ(i, Math.sin(f * 2.4) * .05);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export default async function build(m) {
  const group = new THREE.Group();
  const book = new THREE.Group();
  group.add(book);
  const paper = kind => new THREE.MeshStandardMaterial({ map: page(kind), roughness: .82, side: THREE.DoubleSide, envMapIntensity: .5 });
  const edge = new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTexture(64, 256, (pen, w, h) => {
    for (let y = 0; y < h; y++) {
      const tone = 168 + (Math.sin(y * 2.3) + Math.sin(y * .7)) * 22;
      pen.fillStyle = `rgb(${tone | 0},${tone * .82 | 0},${tone * .54 | 0})`;
      pen.fillRect(0, y, w, 1);
    }
  }) });
  const cover = board(W + .05, H + .1, .035);
  const leaf = new THREE.PlaneGeometry(W, H);
  mesh(book, cover, m.leather, 0, 0, -.16);
  mesh(book, new THREE.BoxGeometry(W, H, .2), edge, W / 2, 0, -.04);
  mesh(book, leaf, paper('right'), W / 2, 0, .0615);
  await breathe(true);

  const hinge = new THREE.Group();
  book.add(hinge);
  dressCover(mesh(hinge, cover, m.leather), m.gold);
  const left = mesh(hinge, new THREE.BoxGeometry(W, H, .07), edge, W / 2, 0, -.055);
  mesh(hinge, leaf, paper('left'), W / 2, 0, -.0915).rotation.y = Math.PI;
  await breathe(true);
  const spine = mesh(book, new THREE.CylinderGeometry(.135, .135, H + .1, 28, 1, true, Math.PI, Math.PI), m.leather, 0, 0, -.04);
  const text = paper('text');
  const sheets = Array.from({ length: SHEETS }, () => mesh(book, new THREE.PlaneGeometry(W, H, SEGMENTS, 1), text));
  mesh(book, ribbon(), new THREE.MeshStandardMaterial({ color: 0x8e1414, roughness: .55, side: THREE.DoubleSide }), .16, -H / 2 - .2, -.02);
  const candle = new THREE.PointLight(0xffb45a, 0, 6);
  candle.position.set(-1.2, 1.1, 1.6);
  group.add(candle);

  return {
    group, size: 1.12,
    update(s) {
      const open = step(.15, .95, s.in) * (1 - step(.1, .9, s.out)) * (1 - s.hero);
      hinge.rotation.y = -open * Math.PI;
      hinge.position.z = mix(.085, -.06, open);
      spine.scale.z = mix(1, .25, open);
      left.visible = open > .02;
      sheets.forEach((sheet, i) => {
        const p = step(.22 + i * .07, .62 + i * .07, open);
        sheet.visible = p > .002 && p < .998;
        if (sheet.visible) bend(sheet, p, .066 + (SHEETS - i) * .0015);
      });
      book.position.x = mix(-W / 2, 0, open);
      book.scale.setScalar(mix(1.12, .92, open));
      group.rotation.set(
        -.36 + s.hero * .2 + Math.sin(s.t * .6) * .03 - s.py * .08,
        mix(.5, 0, open) + Math.sin(s.t * .4) * .06 + s.px * .16 + s.out * .9 - (1 - s.in) * 1.2,
        mix(.1, .02, open)
      );
      candle.intensity = (5 + Math.sin(s.t * 9) * .5 + Math.sin(s.t * 23.7) * .35) * s.in * (1 - s.out) * (1 - s.hero * .6);
    }
  };
}
