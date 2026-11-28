import {mountCinematic} from "../public/motion/cinematic.js";
export function mountCinematicStudio(root){
 const $=s=>root.querySelector(s),canvas=$("canvas"),select=$("select"),slider=$("input[type=range]"),color=$("input[type=color]"),status=$("[role=status]"),pause=$("button"),fallback=$(".cin-fallback");let motion,paused=false;
 try{motion=mountCinematic(canvas,{preset:"truck"});fallback.hidden=true}catch{status.textContent="WebGL indisponível; visual estático.";canvas.hidden=true}
 const update=()=>{motion?.configure({preset:select.value,color:color.value});motion?.setProgress(Number(slider.value));$("output").value=Math.round(Number(slider.value)*100)+"%"};
 for(const el of [select,slider,color])el.addEventListener("input",update);
 pause.onclick=()=>{paused=!paused;motion?.setPaused(paused);pause.textContent=paused?"Retomar":"Pausar";pause.setAttribute("aria-pressed",String(paused))};
 canvas.addEventListener("motion-fallback",()=>{canvas.hidden=true;fallback.hidden=false;status.textContent="Contexto gráfico indisponível"});
 canvas.addEventListener("motion-restored",()=>{canvas.hidden=false;fallback.hidden=true;status.textContent="Prévia restaurada"});
 update();return {setPaused(value){motion?.setPaused(value||paused)},dispose(){motion?.dispose()}};
}
