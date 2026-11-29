import {useEffect,useState} from 'react';
import {SCENARIOS} from '../services/mailDrafts';
import {TEMPLATES} from '../services/templates';
import MailDrafts from './MailDrafts';
// One place to write any email: to a single customer (ready-made drafts) or to everyone subscribed (promotions).
export default function EmailTab({o,u,adm,w,emails,mail,setMail,tpl,pickTpl,send,busy,toast,target}){
 const [mode,setMode]=useState('one'),[sid,setSid]=useState(SCENARIOS[0].id),needsWatch=TEMPLATES.find(t=>t.id===tpl)?.watch;
 useEffect(()=>{if(target?.sid){setMode('one');setSid(target.sid)}},[target?.n]);
 return <div className="panel"><h2>Email</h2>
  <p className="muted">Write to one customer, or send a promotion to everyone who is subscribed.</p>
  <h3>To one customer</h3>
  <div className="chips" role="group" aria-label="Emails to one customer" style={{margin:'8px 0 18px'}}>{SCENARIOS.map(s=><button type="button" key={s.id} className={mode==='one'&&s.id===sid?'on':''} aria-pressed={mode==='one'&&s.id===sid} onClick={()=>{setMode('one');setSid(s.id)}}>{s.title}</button>)}</div>
  <h3>To everyone subscribed ({emails.length})</h3>
  <div className="chips" role="group" aria-label="Promotions to everyone" style={{margin:'8px 0 20px'}}>{TEMPLATES.map(t=><button type="button" key={t.id} className={mode==='all'&&t.id===tpl?'on':''} aria-pressed={mode==='all'&&t.id===tpl} onClick={()=>{setMode('all');pickTpl(t.id,mail.watchId)}}>{t.label}</button>)}</div>
  <div style={{borderTop:'1px solid #e4e1d8',paddingTop:18}}>
   {mode==='one'&&<MailDrafts bare o={o} u={u} adm={adm} sid={sid} pick={target}/>}
   {mode==='all'&&<div style={{display:'flex',flexDirection:'column',gap:10,maxWidth:640}}>
    <p className="muted">Goes to {emails.length} subscribed customers. Unsubscribed customers are skipped.</p>
    {needsWatch&&<select aria-label="Watch" value={mail.watchId} onChange={e=>pickTpl(tpl,e.target.value)}><option value="">Choose a watch…</option>{w.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>}
    <input placeholder="Subject" aria-label="Subject" value={mail.subject} onChange={e=>setMail({...mail,subject:e.target.value})}/>
    <textarea rows="10" placeholder="Your message" aria-label="Message" value={mail.message} onChange={e=>setMail({...mail,message:e.target.value})}/>
    <p className="muted">Write {'{name}'} to insert each customer’s first name. Every email gets an unsubscribe link automatically.</p>
    <div className="ctas left"><button className="pill" disabled={busy||!emails.length} onClick={()=>send(false)}>{busy?'Sending…':`Send to ${emails.length} customers`}</button><button className="pill ghost" disabled={busy} onClick={()=>send(true)}>Send test to me</button><button className="pill ghost" onClick={()=>navigator.clipboard.writeText(emails.join(', ')).then(()=>toast('Emails copied'))}>Copy emails</button></div>
   </div>}
  </div>
 </div>}