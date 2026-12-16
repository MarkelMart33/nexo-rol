import { THREE, clamp, glow, lathe, mesh, mix, step } from '../nexo/portada-materiales.js?v=1';

// Vampiro: un anj de hierro por el que baja la sangre y gotea.
function outline() {
  const half = [[.21, -1.36], [.115, .02], [.83, -.05], [.83, .40]];
  const shape = new THREE.Shape();
  shape.moveTo(...half[0]);
  half.slice(1).forEach(point => shape.lineTo(...point));
  shape.lineTo(.125, .30);
  shape.bezierCurveTo(.22, .52, .66, .70, .66, 1.02);
  shape.bezierCurveTo(.66, 1.32, .36, 1.5, 0, 1.5);
  shape.bezierCurveTo(-.36, 1.5, -.66, 1.32, -.66, 1.02);
  shape.bezierCurveTo(-.66, .70, -.22, .52, -.125, .30);
  [...half].reverse().forEach(([x, y]) => shape.lineTo(-x, y));
  const hole = new THREE.Path();
  hole.moveTo(0, .43);
  hole.bezierCurveTo(.1, .62, .40, .78, .40, 1.02);
  hole.bezierCurveTo(.40, 1.18, .2, 1.27, 0, 1.27);
  hole.bezierCurveTo(-.2, 1.27, -.40, 1.18, -.40, 1.02);
  hole.bezierCurveTo(-.40, .78, -.1, .62, 0, .43);
  shape.holes.push(hole);
  return shape;
}

// La sangre es parte del material: por encima de una altura con goterones, el hierro pasa a líquido.
const NOISE = `
varying vec3 vAt;uniform float level;
float h1(float n){return fract(sin(n*127.1)*43758.5);}
float n1(float x){float i=floor(x);float f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float n3(vec3 p){vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float blood(){float lane=vAt.x*9.+vAt.z*6.;float drip=pow(n1(lane),3.)*2.5+n1(lane*2.7+4.)*.16;
  return vAt.y+(n3(vAt*7.)-.5)*.1-level+drip;}
// La sangre tiene grosor: el borde del reguero se abomba y recoge la luz.
vec3 swell(vec3 at,vec3 n,float h){vec3 sx=dFdx(at),sy=dFdy(at);vec3 r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);float most=.7*abs(det);g*=min(1.,most/max(length(g),1e-9));return normalize(abs(det)*n-g);}`;

function bleedingIron(uniforms) {
  const iron = new THREE.MeshPhysicalMaterial({ color: 0x5d5457, metalness: 1, roughness: .42, clearcoat: .3, clearcoatRoughness: .4 });
  iron.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${NOISE}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat depth=blood();float wet=smoothstep(0.,max(.025,fwidth(depth)*1.5),depth);float pit=n3(vAt*34.)*.6+n3(vAt*90.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb*(.7+pit*.5),vec3(.17,.0008,.005),wet);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor+(pit-.5)*.3,.07,wet);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=swell(-vViewPosition,normal,(smoothstep(0.,.16,depth)*.05+n3(vAt*5.)*.04*wet)*length(vViewPosition)*.07);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.12,wet);');
  };
  return iron;
}

export default async function build() {
  const group = new THREE.Group();
  const geometry = new THREE.ExtrudeGeometry(outline(), { depth: .13, bevelEnabled: true, bevelThickness: .075, bevelSize: .06, bevelSegments: 5, curveSegments: 40 });
  geometry.translate(0, -.07, -.065);
  const uniforms = { level: { value: 2 } };
  const cross = mesh(group, geometry, bleedingIron(uniforms));
  const liquid = new THREE.MeshPhysicalMaterial({ color: 0x6d0009, roughness: .06, clearcoat: 1 });
  const bead = lathe([[0, -.062], [.03, -.056], [.052, -.032], [.058, 0], [.048, .03], [.028, .062], [.01, .1], [0, .125]], 24);
  const drops = [0, .37, .71].map(phase => ({ phase, node: mesh(group, bead, liquid) }));
  const back = glow(group, 0xb3122e, 4.2, 0);
  back.position.z = -1.4;

  return {
    group, size: .88,
    update(s) {
      cross.rotation.y = Math.sin(s.t * .45) * .22 + (1 - s.in) * -2.6 + s.out * 2.4 + s.px * .28 + s.hero * Math.sin(s.t * .3) * .3;
      cross.rotation.x = -s.py * .1;
      uniforms.level.value = mix(2.5, 1.02, step(.1, 1, s.in) * (1 - s.hero * .25)) - s.out * 1.6;
      const flow = step(.75, 1, s.in) * (1 - s.hero);
      for (const { phase, node } of drops) {
        // La gota se forma en la punta, se estira y cae.
        const p = s.still ? .3 : (s.t * .34 + phase) % 1;
        const fall = Math.max(0, p - .55) / .45;
        node.visible = flow > .02 && (!s.still || phase === 0);
        node.position.set((phase - .36) * .26, -1.47 - Math.min(p, .55) * .06 - fall * fall * 1.05, .02);
        node.scale.setScalar(Math.max(.001, flow * clamp(p / .5) * (1 - step(.8, 1, fall))));
        node.scale.y *= 1 + fall * .5;
      }
      back.material.opacity = .2 * s.in * (1 - s.out);
    }
  };
}
