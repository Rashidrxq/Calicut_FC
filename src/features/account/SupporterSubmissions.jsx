import React from "react";
import {FileText,Clock} from "lucide-react";
import {BlogArticlePreview} from "./BlogImages";

export function SupporterSubmissions({posts,changeTab,onRemove}){
  return <><h3>My submissions</h3><p>Articles stay in a temporary, simulated pending-review queue. Refreshing or leaving this page clears them.</p>{posts.length===0?<div className="supporter-empty"><FileText size={32}/><strong>No submissions yet</strong><button className="supporter-outline" type="button" onClick={()=>changeTab("blog")}>Write a story</button></div>:<div className="supporter-submissions">{posts.map(p=><article key={p.id}><div><small>{p.category}</small><h4>{p.title}</h4></div><span><Clock size={14}/> Pending review (demo)</span><details><summary>Read submission{p.cover||p.gallery?.length?" & photos":""}</summary><BlogArticlePreview {...p}/></details><button type="button" className="supporter-remove" onClick={()=>onRemove(p.id)}>Remove preview</button></article>)}</div>}</>;
}
