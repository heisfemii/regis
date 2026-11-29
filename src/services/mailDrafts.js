import {firstName,naira} from './config';
// Ready-to-edit email drafts for the admin dashboard: pick a situation, pick who it is for, and the draft fills itself in.
const ts=t=>t?.toDate?t.toDate():t?.seconds?new Date(t.seconds*1000):null;
const age=(t,now)=>{const d=ts(t);return d?Math.max(0,(now-d)/864e5):0};
const ago=d=>d<1?'today':d<2?'yesterday':`${Math.floor(d)} days ago`;
const short=o=>'#'+o.id.slice(0,8).toUpperCase();
const watchOf=o=>(o.items||[]).map(i=>i.name).filter(Boolean).join(' and ')||'your watch';
const stage=o=>o.stage||'processing';
const SIGN='Thank you,\n[Your name]\nRegis | regiswatch.com | @regiswatch.ng';
const oRec=(o,now)=>({key:o.id,label:`${o.customer||'Customer'} · ${short(o)}`,sub:`${watchOf(o)} · ordered ${ago(age(o.createdAt,now))}`,ctx:{name:o.customer,email:o.email,watch:watchOf(o),order:short(o),total:naira(o.total)}});
const uRec=(u,sub)=>({key:u.id,label:u.name||u.email,sub,ctx:{name:u.name,email:u.email,credits:naira(u.credits||0),marketing:u.marketing!==false}});
export const SCENARIOS=[
 {id:'noorder',title:'Signed up, no order yet',help:'Customers who created an account but have never placed an order.',kind:'user',marketing:true,
  who:({o,u,adm,now})=>u.filter(x=>x.email&&!adm.has(x.id)&&!o.some(y=>y.uid===x.id)).sort((a,b)=>ts(b.createdAt)-ts(a.createdAt)).map(x=>uRec(x,`Joined ${ago(age(x.createdAt,now))}`)),
  subject:c=>`Need help choosing a watch, ${firstName(c.name)}?`,
  body:c=>`Hi ${firstName(c.name)},\n\nThank you for creating a Regis account. We noticed you haven't placed an order yet, so we wanted to check in.\n\nIf you're still deciding, we're happy to help. Tell us who the watch is for and your budget, and we'll suggest a few options you might like.\n\nYou can browse everything at regiswatch.com. When you're ready, tap Order on WhatsApp and we'll take it from there. Every order also earns credits towards your next one.\n\n${SIGN}`},
 {id:'nowa',title:'Order placed, no WhatsApp message',help:'Pending orders where the customer never messaged you on WhatsApp.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='pending'&&x.email&&age(x.createdAt,now)>=.08).map(x=>oRec(x,now)),
  subject:c=>`Your Regis order for the ${c.watch}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nThank you for your order on Regis. We can see your order for the ${c.watch} (order ${c.order}), but we haven't received your message on WhatsApp yet. Sometimes WhatsApp doesn't open after an order is placed, so this may have just slipped through.\n\nTo finish up, please message us on WhatsApp at ${wa} and we'll confirm payment and delivery details with you. If you can't message us on WhatsApp, just reply to this email and we'll sort everything out here.\n\n${SIGN}`},
 {id:'nofollow',title:'No reply, gentle follow-up',help:'Pending orders more than 2 days old with no response.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='pending'&&x.email&&age(x.createdAt,now)>=2).map(x=>oRec(x,now)),
  subject:c=>`Following up on your Regis order for the ${c.watch}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nI'm following up on my earlier email about your order for the ${c.watch} (order ${c.order}). We haven't heard back from you yet, and we'd love to help you finish it.\n\nIf you still want the watch, please message us on WhatsApp at ${wa}, or simply reply to this email and we'll sort out payment and delivery with you here.\n\nIf you've changed your mind, no problem. Just let us know and we'll close the order.\n\n${SIGN}`},
 {id:'lastcall',title:'Last reminder with a deadline',help:'Final nudge. You choose how long you will hold the watch.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='pending'&&x.email&&age(x.createdAt,now)>=3).map(x=>oRec(x,now)),
  subject:c=>`Last check on your Regis order for the ${c.watch}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nI'm following up on your order for the ${c.watch} (order ${c.order}). We haven't heard from you yet.\n\nIf you still want it, please message us on WhatsApp at ${wa} or reply to this email by [day and time], and we'll sort out payment and delivery. After that, we'll release the watch so it can go to another customer.\n\nIf you've changed your mind, just let us know and we'll close the order.\n\n${SIGN}`},
 {id:'topay',title:'Waiting for payment',help:'Pending orders where you are ready and need the payment.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='pending'&&x.email).map(x=>oRec(x,now)),
  subject:c=>`Payment details for your Regis order ${c.order}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nThank you for your order for the ${c.watch} (order ${c.order}). The total is ${c.total}.\n\nTo complete it, please make your payment to:\n[payment details]\n\nOnce you've paid, send us the receipt on WhatsApp at ${wa} or reply to this email, and we'll confirm your payment and start getting your watch ready.\n\n${SIGN}`},
 {id:'ontheway',title:'Order on its way',help:'Paid orders that are out for delivery.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='paid'&&x.email&&stage(x)==='out_for_delivery').map(x=>oRec(x,now)),
  subject:c=>`Your Regis order ${c.order} is on its way`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nGood news: your ${c.watch} (order ${c.order}) is out for delivery.\n\nDelivery details: [rider or courier name and phone number]\nExpected: [day or time]\n\nPlease keep your phone nearby. If you have any trouble receiving it, message us on WhatsApp at ${wa} and we'll help right away.\n\n${SIGN}`},
 {id:'feedback',title:'Delivered, ask for feedback',help:'Orders delivered in the last 30 days.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='paid'&&x.email&&stage(x)==='delivered'&&age(x.stageUpdatedAt||x.paidAt,now)<=30).map(x=>oRec(x,now)),
  subject:c=>`How is your ${c.watch}?`,
  body:c=>`Hi ${firstName(c.name)},\n\nYour ${c.watch} should have reached you by now, and we hope you love it.\n\nWe'd really appreciate hearing how it's going. Just reply to this email with a few words about the watch and your experience with Regis.\n\nIf you're happy for us to share your words or a photo of the watch on our Instagram (@regiswatch.ng), please say so in your reply. We'll only share anything with your permission.\n\n${SIGN}`},
 {id:'delay',title:'Delivery delay apology',help:'Paid orders not yet delivered after 5 days.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='paid'&&x.email&&stage(x)!=='delivered'&&age(x.paidAt,now)>=5).map(x=>oRec(x,now)),
  subject:c=>`An update on your Regis order ${c.order}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nWe're sorry, your ${c.watch} (order ${c.order}) is taking longer to reach you than we expected.\n\nReason: [short, honest reason]\nNew expected delivery: [day]\n\nThank you for your patience. If you have any questions, message us on WhatsApp at ${wa} or reply to this email.\n\n${SIGN}`},
 {id:'unavailable',title:'Watch no longer available',help:'Active orders where you cannot supply the watch.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status!=='cancelled'&&x.email&&stage(x)!=='delivered').map(x=>oRec(x,now)),
  subject:c=>`About your Regis order for the ${c.watch}`,
  body:(c,wa)=>`Hi ${firstName(c.name)},\n\nWe're sorry to say the ${c.watch} (order ${c.order}) is no longer available.\n\nHere is what we can do:\n[alternative watches with links, and/or refund or replacement details]\n\nYou can see everything we have at regiswatch.com/shop. Tell us what you'd like on WhatsApp at ${wa} or by replying to this email.\n\nWe're sorry for the trouble.\n\n${SIGN}`},
 {id:'cancelled',title:'Order cancelled',help:'Orders that have been cancelled.',kind:'order',
  who:({o,now})=>o.filter(x=>x.status==='cancelled'&&x.email).map(x=>oRec(x,now)),
  subject:c=>`Your Regis order ${c.order} has been cancelled`,
  body:c=>`Hi ${firstName(c.name)},\n\nThis is to confirm that your order for the ${c.watch} (order ${c.order}) has been cancelled.\n\n[If you already paid: refund details]\n\nIf you'd like to order again, we're always here at regiswatch.com.\n\n${SIGN}`},
 {id:'credits',title:'You have credits waiting',help:'Customers with unused credits who accept promo emails.',kind:'user',marketing:true,
  who:({u,adm})=>u.filter(x=>x.email&&x.credits>0&&!adm.has(x.id)).sort((a,b)=>b.credits-a.credits).map(x=>uRec(x,`${naira(x.credits)} in credits`)),
  subject:c=>`You have ${c.credits} in Regis credits`,
  body:c=>`Hi ${firstName(c.name)},\n\nA quick reminder: you have ${c.credits} in credits on your Regis account, earned from your orders.\n\nYou can use them at checkout on your next order. Have a look at what's new at regiswatch.com.\n\n${SIGN}`},
 {id:'miss',title:'We miss you',help:'Past customers whose last order was over 60 days ago.',kind:'user',marketing:true,
  who:({o,u,adm,now})=>{const last={};o.filter(x=>x.status==='paid').forEach(x=>{const a=age(x.paidAt,now);last[x.uid]=Math.min(last[x.uid]??1e9,a)});
   return u.filter(x=>x.email&&!adm.has(x.id)&&last[x.id]>=60).sort((a,b)=>last[b.id]-last[a.id]).map(x=>uRec(x,`Last order ${ago(last[x.id])}`))},
  subject:c=>`It's been a while, ${firstName(c.name)}`,
  body:c=>`Hi ${firstName(c.name)},\n\nIt's been a while since your last order, and we wanted to say thank you for choosing Regis.\n\nWe've added new pieces since then. Have a look at regiswatch.com and see if anything catches your eye. If you'd like help choosing, just reply to this email.\n\n${SIGN}`}];
 // placed last so the list ends with a blank draft for anyone
SCENARIOS.push({id:'custom',title:'Write your own',help:'A blank, friendly draft to any customer.',kind:'user',
  who:({u,adm})=>u.filter(x=>x.email&&!adm.has(x.id)).sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(x=>uRec(x,x.email)),
  subject:()=>'',body:c=>`Hi ${firstName(c.name)},\n\n\n\n${SIGN}`});
export const waText=n=>{const d=String(n||'').replace(/\D/g,'');return d.length>=10&&d.length<=15?'+'+d:'[WhatsApp number]'};
export const draft=(sc,rec,wa)=>({to:rec.ctx.email||'',subject:sc.subject(rec.ctx),body:sc.body(rec.ctx,waText(wa))});
// Promo-style emails never list people who turned promo emails off.
export const recipients=(sc,data)=>sc.who({...data,adm:new Set(data.adm||[]),now:data.now||new Date()}).filter(r=>!(sc.marketing&&r.ctx.marketing===false));