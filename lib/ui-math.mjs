export const UI_PRESETS=Object.freeze([
 {id:"wave",name:"Onda paramétrica",tech:"SVG / matemática",hint:"Mova o controle de progresso para mudar as ondas."},
 {id:"field",name:"Campo interativo",tech:"Canvas 2D",hint:"Passe o cursor ou toque na superfície."},
 {id:"draw",name:"Desenho progressivo",tech:"SVG / traçado",hint:"Controle o desenho do símbolo."},
 {id:"morph",name:"Forma em transformação",tech:"SVG / geometria",hint:"Transforme um círculo em uma forma poligonal."},
 {id:"glass",name:"Vidro em profundidade",tech:"CSS / perspectiva",hint:"Toque ou mova o cursor para inclinar a composição."},
 {id:"snap",name:"Galeria com encaixe",tech:"CSS / scroll snap",hint:"Arraste horizontalmente ou use as setas."},
 {id:"type",name:"Tipografia cinética",tech:"CSS / transformação",hint:"Acompanhe a entrada e saída das palavras."},
 {id:"button",name:"Microinteração magnética",tech:"CSS / eventos",hint:"Aproxime o cursor, toque ou pressione o botão."}
]);
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const UI_DEFAULTS=Object.freeze({preset:"wave",speed:1,intensity:1,accent:"#70e6ff",progress:.35,autoplay:true});
export function normalizeUI(input={}){const n=(v,f)=>v!==null&&v!==""&&Number.isFinite(Number(v))?Number(v):f;return {preset:UI_PRESETS.some(x=>x.id===input.preset)?input.preset:UI_DEFAULTS.preset,speed:clamp(n(input.speed,1),0,2),intensity:clamp(n(input.intensity,1),.25,2),accent:typeof input.accent==="string"&&/^#[0-9a-f]{6}$/i.test(input.accent)?input.accent:UI_DEFAULTS.accent,progress:clamp(n(input.progress,.35)),autoplay:typeof input.autoplay==="boolean"?input.autoplay:true}}
export function wavePath(time,intensity,progress,band=0){const points=[];for(let i=0;i<=64;i++){const x=i*10,y=190+band*13+Math.sin(i*.12+time*1.1+progress*6+band*.23)*40*intensity+Math.sin(i*.27-time*.65)*9;points.push((i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1))}return points.join(" ")}
export function morphPath(progress,time=0){const p=clamp(progress),out=[];for(let i=0;i<120;i++){const a=i/120*Math.PI*2,theta=(a+Math.PI/5)%(Math.PI*2/5)-Math.PI/5,polygon=Math.cos(Math.PI/5)/Math.cos(theta),r=120*((1-p)+p*polygon)+Math.sin(a*5+time)*7*p;out.push((i?"L":"M")+(320+Math.cos(a)*r).toFixed(2)+" "+(190+Math.sin(a)*r).toFixed(2))}return out.join(" ")+" Z"}
export function repel(x,y,px,py,intensity){const dx=x-px,dy=y-py,d=Math.hypot(dx,dy);if(d>=110||d<.001)return [x,y];const force=(1-d/110)*55*intensity;return [x+dx/d*force,y+dy/d*force]}
export function phase(t,progress,autoplay){return autoplay?(progress+t*.12)%1:clamp(progress)}
