import * as THREE from '../../assets/vendor/three.module.min.js';

/*
 * Lo que comparten los objetos 3D de la portada (src/<sistema>/<sistema>-objeto.js): materiales, ruido y piezas sueltas.
 * Cada objeto exporta una función que devuelve { group, size, update(s) }. En «s»: t (segundos), in (0→1 al llegar),
 * out (0→1 al irse), hero (1 en el inicio), px y py (puntero, de -1 a 1), cx y cy (centro del objeto en esa escala),
 * pixels (su tamaño en pantalla) y still (movimiento reducido: una sola postura, ya montada).
 */
export { THREE };
export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

const fract = n => n - Math.floor(n);
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const mix = (a, b, weight) => a + (b - a) * weight;
export const smooth = n => n * n * (3 - 2 * n);
export const step = (a, b, n) => smooth(clamp((n - a) / (b - a)));

// Reparte el trabajo en trozos de unos milisegundos para que la página siga respondiendo mientras se fabrican.
let slice = 0;
export async function breathe(now = false) {
  if (!now && performance.now() - slice < 10) return;
  await (globalThis.scheduler?.yield ? scheduler.yield() : new Promise(resolve => setTimeout(resolve)));
  slice = performance.now();
}

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Ruido en tres dimensiones: sobre una esfera no deja costura.
const CELL = 32;
const lattice = Float32Array.from({ length: CELL ** 3 }, randomSequence(91));
const at = (x, y, z) => lattice[((z & 31) * CELL + (y & 31)) * CELL + (x & 31)];
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const face = d => mix(mix(at(i, j, k + d), at(i + 1, j, k + d), u), mix(at(i, j + 1, k + d), at(i + 1, j + 1, k + d), u), v);
  return mix(face(0), face(1), w);
}
export function cloud(x, y, z, octaves = 5) {
  let sum = 0, weight = .5;
  for (let o = 0; o < octaves; o++) { sum += noise3(x, y, z) * weight; weight *= .5; x *= 2.03; y *= 2.03; z *= 2.03; }
  return sum;
}

function noiseGrid(width, height, seed) {
  const grid = Float32Array.from({ length: width * height }, randomSequence(seed));
  return (u, v) => {
    const x = fract(u) * width, y = fract(v) * height;
    const left = Math.floor(x), top = Math.floor(y);
    const right = (left + 1) % width, bottom = (top + 1) % height;
    const a = mix(grid[top * width + left], grid[top * width + right], smooth(x - left));
    const b = mix(grid[bottom * width + left], grid[bottom * width + right], smooth(x - left));
    return mix(a, b, smooth(y - top));
  };
}

export function canvasTexture(width, height, paint, color = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
export const lathe = (points, segments = 96) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);

// Halo que solo se ve en el borde: atmósfera o cristal cargado de luz.
// Luz que se suma sin tocar la transparencia del lienzo: con la mezcla aditiva normal deja manchas negras sobre la página.
export const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export function rim(color, power, strength, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color(color) }, power: { value: power }, strength: { value: strength } },
    vertexShader: 'varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform vec3 tint;uniform float power;uniform float strength;varying vec3 n;varying vec3 e;
      void main(){float d=dot(normalize(n),normalize(e));float f=pow(clamp(${side === THREE.BackSide ? '-d' : '1.-d'},0.,1.),power);
      float lit=.35+.65*clamp(dot(normalize(n),normalize(vec3(.55,.6,.5)))*.6+.5,0.,1.);gl_FragColor=vec4(tint*f*lit*strength,1.);}`,
    transparent: true, depthWrite: false, side, ...ADD
  });
}

// Resplandor redondo que siempre mira a la cámara.
let halo = null;
export function glow(parent, color, size, opacity = 1) {
  halo ||= canvasTexture(128, 128, (pen, w) => {
    const g = pen.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    [[0, 1], [.18, .62], [.45, .18], [1, 0]].forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`));
    pen.fillStyle = g;
    pen.fillRect(0, 0, w, w);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, opacity, transparent: true, depthWrite: false, ...ADD }));
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}

