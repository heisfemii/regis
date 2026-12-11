import {useEffect,useState} from 'react';import {useParams,useSearchParams,Link} from 'react-router-dom';
import '../extras.css';import ReviewCard,{Stars} from '../components/ReviewCard';import {getReviewInfo,submitReview,displayName} from '../services/reviewApi';
export default function Review(){
 const {id}=useParams(),t=useSearchParams()[0].get('t')||'';
 const [info,setInfo]=useState(null),[err,setErr]=useState(''),[step,setStep]=useState('form'),[busy,setBusy]=useState(false);
 const [rating,setRating]=useState(0),[title,setTitle]=useState(''),[text,setText]=useState(''),[mode,setMode]=useState('full'),[msg,setMsg]=useState('');
 useEffect(()=>{document.title='Write a review | Regis';getReviewInfo(id,t).then(setInfo).catch(e=>setErr(e.message));return()=>{document.title='Regis | Curated Watches'}},[id,t]);
 const check=()=>rating<1?'Choose a star rating.':title.trim().length<3?'Give your review a short title.':text.trim().length<10?'Write a little more about your experience (at least 10 characters).':'';
 const preview=()=>{const m=check();setMsg(m);if(!m)setStep('preview')};
 const send=async()=>{setBusy(true);setMsg('');try{await submitReview({id,t,rating,title,text,nameMode:mode});setStep('done')}catch(e){setMsg(e.message)}setBusy(false)};
 if(err)return <div className="rv-page"><h1>Review link</h1><p className="lead">{err}</p><Link className="pill" to="/shop">Back to the shop</Link></div>;
 if(!info)return <div className="rv-page" aria-busy="true"><p className="muted">Loading…</p></div>;
 if(info.submitted||step==='done')return <div className="rv-page"><h1>{step==='done'?'Thank you!':'Review received'}</h1><p className="lead">{step==='done'?'We have your review. It will appear on our website once we have approved it.':'You have already sent a review for this order. Thank you!'}</p><Link className="pill" to="/shop">Back to the shop</Link></div>;
 const shown={rating,title:title.trim(),text:text.trim(),name:displayName(info.customer,mode),at:Date.now()};
 return <div className="rv-page">
  {step==='form'?<>
   <h1>How was your watch?</h1><p className="lead">{info.items?.length?`Your order: ${info.items.join(', ')}.`:''} Your honest review helps other buyers.</p>
   <div className="rv-form">
    <fieldset><legend>Your rating</legend><div className="rv-pick" role="radiogroup" aria-label="Star rating">{[1,2,3,4,5].map(i=><button type="button" key={i} role="radio" aria-checked={rating===i} aria-label={`${i} star${i>1?'s':''}`} className={i<=rating?'on':''} onClick={()=>setRating(i)}><svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg></button>)}</div></fieldset>
    <label>Title<input value={title} maxLength={80} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Exactly as pictured"/></label>
    <label>Your review<textarea value={text} maxLength={600} rows={5} onChange={e=>setText(e.target.value)} placeholder="Tell other buyers about the watch, the packaging and the delivery."/><span className="muted">{text.length}/600</span></label>
    <fieldset><legend>How should your name appear?</legend>
     <label className="rv-opt"><input type="radio" name="nm" checked={mode==='full'} onChange={()=>setMode('full')}/> <span>{displayName(info.customer,'full')}</span></label>
     <label className="rv-opt"><input type="radio" name="nm" checked={mode==='initials'} onChange={()=>setMode('initials')}/> <span>{displayName(info.customer,'initials')} <em className="muted">(initials only)</em></span></label></fieldset>
    {msg&&<p className="rv-err" role="alert">{msg}</p>}
    <button type="button" className="pill" onClick={preview}>Preview my review</button>
   </div></>
  :<>
   <h1>Check your review</h1><p className="lead">This is how it will look on our website once we approve it.</p>
   <div className="rv-prev"><ReviewCard r={shown}/></div>
   {msg&&<p className="rv-err" role="alert">{msg}</p>}
   <div className="ctas left"><button type="button" className="pill" disabled={busy} onClick={send}>{busy?'Sending…':'Send review'}</button><button type="button" className="pill ghost" disabled={busy} onClick={()=>setStep('form')}>Edit</button></div></>}
 </div>}