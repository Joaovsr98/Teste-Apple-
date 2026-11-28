import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import {CINEMATIC_PRESETS,options,geometry,path} from "../lib/cinematic.js";
const c=JSON.parse(fs.readFileSync(new URL("../public/catalog.json",import.meta.url)));
test("catalog 19 unique effects",()=>{assert.equal(c.effects.length,19);assert.equal(new Set(c.effects.map(e=>e.id)).size,19)});
test("catalog sources exist and metadata complete",()=>{for(const e of c.effects){assert.ok(e.tags.length&&e.description&&e.integration&&e.parameters);assert.equal(e.performance.measured,false);for(const s of e.source)assert.ok(fs.existsSync(new URL("../"+s.path,import.meta.url)),s.path)}});
test("cinematic options bounded",()=>{assert.deepEqual(options({preset:"bad",speed:8,intensity:0,color:"bad"}),{preset:"truck",speed:2,intensity:.25,color:null,autoplay:true})});
test("three cinematic meshes are finite and nonempty",()=>{for(const p of CINEMATIC_PRESETS){const g=geometry(p);assert.ok(g.length>1000&&g.length%18===0);assert.ok(g.every(Number.isFinite));assert.ok(path(1,p).every(Number.isFinite))}});
test("agent endpoints present (public files plus docs emitted by the build)",async()=>{for(const f of ["catalog.json","animations.json","llms.txt"])assert.ok(fs.existsSync(new URL("../public/"+f,import.meta.url)),f);const {AGENT_FILES}=await import("../vite.config.js");assert.deepEqual(Object.keys(AGENT_FILES).sort(),["AGENTS.md","integration.md"]);for(const src of Object.values(AGENT_FILES))assert.ok(fs.existsSync(new URL("../"+src,import.meta.url)),src)});

test("studio uses the single library copy of the cinematic module",()=>{assert.ok(!fs.existsSync(new URL("../src/cinematic.js",import.meta.url)));assert.ok(fs.readFileSync(new URL("../src/cinematic-studio.js",import.meta.url),"utf8").includes('from "../lib/cinematic.js"'))});

import {photoFrames,autoplayFrames} from "../lib/photo-sequence.js";
test("photo sequence end points",()=>{assert.equal(photoFrames(0)[0].active,true);assert.equal(photoFrames(1)[2].active,true)});
test("photo crossfade stays opaque underneath",()=>{const f=photoFrames(.45);assert.equal(f[0].opacity,1);assert.ok(f[1].opacity>0&&f[1].opacity<1)});
test("reduced motion photo frames stay static",()=>{for(const f of photoFrames(.42,3,true)){assert.equal(f.scale,1);assert.equal(f.x,0);assert.equal(f.y,0)}});

test("autoplay camera moves without scroll",()=>assert.ok(autoplayFrames(2)[0].scale>autoplayFrames(0)[0].scale));
test("autoplay wraps with crossfade",()=>{const f=autoplayFrames(14.6);assert.ok(f[0].opacity>0&&f[0].z>f[2].z);assert.equal(autoplayFrames(15)[0].active,true)});
