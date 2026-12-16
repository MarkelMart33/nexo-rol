import { THREE, V, TAU, breathe, clamp, cloud, canvasTexture, glow, mesh, mix, randomSequence, rim, step } from '../nexo/portada-materiales.js?v=1';

// Traveller: un mundo con anillos y una exploradora en órbita.
const W = 896, H = 448;
const RAMP = [[0, [6, 30, 40]], [.40, [12, 66, 78]], [.475, [44, 122, 122]], [.49, [176, 150, 104]], [.56, [132, 104, 66]], [.66, [96, 66, 42]], [.8, [196, 176, 148]]];
const SUN = 'vec3(.62,.5,.6)';

async function maps() {
  const canvases = Array.from({ length: 4 }, () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
  const pens = canvases.map(c => c.getContext('2d'));
  const [color, rough, night, sky] = pens.map(p => p.createImageData(W, H));
  const random = randomSequence(17);
  for (let y = 0; y < H; y++) {
    if (!(y & 3)) await breathe();
    const lat = (y / H - .5) * Math.PI;
    const cy = Math.sin(lat), cr = Math.cos(lat);
    for (let x = 0; x < W; x++) {
      const lon = x / W * TAU;
      const a = Math.cos(lon) * cr, b = Math.sin(lon) * cr;
      const warp = cloud(a * 2 + 7, cy * 2, b * 2 + 3, 3);
      const h = cloud(a * 2.3 + warp * 1.6 + 11, cy * 2.3 + warp, b * 2.3 + 5, 6);
      let i = 1;
      while (i < RAMP.length - 1 && RAMP[i][0] < h) i++;
      const f = clamp((h - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0]));
      const ice = step(.80, .9, Math.abs(cy) + (h - .5) * .5);
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) color.data[o + c] = mix(mix(RAMP[i - 1][1][c], RAMP[i][1][c], f), [226, 236, 232][c], ice);
      const land = h > .485;
      rough.data[o] = rough.data[o + 1] = rough.data[o + 2] = mix(land ? 225 : 78, 170, ice);
      const lit = land && h < .6 && ice < .1 && random() > .955 && cloud(a * 6, cy * 6, b * 6 + 9, 2) > .40 ? 255 : 0;
      night.data[o] = lit; night.data[o + 1] = lit * .76; night.data[o + 2] = lit * .42;
      const veil = cloud(a * 3 + warp * 2.4, cy * 6.5 + 4, b * 3 + warp * 2.4, 5);
      sky.data[o] = sky.data[o + 1] = sky.data[o + 2] = 255;
      sky.data[o + 3] = step(.50, .70, veil) * 225;
      color.data[o + 3] = rough.data[o + 3] = night.data[o + 3] = 255;
    }
  }
  return [color, rough, night, sky].map((image, i) => {
    pens[i].putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvases[i]);
    texture.colorSpace = i === 1 ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  });
}

function makeRings(parent) {
  const strip = canvasTexture(512, 4, (pen, w, h) => {
    const random = randomSequence(5);
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const band = cloud(u * 26, 2, 8, 4);
      const gap = Math.abs(u - .62) < .022 || Math.abs(u - .30) < .010;
      const alpha = gap ? .03 : clamp((band - .24) * 1.9) * step(0, .05, u) * (1 - step(.93, 1, u));
      const tone = 150 + band * 130 + random() * 14;
      pen.fillStyle = `rgba(${tone | 0},${tone * .88 | 0},${tone * .70 | 0},${alpha})`;
      pen.fillRect(x, 0, 1, h);
    }
  });
  const disc = new THREE.RingGeometry(.96, 1.5, 160, 1);
  const { position, uv } = disc.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, (Math.hypot(position.getX(i), position.getY(i)) - .96) / .54, .5);
  const material = new THREE.MeshStandardMaterial({ map: strip, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .9, envMapIntensity: .6, emissive: 0xffe2bd, emissiveMap: strip, emissiveIntensity: .12 });
  // El planeta proyecta su sombra sobre los anillos.
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=mat3(modelMatrix)*position/length(modelMatrix[0].xyz);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <opaque_fragment>', `vec3 sun=normalize(${SUN});float along=dot(vAt,sun);outgoingLight*=along<0.?mix(.08,1.,smoothstep(.66,.78,length(vAt-sun*along))):1.;\n#include <opaque_fragment>`);
  };
  mesh(parent, disc, material);
}

