// A black hole that does not spin. Every pixel follows one ray of light backwards through curved space.
// Lengths are in units of the horizon radius. The bending of light: a = -3/2 h^2 x / r^5, with h = |x cross v| kept constant along the ray.
const DISK = { inner: 3, outer: 13 }, SHADOW = (3 * Math.sqrt(3)) / 2;   // stable orbits end at 3 horizon radii, and the shadow is 2.6 across its half-width
const glsl = `
// Colour of hot gas, from dull red to white.
vec3 heat(float t){ return vec3(1.,0.,0.)*smoothstep(0.,.35,t) + vec3(0.,1.,0.)*.72*pow(smoothstep(.12,1.25,t),1.5) + vec3(0.,0.,1.)*.62*pow(smoothstep(.3,1.45,t),1.7); }
// The flat disc of gas. Inner gas circles faster, and gas coming towards us looks brighter.
vec4 disc(vec3 p, vec3 v){
  float r = length(p.xy); if(r < ${DISK.inner.toFixed(1)} || r > ${DISK.outer.toFixed(1)}) return vec4(0.);
  float spin = sqrt(.5/(r*r*r)), angle = atan(p.y,p.x), gas = 0.;
  for(int k=0;k<2;k++){ float len = 9., t = mod(clock + float(k)*len*.5, len), part = 1.-abs(t/len*2.-1.), a = angle - spin*t*7.; gas += part*clouds(vec3(vec2(cos(a),sin(a))*r*.32, r*2.6+float(k)*9.)); }
  float edge = smoothstep(${DISK.inner.toFixed(1)},${(DISK.inner + 0.6).toFixed(1)},r)*(1.-smoothstep(7.,${DISK.outer.toFixed(1)},r)); gas = pow(clamp(gas*1.55-.12,0.,1.6),2.1);
  vec3 way = normalize(vec3(-p.y,p.x,0.)); float speed = sqrt(.5/(r-1.)), shift = sqrt(max(0.,1.-1.5/r))/(1.+speed*dot(way,normalize(v))*boost);
  vec3 c = heat(pow(3.2/r,.75)*shift*1.18)*pow(shift,3.)*pow(3.2/r,1.3)*(.35+2.6*gas)*2.6; return vec4(c*edge, clamp((.25+gas*1.2)*edge,0.,.93));
}
vec3 light(vec3 eye, vec3 dir){
  vec3 p = eye, v = dir, c = vec3(0.), h = cross(p,v); float h2 = dot(h,h)*bend, through = 1.; bool caught = false;
  for(int i=0;i<380;i++){
    float r = length(p); if(r < 1.004 && bend > .5){ caught = true; break; } if(r > 40. && dot(p,v) > 0.) break;
    float dt = clamp(.055*(r-.72),.012,1.2); vec3 a = -1.5*h2*p/pow(r,5.), vm = v+a*dt*.5, pm = p+v*dt*.5; float rm = length(pm); a = -1.5*h2*pm/pow(rm,5.); vec3 q = p+vm*dt, w = v+a*dt;
    if(p.z*q.z < 0.){ vec4 d = disc(mix(p,q,p.z/(p.z-q.z)),w); c += through*d.rgb; through *= 1.-d.a; if(through < .01) break; }
    p = q; v = w;
  }
  if(!caught) c += through*starlight(normalize(v))*.8; return c;
}`;

export default {
  title: 'Bent light', question: 'Why does a black hole look like it wears a halo?', mood: 'space', look: { at: { eye: [2.2, -21, 2.6], to: [0, 0, 0] }, fov: 42, accent: '#ff8a3d' },
  input: { name: 'Time', unit: ' s', range: [0, 36], seconds: 36, digits: 0 },
  controls: [{ id: 'bend', label: 'Gravity bends light', options: [{ label: 'Off', value: 0 }, { label: 'On', value: 1 }], value: 1 }, { id: 'boost', label: 'Gas coming towards us glows brighter', options: [{ label: 'Off', value: 0 }, { label: 'On', value: 1 }], value: 1 }],
  field: { size: 26, samples: 2, start: { bend: 1, boost: 1 }, glsl, uniforms: (u, c) => ({ bend: +c.bend, boost: +c.boost, clock: u }) },
  readouts: () => [{ label: 'Horizon', value: 1, unit: 'radius', digits: 0 }, { label: 'Dark shadow we see', value: SHADOW, unit: 'radii', digits: 2 }, { label: 'Gas can circle safely down to', value: DISK.inner, unit: 'radii', digits: 0 }],
  steps: [
    { at: 0, title: 'A flat disc of hot gas', text: 'The gas is a thin, flat ring, like the rings of Saturn. There is no halo in the model at all.' },
    { at: 9, title: 'Light takes a curved road', text: 'Light from the far side of the disc starts upwards, passes over the hole and is bent down to your eye. So you see the back of the disc standing above the hole.' },
    { at: 18, title: 'The dark middle is not the hole', text: 'It is a shadow, about 2.6 times wider than the hole itself. Light aimed inside it never gets out again.' },
    { at: 27, title: 'One side is brighter', text: 'The gas circles at up to half the speed of light. The side coming towards you looks brighter. Turn that off with the switch and compare.' },
  ],
  rules: { 'the shadow is 2.6 horizon radii': () => Math.abs(SHADOW - 2.598) < 1e-3 || String(SHADOW), 'gas at the inner edge moves at half the speed of light': () => Math.abs(Math.sqrt(0.5 / (DISK.inner - 1)) - 0.5) < 1e-9 || 'it does not' },
  facts: [
    { claim: 'The shadow of a black hole that does not spin has a radius of about 2.6 horizon radii.', source: 'https://en.wikipedia.org/wiki/Photon_sphere', name: 'Wikipedia, Photon sphere' },
    { claim: 'The last stable circle for gas is at 3 horizon radii.', source: 'https://en.wikipedia.org/wiki/Innermost_stable_circular_orbit', name: 'Wikipedia, Innermost stable circular orbit' },
    { claim: 'Gas at that circle moves at half the speed of light.', derived: 'speed = sqrt(0.5 / (r - 1)) for r = 3, seen by someone standing still there' },
  ],
  simplified: ['The hole does not spin. Real ones usually do.', 'The colours of the gas are chosen to be readable. Real gas this close is so hot that it shines mostly in X-rays.', 'The clouds in the gas are drawn, not computed.'],
  film: { seconds: 12, size: [1920, 1080], cycles: 1 / 3 },
};
