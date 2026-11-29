import {init} from './_admin.js';import {unsubUrl,unsubHeaders,settings,layout,para,footText,transporter} from './_mail.js';
// Sends one email from the admin dashboard (admins only), in the Regis email design.
const OK=/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const link=h=>h.replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" style="color:#4a5232">$1</a>');
export function prepare({to,subject,body},{wa,unsub}={}){
 to=String(to||'').trim();subject=String(subject||'').trim();body=String(body||'').trim();
 if(!OK.test(to))return{error:'Enter a valid email address in the To box.'};
 if(!subject||!body)return{error:'Add a subject and a message.'};
 if(subject.length>200||body.length>8000)return{error:'That email is too long.'};
 return{mail:{to,subject,html:link(layout({wa,unsub,body:para(body)})),text:body+footText(wa,unsub),headers:unsubHeaders(unsub)}}}
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 let tr;
 try{
  const {db,auth}=await init();
  const dec=await auth.verifyIdToken((req.headers.authorization||'').replace('Bearer ',''));
  if(!(await db.collection('admins').doc(dec.uid).get()).exists)return res.status(403).json({error:'Admins only'});
  const {to,subject,body,test,marketing,recipientId}=req.body||{},st=await settings(db);let unsub=null,addr=to,subj=subject;
  if(test){addr=dec.email;subj='[Test] '+String(subject||'')}
  else if(marketing){
   if(!process.env.UNSUBSCRIBE_SECRET)throw new Error('UNSUBSCRIBE_SECRET is not set on the server (add any long random text in Vercel, then redeploy)');
   const u=recipientId?await db.collection('users').doc(String(recipientId)).get():null;
   if(!u?.exists)return res.status(400).json({error:'Could not find that customer.'});
   if(u.data().marketing===false)return res.status(400).json({error:'This customer turned off promo emails, so it was not sent.'});
   unsub=unsubUrl(u.id)}
  const p=prepare({to:addr,subject:subj,body},{wa:st.whatsapp,unsub});
  if(p.error)return res.status(400).json({error:p.error});
  tr=await transporter(false);
  await tr.sendMail({from:`Regis <${process.env.GMAIL_USER}>`,replyTo:process.env.GMAIL_USER,...p.mail});
  res.json({sent:true,to:p.mail.to});
 }catch(e){res.status(500).json({error:e.message})}finally{tr?.close?.()}}