import test from "node:test";
import assert from "node:assert/strict";
import {visualVerdict} from "../scripts/visual-policy.mjs";
const p={maxChangedRatio:.0005,maxChannelDelta:12,maxTileChangedRatio:.15};
const good={changed:10,pixels:100000,maxDelta:9,maxTileChangedRatio:.01,metadataDifferences:[]};
test("exact and bounded rendering noise pass",()=>{assert.equal(visualVerdict({...good,changed:0},p),"identical");assert.equal(visualVerdict(good,p),"noise");});
test("global, contrast, local concentration, dimensions and metadata independently fail",()=>{for(const bad of [{changed:51},{maxDelta:13},{maxTileChangedRatio:.151},{dimensionMismatch:true},{metadataDifferences:["title"]},{maxDelta:undefined}])assert.equal(visualVerdict({...good,...bad},p),"failed");});
