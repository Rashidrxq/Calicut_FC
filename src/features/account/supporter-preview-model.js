export const demoEmail="supporter@example.com";
export const demoPassword="BeaconPreview2026!";
export const categories=["Match analysis","Fan stories","Club culture","Opinion"];
export function validDemoLogin(email,password){return email.trim().toLowerCase()===demoEmail&&password===demoPassword;}
export function preparePost(post){
  const title=post.title.trim(),body=post.body.trim();
  if(title.length<5||title.length>120||body.length<50||body.length>5000||!categories.includes(post.category))return null;
  return {title,body,category:post.category,status:"pending"};
}
