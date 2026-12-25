// field.mjs: pictures made of light instead of parts. The machine gives one GLSL function: vec3 light(vec3 eye, vec3 dir).
import * as T from 'three';
const HELP = `float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float clouds(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 starlight(vec3 d){vec3 c=vec3(0.);for(int k=0;k<3;k++){vec3 q=d*(k==0?70.:k==1?130.:230.),i=floor(q),f=fract(q)-.5;float r=hash(i+float(k)*31.);if(r>.972){vec3 o=(vec3(hash(i+3.),hash(i+5.),hash(i+9.))-.5)*.5;c+=mix(vec3(1.,.82,.62),vec3(.7,.83,1.),hash(i+11.))*pow((r-.972)/.028,3.)*smoothstep(.2,0.,length(f-o))*2.;}}return c;}`;
const kind = (v) => (Array.isArray(v) ? ['', '', 'vec2', 'vec3', 'vec4'][v.length] : 'float'), wrapValue = (v) => (Array.isArray(v) ? new [0, 0, T.Vector2, T.Vector3, T.Vector4][v.length](...v) : v);
export function fieldLayer(field, renderer) {
  const first = field.uniforms?.(0, field.start ?? {}) ?? {}, u = { res: { value: new T.Vector2() }, eye: { value: new T.Vector3() }, right: { value: new T.Vector3() }, up: { value: new T.Vector3() }, ahead: { value: new T.Vector3() }, lens: { value: 1 }, input: { value: 0 }, time: { value: 0 } }; for (const [k, v] of Object.entries(first)) u[k] = { value: wrapValue(v) };
  const mat = new T.ShaderMaterial({ depthTest: false, uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: `uniform vec2 res; uniform vec3 eye,right,up,ahead; uniform float lens,input_,time;\n${Object.entries(first).map(([k, v]) => `uniform ${kind(v)} ${k};`).join('\n')}\n${HELP}\n${field.glsl}
    void main(){ vec3 c = vec3(0.); for(int i=0;i<${field.samples ?? 2};i++){ vec2 j = i==0?vec2(-.25,-.1):i==1?vec2(.25,.1):i==2?vec2(-.1,.25):vec2(.1,-.25); vec2 q = (gl_FragCoord.xy+j-.5*res)/res.y*2.; c += light(eye, normalize(ahead*lens + right*q.x + up*q.y)); } gl_FragColor = vec4(c/${field.samples ?? 2}., 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`.replaceAll('input_', 'input') });
  mat.fragmentShader = mat.fragmentShader.replace(/\binput\b/g, 'inputValue'); u.inputValue = u.input; delete u.input;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), s = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; s.add(quad);
  return { mat, resize(w, h) { u.res.value.set(w, h); }, pose(x, c, time) { u.inputValue.value = x; u.time.value = time; for (const [k, v] of Object.entries(field.uniforms?.(x, c) ?? {})) if (Array.isArray(v)) u[k].value.set(...v); else u[k].value = v; },
    draw(camera) { camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; u.eye.value.copy(camera.position); u.right.value.set(e[0], e[1], e[2]); u.up.value.set(e[4], e[5], e[6]); u.ahead.value.set(-e[8], -e[9], -e[10]); u.lens.value = 1 / Math.tan((camera.fov * Math.PI) / 360); renderer.setRenderTarget(null); renderer.render(s, cam); } };
}