// Nave en cuña, como una exploradora de cien toneladas: casco a dos aguas, cabina y dos toberas.
function makeShip(parent) {
  const ship = new THREE.Group();
  const shape = (points, faces) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap(face => face.flatMap(i => points[i])), 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9ab97, metalness: .75, roughness: .42, flatShading: true, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a342e, metalness: .7, roughness: .5, flatShading: true, side: THREE.DoubleSide });
  const spine = [[.22, 0, 0], [.02, .038, .03], [.02, .038, -.03], [-.11, .05, .04], [-.11, .05, -.04], [-.13, .004, .115], [-.13, .004, -.115], [-.11, -.028, 0]];
  mesh(ship, shape(spine, [[0, 2, 1], [1, 2, 4], [1, 4, 3], [0, 1, 5], [1, 3, 5], [0, 6, 2], [2, 6, 4]]), steel);
  mesh(ship, shape(spine, [[0, 5, 7], [0, 7, 6], [3, 4, 7], [3, 7, 5], [4, 6, 7]]), dark);
  mesh(ship, shape([[.12, .022, 0], [.035, .05, .016], [.035, .05, -.016], [.05, .03, .022], [.05, .03, -.022]], [[0, 2, 1], [0, 1, 3], [0, 4, 2]]), new THREE.MeshStandardMaterial({ color: 0x0d2a30, emissive: 0x59e0da, emissiveIntensity: .5, metalness: .4, roughness: .1, side: THREE.DoubleSide }));
  const nozzle = new THREE.CylinderGeometry(.017, .022, .04, 14);
  for (const side of [-1, 1]) mesh(ship, nozzle, dark, -.125, .014, side * .04).rotation.z = Math.PI / 2;
  const engine = glow(ship, 0x9ff7ef, .24);
  engine.position.x = -.17;
  ship.scale.setScalar(1.15);
  parent.add(ship);
  return { ship, engine };
}

export default async function build() {
  const group = new THREE.Group();
  const world = new THREE.Group();
  group.add(world);
  const [color, rough, night, sky] = await maps();
  const ground = new THREE.MeshStandardMaterial({ map: color, roughnessMap: rough, emissiveMap: night, emissive: 0xffffff, emissiveIntensity: 1.1, envMapIntensity: .35 });
  // Las ciudades solo se encienden en la cara de noche.
  ground.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-smoothstep(-.25,.15,dot(normalize(vNormal),normalize(${SUN})));`);
  };
  mesh(world, new THREE.SphereGeometry(.74, 72, 48), ground);
  const clouds = mesh(world, new THREE.SphereGeometry(.752, 72, 48), new THREE.MeshStandardMaterial({ map: sky, transparent: true, depthWrite: false, roughness: 1, envMapIntensity: .3 }));
  mesh(world, new THREE.SphereGeometry(.757, 64, 40), rim(0x75e7df, 3.2, 1.15));
  mesh(world, new THREE.SphereGeometry(.87, 64, 40), rim(0x3fb9c4, 3.4, 1.5, THREE.BackSide));
  const tilt = new THREE.Group();
  group.add(tilt);
  makeRings(tilt);

  // La órbita es una línea discontinua, como los separadores de la página.
  const path = new THREE.Group();
  group.add(path);
  const dashes = new THREE.LineDashedMaterial({ color: 0xffedd7, dashSize: .035, gapSize: .035, transparent: true, opacity: .42 });
  const circle = Array.from({ length: 181 }, (_, i) => V(Math.cos(i / 180 * TAU) * 1.2, 0, Math.sin(i / 180 * TAU) * 1.2));
  const orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circle), dashes);
  orbit.computeLineDistances();
  path.add(orbit);
  const { ship, engine } = makeShip(path);

  return {
    group, size: .8,
    update(s) {
      world.rotation.set(.32, s.t * .05 + s.in * 1.6 + s.out * 2, .22);
      clouds.rotation.y = s.t * .014;
      tilt.rotation.set(-Math.PI / 2 + .36 + (1 - s.in) * .9 - s.out * .7, .30, 0);
      path.rotation.set(.62 - s.out * .5, 0, -.42 + (1 - s.in) * .6);
      const a = s.still ? -.95 : s.t * .42 + s.in * 2.4;
      ship.position.set(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2);
      ship.rotation.set(0, -a - Math.PI / 2, 0);
      engine.material.opacity = .75 + Math.sin(s.t * 21) * .12;
      dashes.opacity = .42 * s.in;
    }
  };
}
