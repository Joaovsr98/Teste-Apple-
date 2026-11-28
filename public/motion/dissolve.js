// VN Motion: two-photo cinematic dissolve, WebGL 1, no dependencies.
export const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
const smooth=v=>{const t=clamp(v);return t*t*(3-2*t)};
export function dissolveFrame(progress){
 const p=clamp(progress),mix=smooth((p-.32)/.52);
 return {mix,zoomA:1+.21*smooth(p/.8),zoomB:1.13-.08*smooth((p-.32)/.68),shiftA:.035*smooth(p),shiftB:-.02*(1-smooth(p)),softness:.23};
}
export function coverScale(imageAspect,viewAspect){
 const a=Number.isFinite(imageAspect)&&imageAspect>0?imageAspect:1,v=Number.isFinite(viewAspect)&&viewAspect>0?viewAspect:1;
 return [Math.min(1,v/a),Math.min(1,a/v)];
}
export const vertexSource=`attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
export const fragmentSource=`precision mediump float;
varying vec2 uv;uniform sampler2D a,b;uniform vec2 coverA,coverB;uniform float blend,zoomA,zoomB,shiftA,shiftB,softness;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec2 va=(uv-.5)*coverA/zoomA+.5+vec2(shiftA,0.);vec2 vb=(uv-.5)*coverB/zoomB+.5+vec2(shiftB,0.);
 float n=noise(uv*vec2(5.,3.))*.65+noise(uv*vec2(13.,8.))*.35;
 float field=uv.x*.52+(1.-uv.y)*.22+n*.26;
 float edge=mix(-softness,1.+softness,blend);
 float mask=1.-smoothstep(edge-softness,edge+softness,field);
 if(blend<=0.)mask=0.;if(blend>=1.)mask=1.;
 float bend=sin(uv.y*11.+uv.x*4.)*.011*sin(blend*3.14159);
 vec3 ca=texture2D(a,clamp(va+vec2(bend*mask,0.),0.,1.)).rgb;
 vec3 cb=texture2D(b,clamp(vb-vec2(bend*(1.-mask),0.),0.,1.)).rgb;
 vec3 col=pow(mix(pow(ca,vec3(2.2)),pow(cb,vec3(2.2)),mask),vec3(1./2.2));
 float haze=4.*mask*(1.-mask)*.075*sin(blend*3.14159);
 gl_FragColor=vec4(mix(col,vec3(.73,.81,.88),haze),1.);
}`;
export function createDissolve(canvas,first,second){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)throw Error('WebGL unavailable');
 const resources={shaders:[],textures:[],program:null,buffer:null};let disposed=false;
 function dispose(){if(disposed)return;disposed=true;for(const t of resources.textures)gl.deleteTexture(t);for(const s of resources.shaders)gl.deleteShader(s);if(resources.program)gl.deleteProgram(resources.program);if(resources.buffer)gl.deleteBuffer(resources.buffer)}
 try{
 const shader=(type,src)=>{const s=gl.createShader(type);resources.shaders.push(s);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const program=gl.createProgram();resources.program=program;gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const buffer=gl.createBuffer();resources.buffer=buffer;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 const u=Object.fromEntries(['a','b','coverA','coverB','blend','zoomA','zoomB','shiftA','shiftB','softness'].map(k=>[k,gl.getUniformLocation(program,k)]));
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 const texture=(img,unit)=>{const max=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),2048),w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)throw Error('Invalid image');const k=Math.min(1,max/Math.max(w,h)),source=document.createElement('canvas');source.width=Math.max(1,Math.round(w*k));source.height=Math.max(1,Math.round(h*k));const ctx=source.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(img,0,0,source.width,source.height);const t=gl.createTexture();resources.textures.push(t);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);if(gl.getError()!==gl.NO_ERROR)throw Error('Texture unavailable');return w/h};
 const aa=texture(first,0),ab=texture(second,1);gl.uniform1i(u.a,0);gl.uniform1i(u.b,1);
 return {render(p){if(disposed||gl.isContextLost())return false;const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return false;const dpr=Math.min(devicePixelRatio||1,cw<700?1:1.5,Math.sqrt(1500000/(cw*ch)));const w=Math.max(1,Math.round(cw*dpr)),h=Math.max(1,Math.round(ch*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);const f=dissolveFrame(p);gl.uniform2fv(u.coverA,coverScale(aa,w/h));gl.uniform2fv(u.coverB,coverScale(ab,w/h));gl.uniform1f(u.blend,f.mix);for(const k of ['zoomA','zoomB','shiftA','shiftB','softness'])gl.uniform1f(u[k],f[k]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true},dispose};
 }catch(error){dispose();throw error}
}
