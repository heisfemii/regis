import {useEffect,useMemo,useState} from 'react';
import {SCENARIOS,recipients,draft} from '../services/mailDrafts';
import {useSettings} from '../context/SettingsContext';
import {useToast} from '../context/ToastContext';import {auth} from '../services/firebase';
// Pick a situation and a customer, edit the draft, and send it straight from the dashboard.
const card={background:'#ebe9e2',border:0,borderRadius:14,padding:'10px 14px',textAlign:'left',cursor:'pointer',font:'inherit',display:'flex',flexDirection:'column',gap:2};
export default function MailDrafts({o,u,adm,sid:sidProp,bare,pick}){
 const {whatsapp}=useSettings(),toast=useToast(),[sidS,setSidS]=useState(SCENARIOS[0].id),[rk,setRk]=useState(''),[f,setF]=useState({to:'',subject:'',body:''}),[busy,setBusy]=useState(false),[sent,setSent]=useState({});
 const sid=sidProp??sidS,sc=SCENARIOS.find(x=>x.id===sid),recs=useMemo(()=>recipients(sc,{o,u,adm}),[sc,o,u,adm]);
 const rec=recs.find(x=>x.key===rk);
 useEffect(()=>{setRk(recs[0]?.key||'')},[sid]);
 useEffect(()=>{if(pick?.rk)setRk(pick.rk)},[pick?.n]);
 useEffect(()=>{if(rec)setF(draft(sc,rec,whatsapp))},[rk,sid]);
 const set=(k,v)=>setF(p=>({...p,[k]:v})),open=/\[[^\]]+\]/.test(f.body+f.subject),noPromo=sc.marketing&&rec&&rec.ctx.marketing===false;
 // Sends from the website itself (through the server), so no email app needs to open.
 const post=async test=>{
  if(!test){if(open)return toast('Fill in the [brackets] first.');if(!window.confirm(`Send this email to ${f.to}?`))return}
  setBusy(true);
  try{const t=await auth.currentUser.getIdToken(),r=await fetch('/api/send-mail',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({to:f.to,subject:f.subject,body:f.body,test:!!test,marketing:!!sc.marketing,recipientId:rec.key})}),j=await r.json().catch(()=>({error:'Server error '+r.status}));
   if(!r.ok)throw new Error(j.error);toast(test?'Test sent to your email':`Email sent to ${f.to}`);if(!test)setSent(p=>({...p,[sid+':'+rk]:true}))}
  catch(e){toast(e.message||'Could not send')}
  setBusy(false)};
 const copy=t=>navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('Could not copy'));
 return <div className={bare?undefined:'panel'}>{!bare&&<><h2>Mail drafts</h2>
  <p className="muted">Pick a situation and a customer. The draft fills itself in, so you only edit and send.</p>
  <div className="chips" style={{margin:'12px 0'}}>{SCENARIOS.map(s=><button type="button" key={s.id} className={s.id===sid?'on':''} aria-pressed={s.id===sid} onClick={()=>setSidS(s.id)}>{s.title}</button>)}</div></>}
  <p className="muted">{sc.help}</p>
  <p className="muted" style={{margin:'14px 0 8px'}}>{recs.length?`${recs.length} customer${recs.length===1?'':'s'} match${recs.length===1?'es':''} right now. Tap one:`:'Nobody matches this right now. You can still pick anyone below.'}</p>
  {recs.length>0&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))',gap:10,marginBottom:12}}>{recs.slice(0,8).map(r=><button type="button" key={r.key} style={{...card,outline:r.key===rk?'2px solid #4a5232':'none'}} onClick={()=>setRk(r.key)}><b>{r.label}</b><span className="muted" style={{fontSize:13}}>{r.sub}</span>{sent[sid+':'+r.key]&&<span className="tag paid" style={{alignSelf:'flex-start',marginTop:4}}>Sent</span>}</button>)}</div>}
  {recs.length>8&&<label style={{display:'block',marginBottom:14}}><span className="muted">Or pick anyone else on the list</span><select value={rk} onChange={e=>setRk(e.target.value)} style={{width:'100%'}}>{recs.map(r=><option key={r.key} value={r.key}>{r.label}</option>)}</select></label>}
  {rec&&<div style={{display:'flex',flexDirection:'column',gap:10,maxWidth:640}}>
   {noPromo&&<p style={{color:'#a33'}}>This customer turned off promo emails. Don't send this one.</p>}
   <input aria-label="To" placeholder="To" value={f.to} onChange={e=>set('to',e.target.value)}/>
   <input aria-label="Subject" placeholder="Subject" value={f.subject} onChange={e=>set('subject',e.target.value)}/>
   <textarea aria-label="Email" rows={16} value={f.body} onChange={e=>set('body',e.target.value)}/>
   {open&&<p className="muted">Fill in the [brackets] to be able to send. You can still send a test to yourself.</p>}
   <div className="ctas left"><button type="button" className="pill" disabled={busy||!f.to||open||noPromo} onClick={()=>post(false)}>{busy?'Sending…':sent[sid+':'+rk]?'Send again':'Send email'}</button><button type="button" className="pill ghost" disabled={busy} onClick={()=>post(true)}>Send test to me</button><button type="button" className="pill ghost" onClick={()=>copy(f.body)}>Copy email</button></div>
  </div>}
 </div>}