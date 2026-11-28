// VN Motion photographic sequence: scroll-driven, no WebGL or external dependencies.
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const smooth=v=>{const x=clamp(v);return x*x*(3-2*x)};
export function photoFrames(progress,count=3,reduced=false){
 const n=Math.max(1,Math.floor(count)||1),p=clamp(Number.isFinite(progress)?progress:0),position=p*(n-1),index=Math.min(n-1,Math.floor(position)),fraction=position-index,blend=smooth((fraction-.65)/.35);
 return Array.from({length:n},(_,i)=>{
 const local=clamp(position-i+.25),opacity=i===index?1:i===index+1?blend:0;
 return {opacity,scale:reduced?1:1.03+.12*smooth(local),x:reduced?0:(i%2===0?-1:1)*1.6*smooth(local),y:reduced?0:-1.1*smooth(local),active:i===Math.min(n-1,index+(blend>=.5?1:0))};
 });
}
// Layers are stacked in index order; only the next photo fades over the current one.
export function mountPhotoSequence({section,stage,layers,onChange=()=>{},scroll=true}){
 const mq=matchMedia("(prefers-reduced-motion: reduce)");let paused=false,progress=0,raf=0,disposed=false,visible=true,previous=-1;
 function apply(value){progress=clamp(value);const frames=photoFrames(progress,layers.length,mq.matches);for(let i=0;i<layers.length;i++){const el=layers[i],f=frames[i];el.style.opacity=String(f.opacity);el.style.transform="translate3d("+f.x+"%,"+f.y+"%,0) scale("+f.scale+")";el.style.visibility=f.opacity>0?"visible":"hidden";if(f.active&&previous!==i){previous=i;onChange(i,progress)}}}
 function sync(){raf=0;if(disposed||paused||!visible||!scroll||mq.matches)return;const rect=section.getBoundingClientRect(),h=section.offsetHeight-stage.offsetHeight;if(h<40)return;const top=parseFloat(getComputedStyle(stage).top)||0;apply((top-rect.top)/h)}
 function wake(){if(!raf&&!disposed&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(sync)}
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()});io.observe(section);
 const ro=new ResizeObserver(wake);ro.observe(stage);ro.observe(section);
 window.addEventListener("scroll",wake,{passive:true});window.addEventListener("resize",wake,{passive:true});mq.addEventListener("change",wake);document.addEventListener("visibilitychange",wake);
 apply(0);wake();
 return {setProgress(p){apply(clamp(p))},setPaused(v){paused=!!v;if(!paused)wake()},dispose(){disposed=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();window.removeEventListener("scroll",wake);window.removeEventListener("resize",wake);mq.removeEventListener("change",wake);document.removeEventListener("visibilitychange",wake)}};
}

// Continuous cinematic playback, including short/mobile viewports.
// At the end of each shot, fade into the next one; all movement is frame-time based.
export function autoplayFrames(seconds,count=3,duration=5,reduced=false){
 const n=Math.max(1,Math.floor(count)||1),d=Math.max(1,duration),time=Math.max(0,Number.isFinite(seconds)?seconds:0),shot=Math.floor(time/d)%n,fraction=(time%d)/d,next=(shot+1)%n,blend=n>1?smooth((fraction-.77)/.23):0;
 return Array.from({length:n},(_,i)=>{
  const current=i===shot,incoming=i===next&&!current,local=current?fraction:0;
  return {opacity:current?1:incoming?blend:0,z:incoming?2:current?1:0,scale:reduced?1:1.07+.24*smooth(local),x:reduced?0:(i%2?-1:1)*(2-5*smooth(local)),y:reduced?0:2-5*smooth(local),active:i===(blend>=.5?next:shot)};
 });
}
export function mountAutoplaySequence({section,layers,onChange=()=>{},onPlayChange=()=>{},duration=5}){
 const mq=matchMedia("(prefers-reduced-motion: reduce)"),n=layers.length;
 let time=0,last=0,raf=0,visible=false,paused=mq.matches,disposed=false,previous=-1,explicitMotion=false;
 const activeMotion=()=>!mq.matches||explicitMotion;
 function apply(){
  const frames=autoplayFrames(time,n,duration,!activeMotion());
  for(let i=0;i<n;i++){const f=frames[i],el=layers[i];el.style.opacity=String(f.opacity);el.style.zIndex=String(f.z);el.style.visibility=f.opacity>0?"visible":"hidden";el.style.transform="translate3d("+f.x+"%,"+f.y+"%,0) scale("+f.scale+")";if(f.active&&previous!==i){previous=i;onChange(i,time)}}
 }
 function stop(){cancelAnimationFrame(raf);raf=0;last=0}
 function wake(){if(!raf&&!paused&&!disposed&&visible&&!document.hidden&&activeMotion())raf=requestAnimationFrame(frame)}
 function frame(now){raf=0;if(paused||disposed||!visible||document.hidden||!activeMotion()){last=0;return}if(last)time+=Math.min(.1,(now-last)/1000);last=now;apply();wake()}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else stop()},{threshold:.1});io.observe(section);
 function visibility(){if(document.hidden)stop();else wake()}
 function preference(){explicitMotion=false;paused=mq.matches;stop();apply();onPlayChange(paused);wake()}
 document.addEventListener("visibilitychange",visibility);mq.addEventListener("change",preference);
 apply();onPlayChange(paused);wake();
 return {select(index){time=((index%n+n)%n)*duration;last=0;apply();wake()},setPaused(v){paused=!!v;if(!paused)explicitMotion=true;stop();apply();onPlayChange(paused);wake()},dispose(){disposed=true;stop();io.disconnect();document.removeEventListener("visibilitychange",visibility);mq.removeEventListener("change",preference)}};
}
