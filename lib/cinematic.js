// VN Motion cinematic core v1.0 — original geometry; no external libraries.
const TAU=2*Math.PI;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const CINEMATIC_PRESETS=Object.freeze(["kart","truck","globe"]);
const palettes={kart:{body:[.85,.025,.035],accent:[.04,.24,.95]},truck:{body:[.12,.27,.44],accent:[.91,.52,.12]},globe:{body:[.07,.25,.39],accent:[.98,.62,.19]}};
export function options(input={}){const n=(x,d)=>Number.isFinite(Number(x))?Number(x):d;return {preset:CINEMATIC_PRESETS.includes(input.preset)?input.preset:"truck",speed:clamp(n(input.speed,1),0,2),intensity:clamp(n(input.intensity,1),.25,2),color:/^#[0-9a-f]{6}$/i.test(input.color||"")?input.color:null,autoplay:input.autoplay!==false}}
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
function tri(o,a,b,c,col){const n=unit(cross(sub(b,a),sub(c,a))),shade=.52+.48*Math.abs(dot(n,unit([-.6,1,.35])));for(const v of [a,b,c])o.push(...v,...mul(col,shade))}
function quad(o,a,b,c,d,col){tri(o,a,b,c,col);tri(o,a,c,d,col)}
function box(o,p,s,c,tr=v=>v){const v=(x,y,z)=>tr(add(p,[x*s[0]/2,y*s[1]/2,z*s[2]/2]));const a=v(-1,-1,-1),b=v(1,-1,-1),d=v(-1,-1,1),e=v(-1,1,-1),f=v(1,1,-1),g=v(1,1,1),h=v(-1,1,1),k=v(1,-1,1);quad(o,a,b,f,e,c);quad(o,b,k,g,f,c);quad(o,k,d,h,g,c);quad(o,d,a,e,h,c);quad(o,e,f,g,h,c);quad(o,a,d,k,b,c)}
const white=[.87,.89,.9],dark=[.035,.04,.05],metal=[.24,.29,.33];
export function path(t,kind="truck"){return kind==="kart"?[Math.sin(t)*29+Math.sin(t*2)*5,0,Math.cos(t)*42+Math.sin(t*3)*3]:[Math.sin(t*.085)*13,Math.sin(t*.035)*1.6,t*2.3]}
function basis(t,kind){const f=unit(sub(path(t+.01,kind),path(t-.01,kind))),s=unit(cross([0,1,0],f)),up=unit(cross(f,s));return {f,s,up}}
function road(t,x,y,kind){const {s,up}=basis(t,kind);return add(add(path(t,kind),mul(s,x)),mul(up,y))}
function wheel(o,c,r,w,tr){for(let j=0;j<16;j++){const a=j/16*TAU,b=(j+1)/16*TAU,p=(v,x)=>tr(add(c,[x,r*Math.cos(v),r*Math.sin(v)]));quad(o,p(a,-w/2),p(b,-w/2),p(b,w/2),p(a,w/2),dark);for(const x of [-w/2,w/2]){tri(o,tr(add(c,[x,0,0])),p(a,x),p(b,x),metal);const hub=(v)=>tr(add(c,[x*1.02,r*.48*Math.cos(v),r*.48*Math.sin(v)]));tri(o,tr(add(c,[x*1.02,0,0])),hub(a),hub(b),[.52,.56,.59])}}}
function vehicle(o,t,lane,kind,col){const {s,f,up}=basis(t,kind),base=road(t,lane,.07,kind),tr=v=>add(add(add(base,mul(s,v[0])),mul(up,v[1])),mul(f,v[2]));const b=(p,z,c)=>box(o,p,z,c,tr);
 if(kind==="kart"){b([0,.28,0],[1.15,.18,2],dark);b([0,.36,.88],[.95,.25,.6],col);b([0,.42,.52],[.55,.24,.65],col);b([0,.51,-.53],[.66,.37,.61],metal);b([0,.68,-.12],[.54,.55,.55],dark);b([0,1.06,-.08],[.43,.42,.43],white);b([0,1.1,.145],[.32,.16,.035],dark);for(const x of [-.65,.65])for(const z of [-.72,.76])wheel(o,[x,.31,z],.29,.29,tr);return}
 b([0,.72,-.8],[2.35,.35,10.8],dark);
 b([0,2.56,-2.8],[2.45,3.1,8.7],[.77,.80,.82]);b([0,4.17,-2.8],[2.49,.12,8.76],white);
 for(const x of [-1.235,1.235]){b([x,2.5,-2.8],[.025,.50,8.6],col);for(let z=-6.7;z<1.6;z+=.53)b([x,3.05,z],[.025,1.8,.035],[.59,.64,.68]);}
 b([0,1.5,3.1],[2.45,1.5,2.65],col);b([0,2.7,2.85],[2.42,1.25,2.1],col);b([0,2.82,3.93],[2.05,.68,.055],[.09,.18,.24]);b([0,2.02,4.45],[2.03,.65,.065],dark);
 for(let i=0;i<4;i++)b([0,1.84+i*.12,4.49],[1.7,.035,.055],metal);
 b([0,.91,4.55],[2.46,.25,.24],metal);
 for(const x of [-.85,.85]){b([x,1.35,4.46],[.48,.21,.07],[1,.95,.71]);b([x,.89,-7.22],[.30,.18,.05],[1,.08,.025]);}
 for(const x of [-1.09,1.09])for(const z of [-6,-4.75,-.1,1.2,3.48])wheel(o,[x,.64,z],.59,.39,tr);
}
function routeGeometry(kind){const o=[],kart=kind==="kart",n=kart?180:180,start=kart?0:-30,end=kart?TAU:150,w=kart?4:5.8;
 for(let i=0;i<n;i++){const t=start+(end-start)*i/n,k=start+(end-start)*(i+1)/n;
  for(const [a,b,c] of [[-70,-w,[.12,.16,.17]],[-w,w,[.13,.15,.18]],[w,70,[.12,.16,.17]]])quad(o,road(t,a,-.03,kind),road(k,a,-.03,kind),road(k,b,-.03,kind),road(t,b,-.03,kind),c);
  for(const s of [-1,1]){quad(o,road(t,s*(w-.3),.025,kind),road(k,s*(w-.3),.025,kind),road(k,s*(w-.45),.025,kind),road(t,s*(w-.45),.025,kind),white);if(kart)quad(o,road(t,s*w,.035,kind),road(k,s*w,.035,kind),road(k,s*(w+.7),.035,kind),road(t,s*(w+.7),.035,kind),i%4<2?[.8,.04,.04]:white);else{quad(o,road(t,s*(w+1),.12,kind),road(k,s*(w+1),.12,kind),road(k,s*(w+1),.64,kind),road(t,s*(w+1),.64,kind),metal);if(i%9===0)box(o,road(t,s*(w+.9),.35,kind),[.19,.85,.19],white)}}
  if(!kart&&i%4<2)quad(o,road(t,-.09,.035,kind),road(k,-.09,.035,kind),road(k,.09,.035,kind),road(t,.09,.035,kind),white);
  if(!kart&&i%6===0){for(const s of [-1,1]){const p=road(t,s*(26+(i%5)*5),-1,kind),h=10+(i*13%27),a=add(p,[-16,0,-16]),b=add(p,[16,0,-16]),c=add(p,[16,0,16]),d=add(p,[-16,0,16]),peak=add(p,[3,h,2]),snow=add(p,[3,h*.72,2]);for(const [u,v] of [[a,b],[b,c],[c,d],[d,a]]){tri(o,u,v,peak,[.23,.29,.34]);tri(o,mix(u,peak,.76),mix(v,peak,.76),peak,[.75,.80,.83])}void snow;}}
 }
 return new Float32Array(o)}
const sphere=(lat,lon,r=2.9)=>[r*Math.cos(lat)*Math.sin(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.cos(lon)];
const cities=[[-33.45,-70.67],[-23.55,-46.63],[-34.6,-58.38],[-25.3,-57.6],[-16.5,-68.15]].map(([a,b])=>[a*Math.PI/180,b*Math.PI/180]);
function globeGeometry(){const o=[];for(let i=0;i<32;i++)for(let j=0;j<64;j++){const a=-Math.PI/2+i*Math.PI/32,b=a+Math.PI/32,c=j*TAU/64,d=c+TAU/64;quad(o,sphere(a,c),sphere(a,d),sphere(b,d),sphere(b,c),[.065,.17,.25]);}
 for(let i=1;i<12;i++){const a=-Math.PI/2+i*Math.PI/12;for(let j=0;j<80;j++){const c=j*TAU/80,d=(j+1)*TAU/80;quad(o,sphere(a-.007,c,2.92),sphere(a+.007,c,2.92),sphere(a+.007,d,2.92),sphere(a-.007,d,2.92),[.13,.44,.57])}}
 for(let i=0;i<24;i++){const a=i*TAU/24;for(let j=0;j<40;j++){const c=-Math.PI/2+j*Math.PI/40,d=c+Math.PI/40;quad(o,sphere(c,a-.005,2.92),sphere(c,a+.005,2.92),sphere(d,a+.005,2.92),sphere(d,a-.005,2.92),[.13,.44,.57])}}
 for(const c of cities){box(o,sphere(...c,2.97),[.09,.09,.09],[1,.68,.2])}return new Float32Array(o)}
function globeRoutes(o,p,col){const start=sphere(...cities[0],1);for(let j=1;j<cities.length;j++){const end=sphere(...cities[j],1),n=44;for(let i=0;i<Math.floor(n*clamp(p*1.5+.16));i++){const a=i/n,b=(i+1)/n,point=t=>mul(unit(mix(start,end,t)),2.94+Math.sin(t*Math.PI)*.65);const x=point(a),y=point(b),s=mul(unit(cross(x,sub(y,x))),.018);quad(o,sub(x,s),add(x,s),add(y,s),sub(y,s),col)}}}
export function geometry(preset){return preset==="globe"?globeGeometry():routeGeometry(preset)}
const vs="attribute vec3 a;attribute vec3 c;uniform vec3 eye,rt,up,fw;uniform float aspect,lens;varying vec3 color;varying float depth;void main(){vec3 d=a-eye;float z=dot(d,fw);gl_Position=vec4(dot(d,rt)*lens/aspect,dot(d,up)*lens,z*1.001-.2,z);color=c;depth=z;}";
const fs="precision mediump float;varying vec3 color;varying float depth;uniform vec3 fog;uniform float density;void main(){float f=1.-exp(-max(0.,depth)*density);gl_FragColor=vec4(mix(color,fog,f),1.);}";
export function createCinematic(canvas,initial={}){
 let config=options(initial),gl=canvas.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power"});if(!gl)throw Error("WebGL unavailable");
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs),program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("link");
 const a=gl.getAttribLocation(program,"a"),c=gl.getAttribLocation(program,"c"),u=Object.fromEntries(["eye","rt","up","fw","aspect","lens","fog","density"].map(k=>[k,gl.getUniformLocation(program,k)])),fixed=gl.createBuffer(),moving=gl.createBuffer();let count=0;
 function load(){const data=geometry(config.preset);gl.bindBuffer(gl.ARRAY_BUFFER,fixed);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);count=data.length/6}load();
 function draw(buf,n){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(c);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,n)}
 let disposed=false;
 return {configure(patch){const next=options({...config,...patch});if(next.preset!==config.preset){config=next;load()}else config=next},render(p=0,t=0){if(disposed||gl.isContextLost())return;const kind=config.preset,small=canvas.clientWidth<650,dpr=Math.min(devicePixelRatio||1,small?1:1.5),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);p=clamp(p);const palette=palettes[kind],body=config.color?hex(config.color):palette.body;let eye,aim,arr=[];
 if(kind==="globe"){const angle=-1.5+p*2.2+t*.06*config.speed;eye=[Math.sin(angle)*8.7,1.6+p*1.2,Math.cos(angle)*8.7];aim=[0,0,0];globeRoutes(arr,p,palette.accent)}
 else{const kart=kind==="kart",q=kart?.3+p*5.5+Math.sin(t*.5)*.03*config.speed:10+p*95+Math.sin(t*.38)*1.1*config.speed,base=path(q,kind),{f,s,up}=basis(q,kind);const rel=(x,y,z)=>add(add(add(base,mul(s,x)),mul(up,y)),mul(f,z)),chase=rel(kart?-.9:-8,kart?2.7:5.5,kart?-7.8:-16),aerial=rel(kart?14:16,kart?15:12,kart?0:-4),nose=rel(kart?-3.7:-9,kart?2.6:4.8,kart?7:15);eye=p<.5?mix(chase,aerial,smooth(p*2)):mix(aerial,nose,smooth((p-.5)*2));aim=rel(0,kart?.5:1.7,kart?.5:-1.2);vehicle(arr,q,kart?0:1.6,kind,body);if(kart){vehicle(arr,q+.055,-1.8,kind,palette.accent);vehicle(arr,q-.12,1.6,kind,white)}}
 const fw=unit(sub(aim,eye)),rt=unit(cross(fw,[0,1,0])),up=unit(cross(rt,fw));gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.rt,rt);gl.uniform3fv(u.up,up);gl.uniform3fv(u.fw,fw);gl.uniform1f(u.aspect,w/h);gl.uniform1f(u.lens,(small?1.12:1.58)*(.92+.08*config.intensity));gl.uniform3fv(u.fog,[.075,.105,.15]);gl.uniform1f(u.density,kind==="globe"?.012:.011);draw(fixed,count);gl.bindBuffer(gl.ARRAY_BUFFER,moving);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);draw(moving,arr.length/6)},dispose(){if(disposed)return;disposed=true;gl.deleteBuffer(fixed);gl.deleteBuffer(moving);gl.deleteProgram(program);gl.deleteShader(v);gl.deleteShader(f)}}
}
// Lifecycle adapter: native scroll or manually controlled progress, no hidden-page loop.
export function mountCinematic(canvas,initial={}){
 let conf=options(initial),core=createCinematic(canvas,conf),p=0,t=0,raf=0,last=0,visible=true,paused=false,dead=false,lost=false;const mq=matchMedia("(prefers-reduced-motion: reduce)");
 function wake(){if(!raf&&!dead&&!lost&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
 function frame(now){raf=0;if(dead||lost||!visible||document.hidden)return;const interval=canvas.clientWidth<650?32:15;if(!last||now-last>=interval){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused&&!mq.matches&&conf.autoplay)t+=dt;core.render(p,t)}if(!paused&&!mq.matches&&conf.autoplay&&conf.speed>0)wake()}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(!visible){cancelAnimationFrame(raf);raf=0}else wake()});io.observe(canvas);const ro=new ResizeObserver(wake);ro.observe(canvas);
 const change=()=>{last=0;wake()},onLost=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;canvas.dispatchEvent(new Event("motion-fallback"))},onRestored=()=>{try{core.dispose();core=createCinematic(canvas,conf);lost=false;canvas.dispatchEvent(new Event("motion-restored"));wake()}catch{lost=true}};
 canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);document.addEventListener("visibilitychange",change);mq.addEventListener("change",change);wake();
 return {configure(patch){conf=options({...conf,...patch});if(!lost)core.configure(conf);wake()},setProgress(value){p=clamp(value);wake()},setPaused(value){paused=!!value;last=0;wake()},dispose(){dead=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener("visibilitychange",change);mq.removeEventListener("change",change);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);core.dispose()}}
}
