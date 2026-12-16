import { ADD, THREE, V, TAU, glow, lathe, mesh, mix, randomSequence, rim, step } from '../nexo/portada-materiales.js?v=1';

// El Archivo de las Tormentas: una esfera cargada de luz en un engaste de latón que se abre a su alrededor.
const MOTES = 620;
const JOINTS = 11;

// Volutas de luz: giran dentro del cristal y, cuando la esfera está infusa, se escapan hacia arriba.
function stormlight(parent) {
  const random = randomSequence(44);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(MOTES * 4).map(() => random()), 4));
  geometry.boundingSphere = new THREE.Sphere(V(0, 0, 0), 4);
  const material = new THREE.ShaderMaterial({
    uniforms: { clock: { value: 0 }, power: { value: 0 }, pixels: { value: 400 } },
    vertexShader: `attribute vec4 seed;uniform float clock;uniform float power;uniform float pixels;varying float a;
      void main(){float life=fract(seed.x+clock*(.05+seed.y*.08));float free=step(.62,seed.w);
      float r=mix(mix(.2,.74,seed.y)*sin(life*3.1416),.5+life*.95,free);
      float angle=floor(seed.z*5.)/5.*6.2832+life*5.+clock*.35+seed.y*.8;
      vec3 p=vec3(cos(angle)*r,(life-.5)*mix(1.25,1.5,free)+free*life*.8,sin(angle)*r);
      vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
      gl_PointSize=pixels*(.016+seed.y*.05)*(1.+free)/-v.z;a=sin(life*3.1416)*mix(.5,.26,free)*power;}`,
    fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float f=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vec3(.62,.89,1.)*f*a,1.);}',
    transparent: true, depthWrite: false, ...ADD
  });
  const points = new THREE.Points(geometry, material);
  points.renderOrder = 4;
  parent.add(points);
  return material.uniforms;
}

