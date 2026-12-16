import { THREE, V, TAU, breathe, canvasTexture, clamp, mesh, mix, randomSequence, step } from '../nexo/portada-materiales.js?v=1';

// La llamada de Cthulhu: un ojo que despierta y sigue el puntero entre tentáculos que se desenroscan.
const RINGS = 46, SIDES = 12, ARMS = 9, CUPS = 15;

function irisMap() {
  return canvasTexture(1024, 512, (pen, w, h) => {
    const random = randomSequence(13);
    pen.fillStyle = '#b9bd8c';
    pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      pen.fillStyle = `rgba(${random() > .5 ? '70,92,48' : '214,208,160'},${random() * .1})`;
      pen.beginPath(); pen.arc(random() * w, random() * h, 6 + random() * 44, 0, 7); pen.fill();
    }
    // En una esfera, u = 0,25 es el punto que mira a la cámara. Las venas corren hacia él.
    const cx = w / 4, cy = h / 2, R = 92;
    for (let i = 0; i < 70; i++) {
      let a = random() * TAU, r = 225;
      pen.strokeStyle = `rgba(${random() > .4 ? '122,38,26' : '58,84,40'},${.2 + random() * .4})`;
      pen.lineWidth = .7 + random() * 2.2;
      pen.beginPath(); pen.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      while (r > 96) { r -= 12; a += (random() - .5) * .16; pen.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      pen.stroke();
    }
    const iris = pen.createRadialGradient(cx, cy, 0, cx, cy, R);
    [[0, '#f2d34a'], [.35, '#c9b52e'], [.62, '#4f8a3a'], [.9, '#12361f'], [1, '#07150d']].forEach(([at, color]) => iris.addColorStop(at, color));
    pen.fillStyle = iris;
    pen.beginPath(); pen.arc(cx, cy, R, 0, 7); pen.fill();
    for (let i = 0; i < 260; i++) {
      const a = random() * TAU, from = R * (.22 + random() * .2), to = R * (.6 + random() * .36);
      pen.strokeStyle = random() > .5 ? `rgba(255,236,130,${random() * .5})` : `rgba(8,26,12,${random() * .6})`;
      pen.lineWidth = .6 + random() * 1.5;
      pen.beginPath(); pen.moveTo(cx + Math.cos(a) * from, cy + Math.sin(a) * from); pen.lineTo(cx + Math.cos(a + .05) * to, cy + Math.sin(a + .05) * to); pen.stroke();
    }
    pen.fillStyle = '#020302';
    pen.beginPath(); pen.moveTo(cx, cy - R * .74); pen.quadraticCurveTo(cx + R * .34, cy, cx, cy + R * .74); pen.quadraticCurveTo(cx - R * .34, cy, cx, cy - R * .74); pen.fill();
  });
}

const tint = (geometry, rgb) => {
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count }, () => rgb).flat(), 3));
  return geometry;
};

function makeLids(parent, skin) {
  const shell = tint(new THREE.SphereGeometry(.605, 56, 24, 0, TAU, 0, Math.PI / 2), [1, 1, 1]);
  const rimShape = tint(new THREE.TorusGeometry(.592, .042, 14, 64), [1.15, 1, .85]);
  return [1, -1].map(side => {
    const pivot = new THREE.Group();
    parent.add(pivot);
    mesh(pivot, shell, skin).rotation.x = side > 0 ? 0 : Math.PI;
    mesh(pivot, rimShape, skin).rotation.x = Math.PI / 2;
    return { pivot, side };
  });
}

