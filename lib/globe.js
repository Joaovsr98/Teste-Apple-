// VN Motion — realistic Earth globe with animated routes (Three.js 0.169).
// Real NASA imagery (public domain, see textures/CREDITS.md): day colour, ocean mask for the sun's
// reflection and city lights on the night side. Clouds are procedural, the atmosphere is a fresnel
// halo, routes are great-circle arcs that draw in and carry a travelling light. The camera flies
// from a wide view of the Atlantic to the focus region as progress goes from 0 to 1.
import * as THREE from 'three';

export const DEG = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Latitude/longitude in degrees to a point on a sphere (y up, longitude 0 facing +z). */
export function latLonToVector(lat, lon, radius = 1) {
  const phi = lat * DEG, lam = lon * DEG;
  return [radius * Math.cos(phi) * Math.sin(lam), radius * Math.sin(phi), radius * Math.cos(phi) * Math.cos(lam)];
}

/** Points along the great circle between two lat/lon pairs, lifted into an arc above the surface. */
export function greatCircle(a, b, segments = 48, lift = .06) {
  const p = latLonToVector(a.lat, a.lon), q = latLonToVector(b.lat, b.lon);
  const dot = clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1), omega = Math.acos(dot), out = [];
  const height = lift * (.35 + omega / 1.2);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, s = Math.sin(omega) || 1;
    const k1 = omega ? Math.sin((1 - t) * omega) / s : 1 - t, k2 = omega ? Math.sin(t * omega) / s : t;
    const r = 1.004 + height * Math.sin(Math.PI * t);
    out.push([(p[0] * k1 + q[0] * k2) * r, (p[1] * k1 + q[1] * k2) * r, (p[2] * k1 + q[2] * k2) * r]);
  }
  return out;
}

/** Joined great-circle arcs through a list of points (e.g. Santiago → Buenos Aires → São Paulo). */
export function vehiclePath(points, ids, segments = 48, lift = .07) {
  const byId = Object.fromEntries(points.map(p => [p.id, p])), out = [];
  for (let i = 0; i < ids.length - 1; i++) {
    const a = byId[ids[i]], b = byId[ids[i + 1]];
    if (!a || !b) return [];
    const arc = greatCircle(a, b, segments, lift);
    out.push(...(i ? arc.slice(1) : arc));
  }
  return out;
}

/** Camera position (on an orbit) and look-at target for a given progress, focus and idle time. */
export function orbitPose(progress, focus = {lat: -30, lon: -60}, {time = 0, portrait = false, end = 2.32} = {}) {
  const e = smooth(0, 1, clamp(progress));
  const lat = 8 + (focus.lat + 9 - 8) * e + Math.sin(time * .07) * 1.2;
  const lon = -32 + (focus.lon + 5 + 32) * e + Math.sin(time * .05) * 2.5;
  const close = clamp(end, 1.6, 4);
  const dist = (4.6 - (4.6 - close) * e) * (portrait ? 1.28 : 1);
  // The closer the final shot, the more the look-at point moves onto the focus region.
  const target = latLonToVector(focus.lat, focus.lon, (.42 + (2.32 - close) * .55) * e);
  return {position: latLonToVector(lat, lon, dist), target};
}

/** Section scroll progress: 0 when the section top reaches the bottom of the viewport, 1 when it has risen 85% of it. */
export function sectionProgress(top, viewportHeight) {
  if (!(viewportHeight > 0)) return 0;
  return clamp((viewportHeight - top) / (viewportHeight * .85));
}

