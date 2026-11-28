export class AmbientAudio {
 constructor(){this.context=null;this.nodes=[];this.enabled=false}
 async start(){if(this.enabled)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Audio indisponível");const ctx=this.context||new C();this.context=ctx;await ctx.resume();const volume=ctx.createGain();volume.gain.value=.035;volume.connect(ctx.destination);const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=220;filter.connect(volume);this.nodes=[volume,filter];for(const freq of [55,82.41,110]){const osc=ctx.createOscillator(),g=ctx.createGain();osc.type="sine";osc.frequency.value=freq;g.gain.value=.17;osc.connect(g);g.connect(filter);osc.start();this.nodes.push(osc,g)}this.enabled=true}
 stop(){for(const node of this.nodes){try{node.stop?.();node.disconnect()}catch{}}this.nodes=[];this.enabled=false}
 dispose(){this.stop();this.context?.close().catch(()=>{});this.context=null}
}
