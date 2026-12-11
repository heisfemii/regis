import {useEffect,useRef,useState} from 'react';import Reveal from './Reveal';import ReviewCard,{Stars} from './ReviewCard';import {getPublicReviews} from '../services/reviewApi';
// Shows only reviews you have published. Hidden completely until there is at least one.
export default function ReviewsSection(){
 const [list,setList]=useState([]),row=useRef(null);
 useEffect(()=>{getPublicReviews().then(j=>setList(j.reviews||[])).catch(()=>{})},[]);
 if(!list.length)return null;
 const avg=list.reduce((s,r)=>s+r.rating,0)/list.length,go=d=>row.current?.scrollBy({left:d*(row.current.clientWidth*.8),behavior:'smooth'});
 return <section className="sec" style={{paddingBottom:40}}><div className="wrap"><Reveal><h2 className="title">What buyers say.</h2></Reveal></div>
  <div className="wrap rv-wrap"><button className="rv-arrow l" aria-label="Previous reviews" onClick={()=>go(-1)}>‹</button>
   <div className="rv-row" ref={row} tabIndex={0} aria-label="Customer reviews">{list.map(r=><ReviewCard key={r.id} r={r}/>)}</div>
   <button className="rv-arrow r" aria-label="Next reviews" onClick={()=>go(1)}>›</button></div>
  <p className="rv-sum"><Stars n={Math.round(avg)} size={16}/> Rated <b>{avg.toFixed(1)}</b> out of 5 based on {list.length} review{list.length===1?'':'s'}</p></section>}