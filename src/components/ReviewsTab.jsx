import {useEffect,useState} from 'react';import {adminReviews,setReviewPublished,deleteReview} from '../services/reviewApi';import {Stars} from './ReviewCard';import {fmtDate} from '../services/config';
// Admin: read what customers wrote and decide what appears on the website.
export default function ReviewsTab({toast}){
 const [list,setList]=useState(null),[waiting,setWaiting]=useState(0),[del,setDel]=useState(null),[busy,setBusy]=useState('');
 const load=()=>adminReviews().then(j=>{setList(j.reviews);setWaiting(j.waiting)}).catch(e=>{setList([]);toast(e.message)});
 useEffect(()=>{load()},[]);
 const act=async(id,fn,m)=>{setBusy(id);try{await fn();toast(m);await load()}catch(e){toast(e.message)}setBusy('');setDel(null)};
 const pub=list?.filter(r=>r.published).length||0;
 return <div className="panel"><h2>Customer reviews</h2>
  <p className="muted">A review email is sent automatically when you mark an order delivered. Reviews stay hidden until you publish them. {list?`${list.length} received · ${pub} published`:''}{waiting>0?` · ${waiting} waiting for a customer to reply`:''}</p>
  {list===null&&<p className="muted" aria-busy="true">Loading…</p>}
  {list&&!list.length&&<p className="center">No reviews yet.</p>}
  {list?.map(r=><div className="orow" key={r.id}>
   <div className="ohead"><div><Stars n={r.rating} size={16}/> <b>{r.title}</b></div><span className={'tag '+(r.published?'paid':'')}>{r.published?'Published':'Hidden'}</span></div>
   <p style={{margin:'8px 0'}}>{r.text}</p>
   <p className="muted">Shown as <b>{r.name}</b> ({r.nameMode==='initials'?'initials':'full name'}) · {r.customer}{r.email?` · ${r.email}`:''} · {r.items?.join(', ')} · {r.at?fmtDate({toDate:()=>new Date(r.at)}):''}</p>
   <div className="ctas left"><button className="pill" disabled={busy===r.id} onClick={()=>act(r.id,()=>setReviewPublished(r.id,!r.published),r.published?'Review hidden':'Review published on the website')}>{r.published?'Hide from website':'Publish on website'}</button>
    {del===r.id?<><button className="pill ghost" disabled={busy===r.id} onClick={()=>act(r.id,()=>deleteReview(r.id),'Review deleted')}>Yes, delete it</button><button className="pill ghost" onClick={()=>setDel(null)}>Keep</button></>:<button className="pill ghost" onClick={()=>setDel(r.id)}>Delete</button>}</div>
  </div>)}</div>}