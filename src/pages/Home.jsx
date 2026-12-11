import {Baubles} from '../components/Season';
import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';
import {listWatches,cached} from '../services/watches';import {useAuth} from '../context/AuthContext';import {useSettings} from '../context/SettingsContext';import {naira,CREDIT_RATE} from '../services/config';
import Reveal from '../components/Reveal';import Grimoire from '../components/Grimoire';import '../fixes.css';import Split from '../components/Split';import CountUp from '../components/CountUp';import Icon from '../components/Icon';import ReviewsSection from '../components/ReviewsSection';import Pic from '../components/Pic';import '../extras.css';
const FEATS=[['shield','Known brands,\nhand picked.','Every watch is listed here, with clear colours and details.'],['truck','Follow every step.','See your order move from processing to packaging to out for delivery, right in your account.'],['star','Credits that come back.','Earn credits on every order and spend them on your next one.']];
const STEPS=[['Pick','Choose a watch and your favourite colour.'],['Order','Send your order on WhatsApp and pay us directly.'],['Track','Follow packaging and delivery from your account, and earn credits.']];
export default function Home(){
 const {user,profile}=useAuth(),{whatsapp}=useSettings(),[w,setW]=useState(cached()||[]),[ready,setReady]=useState(!!cached());
 useEffect(()=>{listWatches().then(l=>{setW(l);setReady(true)}).catch(()=>setReady(true))},[]);
 const latest=w.filter(x=>x.featured).slice(0,8);
 const st=n=>({'--d':n*120+'ms'}),pics=[...w.filter(x=>!x.featured),...w.filter(x=>x.featured)].slice(0,4);
 return <>
  <section className="hero"><Baubles/>
   <h1><Split text="Known brands."/><br/><Split text="Carefully sourced." base={120}/></h1>
   <p className="sub st" style={st(4)}>Affordable. Curated. Yours.</p>
   <div className="ctas st" style={st(5)}><Link className="pill" to="/shop">Shop now</Link><a className="pill ghost" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Regis, I would like help choosing a watch.")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a><a className="tlink" href="#how">How it works ›</a></div>
  </section>
  {(!ready||latest.length>0)&&<section id="latest" className="sec" style={{paddingBottom:40}}><div className="wrap"><Reveal><h2 className="title">The latest.</h2><p className="lead">Take a look at what’s new.</p></Reveal></div>
   <div className="wrap">{latest.length>0?<Reveal><Grimoire items={latest}/></Reveal>:<div className="skel gskel" aria-hidden="true"/>}</div></section>}
  <section className="findit"><div className="wrap"><Reveal><div className="fpanel">
   <div><h2 className="title">Find your watch.</h2><p>Browse the collection, send your order on WhatsApp, and we deliver across Nigeria.</p>
    <div className="ctas"><Link className="pill" to="/shop">Shop the collection</Link><a className="pill ghost" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Regis, I would like help choosing a watch.")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></div></div>
   {pics.length>0&&<div className="fgrid">{pics.map(x=><Link key={x.id} to={`/watch/${x.id}`} className="fmini"><Pic w={x}/><b>{x.name}</b><span>{naira(x.price)}</span></Link>)}</div>}
  </div></Reveal></div></section>
  <section className="sec"><div className="wrap"><Reveal><h2 className="title">Why Regis?</h2></Reveal>
   <div className="three">{FEATS.map(([i,t,d],n)=><Reveal key={t} delay={n*100}><div className="feat"><Icon n={i}/><h3>{t}</h3><p className="muted">{d}</p></div></Reveal>)}</div></div></section>
  <ReviewsSection/>
  <section className="tiles one"><Reveal className="wide"><div className="tile g">
   <h2>{user?'Welcome back.':'Shop. Earn. Repeat.'}</h2>
   <p>{user?`You have ${naira(profile?.credits)} in credits to spend.`:'Every order earns credits you can spend on the next one.'}</p>
   <Link className="tlink" to={user?'/shop':'/login'}>{user?'Start shopping ›':'Create your account ›'}</Link>
   <div className="ccard"><div className="chead"><span>Regis credits</span>{!user&&<em>Example</em>}</div><b><CountUp to={user?(profile?.credits||0):1300}/></b><div className="cbar"><i/></div><p>{user?'Applied at checkout, just tick the box.':`Earn ${CREDIT_RATE*100}% back on every order.`}</p></div>
  </div></Reveal></section>
  <section id="how" className="sec"><div className="wrap"><Reveal><h2 className="title">How it works.</h2></Reveal>
   <div className="three">{STEPS.map(([t,d],i)=><Reveal key={t} delay={i*100}><div className="step"><span className="num">{i+1}</span><h3>{t}</h3><p className="muted">{d}</p></div></Reveal>)}</div></div></section></>;}