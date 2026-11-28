// VN Motion — photographic atmosphere, WebGL 1, no dependencies.
// A transparent canvas laid over a real photograph adds weather that the camera could have filmed:
// snow falling in depth layers with wind and lens blur, low fog drifting through the valley,
// or sunlit dust motes with a warm haze. The photograph itself is never redrawn.

export const ATMOSPHERE_PRESETS = Object.freeze(['snow', 'dust']);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));

const PRESETS = {
  snow: {snow: 1, fog: .7, dust: 0, wind: .35, fogColor: [.86, .9, .95], fogHeight: .62},
  dust: {snow: 0, fog: .35, dust: 1, wind: .12, fogColor: [1, .86, .66], fogHeight: .5}
};

/** Normalised options. Layers and pixel budget drop on small screens to keep phones cool. */
export function atmosphereOptions(input = {}, {mobile = false} = {}) {
  const preset = ATMOSPHERE_PRESETS.includes(input.preset) ? input.preset : 'snow';
  const base = PRESETS[preset], k = clamp(Number(input.intensity ?? 1), 0, 2);
  return {
    preset,
    snow: clamp(Number(input.snow ?? base.snow) * k, 0, 2),
    fog: clamp(Number(input.fog ?? base.fog) * k, 0, 2),
    dust: clamp(Number(input.dust ?? base.dust) * k, 0, 2),
    wind: clamp(Number(input.wind ?? base.wind), -1, 1),
    fogColor: base.fogColor, fogHeight: base.fogHeight,
    layers: mobile ? 4 : 6,
    pixels: mobile ? 600000 : 1400000,
    frameMs: mobile ? 32 : 16
  };
}

/** Device pixel ratio that keeps the overlay under its pixel budget. */
export function overlayRatio(cw, ch, dpr, pixels) {
  if (!(cw > 0 && ch > 0)) return 1;
  return Math.max(.5, Math.min(dpr || 1, 1.5, Math.sqrt(pixels / (cw * ch))));
}

export const vertexSource = 'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';

export const fragmentSource = `precision highp float;
varying vec2 uv;
uniform vec2 res;uniform float time,snow,fog,dust,wind,layers,fogHeight;uniform vec3 fogColor;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
void main(){
 float aspect=res.x/res.y;vec2 p=vec2(uv.x*aspect,uv.y);
 float aSnow=0.,aFog=0.,aDust=0.;vec3 dustCol=vec3(1.,.9,.72);
 // Snow: depth layers. Near flakes are large, fast and out of focus; far flakes are small and sharp.
 if(snow>0.){for(int i=0;i<6;i++){float fi=float(i);if(fi>=layers)break;float d=fi/5.;
  float scale=mix(5.,26.,d),speed=mix(.28,.07,d);
  vec2 q=p*scale+vec2(time*wind*(1.4-d)*scale*.35,time*speed*scale);
  vec2 id=floor(q),f=fract(q)-.5;float r=hash(id+fi*7.3);
  if(r>mix(.32,.1,d))continue;
  vec2 c=vec2(hash(id+3.1)-.5,hash(id+5.7)-.5)*.3;c.x+=sin(time*(.6+r)+r*30.)*.08;
  float size=mix(.2,.07,d)*(.5+.5*hash(id+9.9)),blur=mix(.95,.35,d);
  float flake=1.-smoothstep(size*(1.-blur),size,length(f-c));
  aSnow=max(aSnow,flake*mix(.75,.38,d));}
  aSnow*=min(snow,1.);}
 // Fog: slow, low-frequency banks drifting across the lower part of the frame.
 if(fog>0.){vec2 fq=vec2(p.x*1.6+time*.018*(1.+wind),p.y*3.2-time*.004);
  float f=fbm(fq)*.65+fbm(fq*2.3+vec2(time*.03,0.))*.35;
  float band=smoothstep(fogHeight+.3,fogHeight-.25,uv.y)*smoothstep(-.1,.25,uv.y);
  aFog=clamp((f-.38)*1.6,0.,1.)*band*.42*min(fog,1.5);}
 // Dust: sparse motes catching the sun, drifting up and sideways, plus a warm veil near the light.
 if(dust>0.){for(int i=0;i<3;i++){float fi=float(i);vec2 q=p*mix(9.,22.,fi/2.)+vec2(time*(.05+wind*.3),-time*(.03+fi*.01))*mix(9.,22.,fi/2.);
  vec2 id=floor(q),f=fract(q)-.5;float r=hash(id+fi*3.7);if(r>.26)continue;
  vec2 c=vec2(hash(id+1.3),hash(id+2.9))-.5;c+=vec2(sin(time*.7+r*20.),cos(time*.5+r*13.))*.08;
  float tw=.55+.45*sin(time*(1.5+r*3.)+r*40.);
  aDust=max(aDust,(1.-smoothstep(.02,.085+fi*.025,length(f-c*.5)))*tw*mix(1.,.6,fi/2.));}
  float veil=smoothstep(.2,1.,uv.y)*smoothstep(.0,.8,uv.x)*.22;aDust=max(aDust*min(dust,1.),veil*dust);}
 vec3 col=vec3(.97,.98,1.)*aSnow+fogColor*aFog*(1.-aSnow)+dustCol*aDust*(1.-aSnow)*(1.-aFog);
 float alpha=1.-(1.-aSnow)*(1.-aFog)*(1.-aDust);
 gl_FragColor=vec4(col,alpha);
}`;

