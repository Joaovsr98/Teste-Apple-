import test from "node:test";import assert from "node:assert/strict";import {UI_PRESETS,UI_DEFAULTS,normalizeUI,wavePath,morphPath,repel,phase} from "../lib/ui-math.mjs";
test("eight unique UI presets",()=>{assert.equal(UI_PRESETS.length,8);assert.equal(new Set(UI_PRESETS.map(p=>p.id)).size,8)});
test("UI normalization rejects unsupported values",()=>assert.deepEqual(normalizeUI({preset:"bad",speed:NaN,accent:"url(bad)",progress:null,autoplay:"yes"}),UI_DEFAULTS));
test("UI range limits and pause",()=>{const c=normalizeUI({speed:9,intensity:0,progress:-1,autoplay:false});assert.equal(c.speed,2);assert.equal(c.intensity,.25);assert.equal(c.progress,0);assert.equal(c.autoplay,false)});
test("wave geometry finite and responsive",()=>{const a=wavePath(0,1,.1);assert.match(a,/^M0\.0 /);assert.ok(!a.includes("NaN"));assert.notEqual(a,wavePath(1,2,.5))});
test("morph geometry closes and changes",()=>{const a=morphPath(0),b=morphPath(1);assert.ok(a.endsWith(" Z"));assert.ok(b.endsWith(" Z"));assert.notEqual(a,b);assert.ok(!b.includes("NaN"))});
test("pointer repulsion affects nearby points only",()=>{assert.deepEqual(repel(200,0,0,0,1),[200,0]);assert.deepEqual(repel(0,0,0,0,1),[0,0]);assert.ok(repel(20,0,0,0,1)[0]>20)});
test("manual progress ignores elapsed time",()=>assert.equal(phase(10,.4,false),.4));
test("automatic progress wraps",()=>assert.ok(phase(10,.9,true)>=0&&phase(10,.9,true)<1));
