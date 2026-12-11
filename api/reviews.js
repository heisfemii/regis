import crypto from 'crypto';
import {init} from './_admin.js';import {fn,esc,settings,layout,para,button,transporter,footText,SITE} from './_mail.js';
// One function for all customer reviews (keeps the Vercel function count low).
//  a=request     (admin)  email the customer a private review link after an order is delivered
//  a=info        (link)   what the review page needs to show
//  a=submit      (link)   the customer sends their review (saved hidden until you publish it)
//  a=public      (anyone) published reviews for the home page
//  a=admin-list  (admin)  every review, for the dashboard
//  a=admin-set   (admin)  publish, hide or delete a review
// Reviews live in the "reviews" collection. Only this server touches it, so no Firestore rules change is needed.
const col=db=>db.collection('reviews');
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const nice=n=>String(n||'').trim().split(/\s+/).filter(Boolean).map(w=>w.length>1&&w===w.toUpperCase()?w[0]+w.slice(1).toLowerCase():w).join(' ');
const initials=n=>nice(n).split(' ').filter(Boolean).slice(0,3).map(w=>w[0].toUpperCase()+'.').join('')||'Customer';
const fail=(s,m)=>{const e=new Error(m);e.status=s;return e};
async function needAdmin(req,db,auth){
 const dec=await auth.verifyIdToken((req.headers.authorization||'').replace('Bearer ','')).catch(()=>{throw fail(401,'Please log in again.')});
 if(!(await db.collection('admins').doc(dec.uid).get()).exists)throw fail(403,'Admins only');return dec}
const plain=s=>String(s||'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim();
export default async function handler(req,res){
 const a=String(req.query.a||''),q=req.query;let tr;
 try{
  const {admin,db,auth}=await init(),F=admin.firestore.FieldValue,body=req.body||{};
  if(a==='public'){
   const s=await col(db).where('published','==',true).get();
   const reviews=s.docs.map(d=>{const r=d.data();return{id:crypto.createHash('sha256').update(d.id).digest('hex').slice(0,12),rating:r.rating,title:r.title,text:r.text,name:r.name,at:r.submittedAt?.toMillis?.()||0}}).sort((x,y)=>y.at-x.at).slice(0,40);
   res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300');return res.json({reviews})}
  if(a==='info'){
   const d=await col(db).doc(String(q.id||'x')).get();
   if(!d.exists||!same(d.data().token,String(q.t||'')))return res.status(404).json({error:'This review link is not valid. Please use the link in your email.'});
   const r=d.data();if(r.status==='submitted')return res.json({submitted:true});
   return res.json({customer:r.customer||'',items:r.items||[]})}
  if(a==='submit'){
   if(req.method!=='POST')return res.status(405).end();
   const rating=Math.round(Number(body.rating)),title=plain(body.title),text=plain(body.text),mode=body.nameMode==='initials'?'initials':'full';
   if(!(rating>=1&&rating<=5))return res.status(400).json({error:'Choose a star rating.'});
   if(title.length<3||title.length>80)return res.status(400).json({error:'Give your review a short title (3 to 80 characters).'});
   if(text.length<10||text.length>600)return res.status(400).json({error:'Write 10 to 600 characters about your experience.'});
   const ref=col(db).doc(String(body.id||'x'));
   await db.runTransaction(async tx=>{
    const d=await tx.get(ref);
    if(!d.exists||!same(d.data().token,String(body.t||'')))throw fail(404,'This review link is not valid. Please use the link in your email.');
    if(d.data().status==='submitted')throw fail(409,'You have already sent a review for this order. Thank you!');
    tx.update(ref,{status:'submitted',rating,title,text,nameMode:mode,name:mode==='initials'?initials(d.data().customer):nice(d.data().customer)||'Customer',published:false,submittedAt:F.serverTimestamp()})});
   return res.json({ok:true})}
  const dec=await needAdmin(req,db,auth);
  if(a==='admin-list'){
   const s=await col(db).get(),rows=s.docs.map(d=>({id:d.id,...d.data()}));
   const reviews=rows.filter(r=>r.status==='submitted').map(r=>({id:r.id,customer:r.customer||'',email:r.email||'',items:r.items||[],rating:r.rating,title:r.title,text:r.text,name:r.name,nameMode:r.nameMode,published:!!r.published,at:r.submittedAt?.toMillis?.()||0})).sort((x,y)=>y.at-x.at);
   return res.json({reviews,waiting:rows.filter(r=>r.status==='requested').length})}
  if(req.method!=='POST')return res.status(405).end();
  if(a==='admin-set'){
   const ref=col(db).doc(String(body.id||'x'));if(!(await ref.get()).exists)return res.status(404).json({error:'Review not found'});
   if(body.remove){await ref.delete();return res.json({ok:true})}
   await ref.update({published:!!body.published,publishedAt:body.published?F.serverTimestamp():F.delete()});return res.json({ok:true})}
  if(a==='request'){
   const orderId=String(body.orderId||'x'),os=await db.collection('orders').doc(orderId).get();
   if(!os.exists)return res.status(404).json({error:'Order not found'});
   const o=os.data();if((o.stage||'')!=='delivered')return res.status(400).json({error:'This order is not marked delivered yet.'});
   if(!o.email)return res.status(400).json({error:'This order has no email address.'});
   const ref=col(db).doc(orderId),old=await ref.get(),prev=old.exists?old.data():{};
   if(prev.status==='submitted')return res.json({emailed:false,error:'This customer already sent a review for this order.'});
   if(prev.requestedAt&&!body.resend)return res.json({emailed:false,error:'A review email was already sent for this order.'});
   const token=prev.token||crypto.randomBytes(24).toString('hex');
   await ref.set({token,orderId,uid:o.uid||null,customer:o.customer||'',email:o.email,items:(o.items||[]).map(i=>String(i.name||'')),status:'requested',requestedAt:F.serverTimestamp()},{merge:true});
   try{
    const first=fn(o.customer),st=await settings(db),link=`${SITE()}/review/${orderId}?t=${token}`,id=orderId.slice(0,8).toUpperCase();
    const html=layout({wa:st.whatsapp,body:`<h1 style="font-size:30px;margin:0 0 8px;letter-spacing:-.02em">How was your watch, ${esc(first)}?</h1>`+para(`Your order #${id} has been delivered. We would love to hear how it went. It takes about a minute, and you choose whether your full name or just your initials is shown.`)+`<p style="margin:0 0 20px">${button(link,'Write your review')}</p>`+para('Your review is only shown on our website after we approve it.')});
    const text=`Hi ${first},\n\nYour order #${id} has been delivered. We would love to hear how it went. It takes about a minute, and you choose whether your full name or just your initials is shown.\n\nWrite your review: ${link}\n\nYour review is only shown on our website after we approve it.${footText(st.whatsapp)}`;
    tr=await transporter();
    await tr.sendMail({from:`Regis <${process.env.GMAIL_USER}>`,replyTo:process.env.GMAIL_USER,to:o.email,subject:`How was your Regis watch, ${first}?`,html,text});
    return res.json({emailed:true})
   }catch(e){await ref.update({requestedAt:F.delete()}).catch(()=>{});return res.json({emailed:false,error:e.message})}}
  return res.status(400).json({error:'Unknown action'});
 }catch(e){res.status(e.status||500).json({error:e.message})}finally{tr?.close?.()}}