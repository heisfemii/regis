import {Baubles} from '../components/Season';
import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';
import {listWatches,cached} from '../services/watches';import {useAuth} from '../context/AuthContext';import {useSettings} from '../context/SettingsContext';import {naira,CREDIT_RATE} from '../services/config';
import Reveal from '../components/Reveal';import Grimoire from '../components/Grimoire';import '../fixes.css';import Split from '../components/Split';import CountUp from '../components/CountUp';import {TESTIMONIALS} from '../services/testimonials';
const Ic=({d})=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const TRUST=[['M4 8h3l2-3h6l2 3h3v11H4z M12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z','Real photos','See the actual watch, in every colour, before you order.'],['M2 6h12v10H2z M14 10h4l3 3v3h-7 M7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z','Delivery across Nigeria','Packed and sent to your door, wherever you are.'],['M12 3l8 4v10l-8 4-8-4V7z M4 7l8 4 8-4 M12 11v10','Track every step','Packaging, out for delivery, delivered, all in your account.'],['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 8v8 M9.5 10.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.5-1 1.4-2.5 1.5-2.5.6-2.5 1.5 1 1.5 2.5 1.5 2.5-.5 2.5-1.5',`Credits on every order`,`Earn ${CREDIT_RATE*100}% back and spend it on your next watch.`]];
const STEPS=[['Pick','Choose a watch and your favourite colour.'],['Order','Send your order on WhatsApp and pay us directly.'],['Track','Follow packaging and delivery from your account, and earn credits.']];
export default function Home(){
 const {user,profile}=useAuth(),{whatsapp}=useSettings(),[w,setW]=useState(cached()||[]),[ready,setReady]=useState(!!cached());
 useEffect(()=>{listWatches().then(l=>{setW(l);setReady(true)}).catch(()=>setReady(true))},[]);
 const latest=w.filter(x=>x.featured).slice(0,8);
 const st=n=>({'--d':n*120+'ms'});
 return <>
  <section className="hero"><Baubles/>
   <div className="heroin">
    <div className="herotxt">
     <p className="eyebrow st" style={st(0)}>Online watch store · Nigeria</p>
     <h1><Split text="Curated watches,"/><br/><Split text="delivered across Nigeria." base={120}/></h1>
     <p className="sub st" style={st(4)}>Known brands, hand picked and priced in naira. See real photos of the exact watch, order on WhatsApp, and follow it from packaging to your door.</p>
     <div className="ctas st" style={st(5)}><Link className="pill" to="/shop">Shop watches</Link><a className="pill ghost" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Regis, I would like help choosing a watch.")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></div>
     <p className="proof st" style={st(6)}>Real photos of every watch · Order tracking · {CREDIT_RATE*100}% back in credits</p>
    </div>
    <img className="heropic st" style={st(3)} src="/regis-hero.webp" width="1100" height="1240" alt="Two Regis watches in their boxes" decoding="async"/>
   </div>
  </section>
  <section className="trust"><div className="wrap">{TRUST.map(([d,t,x])=><div className="ti" key={t}><Ic d={d}/><div><b>{t}</b><span>{x}</span></div></div>)}</div></section>
  <section id="how" className="sec" style={{padding:'96px 0 24px'}}><div className="wrap"><Reveal><h2 className="title">How it works.</h2></Reveal>
   <div className="three">{STEPS.map(([t,d],i)=><Reveal key={t} delay={i*100}><div className="step"><span className="num">{i+1}</span><h3>{t}</h3><p className="muted">{d}</p></div></Reveal>)}</div></div></section>
  {TESTIMONIALS.length>0&&<section className="sec" style={{paddingBottom:24}}><div className="wrap"><Reveal><h2 className="title">What buyers say.</h2></Reveal>
   <div className="quotes">{TESTIMONIALS.map((q,i)=><Reveal key={i} delay={i*100}><figure className="quote"><blockquote>“{q.quote}”</blockquote><figcaption><b>{q.name}</b>{q.city&&<span>, {q.city}</span>}</figcaption></figure></Reveal>)}</div></div></section>}
  {(!ready||latest.length>0)&&<section id="latest" className="sec" style={{paddingBottom:40}}><div className="wrap"><Reveal><h2 className="title">The latest.</h2><p className="lead">Take a look at what’s new.</p></Reveal></div>
   <div className="wrap">{latest.length>0?<Reveal><Grimoire items={latest}/></Reveal>:<div className="skel gskel" aria-hidden="true"/>}</div></section>}
  <section className="cta-end"><div className="wrap"><Reveal><h2 className="title big">Find your watch.</h2><Link className="pill" to="/shop">Shop the collection</Link></Reveal></div></section>
  <section className="tiles one"><Reveal className="wide"><div className="tile g">
   <h2>{user?'Welcome back.':'Shop. Earn. Repeat.'}</h2>
   <p>{user?`You have ${naira(profile?.credits)} in credits to spend.`:'Every order earns credits you can spend on the next one.'}</p>
   <Link className="tlink" to={user?'/shop':'/login'}>{user?'Start shopping ›':'Create your account ›'}</Link>
   <div className="ccard"><div className="chead"><span>Regis credits</span>{!user&&<em>Example</em>}</div><b><CountUp to={user?(profile?.credits||0):1300}/></b><div className="cbar"><i/></div><p>{user?'Applied at checkout, just tick the box.':`Earn ${CREDIT_RATE*100}% back on every order.`}</p></div>
  </div></Reveal></section></>;}