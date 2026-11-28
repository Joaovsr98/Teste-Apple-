export class AdaptiveQuality {
 constructor(){this.scale=1;this.frames=0;this.seconds=0;this.fps=0;this.slow=0;this.fast=0}
 sample(dt,quality="auto",mobile=false){
  if(!Number.isFinite(dt)||dt<=0||dt>.25)return false;
  this.frames++;this.seconds+=dt;if(this.seconds<1)return false;
  this.fps=Math.round(this.frames/this.seconds);this.frames=0;this.seconds=0;
  if(quality!=="auto"){const changed=this.scale!==1;this.scale=1;return changed}
  const target=mobile?30:60,prev=this.scale;
  if(this.fps<target*.7){this.slow++;this.fast=0}
  else if(this.fps>=target*.9){this.fast++;this.slow=0}
  else{this.slow=0;this.fast=0}
  if(this.slow>=2){this.scale=Math.max(.65,this.scale-.15);this.slow=0}
  if(this.fast>=5){this.scale=Math.min(1,this.scale+.1);this.fast=0}
  return prev!==this.scale;
 }
}
export const frameInterval=mobile=>mobile?1000/30:1000/60;
