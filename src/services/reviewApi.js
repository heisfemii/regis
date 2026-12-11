import {auth} from './firebase';
const call=async(url,opt={},admin)=>{const h={'Content-Type':'application/json'};if(admin)h.Authorization='Bearer '+await auth.currentUser.getIdToken();
 const r=await fetch(url,{...opt,headers:h}),j=await r.json().catch(()=>({error:'Server error '+r.status}));if(!r.ok)throw new Error(j.error||'Something went wrong');return j};
const u=a=>'/api/reviews?a='+a;
export const requestReview=(orderId,resend)=>call(u('request'),{method:'POST',body:JSON.stringify({orderId,resend:!!resend})},true);
export const getReviewInfo=(id,t)=>call(`${u('info')}&id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}`);
export const submitReview=b=>call(u('submit'),{method:'POST',body:JSON.stringify(b)});
export const getPublicReviews=()=>call(u('public'));
export const adminReviews=()=>call(u('admin-list'),{},true);
export const setReviewPublished=(id,published)=>call(u('admin-set'),{method:'POST',body:JSON.stringify({id,published})},true);
export const deleteReview=id=>call(u('admin-set'),{method:'POST',body:JSON.stringify({id,remove:true})},true);
// The same name rules the server uses, so the preview matches what is published.
const nice=n=>String(n||'').trim().split(/\s+/).filter(Boolean).map(w=>w.length>1&&w===w.toUpperCase()?w[0]+w.slice(1).toLowerCase():w).join(' ');
export const displayName=(n,mode)=>mode==='initials'?(nice(n).split(' ').filter(Boolean).slice(0,3).map(w=>w[0].toUpperCase()+'.').join('')||'Customer'):(nice(n)||'Customer');
export const ago=ms=>{const s=Math.max(0,(Date.now()-ms)/1000);if(s<90)return 'Just now';const m=s/60;if(m<60)return Math.round(m)+' minutes ago';const h=m/60;if(h<24)return Math.round(h)+(Math.round(h)===1?' hour ago':' hours ago');const d=h/24;if(d<14)return Math.round(d)+(Math.round(d)===1?' day ago':' days ago');if(d<60)return Math.round(d/7)+' weeks ago';return Math.round(d/30)+' months ago'};