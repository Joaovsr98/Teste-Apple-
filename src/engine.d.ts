export type Preset = "orbit"|"particles"|"terrain"|"shader"|"model"|"photo";
export type Quality = "auto"|"low"|"high";
export interface MediaConfig {zoom:number;x:number;y:number;motion:"static"|"cinema"|"pulse"|"depth"|"reveal";fit:"contain"|"cover"}
export interface MotionConfig {preset:Preset;speed:number;intensity:number;accent:string;quality:Quality;media?:Partial<MediaConfig>}
export class MotionEngine {
 constructor(canvas:HTMLCanvasElement,options?:Partial<MotionConfig>);
 config:MotionConfig; progress:number; elapsed:number; paused:boolean; visible:boolean; lost:boolean;
 configure(patch:Partial<MotionConfig>):void;
 configureMedia(patch:Partial<MediaConfig>):void; needsAnimation():boolean; invalidate():void;
 setPhoto(source:ImageBitmap|HTMLImageElement|HTMLCanvasElement):void;
 setVideo(video:HTMLVideoElement):void;
 resize():void; render(dt?:number):void; dispose():void;
 diagnostics():{fps:number;pixelRatio:number;drawCalls:number;triangles:number};
}
