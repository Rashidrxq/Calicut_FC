import React from "react";
import {ArrowRight,ArrowUpRight,Eye,EyeOff,Ticket,ShoppingBag,PenLine} from "lucide-react";

export function SupporterLogin({mode,email,password,show,error,onMode,setEmail,setPassword,setShow,authenticate,onSample,enter}){
  return <div className="supporter-login-layout">
        <div className="supporter-auth"><div className="supporter-tabs" aria-label="Account form"><button type="button" aria-pressed={mode==="login"} onClick={()=>onMode("login")}>Sign in</button><button type="button" aria-pressed={mode==="signup"} onClick={()=>onMode("signup")}>Create account</button></div>
          <span className="supporter-kicker">01 / THE BEACONS</span><h2>{mode==="signup"?"Join the Beacons.":"Welcome back."}</h2><p>Explore the account experience using sample credentials only.</p>
          <form onSubmit={authenticate} autoComplete="off"><label htmlFor="supporter-email">Email address</label><input id="supporter-email" type="email" autoComplete="off" required maxLength={254} placeholder="supporter@example.com" value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="supporter-password">Password</label><div className="supporter-password"><input id="supporter-password" type={show?"text":"password"} autoComplete="off" required maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Sample password"/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{mode==="signup"&&<small>This only previews registration; it does not create an account.</small>}<button type="button" className="supporter-fill" onClick={onSample}>Use sample credentials</button><button type="submit" className="supporter-primary">{mode==="signup"?"Preview registration":"Preview sign in"} <ArrowRight size={18}/></button></form>
          {error&&<p className="supporter-error" role="alert">{error}</p>}<button type="button" className="supporter-guest" onClick={enter}>Explore demo dashboard without signing in <ArrowUpRight size={15}/></button>
        </div>
        <aside className="supporter-welcome"><img src="/crest.webp" alt="" width="62" height="73"/><span>MEMBERSHIP / CONCEPT</span><h2>More than<br/>a match.</h2><p>Everything you love about Calicut, in one supporter space.</p><div><Ticket size={21}/> Matchday tickets</div><div><ShoppingBag size={21}/> Club merchandise</div><div><PenLine size={21}/> Your stories, your voice</div></aside>
      </div>;
}