async function surface(colors, sample, { size = 256, repeat = 1, ...options }) {
  const canvases = Array.from({ length: 3 }, () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    return canvas;
  });
  const pens = canvases.map(canvas => canvas.getContext('2d'));
  const images = pens.map(pen => pen.createImageData(size, size));
  const palette = colors.map(color => [(color >> 16) & 255, (color >> 8) & 255, color & 255]);
  const out = [0, 0, 0];
  for (let y = 0; y < size; y++) {
    if (!(y & 15)) await breathe();
    for (let x = 0; x < size; x++) {
      sample(x / size, y / size, out);
      const ramp = clamp(out[0]) * 2;
      const low = ramp < 1 ? 0 : 1;
      const offset = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        images[0].data[offset + c] = mix(palette[low][c], palette[low + 1][c], ramp - low);
        images[1].data[offset + c] = clamp(out[1]) * 255;
        images[2].data[offset + c] = clamp(out[2]) * 255;
      }
      for (const image of images) image.data[offset + 3] = 255;
    }
  }
  const [map, bumpMap, roughnessMap] = canvases.map((canvas, i) => {
    pens[i].putImageData(images[i], 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = i ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.setScalar(repeat);
    texture.anisotropy = 4;
    return texture;
  });
  return new THREE.MeshPhysicalMaterial({ map, bumpMap, roughnessMap, ...options });
}

export async function makeMaterials() {
  const broad = noiseGrid(8, 8, 5);
  const mottling = noiseGrid(29, 27, 19);
  const pores = noiseGrid(151, 149, 41);
  const fineGrain = noiseGrid(192, 22, 87);
  const abrasion = noiseGrid(8, 168, 143);
  const leather = (u, v, out) => {
    const patch = broad(u, v), grain = mottling(u, v), pore = pores(u, v);
    const crease = Math.abs(Math.sin((v * 13 + patch * 2.1) * Math.PI)) ** 11;
    out[0] = .18 + patch * .42 + grain * .20 + pore * .16 - crease * .12;
    out[1] = .3 + grain * .22 + pore * .40 - crease * .19;
    out[2] = .50 + grain * .14 + (1 - pore) * .18;
  };
  const metal = (u, v, out) => {
    const patch = broad(u, v), flecks = mottling(u, v), scratch = abrasion(u, v);
    out[0] = .24 + patch * .38 + flecks * .22 + scratch * .20;
    out[1] = .31 + scratch * .22 + pores(u, v) * .16;
    out[2] = .20 + (1 - patch) * .22 + flecks * .14;
  };
  const parchment = (u, v, out) => {
    const stain = broad(u, v) * .54 + mottling(u, v) * .26 + fineGrain(v, u) * .20;
    out[0] = .42 + stain * .5;
    out[1] = .36 + stain * .24 + pores(u, v) * .27;
    out[2] = .78 + stain * .20;
  };
  const skin = (u, v, out) => {
    const spot = mottling(u, v), pore = pores(u, v), patch = broad(u, v);
    out[0] = .1 + patch * .38 + spot * .42 + pore * .12;
    out[1] = .3 + spot * .42 + pore * .24;
    out[2] = .26 + spot * .3;
  };
  return {
    leather: await surface([0x1d0f08, 0x4b2614, 0x7d4624], leather, { bumpScale: 1.2 }),
    brass: await surface([0x5a3d18, 0xb98a3e, 0xf0cf8a], metal, { bumpScale: .35, metalness: 1 }),
    gold: await surface([0x7a5115, 0xd0992f, 0xffe09a], metal, { bumpScale: .25, metalness: 1 }),
    paper: await surface([0xa98552, 0xd9bd84, 0xf3e2b8], parchment, { bumpScale: .4, side: THREE.DoubleSide }),
    skin: await surface([0x0d1a16, 0x27483a, 0x6b8f62], skin, { bumpScale: 1.6, clearcoat: .85, clearcoatRoughness: .28 })
  };
}
