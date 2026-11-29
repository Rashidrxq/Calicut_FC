import React from "react";
import {useSupporterAccount} from "./useSupporterAccount";
import {ArrowUpRight,ShoppingBag,LogOut,ShieldCheck} from "lucide-react";
import {SupporterProfile} from "./SupporterProfile";
import {MonthlyVote} from "../supporters/MonthlyVote";
import matchPhoto from "../../assets/match.webp";
import "./supporter-account.css";
import {SupporterOverview} from "./SupporterOverview";
import {SupporterLogin} from "./SupporterLogin";
import {SupporterNavigation} from "./SupporterNavigation";
import {SupporterBlogEditor} from "./SupporterBlogEditor";
import {SupporterSubmissions} from "./SupporterSubmissions";

export function SupporterAccount(){
  const {active,mode,email,setEmail,password,setPassword,show,setShow,error,tab,draft,setDraft,posts,notice,passCount,images,setImages,preview,setPreview,profile,setProfile,heading,enter,changeMode,fillSampleCredentials,removePost,authenticate,leave,changeTab,submit}=useSupporterAccount();
  return <div className="supporter-account">
    <header className="supporter-mast" style={{backgroundImage:"linear-gradient(90deg,#061725f5 0%,#063538dc 52%,#06172577),url("+matchPhoto+")"}}><div className="wrap supporter-mast-inner"><div><span>CALICUT FC / SUPPORTER AREA</span><h1>Once a<br/><em>Beacon.</em></h1><p>Your club. Your matchday. Your voice.</p></div><img src="/crest.webp" alt="" width="96" height="112"/></div></header>
    <div className="wrap supporter-shell">
      <div className="supporter-preview-note"><ShieldCheck size={19}/><div><strong>Supporter account preview</strong><p>Frontend demonstration only. No real accounts, passwords, payments or articles are sent to a server.</p></div></div>
      {!active?<SupporterLogin mode={mode} email={email} password={password} show={show} error={error} onMode={changeMode} setEmail={setEmail} setPassword={setPassword} setShow={setShow} authenticate={authenticate} onSample={fillSampleCredentials} enter={enter}/>:<>
        <div className="supporter-dashboard-head"><div><span className="supporter-kicker">02 / YOUR SUPPORTER SPACE</span><h2 ref={heading}>Welcome, {profile.name==="Demo Beacon"?"Beacon":profile.name}.</h2><p>Demo supporter · {profile.email}</p></div><button type="button" className="supporter-outline" onClick={leave}><LogOut size={17}/> Exit preview</button></div>
        <div className="supporter-dashboard">
          <SupporterNavigation tab={tab} changeTab={changeTab}/>
          <div className="supporter-panel">
          {tab==="overview"&&<SupporterOverview passCount={passCount} submissionCount={posts.length} changeTab={changeTab}/>}
          {tab==="vote"&&<MonthlyVote />}
          {tab==="tickets"&&<><h3>My tickets</h3><p>You have {passCount} demonstration passes saved on this browser. These are not account-linked entry tickets.</p><div className="supporter-quick"><a href="/account/tickets">View digital passes <ArrowUpRight size={17}/></a><a href="/tickets">Explore ticket booking <ArrowUpRight size={17}/></a></div></>}
          {tab==="orders"&&<><h3>Shop & orders</h3><p>Explore jerseys, scarves and club merchandise. Your preview bag and wishlist are available in the club store.</p><div className="supporter-empty"><ShoppingBag size={32}/><strong>No completed orders</strong><p>Real checkout and account order history are not connected.</p></div><a className="supporter-primary" href="/store">Visit club store <ArrowUpRight size={18}/></a></>}
          {tab==="blog"&&<SupporterBlogEditor submit={submit} draft={draft} setDraft={setDraft} images={images} setImages={setImages} preview={preview} setPreview={setPreview} author={profile.name} error={error} notice={notice} changeTab={changeTab}/>}
          {tab==="submissions"&&<SupporterSubmissions posts={posts} changeTab={changeTab} onRemove={removePost}/>}
          {tab==="profile"&&<SupporterProfile profile={profile} onSave={setProfile}/>}
          </div>
        </div>
      </>}
    </div>
  </div>;
}
export function SupporterVoice(){return <section className="wrap block supporter-voice"><div><span className="kicker">THE SUPPORTER VOICE</span><h2>From the stands.</h2><p>Share your matchday stories and opinions. Fan articles will appear here only after a future admin review system is connected.</p></div><a href="/account" className="button">WRITE A STORY <ArrowUpRight size={17}/></a></section>;}