// Una gema tallada: mesa, corona y pabellón, con cada faceta de un tono.
function cutGem() {
  const random = randomSequence(12);
  const ring = (radius, y, turn, count) => Array.from({ length: count }, (_, i) => [Math.cos((i + turn) / count * TAU) * radius, y, Math.sin((i + turn) / count * TAU) * radius]);
  const table = ring(.22, .29, 0, 8), crown = ring(.36, .17, .5, 8), girdle = ring(.43, .05, 0, 8), low = ring(.24, -.2, .5, 8);
  const points = [], tones = [];
  const face = (...corners) => {
    const tone = .35 + random() * .65;
    for (const corner of corners) { points.push(...corner); tones.push(tone * .9, tone, tone); }
  };
  for (let i = 0; i < 8; i++) {
    const n = (i + 1) % 8;
    face([0, .29, 0], table[n], table[i]);
    for (const [upper, lower] of [[table, crown], [girdle, low]]) { face(upper[i], upper[n], lower[i]); face(upper[n], lower[n], lower[i]); }
    face(crown[i], girdle[n], girdle[i]); face(crown[i], crown[n], girdle[n]);
    face(low[i], low[n], [0, -.48, 0]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function makeCage(parent, brass) {
  const cage = new THREE.Group();
  parent.add(cage);
  const arc = new THREE.TorusGeometry(.93, .034, 14, 60, Math.PI * .86);
  arc.rotateZ(-Math.PI * .43);
  const arms = Array.from({ length: 4 }, (_, i) => {
    const pivot = new THREE.Group();
    cage.add(pivot);
    mesh(pivot, arc, brass);
    mesh(pivot, new THREE.SphereGeometry(.062, 24, 14), brass, .945, 0, 0).scale.x = .7;
    return { pivot, angle: i * TAU / 4 + .5 };
  });
  const belt = mesh(cage, new THREE.TorusGeometry(.985, .022, 10, 120), brass);
  belt.rotation.x = Math.PI / 2;
  const cap = lathe([[0, .17], [.03, .16], [.045, .12], [.03, .09], [.09, .07], [.2, .03], [.27, -.02], [.28, -.06], [.24, -.07], [0, -.07]]);
  const top = mesh(cage, cap, brass);
  const bottom = mesh(cage, cap, brass);
  bottom.rotation.x = Math.PI;
  return { arms, belt, top, bottom };
}

// Relámpagos entre la gema y el cristal.
function makeBolts(parent) {
  const bolts = Array.from({ length: 3 }, () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(JOINTS * 6), 3));
    geometry.setIndex(Array.from({ length: JOINTS - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
    const bolt = mesh(parent, geometry, new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, ...ADD }));
    bolt.frustumCulled = false;
    bolt.renderOrder = 5;
    return bolt;
  });
  const strike = () => bolts.forEach(bolt => {
    const a = Math.random() * TAU, long = .84 + Math.random() * .5, cos = Math.cos(a), sin = Math.sin(a);
    const p = bolt.geometry.attributes.position;
    for (let i = 0; i < JOINTS; i++) {
      const f = i / (JOINTS - 1), jag = (Math.random() - .5) * .2 * Math.sin(f * Math.PI), r = .2 + f * long, w = .011 * (1 - f * .8);
      const x = cos * r - sin * jag, y = sin * r + cos * jag;
      p.setXYZ(i * 2, x - sin * w, y + cos * w, .45);
      p.setXYZ(i * 2 + 1, x + sin * w, y - cos * w, .45);
    }
    p.needsUpdate = true;
  });
  return { bolts, strike };
}

export default async function build(m) {
  const group = new THREE.Group();
  const gemMaterial = new THREE.MeshPhysicalMaterial({ color: 0x8fdcff, vertexColors: true, emissive: 0x1d7fc0, emissiveIntensity: .3, roughness: .07, metalness: .72, clearcoat: 1, envMapIntensity: 1.5, side: THREE.DoubleSide });
  const gem = mesh(group, cutGem(), gemMaterial);
  const heart = glow(group, 0xa6e6ff, 1.7, .5);
  const shell = new THREE.SphereGeometry(.84, 64, 40);
  const glass = mesh(group, shell, new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, transparent: true, opacity: .13, roughness: .02, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false }));
  glass.renderOrder = 2;
  const edge = mesh(group, shell, rim(0x8fdcff, 2.6, 1));
  edge.renderOrder = 3;
  const mist = stormlight(group);
  const { arms, belt, top, bottom } = makeCage(group, m.brass);
  const { bolts, strike } = makeBolts(group);
  const lamp = new THREE.PointLight(0x8fdcff, 0, 7);
  group.add(lamp);
  let struck = 0;

  return {
    group, size: .96,
    update(s) {
      const charge = step(.25, 1, s.in) * (1 - s.out * .7) * (1 - s.hero * .45);
      if (!s.still && charge > .5 && s.t - struck > 1.1 + (Math.sin(s.t * 3.1) + 1) * 1.3) { struck = s.t; strike(); }
      const flash = s.still ? 0 : Math.exp((struck - s.t) * 6);
      bolts.forEach((bolt, i) => { bolt.material.opacity = charge > .5 ? flash * (1 - i * .25) : 0; });
      const pulse = .9 + Math.sin(s.t * 1.7) * .1;
      gem.rotation.y = s.t * .3 + s.in * 3;
      gem.position.y = .07 + Math.sin(s.t * .9) * .03;
      gemMaterial.emissiveIntensity = .06 + charge * .3 * pulse + flash * .5;
      heart.material.opacity = charge * .42 * pulse + flash * .2;
      edge.material.uniforms.strength.value = .35 + charge * .85 + flash * .4;
      mist.clock.value = s.t;
      mist.power.value = charge * .8;
      mist.pixels.value = s.pixels;
      lamp.intensity = charge * 9 * pulse + flash * 6;
      // Los brazos llegan plegados y se abren alrededor del cristal.
      arms.forEach(({ pivot, angle }) => { pivot.rotation.y = angle * step(0, .8, s.in); });
      const away = (1 - s.in) * .8 + s.out * .7;
      top.position.y = .93 + away;
      bottom.position.y = -.93 - away;
      belt.scale.setScalar(1 + (1 - step(.1, .85, s.in)) * .8 + s.out * .8);
      group.rotation.set(.2 - s.py * .12, s.t * .09 + s.px * .25 + s.out * 1.6, mix(-.12, -.3, s.out));
    }
  };
}
