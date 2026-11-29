export const MAX_GALLERY=4;
export const MAX_IMAGE_BYTES=2*1024*1024;
export const MAX_PREVIEW_POSTS=10;
export function validBlogImage(file){
 return !!file && ["image/jpeg","image/png","image/webp"].includes(file.type) && Number.isFinite(file.size) && file.size>0 && file.size<=MAX_IMAGE_BYTES;
}
export function selectBlogImages(current,files,limit=MAX_GALLERY){
 const next=current.slice(0,limit);let rejected=0,overflow=0;
 for(const file of files){
  if(!validBlogImage(file)){rejected++;continue;}
  if(next.length>=limit){overflow++;continue;}
  next.push({file,alt:""});
 }
 return {images:next,rejected,overflow};
}
export function validAttachments(cover,gallery){
 const valid=item=>!!item&&validBlogImage(item.file)&&typeof item.alt==="string"&&item.alt.trim().length>0&&item.alt.length<=180;
 return (!cover||valid(cover))&&Array.isArray(gallery)&&gallery.length<=MAX_GALLERY&&gallery.every(valid);
}
