import * as T from "three";
import {makeShader,makeModel,makePhoto} from "./advanced.js";
const TAU=Math.PI*2;
const seeded=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453123;return n-Math.floor(n)};
export function makeOrbit(scene){
 const group=new T.Group();scene.add(group);
 const geo=new T.TorusKnotGeometry(1.32,.39,144,24,2,3);
 const mat=new T.MeshStandardMaterial({color:0xb5b8c8,metalness:.72,roughness:.26});
 const core=new T.Mesh(geo,mat);group.add(core);
 const ringMat=new T.MeshStandardMaterial({color:0xad9bff,emissive:0x322e66,metalness:.4,roughness:.3});
 for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(2.3+i*.28,.018,8,112),ringMat);ring.rotation.set(i*.83,.5+i*.6,i*.4);group.add(ring)}
 return {group,update(t,p,c){ringMat.color.set(c.accent);ringMat.emissive.set(c.accent).multiplyScalar(.16*c.intensity);group.rotation.y=t*.21+p*TAU;group.rotation.x=.27+Math.sin(p*Math.PI)*.6;core.rotation.z=t*.11;group.scale.setScalar(1+.09*Math.sin(t*.7)*c.intensity)}}
}
export function makeParticles(scene){
 const group=new T.Group();scene.add(group);const n=2800,positions=new Float32Array(n*3),colors=new Float32Array(n*3);
 for(let i=0;i<n;i++){const a=i*2.39996,r=.2+Math.pow(seeded(i),.55)*2.9,z=(seeded(i+900)-.5)*.95;positions.set([Math.cos(a)*r,z+Math.sin(a*3)*.15,Math.sin(a)*r],i*3);const c=.35+seeded(i+120)*.65;colors.set([c,c,c],i*3)}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(positions,3));geo.setAttribute("color",new T.BufferAttribute(colors,3));
 const mat=new T.PointsMaterial({color:0xad9bff,size:.034,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});
 const points=new T.Points(geo,mat);group.add(points);
 return {group,update(t,p,c){mat.color.set(c.accent);mat.size=.035*c.intensity;group.rotation.set(.65+p*.45,t*.13+p*TAU,Math.sin(t*.2)*.1);group.scale.setScalar(1+.12*Math.sin(t*.8)*c.intensity)}}
}
export function makeTerrain(scene){
 const group=new T.Group();scene.add(group);
 const geo=new T.PlaneGeometry(7,7,72,72);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position;const base=pos.array.slice();
 const mat=new T.MeshStandardMaterial({color:0xad9bff,wireframe:true,emissive:0x191333,roughness:.6,transparent:true,opacity:.72});
 const mesh=new T.Mesh(geo,mat);group.add(mesh);group.position.y=-.5;
 return {group,update(t,p,c){mat.color.set(c.accent);mat.emissive.set(c.accent).multiplyScalar(.15);for(let i=0;i<pos.count;i++){const x=base[i*3],z=base[i*3+2];pos.setY(i,Math.sin(x*1.4+t*.8+p*5)*Math.cos(z*1.3-t*.35)*.55*c.intensity)}pos.needsUpdate=true;group.rotation.y=p*1.8+t*.04}}
}
export const factories={orbit:makeOrbit,particles:makeParticles,terrain:makeTerrain,shader:makeShader,model:makeModel,photo:makePhoto};
