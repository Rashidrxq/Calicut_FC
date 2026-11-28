import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { imageManifest } from "./image-dimensions.mjs";
import { pageSocialImage, socialFiles } from "./page-social.mjs";
test("real WebP dimensions are positive",()=>{const m=imageManifest();assert.ok(Object.keys(m).length>=28);for(const [key,d] of Object.entries(m)){assert.ok(d.width>0&&d.height>0,key);}});
test("social images use existing assets",()=>{for(const f of socialFiles)assert.ok(existsSync("src/assets/"+f));const base="https://calicut-fc.vercel.app";assert.equal(pageSocialImage("club/identity",null,base).url,base+"/social/home-kit.webp");assert.equal(pageSocialImage("squad/test",{name:"Test",photo:null},base).url,base+"/crest.webp");});