/** Low-level renderer: draw(time) paints one frame. Throws if WebGL is unavailable. */
export function createAtmosphere(canvas, input = {}) {
  const mobile = (canvas.clientWidth || 1000) < 700;
  let config = atmosphereOptions(input, {mobile});
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power'});
  if (!gl) throw Error('WebGL unavailable');
  const res = {shaders: [], program: null, buffer: null};
  let disposed = false;
  function dispose() {
    if (disposed) return; disposed = true;
    for (const s of res.shaders) gl.deleteShader(s);
    if (res.program) gl.deleteProgram(res.program);
    if (res.buffer) gl.deleteBuffer(res.buffer);
  }
  try {
    const shader = (type, src) => { const s = gl.createShader(type); res.shaders.push(s); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const program = gl.createProgram(); res.program = program;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer(); res.buffer = buffer; gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['res', 'time', 'snow', 'fog', 'dust', 'wind', 'layers', 'fogHeight', 'fogColor'].map(k => [k, gl.getUniformLocation(program, k)]));
    return {
      get config() { return config; },
      configure(patch) { config = atmosphereOptions({...config, ...patch}, {mobile}); },
      draw(time) {
        if (disposed || gl.isContextLost()) return false;
        const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false;
        const r = overlayRatio(cw, ch, devicePixelRatio, config.pixels), w = Math.round(cw * r), h = Math.round(ch * r);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(u.res, w, h); gl.uniform1f(u.time, time);
        for (const k of ['snow', 'fog', 'dust', 'wind', 'layers', 'fogHeight']) gl.uniform1f(u[k], config[k]);
        gl.uniform3fv(u.fogColor, config.fogColor);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return true;
      },
      dispose
    };
  } catch (error) { dispose(); throw error; }
}

/**
 * Lifecycle adapter: animates on its own clock, pauses off screen and in hidden tabs, stops for
 * reduced motion, and dispatches "motion-fallback" on the canvas if WebGL is lost or unavailable.
 */
export function mountAtmosphere(canvas, input = {}) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  let core = null, raf = 0, last = 0, time = 0, visible = false, paused = false, dead = false;
  const fail = () => { core?.dispose(); core = null; canvas.dataset.ready = 'false'; canvas.dispatchEvent(new Event('motion-fallback')); };
  try { core = createAtmosphere(canvas, input); } catch { fail(); }
  const active = () => core && !dead && !paused && visible && !document.hidden && !mq.matches;
  function frame(now) {
    raf = 0; if (!active()) { last = 0; return; }
    const cfg = core.config;
    if (!last || now - last >= cfg.frameMs) { time += last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (core.draw(time)) canvas.dataset.ready = 'true'; }
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && active()) raf = requestAnimationFrame(frame); };
  const sleep = () => { cancelAnimationFrame(raf); raf = 0; last = 0; if (mq.matches && core) { canvas.dataset.ready = 'false'; } };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? wake() : sleep(); });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? sleep() : wake());
  const onPreference = () => { sleep(); wake(); };
  const onLost = e => { e.preventDefault(); sleep(); fail(); };
  document.addEventListener('visibilitychange', onVisibility); mq.addEventListener('change', onPreference);
  canvas.addEventListener('webglcontextlost', onLost);
  return {
    configure(patch) { core?.configure(patch); wake(); },
    setPaused(v) { paused = !!v; paused ? sleep() : wake(); },
    dispose() { dead = true; sleep(); io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); mq.removeEventListener('change', onPreference); canvas.removeEventListener('webglcontextlost', onLost); core?.dispose(); core = null; }
  };
}
