import {useEffect,useState,lazy,Suspense} from 'react';import {opt} from './services/cdn';import Season,{useSeason,Lights} from './components/Season';
import {TikTokIcon,XIcon} from './components/Social';
import {Routes,Route,Link,Navigate,useLocation} from 'react-router-dom';
import {useAuth} from './context/AuthContext';import {useCart} from './context/CartContext';
import Home from './pages/Home';import Shop from './pages/Shop';import Watch from './pages/Watch';import NotFound from './pages/NotFound';
import Offline from './components/Offline';import Loader from './components/Loader';import ErrorBoundary from './components/ErrorBoundary';import {listWatches,cover} from './services/watches';import {preload} from './services/preload';import {SUPPORT_EMAIL} from './services/config';import SettingsProvider,{useSettings} from './context/SettingsContext';import CookieNotice from './components/CookieNotice';import Legal from './pages/Legal';
import {Analytics} from '@vercel/analytics/react';
const Cart=lazy(()=>import('./pages/Cart')),Login=lazy(()=>import('./pages/Login')),Account=lazy(()=>import('./pages/Account')),Admin=lazy(()=>import('./pages/Admin')),Receipt=lazy(()=>import('./pages/Receipt')),About=lazy(()=>import('./pages/About')),Review=lazy(()=>import('./pages/Review'));
// Page views are counted, but never for private pages, and never with the part of the link after ? or #
// (review links carry a secret token, receipts carry an order id).
const analyticsFilter=e=>{try{const u=new URL(e.url);if(/^\/(admin|account|login|cart|receipt|review)(\/|$)/.test(u.pathname))return null;u.search='';u.hash='';return{...e,url:u.toString()}}catch{return null}};
function Shell(){
 const {whatsapp}=useSettings(),{user,isAdmin,logout,loading}=useAuth(),{count}=useCart(),{pathname,hash}=useLocation(),xmas=useSeason()==='christmas';
 useEffect(()=>{if(!hash){window.scrollTo(0,0);return}let n=0;const t=setInterval(()=>{const el=document.getElementById(hash.slice(1));if(el){el.scrollIntoView({behavior:'smooth'});clearInterval(t)}else if(++n>30)clearInterval(t)},100);return()=>clearInterval(t)},[pathname,hash]);
 useEffect(()=>{let t=0;const on=()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const y=window.scrollY,h=document.documentElement;const pr=document.querySelector('.progress');if(pr)pr.style.setProperty('--p',y/Math.max(1,h.scrollHeight-window.innerHeight));document.body.classList.toggle('scrolled',y>8)})};
  on();window.addEventListener('scroll',on,{passive:true});window.addEventListener('resize',on);return()=>{window.removeEventListener('scroll',on);window.removeEventListener('resize',on)}},[]);
 useEffect(()=>{const m=e=>{const c=e.target.closest?.('.card,.rcard,.feat');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')};
  document.addEventListener('mousemove',m);return()=>document.removeEventListener('mousemove',m)},[]);
 useEffect(()=>{listWatches().then(l=>preload(l.slice(0,8).map(x=>opt(cover(x),700)),0)).catch(()=>{})},[]);
 const out=<a href="#" onClick={e=>{e.preventDefault();logout()}}>Logout</a>;
 return <>
  <Analytics beforeSend={analyticsFilter}/>
  <div className="progress" aria-hidden="true"/><Offline/><Season/>
  <div className="ann">{xmas?<>Merry Christmas from Regis · Order on WhatsApp<span className="xhide"> · Nationwide delivery</span></>:'Order on WhatsApp · Nationwide delivery · Earn credits on every order'}</div>
  <header className="top"><div className="bar"><Link to="/" className="logo">REGIS</Link>
   <nav className="mid" aria-label="Main"><Link to="/#latest">Latest</Link><Link to="/shop">Shop</Link><Link to="/#how">How it works</Link><Link to="/about">About</Link></nav>
   <div className="right">
    {isAdmin?<><Link to="/admin">Dashboard</Link><Link to="/">View store</Link>{out}</>
    :<>{loading?<span aria-hidden="true" style={{display:'inline-block',width:56}}/>:user?<><Link to="/account">Account</Link>{out}</>:<Link to="/login">Log in</Link>}
     <Link to="/cart" className="bag" aria-label={`Cart, ${count} items`}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5z M9 8a3 3 0 016 0"/></svg>{count>0&&<span className="dot" key={count}>{count}</span>}</Link></>}
   </div></div>{xmas&&<Lights/>}</header>
  <div key={pathname} className="page"><ErrorBoundary><Suspense fallback={<div style={{minHeight:'60vh'}} aria-busy="true"/>}><Routes>
   <Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/watch/:id" element={<Watch/>}/><Route path="/cart" element={<Cart/>}/>
   <Route path="/login" element={loading?<Loader/>:user?<Navigate to={isAdmin?'/admin':'/account'} replace/>:<Login/>}/>
   <Route path="/account" element={loading?<Loader/>:user?<Account/>:<Navigate to="/login"/>}/><Route path="/receipt/:id" element={loading?<Loader/>:user?<Receipt/>:<Navigate to="/login"/>}/>
   <Route path="/admin" element={loading?<Loader/>:isAdmin?<Admin/>:<Navigate to="/"/>}/><Route path="/terms" element={<Legal doc="terms"/>}/><Route path="/privacy" element={<Legal doc="privacy"/>}/><Route path="/refunds" element={<Legal doc="refunds"/>}/><Route path="/about" element={<About/>}/><Route path="/review/:id" element={<Review/>}/><Route path="*" element={<NotFound/>}/>
  </Routes></Suspense></ErrorBoundary></div>
  <footer><div className="fwrap">
   <p className="fnote">Prices are in Naira (₦). Payment is confirmed with you directly on WhatsApp.</p>
   <div className="fcols">
    <div><h4>Shop</h4><Link to="/#latest">The latest</Link><Link to="/shop">Collection</Link>{!isAdmin&&<Link to="/cart">Cart</Link>}</div>
    {!isAdmin&&<div><h4>Account</h4>{user?<Link to="/account">My account</Link>:<><Link to="/login">Log in</Link><Link to="/login">Create account</Link></>}</div>}
    <div><h4>Customer support</h4><Link to="/about">About Regis</Link><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a><a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}`} target="_blank" rel="noreferrer">Email support</a></div>
    <div><h4>Legal</h4><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link><Link to="/refunds">Refunds and delivery</Link></div><div><h4>Follow</h4><a className="social" href="https://www.tiktok.com/@regiswatch.com" target="_blank" rel="noreferrer"><TikTokIcon/>TikTok</a><a className="social" href="https://x.com/Regis_watches" target="_blank" rel="noreferrer"><XIcon/>X</a></div>
   </div>
   <p className="legal">Copyright © {new Date().getFullYear()} Regis. All rights reserved. Nigeria.</p>
  </div></footer><CookieNotice/></>;}
export default function App(){return <SettingsProvider><Shell/></SettingsProvider>}