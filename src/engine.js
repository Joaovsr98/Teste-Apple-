import * as T from "three";
import {factories} from "./scenes.js";
import {normalize,pixelRatio,stepTime,clamp} from "./math.mjs";
export class MotionEngine{
 constructor(canvas,options={}){
  this.canvas=canvas;this.config=normalize(options);this.progress=0;this.elapsed=0;this.paused=false;this.visible=true;this.lost=false;this.photoTexture=null;
  this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:"low-power"});
  this.renderer.setClearColor(0x090b10,0);this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.35;
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(43,1,.1,100);
  const ambient=new T.HemisphereLight(0xe4e8ff,0x282037,2.3);this.scene.add(ambient);
  const a=new T.DirectionalLight(0xcacbff,4);a.position.set(-4,6,5);this.scene.add(a);
  const b=new T.DirectionalLight(0xffb671,2.2);b.position.set(4,-1,-3);this.scene.add(b);
  this.effect=factories[this.config.preset](this.scene);this.resize();
  this.onLost=e=>{e.preventDefault();this.lost=true;this.canvas.dispatchEvent(new Event("motion-unavailable"))};
  this.onRestored=()=>{this.lost=false;this.resize();this.canvas.dispatchEvent(new Event("motion-available"))};
  canvas.addEventListener("webglcontextlost",this.onLost);canvas.addEventListener("webglcontextrestored",this.onRestored);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
 }
 disposeEffect(){this.effect.dispose?.();const disposed=new Set();this.effect.group.traverse(o=>{for(const item of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])])if(item&&!disposed.has(item)){disposed.add(item);item.dispose()}});this.scene.remove(this.effect.group)}
 configure(patch){const next=normalize({...this.config,...patch});if(next.preset!==this.config.preset){this.disposeEffect();this.effect=factories[next.preset](this.scene);if(this.photoTexture&&this.effect.setImage)this.effect.setImage(this.photoTexture)}const resize=next.quality!==this.config.quality;this.config=next;if(resize)this.resize()}
 setPhoto(bitmap){const old=this.photoTexture;const texture=new T.Texture(bitmap);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;this.photoTexture=texture;if(this.effect.setImage)this.effect.setImage(texture);if(old){old.dispose();old.image?.close?.()}}
 resize(){if(this.lost)return;const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight);this.renderer.setPixelRatio(pixelRatio(this.config.quality,devicePixelRatio,w));this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
 render(dt=0){if(this.lost||!this.visible)return;if(!this.paused)this.elapsed+=stepTime(dt)*this.config.speed;const p=clamp(this.progress),mobile=this.camera.aspect<.8;this.effect.update(this.elapsed,p,this.config);const distance=(mobile?12:8.4)+Math.sin(p*Math.PI)*1.8;this.camera.position.set(Math.sin(p*1.6-.5)*distance*.42,1.5+p*2.3,distance);this.camera.lookAt(0,0,0);this.renderer.render(this.scene,this.camera)}
 dispose(){this.observer.disconnect();this.disposeEffect();if(this.photoTexture){this.photoTexture.dispose();this.photoTexture.image?.close?.()}this.renderer.dispose();this.canvas.removeEventListener("webglcontextlost",this.onLost);this.canvas.removeEventListener("webglcontextrestored",this.onRestored)}
}
