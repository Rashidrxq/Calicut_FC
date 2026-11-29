import React,{useEffect,useRef,useState} from "react";
import {ImagePlus,X,Eye,Images} from "lucide-react";
import {MAX_GALLERY,selectBlogImages} from "./blog-image-model";
import "./blog-images.css";
export const emptyImages={cover:null,gallery:[]};

function LocalImage({item}){
 const [url,setUrl]=useState(""),[failed,setFailed]=useState(false);
 useEffect(()=>{setFailed(false);const src=URL.createObjectURL(item.file);setUrl(src);return()=>URL.revokeObjectURL(src);},[item.file]);
 return failed?<div className="blog-image-failed" role="status">Image cannot be displayed. Replace this file.</div>:url?<img src={url} alt={item.alt||"Local image preview"} onError={()=>setFailed(true)}/>:null;
}
export function BlogArticlePreview({title,category,body,cover,gallery,author}){
 return <div className="blog-article-preview">
  {cover&&<div className="blog-preview-cover"><LocalImage item={cover}/></div>}
  <div className="blog-preview-text"><span>{category} / FAN STORIES</span><h4>{title||"Your article headline"}</h4><small>By {author||"Demo Beacon"} · Private preview</small><p>{body||"Your article will appear here."}</p></div>
  {!!gallery?.length&&<div className="blog-preview-gallery">{gallery.map((item,i)=><figure key={i}><LocalImage item={item}/>{item.alt&&<figcaption>{item.alt}</figcaption>}</figure>)}</div>}
 </div>;
}
export function BlogImages({images,onChange}){
 const coverInput=useRef(null),galleryInput=useRef(null);
 const [notice,setNotice]=useState("");
 function choose(e,cover){
  const files=Array.from(e.target.files||[]);e.target.value="";
  if(!files.length)return;
  const result=selectBlogImages(cover?[]:images.gallery,files,cover?1:MAX_GALLERY);
  if(cover){if(result.images.length)onChange({...images,cover:result.images[0]});}
  else onChange({...images,gallery:result.images});
  const messages=[];if(result.rejected)messages.push(result.rejected+" image(s) rejected. Use JPG, PNG or WebP up to 2 MB each.");if(result.overflow)messages.push("Image limit reached.");
  setNotice(messages.join(" "));
 }
 function alt(value,index){onChange(index===-1?{...images,cover:{...images.cover,alt:value}}:{...images,gallery:images.gallery.map((item,i)=>i===index?{...item,alt:value}:item)});}
 function remove(index){onChange(index===-1?{...images,cover:null}:{...images,gallery:images.gallery.filter((_,i)=>i!==index)});setNotice("");}
 function tile(item,index){return <div className="blog-image-tile" key={index}><div className="blog-image-thumb"><LocalImage item={item}/><button type="button" aria-label={index===-1?"Remove cover image":"Remove image "+(index+1)} onClick={()=>remove(index)}><X size={17}/></button></div><small className="blog-image-filename">{item.file.name}</small><label htmlFor={"blog-image-alt-"+index}>Image description *</label><input id={"blog-image-alt-"+index} required maxLength={180} value={item.alt} onChange={e=>alt(e.target.value,index)} placeholder="Describe what is shown"/></div>;}
 return <section className="blog-image-section" aria-label="Article images"><div className="blog-image-heading"><ImagePlus size={22}/><div><h4>Tell it in pictures.</h4><p>One cover image and up to four gallery images. JPG, PNG or WebP, 2 MB each. Use images you have permission to share.</p></div></div>
  <input type="file" ref={coverInput} hidden accept="image/jpeg,image/png,image/webp" onChange={e=>choose(e,true)}/>
  <input type="file" ref={galleryInput} hidden multiple accept="image/jpeg,image/png,image/webp" onChange={e=>choose(e,false)}/>
  <div className="blog-image-label"><strong>Cover image</strong><span>Optional · 16:9 recommended</span></div>
  {images.cover?<div className="blog-cover-tile">{tile(images.cover,-1)}<button className="supporter-outline" type="button" onClick={()=>coverInput.current?.click()}>Replace cover</button></div>:<button type="button" className="blog-upload-zone" onClick={()=>coverInput.current?.click()}><ImagePlus size={28}/><strong>Choose a cover image</strong><span>Browse files</span></button>}
  <div className="blog-image-label"><strong>Photo gallery</strong><span>{images.gallery.length}/{MAX_GALLERY} images</span></div>
  <div className="blog-gallery-edit">{images.gallery.map((item,i)=>tile(item,i))}{images.gallery.length<MAX_GALLERY&&<button type="button" className="blog-upload-zone" onClick={()=>galleryInput.current?.click()}><Images size={24}/><strong>Add photos</strong><span>Choose one or more</span></button>}</div>
  {notice&&<p role="alert" className="supporter-error">{notice}</p>}
  <small>Images remain in memory on this page. No upload or automatic publication.</small>
 </section>;
}
