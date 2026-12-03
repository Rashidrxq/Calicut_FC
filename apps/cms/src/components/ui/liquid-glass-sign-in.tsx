import {useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties,type FormEvent,type PointerEvent,type ReactNode} from 'react';
import {Eye,EyeOff,ShieldCheck} from 'lucide-react';
import crest from '../../../../../public/crest.webp';
import './liquid-glass-sign-in.css';

function lensMap(w:number,h:number){
  const bezel=20;
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x" x2="1"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#00f"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="8"/></filter></defs><rect width="${w}" height="${h}" rx="30" fill="url(#x)"/><rect width="${w}" height="${h}" rx="30" fill="url(#y)" style="mix-blend-mode:difference"/><rect x="${bezel}" y="${bezel}" width="${Math.max(1,w-2*bezel)}" height="${Math.max(1,h-2*bezel)}" rx="22" fill="#808080" filter="url(#b)"/></svg>`);
}
function Roll({text}:{text:string}){return <span className="lgs__roll" aria-hidden="true">{[...text].map((c,i)=><span key={i} style={{'--i':i} as CSSProperties}>{c===' '?'\u00a0':c}</span>)}</span>}
export function GlassShell({children}:{children:ReactNode}){
  const uid=useId(),panel=useRef<HTMLDivElement>(null),[box,setBox]=useState({w:0,h:0}),[refract,setRefract]=useState(false),[reduced,setReduced]=useState(false);
  useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setReduced(mq.matches);sync();mq.addEventListener('change',sync);setRefract(/Chrome\//.test(navigator.userAgent)&&CSS.supports('backdrop-filter','url(#x) blur(1px)'));return()=>mq.removeEventListener('change',sync)},[]);
  useLayoutEffect(()=>{const el=panel.current;if(!el)return;const read=()=>setBox({w:el.offsetWidth,h:el.offsetHeight});read();const ro=new ResizeObserver(read);ro.observe(el);return()=>ro.disconnect()},[]);
  const lens=refract&&!reduced&&box.w>40&&box.h>40;
  const light=(e:PointerEvent<HTMLDivElement>)=>{if(reduced||e.pointerType==='touch')return;const el=e.currentTarget,r=el.getBoundingClientRect();el.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');el.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')};
  return <main className="lgs" data-motion={reduced?'reduced':'full'}><div className="lgs__aurora" aria-hidden="true"><span/><span/><span/><span/></div><div className="lgs__lines" aria-hidden="true"/><div ref={panel} className="lgs__panel" onPointerMove={light}>
    {lens&&<svg className="lgs__defs" width="0" height="0" aria-hidden="true"><filter id={uid} x="0" y="0" width={box.w} height={box.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feImage href={lensMap(box.w,box.h)} width={box.w} height={box.h} result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="-36" xChannelSelector="R" yChannelSelector="B"/></filter></svg>}
    <div className="lgs__glass" aria-hidden="true" style={lens?{backdropFilter:`url(#${uid}) blur(8px) saturate(1.3)`}:undefined}/><span className="lgs__rim" aria-hidden="true"/>
    <div className="lgs__content"><img className="lgs__crest" src={crest} alt="Calicut FC crest" width="72" height="72"/><div className="lgs__eyebrow">CALICUT FOOTBALL CLUB</div>{children}<div className="lgs__foot"><ShieldCheck size={16} aria-hidden="true"/> Club management workspace</div></div>
  </div><p className="lgs__signature">CALICUT FC · CONTENT MANAGEMENT SYSTEM</p></main>
}
export function LiquidGlassSignIn({authenticate,onLogin}:{authenticate:(email:string,password:string)=>boolean;onLogin:()=>void}){
  const uid=useId(),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[error,setError]=useState('');
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!authenticate(email,password)){setError('Invalid development credentials');return}setPassword('');setError('');onLogin()};
  return <GlassShell><h1>Welcome back</h1><p className="lgs__sub">Club administration portal · Local development</p><form className="lgs__form" onSubmit={submit}><label>Email<input autoComplete="username" type="email" required value={email} onChange={e=>{setEmail(e.target.value);setError('')}} aria-invalid={!!error} aria-describedby={error?uid:undefined}/></label><label htmlFor={uid+'-pw'}>Password</label><div className="lgs__password"><input id={uid+'-pw'} autoComplete="current-password" type={visible?'text':'password'} required value={password} onChange={e=>{setPassword(e.target.value);setError('')}} aria-invalid={!!error} aria-describedby={error?uid:undefined}/><button type="button" className="lgs__toggle" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div>{error&&<p id={uid} role="alert" className="lgs__error">{error}</p>}<button className="lgs__submit" type="submit" aria-label="Sign in"><Roll text="Sign in"/></button></form></GlassShell>
}
export function GlassPreview({onEnter}:{onEnter:()=>void}){return <GlassShell><h1>Calicut FC CMS preview</h1><p className="lgs__sub">Private design preview</p><p className="lgs__notice">Access is controlled by Vercel. Mock content only. No changes reach the website or database.</p><button type="button" className="lgs__submit" aria-label="Open demo dashboard" onClick={onEnter}><Roll text="Open demo dashboard"/></button></GlassShell>}
