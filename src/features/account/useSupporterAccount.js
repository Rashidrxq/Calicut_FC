import {useEffect,useRef,useState} from "react";
import {demoEmail,demoPassword,categories,validDemoLogin,preparePost} from "./supporter-preview-model";
import {readWallet} from "../tickets/demo-ticket-wallet";
import {demoProfile} from "./supporter-profile-model";
import {emptyImages} from "./BlogImages";
import {validAttachments,MAX_PREVIEW_POSTS} from "./blog-image-model";

const sessionKey="cfc:account-preview:v1";
const emptyPost={title:"",category:categories[0],body:""};
export function useSupporterAccount(){
  const [active,setActive]=useState(false),[mode,setMode]=useState("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[show,setShow]=useState(false),[error,setError]=useState(""),[tab,setTab]=useState("overview"),[draft,setDraft]=useState(emptyPost),[posts,setPosts]=useState([]),[notice,setNotice]=useState(""),[passCount,setPassCount]=useState(0);
  const [images,setImages]=useState(emptyImages),[preview,setPreview]=useState(false);
  const [profile,setProfile]=useState(()=>({...demoProfile}));
  const heading=useRef(null);
  useEffect(()=>{try{setActive(sessionStorage.getItem(sessionKey)==="1");}catch{}try{setPassCount(readWallet(localStorage).length);}catch{}},[]);
  function enter(){try{sessionStorage.setItem(sessionKey,"1");}catch{}setActive(true);setEmail("");setPassword("");setShow(false);setError("");setTab("overview");}
  function changeMode(value){setMode(value);setPassword("");setError("");}
  function fillSampleCredentials(){setEmail(demoEmail);setPassword(demoPassword);setError("");}
  function removePost(id){setPosts(prev=>prev.filter(x=>x.id!==id));}
  function authenticate(e){e.preventDefault();if(!validDemoLogin(email,password)){setError("Use the supplied sample credentials. Real accounts are not available yet.");setPassword("");return;}enter();}
  function leave(){try{sessionStorage.removeItem(sessionKey);}catch{}setActive(false);setProfile({...demoProfile});setPosts([]);setDraft(emptyPost);setImages(emptyImages);setPreview(false);setNotice("");setError("");setTab("overview");}
  function changeTab(value){setTab(value);setNotice("");setError("");}
  function submit(e){e.preventDefault();if(!active)return;const p=preparePost(draft);if(!p){setError("Title must be 5–120 characters and article 50–5000 characters.");return;}if(posts.length>=MAX_PREVIEW_POSTS){setError("Remove a previous demo submission before adding another (limit 10).");return;}if(!validAttachments(images.cover,images.gallery)){setError("Add a description to every selected image and check image limits.");return;}setPosts(prev=>[{...p,...images,author:profile.name,id:Date.now()+"-"+prev.length},...prev]);setDraft(emptyPost);setImages(emptyImages);setPreview(false);setError("");setNotice("Added to the simulated review queue. Nothing was sent or published.");}
  return {active,mode,email,setEmail,password,setPassword,show,setShow,error,tab,draft,setDraft,posts,notice,passCount,images,setImages,preview,setPreview,profile,setProfile,heading,enter,changeMode,fillSampleCredentials,removePost,authenticate,leave,changeTab,submit};
}
