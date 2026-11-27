import test from "node:test";import assert from "node:assert/strict";import {clamp,smooth,chapterAt,normalize,pixelRatio,stepTime,defaults} from "../src/math.mjs";
test("clamp bounds",()=>{assert.equal(clamp(-1),0);assert.equal(clamp(2),1);assert.equal(clamp(.4),.4)});
test("smooth endpoints",()=>{assert.equal(smooth(0),0);assert.equal(smooth(.5),.5);assert.equal(smooth(1),1)});
test("chapter boundaries",()=>{assert.equal(chapterAt(0),0);assert.equal(chapterAt(1/3),1);assert.equal(chapterAt(2/3),2);assert.equal(chapterAt(1),2)});
test("normalizes invalid presets",()=>{assert.deepEqual(normalize({preset:"bad",speed:NaN,intensity:Infinity,accent:"red",quality:"bad"}),defaults)});
test("clamps controls",()=>{const x=normalize({speed:99,intensity:-2,accent:"#ff0000",quality:"low",preset:"terrain"});assert.deepEqual(x,{speed:2,intensity:.25,accent:"#ff0000",quality:"low",preset:"terrain"})});
test("mobile GPU cap",()=>{assert.equal(pixelRatio("auto",3,390),1.25);assert.equal(pixelRatio("low",3,390),1);assert.equal(pixelRatio("high",3,390),2)});
test("large dt does not jump",()=>{assert.equal(stepTime(2),.05);assert.equal(stepTime(-1),0)});
