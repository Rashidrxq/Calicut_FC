import {useEffect, useState} from 'react';
import {startAuthentication, startRegistration} from '@simplewebauthn/browser';
import {GlassShell} from '../../components/ui/liquid-glass-sign-in';

export const adminMode = import.meta.env.MODE === 'cms-admin';
const base = '/api/v1/admin/auth/';
async function post(path:string, body:unknown) {
  const response = await fetch(base + path, {method:'POST', credentials:'same-origin',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}
export function useAdminSession(signed:boolean, setSigned:(value:boolean)=>void) {
  useEffect(()=>{
    if (!adminMode) return;
    let active=true;
    const refresh=async()=>{
      try {
        const response=await fetch(base+'session',{credentials:'same-origin',cache:'no-store'});
        const valid=response.ok && (await response.json()).authenticated===true;
        if(active) setSigned(valid);
      } catch { if(active) setSigned(false); }
    };
    void refresh();
    window.addEventListener('focus',refresh);
    const timer=window.setInterval(refresh,60000);
    return ()=>{active=false;window.removeEventListener('focus',refresh);window.clearInterval(timer)};
  },[signed,setSigned]);
}
export async function logoutAdmin() { await post('logout',{}); }
export function AdminAccess({onLogin}:{onLogin:()=>void}) {
  const [mode,setMode]=useState<'password'|'passkey'|'enroll'|'passkey-enroll'|'reset'>('password'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[show,setShow]=useState(false),[invite,setInvite]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if((mode==='enroll'||mode==='reset')&&password!==confirm){setError('Passwords do not match.');return}
    setBusy(true);setError('');
    try {
      if(mode==='reset'){await post('password/reset',{email:email.trim(),password,code:invite.trim()});changeMode('password');setMessage('Password reset. Sign in with your new password.');return}
      if(mode==='password'||mode==='enroll'){await post(mode==='password'?'password/login':'password/enroll',{email:email.trim(),password,...(mode==='enroll'?{invite:invite.trim()}:{})})}else{const options=await post('options',mode==='passkey-enroll'?{invite:invite.trim()}:{});const credential=mode==='passkey-enroll'?await startRegistration({optionsJSON:options}):await startAuthentication({optionsJSON:options});await post('verify',credential)}
      setInvite('');setPassword('');setConfirm('');onLogin();
    } catch {setError('Sign-in could not be completed. Check your credentials or invitation, or retry later.')}
    finally {setBusy(false)}
  }
  const enrolling=mode==='enroll'||mode==='passkey-enroll',usesPassword=mode==='password'||mode==='enroll'||mode==='reset',settingPassword=enrolling||mode==='reset';
  const changeMode=(next:typeof mode)=>{setMode(next);setError('');setMessage('');setInvite('');setPassword('');setConfirm('');setShow(false)};
  return <GlassShell><h1>{mode==='reset'?'Reset password':enrolling?'Accept invitation':'Welcome back'}</h1><p className="lgs__sub">Calicut FC administration</p>
    <form className="lgs__form" onSubmit={submit}>
      {usesPassword&&<><label>Email<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type={show?'text':'password'} autoComplete={settingPassword?'new-password':'current-password'} required minLength={settingPassword?15:undefined} maxLength={256} value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="button" aria-pressed={show} onClick={()=>setShow(v=>!v)}>{show?'Hide password':'Show password'}</button>{settingPassword&&<><p>Use at least 15 characters. A unique passphrase is recommended.</p><label>Confirm password<input type={show?'text':'password'} autoComplete="new-password" required minLength={15} maxLength={256} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>}</>}
      {(enrolling||mode==='reset')&&<label>{mode==='reset'?'Recovery code':'Invitation code'}<input type="password" autoComplete="off" required maxLength={43} value={invite} onChange={e=>setInvite(e.target.value)}/></label>}
      {mode==='reset'&&<p>Contact your authorized database operator for a private recovery code after identity verification.</p>}{message&&<p role="status">{message}</p>}{error&&<p role="alert" className="lgs__error">{error}</p>}
      <button className="lgs__submit" disabled={busy}>{busy?'Verifying…':mode==='reset'?'Reset password':mode==='password'?'Sign in':mode==='enroll'?'Create administrator password':mode==='passkey'?'Continue with passkey':'Create admin passkey'}</button>
      {mode==='password'?<><button type="button" disabled={busy} onClick={()=>changeMode('passkey')}>Sign in with passkey</button><button type="button" disabled={busy} onClick={()=>changeMode('enroll')}>Use an invitation</button><button type="button" disabled={busy} onClick={()=>changeMode('reset')}>Forgot password?</button></>:<><button type="button" disabled={busy} onClick={()=>changeMode('password')}>Back to sign in</button>{mode==='enroll'&&<button type="button" disabled={busy} onClick={()=>changeMode('passkey-enroll')}>Set up passkey instead</button>}</>}
    </form><p className="lgs__sub">Authorized administrators only</p></GlassShell>;
}

export function PasswordSettings({onChanged}:{onChanged:()=>void}) {
 const [current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setError('');if(next!==confirm||current===next){setError('Choose a different password and confirm it correctly.');return}setBusy(true);try{await post('password/change',{currentPassword:current,newPassword:next});setCurrent('');setNext('');setConfirm('');onChanged()}catch{setError('Password change failed. Check your current password or retry later.')}finally{setBusy(false)}}
 return <section className="panel"><h2>Account security</h2><p>Changing your password signs you out of every session. Passkey-only accounts require operator assistance.</p><form className="lgs__form" onSubmit={submit}><label>Current password<input type="password" autoComplete="current-password" required maxLength={256} value={current} onChange={e=>setCurrent(e.target.value)}/></label><label>New password<input type="password" autoComplete="new-password" required minLength={15} maxLength={256} value={next} onChange={e=>setNext(e.target.value)}/></label><label>Confirm new password<input type="password" autoComplete="new-password" required minLength={15} maxLength={256} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Verifying…':'Change password'}</button></form></section>
}
