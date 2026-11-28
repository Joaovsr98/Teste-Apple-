import {makeZip} from "./zip.mjs";
import engine from "../lib/three/engine.js?raw";
import scenes from "../lib/three/scenes.js?raw";
import advanced from "../lib/three/advanced.js?raw";
import math from "../lib/three/math.mjs?raw";
import perf from "../lib/three/performance.mjs?raw";
import types from "../lib/three/engine.d.ts?raw";
import manifest from "../package.json";
export function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
export async function exportComponent(config){
 const packageJson={name:"vn-motion-component",private:true,type:"module",scripts:{dev:"vite",build:"vite build"},dependencies:{three:manifest.dependencies.three},devDependencies:{vite:manifest.devDependencies.vite}};
 const app='import {MotionEngine} from "./engine.js";\nimport config from "./preset.json";\nconst c=document.querySelector("canvas");\nlet e;try{e=new MotionEngine(c,config)}catch{document.querySelector("p").textContent="WebGL indisponível"}\nlet last=0,raf=0;const reduced=matchMedia("(prefers-reduced-motion: reduce)");\nfunction frame(now){raf=0;if(!e||document.hidden)return;e.paused=reduced.matches;e.render(last?(now-last)/1000:0);last=now;if(!e.paused)raf=requestAnimationFrame(frame)}\nfunction wake(){if(!raf)raf=requestAnimationFrame(frame)}\nwindow.addEventListener("resize",wake);window.addEventListener("motion-invalidate",wake);c.addEventListener("motion-available",wake);reduced.addEventListener("change",wake);document.addEventListener("visibilitychange",()=>{last=0;if(!document.hidden)wake()});window.addEventListener("pagehide",ev=>{if(!ev.persisted){cancelAnimationFrame(raf);e?.dispose()}});wake();\n';
 const files={"package.json":JSON.stringify(packageJson,null,2),"index.html":'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VN Motion</title><style>body{margin:0;background:#090b10;color:white;font:16px system-ui}canvas{width:100%;height:100svh;display:block}p{position:absolute;top:10px;left:15px}</style><canvas aria-label="Cena VN Motion"></canvas><p></p><script type="module" src="/src/main.js"><'+'/script></html>',"src/main.js":app,"src/engine.js":engine,"src/scenes.js":scenes,"src/advanced.js":advanced,"src/math.mjs":math,"src/performance.mjs":perf,"src/engine.d.ts":types,"src/preset.json":JSON.stringify(config,null,2),"README.md":"# VN Motion Component\nNode 22: npm install && npm run dev. Para publicar: npm run build.\nA mídia importada no estúdio não é exportada. Reimporte por sua integração usando setPhoto/setVideo.\nModelo e texturas procedurais originais.\n"};
 for(const path of ["prism.gltf","prism.bin"]){const r=await fetch("/models/"+path);if(!r.ok)throw Error("Modelo indisponível");files["public/models/"+path]=new Uint8Array(await r.arrayBuffer())}
 download(makeZip(files),"vn-motion-component.zip","application/zip");
}
