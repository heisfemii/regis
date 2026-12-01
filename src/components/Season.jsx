import {useEffect,useId} from 'react';
import {useLocation} from 'react-router-dom';
import {useSettings} from '../context/SettingsContext';
import {activeSeason} from '../services/season';
import '../christmas.css';
// The Christmas look: colours come from CSS (data-season), snow loads only in season, and nothing shows on the admin pages.
export function useSeason(){const {season}=useSettings(),{pathname}=useLocation();return pathname.startsWith('/admin')?null:activeSeason(season)}
export default function Season(){
 const s=useSeason();
 useEffect(()=>{
  const r=document.documentElement;if(s)r.dataset.season=s;else delete r.dataset.season;
  let stop=()=>{},dead=false,t=0;const go=()=>{t=setTimeout(()=>import('../services/snow').then(m=>{if(!dead)stop=m.startSnow()}),1200)};
  if(s==='christmas'){if(document.readyState==='complete')go();else addEventListener('load',go,{once:true})}
  return()=>{dead=true;clearTimeout(t);removeEventListener('load',go);stop()}},[s]);
 return null}
// String lights along the bottom edge of the header.
export const Lights=()=><div className="lights" aria-hidden="true"><i/><i/><i/></div>;
function Bauble({c,s}){const id=useId().replace(/:/g,'');return <svg width={s} height={s*1.22} viewBox="0 0 40 49" aria-hidden="true"><defs><radialGradient id={id} cx=".34" cy=".3" r=".85"><stop offset="0" stopColor={c[0]}/><stop offset="1" stopColor={c[1]}/></radialGradient></defs>
 <rect x="16" y="0" width="8" height="7" rx="1.6" fill="#d9b765"/><rect x="14.5" y="5" width="11" height="4.6" rx="1.8" fill="#c39a3c"/>
 <circle cx="20" cy="29" r="19" fill={`url(#${id})`}/><path d="M3.4 27 Q20 36 36.6 27" stroke="#f6e3a4" strokeWidth="1.7" fill="none" opacity=".9"/>
 <ellipse cx="13.5" cy="19.5" rx="5" ry="3.2" fill="#fff" opacity=".5" transform="rotate(-32 13.5 19.5)"/></svg>}
const BZ=[{x:5,len:62,c:['#d3363e','#8e1218'],s:34,d:0},{x:12,len:118,c:['#efd07c','#b58a2e'],s:40,d:-1.7},{x:88,len:100,c:['#3f9566','#1a4a31'],s:38,d:-.9},{x:95,len:56,c:['#d3363e','#8e1218'],s:32,d:-2.6}];
// Hanging baubles for the hero. They swing gently and are hidden on small screens.
export function Baubles(){
 if(useSeason()!=='christmas')return null;
 return <div className="baubles" aria-hidden="true">{BZ.map((b,i)=><span className="bz" key={i} style={{left:b.x+'%','--d':b.d+'s'}}><i style={{height:b.len}}/><Bauble c={b.c} s={b.s}/></span>)}</div>}