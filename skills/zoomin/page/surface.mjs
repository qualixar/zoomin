// surface.mjs: materials, studio light and the final picture (soft contact shadows, tone) for the browser viewer.
import * as T from 'three';
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** A material from the shared list, with slightly uneven roughness so metal does not look like plastic. */
export function skin(x, size, { ghost = false, turned = null } = {}) {
  const clear = ghost || x.glass > 0.3, m = new T.MeshPhysicalMaterial({ color: x.color, metalness: ghost ? 0 : x.metal, roughness: ghost ? 0.12 : x.rough, clearcoat: ghost ? 0 : x.coat, clearcoatRoughness: 0.08, transparent: clear, opacity: 1, depthWrite: !clear, side: T.FrontSide });
  if (x.soft && !ghost) { m.sheen = x.soft; m.sheenRoughness = 0.6; m.sheenColor = new T.Color(x.color).lerp(new T.Color('#ffb39a'), 0.4); }
  if (x.glow) { m.emissive = new T.Color(x.color); m.emissiveIntensity = x.glow; }
  const ring = turned && x.metal > 0.5 && !ghost ? 1 : 0, base = ghost ? 0.09 : clear ? 0.06 + (1 - x.glass) * 0.75 : 1; m.userData = { glow: x.glow, clear };
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrain = { value: ghost ? 0 : x.grain }; s.uniforms.uScale = { value: 60 / size }; s.uniforms.uBase = { value: base }; s.uniforms.uTurn = { value: ring }; s.uniforms.uAxis = { value: new T.Vector3(+(turned === 'x'), +(turned === 'y'), +(turned === 'z')) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vObj; uniform float uGrain,uScale,uBase,uTurn; uniform vec3 uAxis;\n${NOISE}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nvec3 sp = vObj*uScale; float along_ = dot(sp,uAxis), gr = (n3(sp*.6)*.45 + n3(sp*4.)*.3 + n3(sp*23.)*.25 - .5)*.6, rg = n3(vec3(length(sp-uAxis*along_)*9., along_*9., 1.)) - .5; gr = mix(gr, rg*1.5, uTurn*.8); roughnessFactor = clamp(roughnessFactor + gr*uGrain*.6, .03, 1.); diffuseColor.rgb *= 1. + gr*uGrain*.14;')
      .replace('#include <opaque_fragment>', clear ? 'float fr = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.6); diffuseColor.a = clamp(uBase + fr*(ghostK), 0., 1.);\n#include <opaque_fragment>'.replace('ghostK', ghost ? '.6' : '.62') : '#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => `skin${clear}${ghost}`; return m;
}
/** Soft panels in a dark room: what polished metal reflects. */
export function room(renderer, mood) {
  const s = new T.Scene(), geo = new T.BoxGeometry(1, 1, 1), panel = (p, size, power, tint = 0xffffff) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power) })); m.position.set(...p); m.scale.set(...size); s.add(m); };
  const shell = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(mood.room), side: T.BackSide })); shell.scale.setScalar(20); s.add(shell);
  panel([0, 0, 9.5], [9, 5, 0.1], 7 * mood.env); panel([-9.4, 1, 3], [0.1, 3, 10], 9 * mood.env, mood.warm); panel([9.4, -3, 3], [0.1, 2.4, 10], 8 * mood.env, mood.cool); panel([2, -9.4, 2], [5, 0.1, 7], 3.2 * mood.env); panel([-4, 9.4, 4], [2, 0.1, 8], 5 * mood.env);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}
