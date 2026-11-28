import {useEffect,useMemo,useState} from 'react';
import {SCENARIOS,recipients,draft} from '../services/mailDrafts';
import {useSettings} from '../context/SettingsContext';
import {useToast} from '../context/ToastContext';
// Admin tab: pick a situation, pick the customer, edit the draft, then open it in Gmail or your email app.
const card={background:'#ebe9e2',border:0,borderRadius:14,padding:'10px 14px',textAlign:'left',cursor:'pointer',font:'inherit',display:'flex',flexDirection:'column',gap:2};
export default function MailDrafts({o,u,adm}){
 const {whatsapp}=useSettings(),toast=useToast(),[sid,setSid]=useState(SCENARIOS[0].id),[rk,setRk]=useState(''),[f,setF]=useState({to:'',subject:'',body:''});
 const sc=SCENARIOS.find(x=>x.id===sid),recs=useMemo(()=>recipients(sc,{o,u,adm}),[sc,o,u,adm]);
 const rec=recs.find(x=>x.key===rk);
 useEffect(()=>{setRk(recs[0]?.key||'')},[sid]);
 useEffect(()=>{if(rec)setF(draft(sc,rec,whatsapp))},[rk,sid]);
 const set=(k,v)=>setF(p=>({...p,[k]:v})),open=/\[[^\]]+\]/.test(f.body+f.subject),noPromo=sc.marketing&&rec&&rec.ctx.marketing===false;
 const gmail=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(f.to)}&su=${encodeURIComponent(f.subject)}&body=${encodeURIComponent(f.body)}`,mailto=`mailto:${encodeURIComponent(f.to)}?subject=${encodeURIComponent(f.subject)}&body=${encodeURIComponent(f.body)}`;
 const copy=t=>navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('Could not copy'));
 return <div className="panel"><h2>Mail drafts</h2>
  <p className="muted">Pick a situation and a customer. The draft fills itself in, so you only edit and send.</p>
  <div className="chips" style={{margin:'12px 0'}}>{SCENARIOS.map(s=><button type="button" key={s.id} className={s.id===sid?'on':''} aria-pressed={s.id===sid} onClick={()=>setSid(s.id)}>{s.title}</button>)}</div>
  <p className="muted">{sc.help}</p>
  <p className="muted" style={{margin:'14px 0 8px'}}>{recs.length?`${recs.length} customer${recs.length===1?'':'s'} match${recs.length===1?'es':''} right now. Tap one:`:'Nobody matches this right now. You can still pick anyone below.'}</p>
  {recs.length>0&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))',gap:10,marginBottom:12}}>{recs.slice(0,8).map(r=><button type="button" key={r.key} style={{...card,outline:r.key===rk?'2px solid #4a5232':'none'}} onClick={()=>setRk(r.key)}><b>{r.label}</b><span className="muted" style={{fontSize:13}}>{r.sub}</span></button>)}</div>}
  {recs.length>8&&<label style={{display:'block',marginBottom:14}}><span className="muted">Or pick anyone else on the list</span><select value={rk} onChange={e=>setRk(e.target.value)} style={{width:'100%'}}>{recs.map(r=><option key={r.key} value={r.key}>{r.label}</option>)}</select></label>}
  {rec&&<div style={{display:'flex',flexDirection:'column',gap:10,maxWidth:640}}>
   {noPromo&&<p style={{color:'#a33'}}>This customer turned off promo emails. Don't send this one.</p>}
   <input aria-label="To" placeholder="To" value={f.to} onChange={e=>set('to',e.target.value)}/>
   <input aria-label="Subject" placeholder="Subject" value={f.subject} onChange={e=>set('subject',e.target.value)}/>
   <textarea aria-label="Email" rows={16} value={f.body} onChange={e=>set('body',e.target.value)}/>
   {open&&<p className="muted">Fill in the [brackets] before you send.</p>}
   <div className="ctas left"><a className="pill" href={gmail} target="_blank" rel="noreferrer">Open in Gmail</a><a className="pill ghost" href={mailto}>Open in email app</a><button type="button" className="pill ghost" onClick={()=>copy(f.body)}>Copy email</button></div>
  </div>}
 </div>}