export function globeOptions(input = {}, {mobile = false} = {}) {
  const kinds = {matriz: '#ff5a4f', apoio: '#7cc4ff', atendido: '#c9d6e8', ...(input.colors || {})};
  const points = (input.points || []).filter(p => p && p.id && Number.isFinite(p.lat) && Number.isFinite(p.lon));
  const ids = new Set(points.map(p => p.id));
  return {
    points,
    routes: (input.routes || []).filter(r => r && ids.has(r.from) && ids.has(r.to)),
    focus: input.focus || {lat: -30, lon: -60},
    endDistance: clamp(Number(input.endDistance ?? 2.32), 1.6, 4),
    colors: kinds,
    routeColor: input.routeColor || '#8fd0ff',
    vehicles: (input.vehicles || []).filter(v => v && Array.isArray(v.path) && v.path.length > 1 && v.path.every(id => ids.has(id))).map(v => ({path: v.path, duration: Math.max(4, Number(v.duration) || 12)})),
    textures: input.textures || {},
    segments: mobile ? [64, 48] : [128, 96],
    pixels: mobile ? 900000 : 1800000,
    frameMs: mobile ? 32 : 16,
    clouds: input.clouds !== false
  };
}

const earthVertex = `varying vec2 vUv;varying vec3 vN;varying vec3 vW;
void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const earthFragment = `uniform sampler2D dayMap,nightMap,waterMap;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float ndl=dot(n,sunDir);float dayF=smoothstep(-.15,.25,ndl);
vec3 day=texture2D(dayMap,vUv).rgb;float water=texture2D(waterMap,vUv).r;vec3 night=texture2D(nightMap,vUv).rgb;
vec3 col=day*(.06+1.1*max(ndl,0.))*mix(.3,1.,dayF);
col+=night*vec3(1.,.78,.5)*1.4*(1.-dayF);
vec3 h=normalize(sunDir+v);float nh=max(dot(n,h),0.);float sp=pow(nh,260.)*.38+pow(nh,30.)*.035;col+=vec3(1.,.93,.82)*sp*smoothstep(.5,.9,water)*dayF;
float fr=pow(1.-max(dot(n,v),0.),3.);col+=vec3(.32,.58,1.)*fr*(.12+.6*dayF);
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const cloudVertex = `varying vec3 vP;varying vec3 vN;varying vec3 vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const cloudFragment = `uniform float time;uniform vec3 sunDir;varying vec3 vP;varying vec3 vN;varying vec3 vW;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p=p*2.07+vec3(1.7,9.2,3.1);a*=.5;}return v;}
void main(){float c=cos(time*.006),s=sin(time*.006);vec3 p=normalize(vP);p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);
vec3 q=p*vec3(4.6,7.,4.6)+vec3(time*.004,0.,0.);float warp=fbm(q*.7);float k=fbm(q+warp*1.8)*(1.-abs(p.y)*.25)+.1*fbm(p*14.);
float cover=smoothstep(.55,.8,k)*.9;vec3 n=normalize(vN);float ndl=dot(n,sunDir);float lit=smoothstep(-.2,.3,ndl);
vec3 v=normalize(cameraPosition-vW);float edge=smoothstep(0.,.35,dot(n,v));
gl_FragColor=vec4(vec3(1.)*(.1+.9*max(ndl,0.)),cover*.72*(.2+.8*lit)*edge);
#include <colorspace_fragment>
}`;
const haloVertex = `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const haloFragment = `uniform vec3 sunDir;varying vec3 vN;varying vec3 vW;void main(){vec3 v=normalize(cameraPosition-vW);float x=-dot(normalize(vN),v);float k=pow(clamp(x/.46,0.,1.),2.6)*.75;
float lit=.35+.65*smoothstep(-.4,.5,dot(normalize(vN),sunDir));gl_FragColor=vec4(vec3(.36,.62,1.)*k*1.6*lit,k*lit);}`;
const routeVertex = 'varying float vA;void main(){vA=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const routeFragment = `uniform vec3 color;uniform float draw,time,flow,uOn,speed;varying float vA;
void main(){if(vA>draw)discard;float tail=smoothstep(draw-.06,draw,vA)*step(draw,.999);float d=fract(vA-time*speed);
float pulse=flow*(exp(-d*28.)+exp(-fract(vA-time*speed+.5)*28.));
gl_FragColor=vec4(color*(.8+2.2*pulse+tail),(.42+pulse*.8)*uOn);}`;

/** Low-level renderer. Call load() before draw(). Throws if WebGL is unavailable. */
export function createGlobe(canvas, input = {}) {
  const mobile = (canvas.clientWidth || 1000) < 700;
  const cfg = globeOptions(input, {mobile});
  const renderer = new THREE.WebGLRenderer({canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance'});
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .05, 50);
  const disposables = new Set(), track = x => { disposables.add(x); return x; };
  const sunDir = new THREE.Vector3(-.35, .45, .82).normalize();
  const markers = new Map(), routes = [], vehicles = [];
  let active = null, progress = 0, loaded = false, disposed = false;

  const earthMat = track(new THREE.ShaderMaterial({uniforms: {dayMap: {value: null}, nightMap: {value: null}, waterMap: {value: null}, sunDir: {value: sunDir}}, vertexShader: earthVertex, fragmentShader: earthFragment}));
  const earth = new THREE.Mesh(track(new THREE.SphereGeometry(1, ...cfg.segments)), earthMat);
  scene.add(earth);
  // Longitude 0 of an equirectangular texture sits at u = .5; rotate so lat/lon helpers match the map.
  earth.rotation.y = -Math.PI / 2;
  let cloudMat = null;
  if (cfg.clouds) {
    cloudMat = track(new THREE.ShaderMaterial({uniforms: {time: {value: 0}, sunDir: {value: sunDir}}, vertexShader: cloudVertex, fragmentShader: cloudFragment, transparent: true, depthWrite: false}));
    scene.add(new THREE.Mesh(track(new THREE.SphereGeometry(1.012, ...cfg.segments.map(s => s / 2))), cloudMat));
  }
  const halo = new THREE.Mesh(track(new THREE.SphereGeometry(1.11, 64, 48)), track(new THREE.ShaderMaterial({uniforms: {sunDir: {value: sunDir}}, vertexShader: haloVertex, fragmentShader: haloFragment, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})));
  scene.add(halo);

  // Markers: a soft glow plus a pulsing ring lying on the surface.
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return track(new THREE.CanvasTexture(c)); })();
  const ringGeo = track(new THREE.RingGeometry(.72, 1, 48));
  for (const p of cfg.points) {
    const color = new THREE.Color(cfg.colors[p.kind] || cfg.colors.atendido), pos = new THREE.Vector3(...latLonToVector(p.lat, p.lon, 1.006));
    const glow = new THREE.Sprite(track(new THREE.SpriteMaterial({map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})));
    const base = p.kind === 'matriz' ? .056 : p.kind === 'apoio' ? .048 : .036;
    glow.position.copy(pos); glow.scale.setScalar(base); scene.add(glow);
    const ring = new THREE.Mesh(ringGeo, track(new THREE.MeshBasicMaterial({color, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending})));
    ring.position.copy(pos); ring.lookAt(pos.clone().multiplyScalar(2)); scene.add(ring);
    markers.set(p.id, {glow, ring, base, pos, phase: markers.size * .9});
  }
  // Routes: great-circle tubes with a draw-in mask and a travelling light on the main lines.
  const byId = Object.fromEntries(cfg.points.map(p => [p.id, p]));
  cfg.routes.forEach((r, i) => {
    const pts = greatCircle(byId[r.from], byId[r.to], 64, r.kind === 'main' ? .07 : .045).map(v => new THREE.Vector3(...v));
    const geo = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, r.kind === 'main' ? .0042 : .0028, 6, false));
    const mat = track(new THREE.ShaderMaterial({uniforms: {color: {value: new THREE.Color(cfg.routeColor)}, draw: {value: 0}, time: {value: 0}, flow: {value: r.flow ? 1 : 0}, uOn: {value: 1}, speed: {value: .18 + (i % 3) * .03}}, vertexShader: routeVertex, fragmentShader: routeFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
    scene.add(new THREE.Mesh(geo, mat)); routes.push({route: r, mat, delay: i * .06});
  });

  // Vehicles: small trucks seen from above that drive along the routes and turn with the road.
  if (cfg.vehicles.length) {
    const truckTex = (() => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
      g.shadowColor = 'rgba(120,200,255,.9)'; g.shadowBlur = 10;
      g.fillStyle = '#eaf2ff'; g.beginPath(); g.roundRect ? g.roundRect(14, 20, 70, 24, 4) : g.rect(14, 20, 70, 24); g.fill();
      g.fillStyle = '#2f6fd6'; g.beginPath(); g.roundRect ? g.roundRect(88, 21, 24, 22, 5) : g.rect(88, 21, 24, 22); g.fill();
      g.shadowBlur = 0; g.fillStyle = '#9cc8ff'; g.fillRect(105, 24, 5, 16);
      g.fillStyle = '#fff7c2'; g.fillRect(111, 23, 3, 4); g.fillRect(111, 37, 3, 4);
      g.fillStyle = 'rgba(20,40,80,.35)'; for (let x = 24; x < 84; x += 12) g.fillRect(x, 20, 2, 24);
      return track(new THREE.CanvasTexture(c));
    })();
    cfg.vehicles.forEach((v, i) => {
      const pts = vehiclePath(cfg.points, v.path, 64, .07).map(p => new THREE.Vector3(...p).multiplyScalar(1.004));
      const curve = new THREE.CatmullRomCurve3(pts);
      const sprite = new THREE.Sprite(track(new THREE.SpriteMaterial({map: truckTex, transparent: true, depthWrite: false})));
      sprite.scale.set(.062, .031, 1); scene.add(sprite);
      vehicles.push({sprite, curve, path: v.path, duration: v.duration, offset: (i * .37) % 1});
    });
  }

  function textureLoad(url, srgb) {
    return new Promise((resolve, reject) => new THREE.TextureLoader().load(url, t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); resolve(track(t)); }, undefined, () => reject(Error('Texture failed: ' + url))));
  }
  const tex = cfg.textures;
  return {
    get loaded() { return loaded; },
    async load() {
      const [day, night, water] = await Promise.all([textureLoad(mobile ? tex.dayMobile || tex.day : tex.day, true), textureLoad(mobile ? tex.nightMobile || tex.night : tex.night, true), textureLoad(tex.water, false)]);
      if (disposed) return;
      earthMat.uniforms.dayMap.value = day; earthMat.uniforms.nightMap.value = night; earthMat.uniforms.waterMap.value = water; loaded = true;
    },
    setProgress(v) { progress = clamp(v); },
    setActive(id) { active = markers.has(id) ? id : null; },
    /** Screen position (CSS pixels) of a point, or null when it is behind the globe. */
    project(id) {
      const m = markers.get(id); if (!m) return null;
      const v = m.pos.clone(), facing = v.clone().normalize().dot(camera.position.clone().sub(v).normalize()) > .05;
      v.project(camera); return facing ? {x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight} : null;
    },
    draw(time) {
      if (disposed || !loaded || renderer.getContext().isContextLost()) return false;
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false;
      const ratio = Math.max(.6, Math.min(devicePixelRatio || 1, 2, Math.sqrt(cfg.pixels / (cw * ch))));
      const w = Math.round(cw * ratio), h = Math.round(ch * ratio);
      if (canvas.width !== w || canvas.height !== h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = cw / ch; camera.updateProjectionMatrix(); }
      const pose = orbitPose(progress, cfg.focus, {time, portrait: cw / ch < .85, end: cfg.endDistance});
      camera.position.set(...pose.position); camera.lookAt(...pose.target);
      if (cloudMat) cloudMat.uniforms.time.value = time;
      for (const [id, m] of markers) {
        const on = !active || active === id, beat = (time * .8 + m.phase) % 1.6 / 1.6;
        m.glow.scale.setScalar(m.base * (active === id ? 1.7 : 1) * (.92 + .08 * Math.sin(time * 3 + m.phase)));
        m.glow.material.opacity = (on ? 1 : .35) * smooth(.1, .45, progress);
        m.ring.scale.setScalar(m.base * (.35 + .95 * beat)); m.ring.material.opacity = (1 - beat) * .55 * (on ? 1 : .3) * smooth(.1, .45, progress);
      }
      for (const r of routes) {
        r.mat.uniforms.time.value = time;
        r.mat.uniforms.draw.value = smooth(.35 + r.delay, .85 + r.delay, progress);
        r.mat.uniforms.uOn.value = !active || r.route.from === active || r.route.to === active ? 1 : .25;
      }
      const a = new THREE.Vector3(), b = new THREE.Vector3(), toCam = new THREE.Vector3();
      for (const v of vehicles) {
        const t = (time / v.duration + v.offset) % 1;
        v.curve.getPointAt(t, a); v.curve.getPointAt(Math.min(1, t + .004), b);
        v.sprite.position.copy(a);
        toCam.copy(camera.position).sub(a).normalize();
        const facing = a.clone().normalize().dot(toCam) > .08;
        const pa = a.clone().project(camera), pb = b.clone().project(camera);
        v.sprite.material.rotation = Math.atan2((pb.y - pa.y) * ch, (pb.x - pa.x) * cw);
        const edge = Math.min(1, t / .04, (1 - t) / .04);
        const on = !active || v.path.includes(active);
        v.sprite.material.opacity = facing ? smooth(.8, 1, progress) * edge * (on ? 1 : .3) : 0;
      }
      renderer.render(scene, camera); return true;
    },
    dispose() { if (disposed) return; disposed = true; for (const d of disposables) d.dispose(); renderer.dispose(); }
  };
}

/**
 * Lifecycle adapter: loads textures, follows the scroll position of `section` (or manual
 * setProgress), animates only while visible, stops for reduced motion and signals failures with a
 * "motion-fallback" event on the canvas so the page can keep its static map.
 */
export function mountGlobe(canvas, input = {}) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const section = input.section || null;
  let core = null, raf = 0, last = 0, time = 0, visible = false, paused = false, dead = false, manual = !section;
  const fail = () => { core?.dispose(); core = null; canvas.dataset.ready = 'false'; canvas.dispatchEvent(new Event('motion-fallback')); };
  const active = () => core?.loaded && !dead && !paused && visible && !document.hidden && !mq.matches;
  const syncScroll = () => { if (!manual && section && core) { const r = section.getBoundingClientRect(); core.setProgress(sectionProgress(r.top, innerHeight)); } };
  function frame(now) {
    raf = 0; if (!active()) { last = 0; return; }
    const ms = core && (canvas.clientWidth < 700 ? 32 : 16);
    if (!last || now - last >= ms) { time += last ? Math.min(.1, (now - last) / 1000) : 0; last = now; syncScroll(); try { if (core.draw(time)) { canvas.dataset.ready = 'true'; canvas.dispatchEvent(new Event('motion-ready')); } } catch { fail(); return; } }
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && active()) raf = requestAnimationFrame(frame); };
  const sleep = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  if (mq.matches) { canvas.dataset.ready = 'false'; } else {
    try { core = createGlobe(canvas, input); core.load().then(wake, fail); } catch { fail(); }
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? wake() : sleep(); }, {rootMargin: '120px'});
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? sleep() : wake());
  const onPreference = () => { if (mq.matches) { sleep(); canvas.dataset.ready = 'false'; } else wake(); };
  const onLost = e => { e.preventDefault(); sleep(); fail(); };
  document.addEventListener('visibilitychange', onVisibility); mq.addEventListener('change', onPreference); canvas.addEventListener('webglcontextlost', onLost);
  return {
    setProgress(v) { manual = true; core?.setProgress(v); wake(); },
    setActive(id) { core?.setActive(id); wake(); },
    project(id) { return core?.project(id) ?? null; },
    setPaused(v) { paused = !!v; paused ? sleep() : wake(); },
    dispose() { dead = true; sleep(); io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); mq.removeEventListener('change', onPreference); canvas.removeEventListener('webglcontextlost', onLost); core?.dispose(); core = null; }
  };
}