function makeArms(parent, skin) {
  const random = randomSequence(29);
  const index = [];
  for (let i = 0; i < RINGS; i++) for (let k = 0; k < SIDES; k++) { const a = i * (SIDES + 1) + k, b = a + SIDES + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  return Array.from({ length: ARMS }, (_, i) => {
    const count = (RINGS + 1) * (SIDES + 1);
    const geometry = new THREE.BufferGeometry();
    const uv = [], color = [];
    for (let r = 0; r <= RINGS; r++) for (let k = 0; k <= SIDES; k++) {
      uv.push(k / SIDES, r / RINGS * 4 + i * .3);
      // La cara de las ventosas es más pálida.
      const pale = step(.1, .9, Math.cos(k / SIDES * TAU));
      color.push(.75 + pale * 1.5, .85 + pale * .95, .8 + pale * .6);
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    geometry.setIndex(index);
    mesh(parent, geometry, skin).frustumCulled = false;
    return { geometry, angle: i / ARMS * TAU + (random() - .5) * .3 + .2, long: 1.15 + random() * .45, phase: random() * 9, thick: .13 + random() * .035, hook: random() > .5 ? 1 : -1 };
  });
}

export default async function build(m) {
  const group = new THREE.Group();
  const iris = irisMap();
  const ball = new THREE.Group();
  group.add(ball);
  mesh(ball, new THREE.SphereGeometry(.56, 64, 48), new THREE.MeshPhysicalMaterial({ map: iris, roughness: .16, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xffffff, emissiveMap: iris, emissiveIntensity: .12 }));
  await breathe(true);
  const { skin } = m;
  skin.vertexColors = true;
  const lids = makeLids(group, skin);
  const socket = tint(new THREE.TorusGeometry(.56, .17, 24, 72), [.8, .85, .8]);
  socket.scale(1, 1, .8);
  mesh(group, socket, skin, 0, 0, -.12);
  const arms = makeArms(group, skin);
  const cups = new THREE.InstancedMesh(new THREE.TorusGeometry(1, .36, 8, 16), new THREE.MeshPhysicalMaterial({ color: 0x9fae7c, roughness: .4, clearcoat: .7 }), ARMS * CUPS);
  cups.frustumCulled = false;
  group.add(cups);
  const lamp = new THREE.PointLight(0x9ad86a, 0, 5);
  lamp.position.z = 1.6;
  group.add(lamp);

  const at = V(0, 0, 0), dir = V(0, 0, 0), right = V(0, 0, 0), down = V(0, 0, 0), side = V(0, 0, 0), radial = V(0, 0, 0), normal = V(0, 0, 0), size = V(1, 1, 1);
  const pose = new THREE.Matrix4(), basis = new THREE.Matrix4(), spin = new THREE.Quaternion();
  // Rehace un tentáculo anillo a anillo. Recogido se enrosca sobre el ojo; despierto se estira y solo riza la punta.
  function grow(arm, number, s, spread) {
    const { position, normal: normals } = arm.geometry.attributes;
    radial.set(Math.cos(arm.angle), Math.sin(arm.angle), 0);
    side.set(-radial.y, radial.x, 0);
    at.copy(radial).multiplyScalar(.5);
    at.z = -.2;
    const length = arm.long * mix(.75, 1, spread) / RINGS;
    let cup = 0;
    for (let r = 0; r <= RINGS; r++) {
      const f = r / RINGS;
      const lift = mix(-.5 + f * 4.6, -.45 + f * 1.1 + f ** 4 * 2.2, spread) + Math.sin(s.t * .9 + arm.phase - f * 4) * .22 * f;
      const bend = arm.hook * f ** 3 * 2.1 * spread + Math.sin(s.t * .62 + arm.phase * 2 - f * 5) * .34 * f;
      dir.copy(radial).multiplyScalar(Math.cos(lift) * Math.cos(bend)).addScaledVector(side, Math.sin(bend) * Math.cos(lift * .5));
      dir.z += Math.sin(lift);
      dir.normalize();
      right.copy(side).addScaledVector(dir, -side.dot(dir)).normalize();
      down.crossVectors(dir, right);
      // El lado de las ventosas es el de dentro de la curva, hacia la cámara en la base.
      const girth = arm.thick * (1 - f) ** .75 + .007;
      for (let k = 0; k <= SIDES; k++) {
        const a = k / SIDES * TAU, i = r * (SIDES + 1) + k;
        normal.copy(down).multiplyScalar(Math.cos(a)).addScaledVector(right, Math.sin(a));
        position.setXYZ(i, at.x + normal.x * girth, at.y + normal.y * girth, at.z + normal.z * girth);
        normals.setXYZ(i, normal.x, normal.y, normal.z);
      }
      if (cup < CUPS && r === 4 + Math.round(cup * 2.65)) {
        basis.makeBasis(right, dir, normal.copy(down).negate());
        spin.setFromRotationMatrix(basis);
        size.setScalar(girth * .4);
        cups.setMatrixAt(number * CUPS + cup++, pose.compose(normal.copy(at).addScaledVector(down, girth * .96), spin, size));
      }
      at.addScaledVector(dir, length);
    }
    position.needsUpdate = normals.needsUpdate = true;
  }

  return {
    group, size: .84,
    update(s) {
      const awake = step(.2, .9, s.in) * (1 - step(.2, .9, s.out));
      arms.forEach((arm, i) => grow(arm, i, s, awake));
      cups.instanceMatrix.needsUpdate = true;
      // Parpadea de vez en cuando; dormido, tiene los párpados juntos.
      const blink = s.still ? 0 : Math.max(0, 1 - Math.abs((s.t % 5.3) - .16) / .13);
      const open = step(.45, 1, s.in) * (1 - step(.1, .6, s.out)) * (1 - blink) * mix(1, .6, s.hero);
      for (const lid of lids) lid.pivot.rotation.x = lid.side * mix(.02, -.78, open);
      ball.rotation.set(clamp(-s.py * .5, -.4, .4) + Math.sin(s.t * .8) * .03, clamp(s.px * .7, -.6, .6) + Math.sin(s.t * .53) * .05, 0);
      lamp.intensity = awake * 3.2;
      group.rotation.z = Math.sin(s.t * .25) * .06 + (1 - s.in) * .8;
    }
  };
}
