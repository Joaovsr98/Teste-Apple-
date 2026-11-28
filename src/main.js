import "./style.css";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {MotionEngine} from "./engine.js";
import {defaults,normalize,chapterAt,clamp,acceptsPhoto} from "./math.mjs";
gsap.registerPlugin(ScrollTrigger);
const $=s=>document.querySelector(s),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const presets=["orbit","particles","terrain","shader","model"],titles=["Tudo em<br>movimento.","A matéria<br>se transforma.","O espaço<br>ganha forma.","A luz<br>ganha vida.","Forma<br>em evolução."],labels=["01 / ORBITAL","02 / PARTICLES","03 / TERRAIN","04 / AURORA","05 / PRISM"],descriptions=["Deslize para atravessar o primeiro universo.","Milhares de partículas, uma única composição.","O terreno responde à câmera e ao tempo.","Ondas calculadas em tempo real na GPU.","Modelo tridimensional original em GLTF."],colors=["#ad9bff","#70e6ff","#e9ac74","#8be7ba","#a3c4ff"];
let playing=!reduced.matches,hero,preview,config={...defaults},current=-1,last=0,raf=0,lenis=null;
function fallback(canvas,element){canvas.style.visibility="hidden";element.hidden=false}
function init(canvas){try{return new MotionEngine(canvas)}catch{return null}}
hero=init($("#scene"));preview=init($("#preview"));
if(!hero)fallback($("#scene"),$("#fallback"));if(!preview)$("#previewStatus").textContent="WebGL indisponível · controles e exportação ativos";
for(const [c,e] of [[$("#scene"),hero],[$("#preview"),preview]]){c.addEventListener("motion-unavailable",()=>{c.style.visibility="hidden";if(c.id==="scene")$("#fallback").hidden=false;else $("#previewStatus").textContent="Contexto gráfico interrompido"});c.addEventListener("motion-available",()=>{c.style.visibility="visible";if(c.id==="scene")$("#fallback").hidden=true;else $("#previewStatus").textContent="PRÉVIA / INTERATIVA";e?.render(0);wake()})}
function createScroll(){if(lenis){lenis.destroy();lenis=null}if(playing&&!reduced.matches){lenis=new Lenis({autoRaf:false,smoothWheel:true,syncTouch:false});lenis.on("scroll",ScrollTrigger.update)}}
const observer=new IntersectionObserver(entries=>{for(const e of entries){const engine=e.target.id==="scene"?hero:preview;if(engine)engine.visible=e.isIntersecting}wake()});observer.observe($("#scene"));observer.observe($("#preview"));
function update(p){p=clamp(p);const ch=chapterAt(p,presets.length);if(ch!==current){current=ch;if(hero)hero.configure({preset:presets[ch],accent:colors[ch]});$("#index").textContent=labels[ch];$("#headline").innerHTML=titles[ch];$("#description").textContent=descriptions[ch];if(playing)gsap.fromTo("#chapter",{opacity:.25,y:18},{opacity:1,y:0,duration:.55,overwrite:true})}if(hero)hero.progress=p;$("#progress").style.width=p*100+"%";$("#percent").textContent=String(Math.round(p*100)).padStart(2,"0")+"%";wake()}
const trigger=ScrollTrigger.create({trigger:"#experience",start:"top top",end:"bottom bottom",onUpdate:s=>update(s.progress)});
function tick(now){raf=0;const dt=last?(now-last)/1000:0;last=now;if(playing)lenis?.raf(now);for(const engine of [hero,preview]){if(engine){engine.paused=!playing;engine.render(dt)}}if(playing&&(lenis||hero?.visible||preview?.visible))wake()}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function syncPause(){const b=$("#pause");b.textContent=playing?"Pausar":"Retomar";b.setAttribute("aria-pressed",String(!playing));if(!playing){gsap.killTweensOf("#chapter");gsap.set("#chapter",{opacity:1,y:0})}createScroll();last=0;wake()}
$("#pause").onclick=()=>{playing=!playing;syncPause()};reduced.addEventListener("change",e=>{playing=!e.matches;syncPause()});
function syncControls(){for(const k of Object.keys(defaults))$("#"+k).value=String(config[k]);$("#speedVal").value=config.speed.toFixed(2)+"×";$("#intensityVal").value=config.intensity.toFixed(2)+"×";preview?.configure(config);wake()}
for(const k of Object.keys(defaults))$("#"+k).addEventListener("input",()=>{config=normalize({...config,[k]:$("#"+k).value});syncControls();$("#status").textContent="Configuração atualizada."});
$("#reset").onclick=()=>{config={...defaults};syncControls();$("#status").textContent="Configuração restaurada."};
$("#export").onclick=()=>{const blob=new Blob([JSON.stringify({version:"0.2.0",...config},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="vn-motion-preset.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$("#status").textContent="Exportação solicitada."};
window.addEventListener("motion-invalidate",wake);
let photoRequest=0;$("#photoFile").addEventListener("change",async()=>{const id=++photoRequest,file=$("#photoFile").files?.[0];if(!file)return;if(!acceptsPhoto(file.type,file.size)){ $("#status").textContent="Use JPEG, PNG ou WebP de até 15 MB.";return}if(!preview){$("#status").textContent="WebGL indisponível.";return}try{const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});if(id!==photoRequest){bitmap.close();return}let result=bitmap;const max=Math.max(bitmap.width,bitmap.height);if(max>2048){const ratio=2048/max;const c=document.createElement("canvas");c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));c.getContext("2d").drawImage(bitmap,0,0,c.width,c.height);bitmap.close();result=await createImageBitmap(c);if(id!==photoRequest){result.close();return}}preview.setPhoto(result);config=normalize({...config,preset:"photo"});syncControls();$("#status").textContent="Foto aplicada localmente. Nenhum upload realizado."}catch{$("#status").textContent="Não foi possível abrir a imagem."}});
document.addEventListener("visibilitychange",()=>{last=0;if(!document.hidden)wake()});
window.addEventListener("pagehide",e=>{if(!e.persisted){cancelAnimationFrame(raf);observer.disconnect();trigger.kill();lenis?.destroy();hero?.dispose();preview?.dispose()}});
syncControls();syncPause();update(trigger.progress);
