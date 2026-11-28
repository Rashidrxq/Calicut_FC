// Pure policy: never waive size or metadata regressions. Bound global and local noise independently.
export function visualVerdict(r,p){
 if(r.dimensionMismatch||r.metadataDifferences?.length||!Number.isFinite(r.changed)||!Number.isFinite(r.pixels)||r.pixels<=0)return "failed";
 if(r.changed===0)return "identical";
 if(!Number.isFinite(r.maxDelta)||!Number.isFinite(r.maxTileChangedRatio))return "failed";
 return r.changed/r.pixels<=p.maxChangedRatio&&r.maxDelta<=p.maxChannelDelta&&r.maxTileChangedRatio<=p.maxTileChangedRatio?"noise":"failed";
}