const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** Draws the scene, works out where light cannot reach, and puts both on screen. */
export function picture(renderer, size) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.Scene(); flat.add(quad); quad.frustumCulled = false;
  const make = (w, h, o) => new T.WebGLRenderTarget(w, h, o), full = make(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.FloatType) }), half = [0, 1].map(() => make(2, 2, { minFilter: T.LinearFilter, magFilter: T.LinearFilter }));
  const ao = new T.ShaderMaterial({ depthTest: false, uniforms: { tD: { value: full.depthTexture }, inv: { value: new T.Matrix4() }, proj: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, R: { value: size * 0.055 } }, vertexShader: QUAD, fragmentShader: `varying vec2 vUv; uniform highp sampler2D tD; uniform mat4 inv,proj; uniform vec2 px; uniform float R;
    vec3 at(vec2 u){ vec4 p = inv*vec4(vec3(u, texture2D(tD,u).x)*2.-1., 1.); return p.xyz/p.w; }
    void main(){ vec2 uv = (floor(vUv/px)+.5)*px; /* the middle of one depth pixel, never the corner between four */ float d = texture2D(tD,uv).x; if(d > .99999){ gl_FragColor = vec4(1.); return; } vec3 p = at(uv), a = at(uv+vec2(px.x,0.))-p, b = p-at(uv-vec2(px.x,0.)), c = at(uv+vec2(0.,px.y))-p, e = p-at(uv-vec2(0.,px.y));
      vec3 n = normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(e.z)?c:e)); float r = R*proj[1][1]/max(-p.z,1e-4)*.5; r = min(r, .16); float s = 0., t = 6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
      for(int i=0;i<14;i++){ float k = (float(i)+.5)/14.; float g = t + k*6.2831*3.; vec2 o = vec2(cos(g)*proj[0][0]/proj[1][1], sin(g))*r*k; vec2 w = uv+o; if(w.x<0.||w.y<0.||w.x>1.||w.y>1.) continue; vec3 v = at(w)-p; float l = dot(v,v); s += max(0., dot(v,n)-.02*R-.0006*-p.z)/(l+R*R*.02)*step(l, R*R*1.6); }
      gl_FragColor = vec4(vec3(clamp(1. - s*R*.62/14.*2.6, 0., 1.)), 1.); }` });
  const blur = new T.ShaderMaterial({ depthTest: false, uniforms: { tA: { value: null }, tD: { value: full.depthTexture }, px: { value: new T.Vector2() }, near: { value: 1 }, far: { value: 10 } }, vertexShader: QUAD, fragmentShader: `varying vec2 vUv; uniform sampler2D tA; uniform highp sampler2D tD; uniform vec2 px; uniform float near,far; float z(vec2 u){ float d = texture2D(tD,u).x; return near*far/(far-d*(far-near)); }
    void main(){ float c = z(vUv), s = 0., w = 0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 u = vUv+vec2(x,y)*px; float k = 1./(1.+abs(z(u)-c)/c*160.); s += texture2D(tA,u).x*k; w += k; } gl_FragColor = vec4(vec3(s/w),1.); }` });
  const last = new T.ShaderMaterial({ depthTest: false, uniforms: { tC: { value: full.texture }, tA: { value: null }, k: { value: 1 }, vig: { value: 0.18 } }, vertexShader: QUAD, fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tA; uniform float k,vig; float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 c = texture2D(tC,vUv); float a = mix(1., texture2D(tA,vUv).x, k); c.rgb *= mix(vec3(a), vec3(1.), clamp(dot(c.rgb,vec3(.3))-1.,0.,1.)); c.rgb *= 1. - vig*dot(vUv-.5,vUv-.5)*1.6; gl_FragColor = vec4(c.rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (hash(gl_FragCoord.xy)-.5)/255.; }` });
  const pass = (mat, to) => { quad.material = mat; renderer.setRenderTarget(to); renderer.render(flat, cam); };
  return { full, resize(w, h) { full.setSize(w, h); const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); half.forEach((t) => t.setSize(a, b)); ao.uniforms.px.value.set(1 / w, 1 / h); blur.uniforms.px.value.set(1 / a, 1 / b); },
    draw(scene, camera, { shade = 1, vignette = 0.18 } = {}) { renderer.setRenderTarget(full); renderer.clear(); renderer.render(scene, camera);
      if (shade > 0) { ao.uniforms.inv.value.copy(camera.projectionMatrixInverse); ao.uniforms.proj.value.copy(camera.projectionMatrix); pass(ao, half[0]); blur.uniforms.tA.value = half[0].texture; blur.uniforms.near.value = camera.near; blur.uniforms.far.value = camera.far; pass(blur, half[1]); }
      last.uniforms.tA.value = half[1].texture; last.uniforms.k.value = shade; last.uniforms.vig.value = vignette; pass(last, null); } };
}
/** Burning gas inside a part's own shape. It starts at the part's origin. level: brightness 0..1.5, front: 0..1 how far it has spread. */
export function fireSkin({ lo, hi }) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, uniforms: { lo: { value: new T.Vector3(...lo) }, hi: { value: new T.Vector3(...hi) }, sc: { value: new T.Vector3(1, 1, 1) }, eye: { value: new T.Vector3() }, t: { value: 0 }, level: { value: 0 }, front: { value: 1 } }, vertexShader: 'uniform vec3 sc; varying vec3 p; void main(){ p = position*sc; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; uniform vec3 lo,hi,sc,eye; uniform float t,level,front; ${NOISE} float fb(vec3 q){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(q); q=q*2.03+7.1; a*=.5; } return s; }
    void main(){ vec3 e = eye*sc, d = normalize(p-e), A = lo*sc, B = hi*sc, a = (A-e)/d, b = (B-e)/d, m = min(a,b); float t0 = max(max(max(m.x,m.y),m.z),0.), t1 = length(p-e), st = max(t1-t0,0.)/22., R = max(hi.x,hi.y), reach = length(max(abs(A),abs(B))); vec3 c = vec3(0.);
      for(int i=0;i<22;i++){ vec3 q = e+d*(t0+(float(i)+.5)*st), u = q/R; float rim = 1.-smoothstep(.8,1.,length(q.xy)/R), n = fb(u*3.1+vec3(0.,0.,-t*1.7)+fb(u*2.+t)), x = clamp((front*1.25*reach-length(q))/R*2.6+(n-.5)*2.,0.,1.), k = pow(max(n-.34,0.)*2.6,1.6)*x*rim; c += mix(vec3(1.,.13,.015),vec3(1.,.74,.36),clamp(k*1.5,0.,1.))*k; }
      gl_FragColor = vec4(c*st/R*level*7.,1.); }` });
}
/** The outline round a shape, for the drawing view: its back faces, pushed out by a fixed number of pixels. */
export const outline = (colour) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { res: { value: new T.Vector2(1, 1) }, px: { value: 1.5 }, ink: { value: new T.Color(colour) } }, vertexShader: 'uniform vec2 res; uniform float px; void main(){ vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); vec2 n = (projectionMatrix*modelViewMatrix*vec4(normal,0.)).xy*res; float l = length(n); p.xy += (l > 0. ? n/l : vec2(0.))/res*2.*px*p.w; gl_Position = p; }', fragmentShader: 'uniform vec3 ink; void main(){ gl_FragColor = vec4(ink,1.);\n#include <colorspace_fragment>\n}' });
