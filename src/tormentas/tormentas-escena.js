/*
 * NEXO · Escena de El Archivo de las Tormentas: una alta tormenta y, delante, una esfera con su gema.
 * La luz tormentosa se gasta: la esfera se va apagando y cada rayo la vuelve a cargar, como en Roshar.
 * Se dibuja con un sombreador a media resolución; sin WebGL se queda el fondo de lluvia del CSS.
 */
(() => {
  const { clamp } = window.NEXO_ESCENAS.tools;
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // R tamaño, T tiempo, F destello, X dónde cae el rayo, S su forma, C carga de la esfera, Q su radio, V si se ve, O su sitio, P puntero.
  const FRAG = `precision highp float;
uniform vec2 R;uniform float T,F,X,S,C,Q,V;uniform vec2 O,P;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  vec2 u=gl_FragCoord.xy/R.y;
  vec2 p=u*vec2(1.5,2.1)+vec2(T*.035,0.);
  vec2 q=vec2(fb(p+T*.03),fb(p+vec2(5.2,1.3)-T*.02));
  float n=fb(p+q*1.8+vec2(T*.06,0.));
  float up=smoothstep(.05,.95,u.y);
  vec3 c=mix(vec3(.022,.045,.085),vec3(.13,.23,.36),n*n*1.7)*mix(.32,1.1,up);
  c+=vec3(.05,.1,.15)*smoothstep(.5,.85,n)*up;
  // El rayo enciende las nubes por dentro.
  float d=abs(u.x-X);
  c+=vec3(.5,.74,.95)*F*(exp(-d*1.9)*pow(n,2.)*2.3+.04);
  float bx=X+(fb(vec2(u.y*2.6,S))-.5)*.62+(ns(vec2(u.y*21.,S*3.))-.5)*.045;
  float reach=smoothstep(.2,.3,u.y);
  c+=vec3(.78,.93,1.)*F*reach*(.0022/(abs(u.x-bx)+.0012)+.016/(abs(u.x-bx)+.06));
  float fx=bx+(.72-u.y)*.5+(ns(vec2(u.y*26.,S*7.))-.5)*.05;
  c+=vec3(.7,.9,1.)*F*step(u.y,.72)*smoothstep(.42,.5,u.y)*.0011/(abs(u.x-fx)+.0014);
  // Lluvia empujada por el viento, en dos planos.
  for(int i=0;i<2;i++){
    float z=float(i);
    vec2 r=vec2(u.x+u.y*(.34+z*.1),u.y)*vec2(70.+z*60.,2.1+z);
    float col=floor(r.x);
    r.y+=T*(4.6+z*2.)+h1(vec2(col,z))*9.;
    float k=step(.82,h1(vec2(col,floor(r.y)+z*31.)));
    c+=vec3(.55,.8,.95)*k*(1.-abs(fract(r.x)-.5)*2.)*smoothstep(0.,.5,fract(r.y))*smoothstep(1.,.6,fract(r.y))*(.07+F*.25);
  }
  // Esfera: vidrio, gema y luz tormentosa que sube como humo.
  vec2 o=(u-O)/Q;float r=length(o);
  vec3 light=vec3(.52,.85,1.);
  vec2 sm=vec2(o.x*1.5,o.y*.62-T*.32);
  float smoke=fb(sm+vec2(fb(sm*1.6+T*.1)*1.3,0.));
  float plume=smoothstep(.42,.85,smoke)*exp(-abs(o.x)*(1.5-clamp(o.y*.22,0.,.8)))*smoothstep(-.6,.8,o.y)*smoothstep(4.2,.8,o.y);
  c+=light*plume*C*1.15*V;
  c+=light*C*V*(.2/(r*r+.28)+.055/(r+.1))*smoothstep(5.,1.,r);
  if(r<1.){
    float z=sqrt(1.-r*r);
    vec2 g=o*(1.-.18*z)+(P-.5)*.1*z;
    vec3 gl=mix(vec3(.02,.06,.11),vec3(.1,.22,.33),pow(r,3.));
    // Gema tallada: la distancia a sus planos da las facetas.
    vec2 m=abs(g);
    float cut=max(m.x*.95+m.y*.58,m.y*.98),gem=cut-.5,table=cut-.27;
    float facet=step(0.,table)*(.5+.5*sin(floor(atan(g.y,g.x)*3./3.1416+.5)*1.9+T*.2));
    float swirl=fb(g*3.2+vec2(T*.16,-T*.24)+q);
    vec3 gemc=mix(vec3(.1,.38,.58),vec3(.82,.97,1.),clamp(swirl*1.5-.5+facet*.62+(1.-step(0.,table))*.12,0.,1.));
    gl=mix(gl,gemc*(.35+C*1.15),smoothstep(.012,-.012,gem));
    gl+=vec3(.9,1.,1.)*(.25+C)*(.006/(abs(gem)+.011)+.005/(abs(table)+.012));
    gl+=light*C*smoothstep(.35,.9,swirl)*.5*(1.-smoothstep(.5,1.,r));
    gl+=vec3(.75,.93,1.)*(pow(r,7.)*.55+F*pow(r,4.)*.6);
    gl+=vec3(1.)*smoothstep(.16,0.,length((o-vec2(-.5,.62))*vec2(.8,1.25)))*.8+vec3(.8,.95,1.)*smoothstep(.3,0.,length((o-vec2(.36,-.62))*vec2(1.,1.7)))*.25;
    c=mix(c,gl,smoothstep(1.,.975,r)*V);
  }
  c*=1.-.45*smoothstep(.45,1.25,length((u-vec2(R.x/R.y*.5,.5))*vec2(.75,1.)));
  gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+fract(T))-.5)*.012,1.);
}`;

  window.NEXO_ESCENAS.register('tor', ({ canvas }) => {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const shader = (type, text) => {
      const item = gl.createShader(type);
      gl.shaderSource(item, text);
      gl.compileShader(item);
      if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(item));
      return item;
    };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['R', 'T', 'F', 'X', 'S', 'C', 'Q', 'V', 'O', 'P'].map(name => [name, gl.getUniformLocation(program, name)]));
    let flash = 0;
    let charge = .3;
    let wait = 1.1;
    let where = 1;
    let seed = 1;
    let echo = 0;
    let seen = 1;
    let lost = false;
    canvas.addEventListener('webglcontextlost', () => { lost = true; });

    return {
      scale: () => (innerWidth < 960 ? .75 : .6),
      resize: () => gl.viewport(0, 0, canvas.width, canvas.height),
      draw(s) {
        if (lost) return;
        const front = s.mode === 'portada' || s.mode === 'campanas';
        const ratio = s.w / s.h;
        if (s.still) { flash = 0; charge = .8; } else {
          wait -= s.dt;
          if (wait < 0) {
            flash = front ? 1 : .22;
            echo = front ? .13 : 0;
            seed = Math.random() * 90;
            charge = 1;
            where = ratio * (s.small ? .3 + Math.random() * .6 : .48 + Math.random() * .46);
            wait = front ? 7 + Math.random() * 7 : 18 + Math.random() * 14;
          }
          if (echo > 0 && (echo -= s.dt) <= 0) flash = Math.max(flash, .75);
          flash *= Math.exp(-s.dt * 5.2);
          charge += (.48 - charge) * (1 - Math.exp(-s.dt * .16));
        }
        seen += ((front ? 1 : 0) - seen) * (s.still ? 1 : Math.min(1, s.dt * 4));
        gl.uniform2f(U.R, canvas.width, canvas.height);
        gl.uniform1f(U.T, s.t % 3600);
        // En pantallas estrechas el rayo cae detrás del texto: más suave para que se siga leyendo.
        gl.uniform1f(U.F, clamp(flash) * (s.small ? .4 : 1));
        gl.uniform1f(U.X, where);
        gl.uniform1f(U.S, seed);
        gl.uniform1f(U.C, charge);
        gl.uniform1f(U.V, seen);
        gl.uniform1f(U.Q, s.small ? s.band * .42 / s.h : .205);
        gl.uniform2f(U.O, ratio * (s.small ? .5 : .775), (s.small ? 1 - s.by / s.h : .56) + (s.still ? 0 : Math.sin(s.t * .7) * .008));
        gl.uniform2f(U.P, s.px / s.w, 1 - s.py / s.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  });
})();
