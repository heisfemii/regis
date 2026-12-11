import {useEffect,useState} from 'react';import {loadAbout,saveAbout} from '../services/about';import {Link} from 'react-router-dom';
// Admin: everything on the public About page. Leave a box empty to hide that part.
const blank={headline:'',intro:'',story:'',location:'',business:'',values:[{title:'',text:''},{title:'',text:''},{title:'',text:''}]};
export default function AboutEditor({toast}){
 const [f,setF]=useState(blank),[ok,setOk]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{loadAbout().then(a=>{setF({...blank,...a,values:[0,1,2].map(i=>({...blank.values[i],...(a.values||[])[i]}))});setOk(true)})},[]);
 const set=k=>e=>setF({...f,[k]:e.target.value}),val=(i,k)=>e=>setF({...f,values:f.values.map((v,j)=>j===i?{...v,[k]:e.target.value}:v)});
 const save=async()=>{setBusy(true);try{await saveAbout({headline:f.headline.trim(),intro:f.intro.trim(),story:f.story.trim(),location:f.location.trim(),business:f.business.trim(),values:f.values.map(v=>({title:v.title.trim(),text:v.text.trim()}))});toast('About page saved')}catch{toast('We couldn’t save that. Please try again.')}setBusy(false)};
 return <div className="panel"><h2>About page</h2><p className="muted">This is the page behind “About” in the menu. Leave a box empty to hide that part. <Link to="/about" target="_blank">View the page</Link></p>
  {!ok?<p className="muted" aria-busy="true">Loading…</p>:<>
  <label className="muted">Headline<input value={f.headline} onChange={set('headline')} placeholder="e.g. Good watches, honestly sold."/></label>
  <label className="muted">Short intro (one or two sentences)<textarea rows={2} value={f.intro} onChange={set('intro')} placeholder="What Regis is and who it is for."/></label>
  <label className="muted">Our story (press Enter twice for a new paragraph)<textarea rows={7} value={f.story} onChange={set('story')} placeholder="How Regis started, why you sell watches, what you care about."/></label>
  {f.values.map((v,i)=><div key={i} style={{display:'grid',gap:8}}><label className="muted">What we stand for, {i+1}: title<input value={v.title} onChange={val(i,'title')} placeholder={['e.g. Hand picked','e.g. Real photos','e.g. Honest service'][i]}/></label><label className="muted">Description<textarea rows={2} value={v.text} onChange={val(i,'text')}/></label></div>)}
  <label className="muted">Where you are based<input value={f.location} onChange={set('location')} placeholder="e.g. Ilorin, Kwara State"/></label>
  <label className="muted">Business details (only if true, e.g. CAC registration number)<input value={f.business} onChange={set('business')} placeholder="Optional"/></label>
  <div className="ctas left"><button className="pill" disabled={busy} onClick={save}>{busy?'Saving…':'Save About page'}</button></div></>}</div>}