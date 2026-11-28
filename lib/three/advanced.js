import * as T from "three";
import {mediaFrame,mediaTransform} from "./math.mjs";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
export function disposeTree(root){const seen=new Set();root.traverse(o=>{for(const m of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(m&&!seen.has(m)){seen.add(m);m.dispose()}}});}
export function makeShader(scene){
 const group=new T.Group();scene.add(group);
 const uniforms={uTime:{value:0},uProgress:{value:0},uIntensity:{value:1},uAccent:{value:new T.Color("#ad9bff")}};
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 varying vec2 vUv;varying float vWave;uniform float uTime,uProgress,uIntensity;
 void main(){vUv=uv;vec3 p=position;float wave=sin(p.x*2.7+uTime*.85)*cos(p.y*2.2-uTime*.52)+sin(p.y*3.5+uProgress*8.);vWave=wave;p.z+=wave*.42*uIntensity;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 varying vec2 vUv;varying float vWave;uniform float uTime,uProgress,uIntensity;uniform vec3 uAccent;
 void main(){float a=sin(vUv.x*30.+vWave*3.+uTime*.8);float b=sin(vUv.y*17.-vWave*4.+uProgress*7.);float beam=pow(max(0.,.5+.5*a*b),3.);float rim=smoothstep(.0,.15,vUv.x)*(1.-smoothstep(.85,1.,vUv.x))*smoothstep(0.,.1,vUv.y)*(1.-smoothstep(.9,1.,vUv.y));vec3 c=mix(vec3(.02,.025,.06),uAccent,clamp(beam*.85+.12+.18*vWave,0.,1.));c+=vec3(.24,.32,.46)*beam*uIntensity;gl_FragColor=vec4(c*rim,1.);}
 `});
 const mesh=new T.Mesh(new T.PlaneGeometry(6.5,4.8,100,80),material);group.add(mesh);
 return {group,update(t,p,c){uniforms.uTime.value=t;uniforms.uProgress.value=p;uniforms.uIntensity.value=c.intensity;uniforms.uAccent.value.set(c.accent);group.rotation.set(-.25+p*.65,.1+Math.sin(p*4)*.4,.1)}};
}
export function makeModel(scene){
 const group=new T.Group();scene.add(group);let dead=false,model=null,ready=false;
 const placeholder=new T.Mesh(new T.IcosahedronGeometry(1.6,0),new T.MeshStandardMaterial({color:0xad9bff,roughness:.28,metalness:.32}));group.add(placeholder);
 const invalidate=()=>window.dispatchEvent(new Event("motion-invalidate"));
 new GLTFLoader().load("/models/prism.gltf",gltf=>{if(dead){disposeTree(gltf.scene);return}model=gltf.scene;group.remove(placeholder);disposeTree(placeholder);group.add(model);ready=true;invalidate()},undefined,()=>{if(!dead)invalidate()});
 return {group,dispose(){dead=true},update(t,p,c){group.rotation.set(.22+Math.sin(p*3)*.4,t*.35+p*5,.08);group.scale.setScalar(1+.06*Math.sin(t)*c.intensity);if(!ready)placeholder.material.color.set(c.accent);else model.traverse(o=>{if(o.isMesh&&o.material?.color)o.material.color.set(c.accent)})}};
}
function illustratedTexture(){
 const c=document.createElement("canvas");c.width=1024;c.height=640;const x=c.getContext("2d");
 const g=x.createLinearGradient(0,0,0,640);g.addColorStop(0,"#172742");g.addColorStop(.58,"#c58472");g.addColorStop(1,"#191d32");x.fillStyle=g;x.fillRect(0,0,1024,640);
 x.fillStyle="#f8d5a4";x.beginPath();x.arc(720,220,78,0,Math.PI*2);x.fill();
 for(let k=0;k<4;k++){x.fillStyle=["#77758e","#53566f","#333d56","#171f32"][k];x.beginPath();x.moveTo(0,640);for(let i=0;i<=1024;i+=16){const y=320+k*64+Math.sin(i*.009+k*1.8)*49+Math.cos(i*.022+k)*22;x.lineTo(i,y)}x.lineTo(1024,640);x.closePath();x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
export function makePhoto(scene){
 const group=new T.Group();scene.add(group);let texture=illustratedTexture(),owned=true,aspect=1024/640;
 const geometry=new T.PlaneGeometry(1,1,1,1),material=new T.MeshBasicMaterial({map:texture,side:T.FrontSide,transparent:true,toneMapped:false});const plane=new T.Mesh(geometry,material);group.add(plane);
 return {group,setImage(t){if(owned)texture.dispose();texture=t;owned=false;material.map=t;material.needsUpdate=true;const image=t.image;const ratio=(image.videoWidth||image.width)/(image.videoHeight||image.height);aspect=Number.isFinite(ratio)&&ratio>0?ratio:1},dispose(){if(owned)texture.dispose()},update(t,p,c){
 const frame=mediaFrame(aspect,c.viewAspect,c.viewHeight,c.media.fit),m=mediaTransform(t,c.intensity,c.media,frame);
 plane.scale.set(m.width,m.height,1);group.position.set(m.x,m.y,m.z);group.rotation.set(m.rx,m.ry,0);material.opacity=m.opacity;
 }};
}
