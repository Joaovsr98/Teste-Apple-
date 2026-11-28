import {UI_PRESETS,normalizeUI,clamp,wavePath,morphPath,repel,phase} from "./ui-math.mjs";
const svg=(body)=>'<svg viewBox="0 0 640 380" aria-hidden="true" preserveAspectRatio="xMidYMid meet">'+body+'</svg>';
const markup={
 wave:()=>svg(Array.from({length:11},(_,i)=>'<path data-wave="'+i+'" fill="none" stroke="currentColor" stroke-width="1.5" opacity="'+(.25+i*.065)+'"/>').join("")),
 field:()=>'<canvas class="vm-field" aria-label="Campo de pontos responsivo ao toque"></canvas>',
 draw:()=>svg('<path class="vm-draw" d="M145 273 252 102 320 220 388 102 495 273 M220 273 320 102 420 273" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="320" cy="190" r="150" stroke="currentColor" stroke-opacity=".15" fill="none"/>'),
 morph:()=>svg('<path class="vm-morph" fill="currentColor" fill-opacity=".13" stroke="currentColor" stroke-width="2"/><circle cx="320" cy="190" r="5" fill="currentColor"/>'),
 glass:()=>'<div class="vm-glass-art"><div class="vm-glass-orb"></div><article class="vm-glass-card"><small>VN / SIGNAL</small><strong>Depth.</strong><span>Interface em camadas</span><i></i></article></div>',
 snap:()=>'<div class="vm-carousel" tabindex="0" aria-label="Galeria horizontal"><article><small>01 / FREQUÊNCIA</small><div class="vm-art a"></div><strong>Signal.</strong></article><article><small>02 / VOLUME</small><div class="vm-art b"></div><strong>Form.</strong></article><article><small>03 / LUZ</small><div class="vm-art c"></div><strong>Focus.</strong></article></div><div class="vm-nav"><button type="button" data-prev aria-label="Anterior">←</button><button type="button" data-next aria-label="Próximo">→</button></div>',
 type:()=>'<div class="vm-type"><small>DESIGN IN MOTION</small><div><strong>Menos.</strong></div><div><strong>Mas melhor.</strong></div><div><strong>Em movimento.</strong></div></div>',
 button:()=>'<div class="vm-button-zone"><div class="vm-halo"></div><button class="vm-magnet" type="button">Experimente <span>↗</span></button><p class="vm-feedback" role="status">Aproxime ou toque.</p></div>'
};
export function mountEffect(host,initial={}){
 let config=normalizeUI(initial),elapsed=0,last=0,raf=0,paused=false,visible=true,dead=false,px=.5,py=.5,active=false,canvas=null,ctx=null,drawLength=1,clicks=0,abort=new AbortController();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),signal=abort.signal;
 const isMoving=()=>!paused&&!reduced.matches&&config.autoplay&&config.speed>0;
 function setup(){host.innerHTML=markup[config.preset]();host.dataset.effect=config.preset;host.style.setProperty("--vm-accent",config.accent);canvas=host.querySelector("canvas");ctx=canvas?.getContext("2d")||null;const path=host.querySelector(".vm-draw");if(path){drawLength=path.getTotalLength();path.style.strokeDasharray=String(drawLength)}const carousel=host.querySelector(".vm-carousel");if(carousel){host.querySelector("[data-prev]").onclick=()=>carousel.scrollBy({left:-carousel.clientWidth*.76,behavior:reduced.matches||paused?"auto":"smooth"});host.querySelector("[data-next]").onclick=()=>carousel.scrollBy({left:carousel.clientWidth*.76,behavior:reduced.matches||paused?"auto":"smooth"})}const button=host.querySelector(".vm-magnet");if(button)button.onclick=()=>{clicks++;host.querySelector(".vm-feedback").textContent=clicks===1?"Movimento ativado.":clicks+" ativações.";button.classList.remove("vm-hit");void button.offsetWidth;button.classList.add("vm-hit")};resize()}
 function resize(){if(canvas&&ctx){const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.round(host.clientWidth*dpr));canvas.height=Math.max(1,Math.round(host.clientHeight*dpr));ctx.setTransform(dpr,0,0,dpr,0,0)}wake()}
 function render(){if(dead||!visible)return;const p=phase(elapsed,config.progress,isMoving()),t=reduced.matches?0:elapsed,i=config.intensity,interactive=active&&!reduced.matches&&!paused;
 if(config.preset==="wave"){host.querySelectorAll("[data-wave]").forEach((node,j)=>node.setAttribute("d",wavePath(t,i,p,j-5)))}
 if(config.preset==="field"&&ctx){const w=host.clientWidth,h=host.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle=config.accent;const step=w<500?23:28;for(let y=20;y<h;y+=step)for(let x=20;x<w;x+=step){const v=interactive?repel(x,y,px*w,py*h,i):[x,y];const z=Math.sin(x*.025+y*.018+t*2+p*5);ctx.globalAlpha=.25+.65*(z+1)/2;ctx.beginPath();ctx.arc(v[0],v[1],1.2+(z+1)*1.1*i,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
 if(config.preset==="draw"){const e=host.querySelector(".vm-draw");e.style.strokeDashoffset=String(drawLength*(1-p))}
 if(config.preset==="morph")host.querySelector(".vm-morph").setAttribute("d",morphPath(p,t));
 if(config.preset==="glass"){const card=host.querySelector(".vm-glass-card");const dx=interactive?(px-.5)*30*i:Math.sin(t*.7)*7*i,dy=interactive?(py-.5)*-24*i:Math.cos(t*.5)*5*i;card.style.transform="perspective(650px) rotateY("+dx+"deg) rotateX("+dy+"deg) translateY("+((p-.5)*22)+"px)"}
 if(config.preset==="type"){host.querySelectorAll(".vm-type strong").forEach((e,j)=>{const a=clamp((p*4-j*.45)*1.2);e.style.transform="translateY("+((1-a)*105)+"%)";e.style.opacity=String(.25+.75*a)})}
 if(config.preset==="button"){const b=host.querySelector(".vm-magnet");b.style.transform="translate("+ (interactive?(px-.5)*46*i:0)+"px,"+(interactive?(py-.5)*32*i:0)+"px)";host.style.setProperty("--vm-glow",String(.2+.4*p))}
 }
 function frame(now){raf=0;if(dead||document.hidden||!visible)return;if(isMoving()){elapsed+=last?Math.min(.05,(now-last)/1000)*config.speed:0}last=now;render();if(isMoving()&&config.preset!=="snap")wake()}
 function wake(){if(!raf&&!dead&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
 function pointer(e){const r=host.getBoundingClientRect();px=clamp((e.clientX-r.left)/Math.max(1,r.width));py=clamp((e.clientY-r.top)/Math.max(1,r.height));active=true;wake()}
 host.addEventListener("pointermove",pointer,{passive:true,signal});host.addEventListener("pointerdown",pointer,{passive:true,signal});
 for(const name of ["pointerleave","pointerup","pointercancel"])host.addEventListener(name,()=>{active=false;wake()},{passive:true,signal});
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible)wake();else{cancelAnimationFrame(raf);raf=0}});io.observe(host);
 const ro=new ResizeObserver(resize);ro.observe(host);reduced.addEventListener("change",()=>{last=0;wake()},{signal});
 document.addEventListener("visibilitychange",()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()},{signal});
 setup();wake();
 return {configure(patch){const next=normalizeUI({...config,...patch}),changed=next.preset!==config.preset;config=next;host.style.setProperty("--vm-accent",config.accent);if(changed){elapsed=0;setup()}wake()},setPaused(value){paused=!!value;last=0;wake()},dispose(){dead=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();abort.abort();host.replaceChildren()},get preset(){return UI_PRESETS.find(x=>x.id===config.preset)}};
}
