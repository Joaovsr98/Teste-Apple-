import test from "node:test";import assert from "node:assert/strict";import {AdaptiveQuality,frameInterval} from "../lib/three/performance.mjs";import {crc32,makeZip} from "../src/zip.mjs";
test("adaptive resolution decreases after slow samples",()=>{const a=new AdaptiveQuality();for(let i=0;i<70;i++)a.sample(1/15,"auto",true);assert.ok(a.scale<1&&a.scale>=.65)});
test("manual quality restores scale",()=>{const a=new AdaptiveQuality();a.scale=.7;for(let i=0;i<62;i++)a.sample(1/60,"high",false);assert.equal(a.scale,1)});
test("mobile frame budget",()=>assert.ok(frameInterval(true)>frameInterval(false)));
test("CRC32 standard",()=>assert.equal(crc32(new TextEncoder().encode("123456789")),0xcbf43926));
test("ZIP signatures and CRC",()=>{const b=makeZip({"hello.txt":"hello","src/a.js":"x"}),d=new DataView(b.buffer);assert.equal(d.getUint32(0,true),0x04034b50);assert.equal(d.getUint32(b.length-22,true),0x06054b50);assert.equal(d.getUint16(b.length-12,true),2);assert.equal(d.getUint32(14,true),crc32(new TextEncoder().encode("hello")))});
test("ZIP rejects traversal",()=>assert.throws(()=>makeZip({"../x":"bad"})));
