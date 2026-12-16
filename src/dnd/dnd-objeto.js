import { THREE, V, TAU, canvasTexture, glow, mesh, randomSequence, step } from '../nexo/portada-materiales.js?v=1';

// D&D: un d20 de resina ámbar que rueda, bota y se queda quieto en el 20.
const CELL = 256;

// Las caras opuestas suman 21, como en un dado de verdad.
function numberFaces(faces) {
  const value = new Array(20).fill(0);
  let next = 20;
  faces.forEach((face, f) => {
    if (value[f]) return;
    value[f] = next % 2 ? 21 - next : next;
    value[faces.findIndex(other => other.normal.dot(face.normal) < -.99)] = 21 - value[f];
    next--;
  });
  return value;
}

// Pinta las 20 caras en una lámina. Con «relief», la misma lámina lleva rugosidad (verde) y metal (azul).
function paintFaces(pen, value, relief, only = 0) {
  const random = randomSequence(3);
  for (let f = 0; f < 20; f++) {
    if (only && value[f] !== only) continue;
    pen.save();
    pen.beginPath(); pen.rect((f % 5) * CELL, Math.floor(f / 5) * CELL, CELL, CELL); pen.clip();
    pen.translate((f % 5 + .5) * CELL, (Math.floor(f / 5) + .5) * CELL);
    const R = CELL * .49;
    const triangle = k => { pen.beginPath(); for (let i = 0; i < 3; i++) pen.lineTo(Math.sin(i * TAU / 3) * R * k, -Math.cos(i * TAU / 3) * R * k); pen.closePath(); };
    if (only) pen.fillStyle = '#1c0d03';
    else if (relief) pen.fillStyle = 'rgb(0,56,0)';
    else {
      const base = pen.createRadialGradient(R * .2, R * .1, 0, 0, 0, R);
      base.addColorStop(0, '#8a4b12'); base.addColorStop(.6, '#4f260a'); base.addColorStop(1, '#2b1305');
      pen.fillStyle = base;
    }
    pen.fillRect(-CELL, -CELL, CELL * 2, CELL * 2);
    // Vetas de la resina.
    if (!relief && !only) for (let i = 0; i < 16; i++) {
      pen.strokeStyle = random() > .5 ? `rgba(232,160,62,${.05 + random() * .13})` : `rgba(24,9,2,${.08 + random() * .2})`;
      pen.lineWidth = 2 + random() * 13;
      const a = random() * CELL - CELL / 2;
      pen.beginPath(); pen.moveTo(-CELL / 2, a); pen.bezierCurveTo(-40, a + random() * 120 - 60, 40, a + random() * 120 - 60, CELL / 2, a + random() * 80 - 40); pen.stroke();
    }
    pen.strokeStyle = pen.fillStyle = relief ? 'rgb(0,66,255)' : '#f0c469';
    pen.lineJoin = 'round';
    pen.lineWidth = 9; triangle(.985); pen.stroke();
    pen.lineWidth = 1.6; triangle(.80); pen.stroke();
    const n = value[f];
    pen.font = `700 ${n > 9 ? 88 : 100}px 'Alegreya SC','Palatino Linotype',Georgia,serif`;
    pen.textAlign = 'center';
    pen.fillText(n, 0, 32);
    if (n === 6 || n === 9) pen.fillRect(-20, 44, 40, 6);
    pen.restore();
  }
}

export default async function build() {
  const group = new THREE.Group();
  const geometry = new THREE.IcosahedronGeometry(1.06, 0);
  const at = geometry.attributes.position;
  const faces = Array.from({ length: 20 }, (_, f) => {
    const corners = [0, 1, 2].map(i => new THREE.Vector3().fromBufferAttribute(at, f * 3 + i));
    const center = corners[0].clone().add(corners[1]).add(corners[2]).divideScalar(3);
    return { corners, center, normal: center.clone().normalize() };
  });
  const value = numberFaces(faces);
  const uv = [];
  faces.forEach((_, f) => {
    // Vértices en sentido contrario a las agujas del reloj: el segundo va abajo a la izquierda.
    for (let i = 0; i < 3; i++) uv.push((f % 5 + .5 - Math.sin(i * TAU / 3) * .49) / 5, 1 - (Math.floor(f / 5) + .5 - Math.cos(i * TAU / 3) * .49) / 4);
  });
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const map = canvasTexture(CELL * 5, CELL * 4, pen => paintFaces(pen, value, false));
  const relief = canvasTexture(CELL * 5, CELL * 4, pen => paintFaces(pen, value, true), false);
  // Al caer, solo se enciende la cara del 20.
  const lit = canvasTexture(CELL * 5, CELL * 4, pen => paintFaces(pen, value, false, 20));
  const material = new THREE.MeshPhysicalMaterial({ map, roughnessMap: relief, metalnessMap: relief, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: .08, emissive: 0xffb650, emissiveMap: lit, emissiveIntensity: 0, flatShading: true });
  const die = mesh(group, geometry, material);

  // Postura final: el 20 mira a la cámara con el número derecho.
  const best = faces[value.indexOf(20)];
  const up = best.corners[0].clone().sub(best.center).normalize();
  const rest = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(best.normal), up, best.normal)).invert();
  const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.17, .2, .04));
  const roll = new THREE.Quaternion();
  const sway = new THREE.Quaternion();
  const turn = new THREE.Euler();
  const axis = V(.82, .5, .28).normalize();
  const halo = glow(group, 0xf2a53c, 3.6, 0);
  halo.position.z = -1.2;

  return {
    group, size: .98,
    update(s) {
      const left = (1 - s.in) ** 2;
      roll.setFromAxisAngle(axis, left * TAU * 1.6 + s.out * s.out * TAU * 1.2 + (s.still ? 0 : s.hero * s.t * .35));
      sway.setFromEuler(turn.set(Math.sin(s.t * .7) * .05 - s.py * .12, Math.sin(s.t * .5) * .09 + s.px * .2, 0));
      die.quaternion.copy(sway).multiply(roll).multiply(lean).multiply(rest);
      // Dos botes cada vez más bajos antes de quedarse quieto.
      die.position.y = Math.abs(Math.sin(s.in * Math.PI * 2.5)) * left * 1.1;
      const landed = step(.82, 1, s.in) * (1 - s.out);
      material.emissiveIntensity = landed * (.95 + Math.sin(s.t * 1.8) * .2);
      halo.material.opacity = landed * .22;
    }
  };
}
