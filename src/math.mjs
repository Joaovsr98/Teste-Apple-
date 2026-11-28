export const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
export const chapterAt=(p,count=3)=>Math.min(count-1,Math.floor(clamp(p)*count));
export const PRESETS=Object.freeze(["orbit","particles","terrain","shader","model","photo"]);
export const acceptsPhoto=(type,size)=>["image/jpeg","image/png","image/webp"].includes(type)&&size>0&&size<=15*1024*1024;
export const defaults=Object.freeze({preset:"orbit",speed:1,intensity:1,accent:"#ad9bff",quality:"auto"});
export function normalize(input={}){const finite=(x,f)=>Number.isFinite(Number(x))?Number(x):f;return {preset:PRESETS.includes(input.preset)?input.preset:defaults.preset,speed:clamp(finite(input.speed,1),0,2),intensity:clamp(finite(input.intensity,1),.25,2),accent:typeof input.accent==="string"&&/^#[0-9a-f]{6}$/i.test(input.accent)?input.accent:defaults.accent,quality:["auto","low","high"].includes(input.quality)?input.quality:"auto"}}
export function pixelRatio(quality,dpr,width){const cap=quality==="low"?1:quality==="high"?2:width<700?1.25:1.6;return Math.max(.5,Math.min(dpr||1,cap))}
export function stepTime(dt){return clamp(dt,0,.05)}
