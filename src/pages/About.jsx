import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';
import '../extras.css';import {loadAbout} from '../services/about';import {useSettings} from '../context/SettingsContext';import {SUPPORT_EMAIL,fmtPhone} from '../services/config';import Reveal from '../components/Reveal';
// Text comes from Admin > Settings > About page. Until you fill it in, these plain, true defaults show.
const DEF={headline:'About Regis',intro:'Regis is an online watch store in Nigeria. We hand pick known brands, show real photos of every watch, and deliver across the country.',values:[{title:'Hand picked',text:'Every watch is chosen and listed with clear colours and details.'},{title:'Real photos',text:'See the actual watch before you order.'},{title:'Follow your order',text:'Track packaging and delivery from your account.'}]};
export default function About(){
 const [a,setA]=useState(null),{whatsapp}=useSettings();
 useEffect(()=>{document.title='About | Regis';loadAbout().then(setA);return()=>{document.title='Regis | Curated Watches'}},[]);
 if(!a)return <div className="about" aria-busy="true" style={{minHeight:'60vh'}}/>;
 const head=a.headline||DEF.headline,intro=a.intro||DEF.intro,vals=(a.values||[]).filter(v=>v&&(v.title||v.text)),V=vals.length?vals:(a.story?[]:DEF.values);
 return <div className="about"><Reveal><h1 className="title">{head}</h1><p className="lead">{intro}</p></Reveal>
  {a.story&&<Reveal><div className="about-story">{String(a.story).split(/\n{2,}/).map((p,i)=><p key={i}>{p}</p>)}</div></Reveal>}
  {V.length>0&&<div className="about-vals">{V.map((v,i)=><Reveal key={i} delay={i*100}><div className="about-val"><h3>{v.title}</h3><p className="muted">{v.text}</p></div></Reveal>)}</div>}
  {(a.location||a.business)&&<Reveal><div className="about-facts">{a.location&&<div><span>Based in</span><b>{a.location}</b></div>}{a.business&&<div><span>Business details</span><b>{a.business}</b></div>}</div></Reveal>}
  <Reveal><div className="about-contact"><h2>Talk to us</h2><p className="muted">Questions about a watch or an order? We reply on WhatsApp and email.</p>
   <div className="ctas left"><a className="pill" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a><a className="pill ghost" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a><Link className="tlink" to="/shop">Shop the collection ›</Link></div>
   <p className="muted" style={{marginTop:14}}>WhatsApp: {fmtPhone(whatsapp)}</p></div></Reveal></div>}