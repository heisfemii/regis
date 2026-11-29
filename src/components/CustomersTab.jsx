import {useMemo,useState} from 'react';
import {naira,fmtDate} from '../services/config';
import {TEMPLATES} from '../services/templates';
import {setMarketing} from '../services/orders';
import MailDrafts from './MailDrafts';
// One tab for everything about customers: who they are, bulk promotions, and one-to-one email drafts.
const SORTS=[['new','Newest first'],['old','Oldest first'],['name','Name A to Z'],['credits','Most credits'],['orders','Most orders'],['spend','Highest spend']];
const FILTERS=[['all','Everyone'],['ordered','Has ordered'],['none','No orders yet'],['unsub','Unsubscribed']];
const ms=t=>t?.toDate?t.toDate().getTime():t?.seconds?t.seconds*1000:0;
const CMP={new:(a,b)=>ms(b.createdAt)-ms(a.createdAt),old:(a,b)=>ms(a.createdAt)-ms(b.createdAt),name:(a,b)=>(a.name||'').localeCompare(b.name||''),credits:(a,b)=>(b.credits||0)-(a.credits||0),orders:(a,b)=>b.n-a.n,spend:(a,b)=>b.spent-a.spent};
export default function CustomersTab({cu,u,o,adm,w,emails,mail,setMail,tpl,pickTpl,send,busy,run,toast}){
 const [view,setView]=useState('people'),[q,setQ]=useState(''),[sort,setSort]=useState('new'),[flt,setFlt]=useState('all');
 const rows=useMemo(()=>{const by={};for(const x of o){if(x.status==='cancelled'||!x.uid)continue;const r=by[x.uid]=by[x.uid]||{n:0,spent:0};r.n++;if(x.status==='paid')r.spent+=x.total||0}
  return cu.map(x=>({...x,n:by[x.id]?.n||0,spent:by[x.id]?.spent||0}))},[cu,o]);
 const s=q.trim().toLowerCase(),list=rows.filter(x=>(!s||(x.name||'').toLowerCase().includes(s)||(x.email||'').toLowerCase().includes(s))&&(flt==='all'||(flt==='ordered'&&x.n>0)||(flt==='none'&&x.n===0)||(flt==='unsub'&&x.marketing===false))).sort(CMP[sort]);
 const unsub=cu.filter(x=>x.marketing===false).length,ordered=rows.filter(x=>x.n>0).length,credits=cu.reduce((a,x)=>a+(x.credits||0),0);
 const views=[['people',`Customers (${cu.length})`],['promo','Send a promotion'],['drafts','Email drafts']];
 return <>
  <div className="stats"><div className="stat g"><span>Customers</span><b>{cu.length}</b></div><div className="stat"><span>Have ordered</span><b>{ordered}</b></div><div className="stat"><span>Subscribed</span><b>{cu.length-unsub}</b></div><div className="stat"><span>Credits owed</span><b>{naira(credits)}</b></div></div>
  <div className="chips" role="tablist" aria-label="Customer tools" style={{margin:'4px 0 16px'}}>{views.map(([k,l])=><button type="button" key={k} role="tab" aria-selected={view===k} className={view===k?'on':''} onClick={()=>setView(k)}>{l}</button>)}</div>
  {view==='people'&&<div className="panel"><h2>Customers ({list.length}{list.length!==cu.length?` of ${cu.length}`:''})</h2>
   <div className="fgrid"><input type="search" placeholder="Search by name or email" aria-label="Search customers" value={q} onChange={e=>setQ(e.target.value)}/><select aria-label="Sort customers" value={sort} onChange={e=>setSort(e.target.value)}>{SORTS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></div>
   <div className="chips" style={{margin:'12px 0 16px'}}>{FILTERS.map(([k,l])=><button type="button" key={k} className={flt===k?'on':''} aria-pressed={flt===k} onClick={()=>setFlt(k)}>{l}{k==='unsub'?` (${unsub})`:''}</button>)}</div>
   {!cu.length&&<p className="muted">No customers yet.</p>}{!!cu.length&&!list.length&&<p className="muted">No customers match.</p>}
   {list.map(x=><div className="arow" key={x.id} style={{flexWrap:'wrap',gap:10}}><div className="grow" style={{minWidth:200}}><b>{x.name||'No name'}</b><p className="muted">{x.email} · joined {fmtDate(x.createdAt)}</p><p className="muted">{x.n?`${x.n} order${x.n===1?'':'s'} · ${naira(x.spent)} spent`:'No orders yet'} · {naira(x.credits)} credits</p></div>
    <span className={'tag '+(x.marketing===false?'':'paid')}>{x.marketing===false?'Unsubscribed':'Subscribed'}</span>
    {x.email&&<a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(x.email)}`} target="_blank" rel="noreferrer">Email</a>}
    <a href="#" onClick={e=>{e.preventDefault();run(()=>setMarketing(x.id,x.marketing===false),'Updated')}}>{x.marketing===false?'Add back':'Remove from promotions'}</a></div>)}
  </div>}
  {view==='promo'&&<div className="panel"><h2>Send a promotion</h2><p className="muted">Goes to {emails.length} subscribed customers. Unsubscribed customers are skipped.</p>
   <div className="fgrid"><select aria-label="Template" value={tpl} onChange={e=>pickTpl(e.target.value,mail.watchId)}>{TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select>
   {TEMPLATES.find(t=>t.id===tpl)?.watch&&<select aria-label="Watch" value={mail.watchId} onChange={e=>pickTpl(tpl,e.target.value)}><option value="">Choose a watch…</option>{w.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>}</div>
   <input placeholder="Subject" value={mail.subject} onChange={e=>setMail({...mail,subject:e.target.value})}/><textarea rows="8" placeholder="Your message" value={mail.message} onChange={e=>setMail({...mail,message:e.target.value})}/>
   <p className="muted">Write {'{name}'} to insert each customer’s first name. Every email gets an unsubscribe link automatically.</p>
   <div className="ctas left"><button className="pill" disabled={busy||!emails.length} onClick={()=>send(false)}>{busy?'Sending…':`Send to ${emails.length} customers`}</button><button className="pill ghost" disabled={busy} onClick={()=>send(true)}>Send test to me</button><button className="pill ghost" onClick={()=>navigator.clipboard.writeText(emails.join(', ')).then(()=>toast('Emails copied'))}>Copy emails</button></div></div>}
  {view==='drafts'&&<MailDrafts o={o} u={u} adm={adm}/>}
 </>}