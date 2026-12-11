import {useEffect,useRef,useState} from 'react';
import {listWatches,addWatch,updateWatch,deleteWatch,uploadImage,colorsOf,cover,off,salePrice} from '../services/watches';
import {watchOrders,watchUsers,listAdminIds,confirmOrder,setStage,stageOf,cancelOrder} from '../services/orders';import {LABEL} from '../components/Tracker';import {auth} from '../services/firebase';
import {useToast} from '../context/ToastContext';import {naira,fmtDate,normalizePhone,validPhone,fmtPhone} from '../services/config';import {TEMPLATES,fill} from '../services/templates';import {useSettings} from '../context/SettingsContext';import {saveWhatsapp,saveSeason} from '../services/settings';import {SEASON_OPTIONS,activeSeason} from '../services/season';import {msg} from '../services/errors';import {GENDERS} from '../services/genders';import AdminReceipt from '../components/AdminReceipt';
import ContentStudio from '../components/ContentStudio';import ProfitTab from '../components/ProfitTab';import CustomersTab from '../components/CustomersTab';import {getCosts,saveCost} from '../services/costs';import DeliveryCost from '../components/DeliveryCost';import ReviewsTab from '../components/ReviewsTab';import AboutEditor from '../components/AboutEditor';import {requestReview} from '../services/reviewApi';import {summarize} from '../services/profit';
const blank=()=>({name:'',brand:'',strap:'',price:'',discount:'',cost:'',description:'',inStock:true,featured:false,gender:'',demo:'',colors:[{name:'',images:[]}]});
const NEXT={packaging:['out_for_delivery','Mark out for delivery'],out_for_delivery:['delivered','Mark delivered']};
const TABS=['Overview','Watches','Orders','Customers','Reviews','Content','Settings'];
function Orders({o,act}){
 const [q,setQ]=useState('');
 const s=q.trim().replace(/^#/,'').toLowerCase();
 const list=s?o.filter(x=>x.id.toLowerCase().includes(s)||(x.customer||'').toLowerCase().includes(s)||(x.email||'').toLowerCase().includes(s)):o;
 return <div className="panel"><h2>Orders ({s?`${list.length} of ${o.length}`:o.length})</h2>
  <input type="search" placeholder="Search by order ID, e.g. JEP35D3Y" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search orders" style={{marginBottom:16}}/>
  {!o.length&&<p className="muted">No orders yet.</p>}
  {!!o.length&&!list.length&&<p className="muted">No order matches “{q.trim()}”.</p>}
  {list.map(x=><OrderRow key={x.id} x={x} act={act}/>)}</div>;}
const Thumb=({s})=>s?<img className="thumb" src={s} alt=""/>:<div className="thumb"/>;
function OrderRow({x,act}){return <div className="orow"><div className="ohead"><div><b>#{x.id.slice(0,8).toUpperCase()}</b> · {x.customer} <span className="muted">· {x.email} · {fmtDate(x.createdAt)}</span></div><div><b>{naira(x.total)}</b> · <span className={'tag '+x.status}>{x.status==='cancelled'?'cancelled':LABEL[stageOf(x)]}</span></div></div>
 {x.items.map((i,n)=><div className="arow" key={n}><Thumb s={i.image}/><div className="grow"><b>{i.name}</b><p className="muted">{i.brand} · {i.color} · {i.strap} · x{i.qty}</p></div><span>{naira(i.price*i.qty)}</span></div>)}
 {act&&x.status==='pending'&&<div className="ctas left"><button className="pill" disabled={act.busy} onClick={()=>window.confirm('Confirm payment received? The customer gets a thank-you email.')&&act.confirm(x)}>Confirm payment</button><button className="pill ghost" onClick={()=>act.cancel(x)}>Cancel</button></div>}
 {act&&x.status==='paid'&&<DeliveryCost x={x} costs={act.costs} reload={act.reload} toast={act.toast}/>}
 {act&&x.status==='paid'&&<div className="ctas left">{NEXT[stageOf(x)]&&<button className="pill" onClick={()=>act.next(x)}>{NEXT[stageOf(x)][1]}</button>}{stageOf(x)==='delivered'&&<button className="pill ghost" onClick={()=>act.review(x)}>Resend review email</button>}<button className="pill ghost" onClick={()=>act.studio(x)}>Content receipt</button></div>}</div>}
export default function Admin(){
 const {whatsapp,setWhatsapp,season,setSeason}=useSettings(),toast=useToast(),[tab,setTab]=useState('Overview'),[w,setW]=useState([]),[o,setO]=useState([]),[costs,setCosts]=useState({}),[u,setU]=useState([]),[adm,setAdm]=useState([]),[f,setF]=useState(blank()),[eid,setEid]=useState(null),[busy,setBusy]=useState(false),[mail,setMail]=useState({subject:'',message:'',watchId:''}),[tpl,setTpl]=useState('blank'),[waIn,setWaIn]=useState(''),[rc,setRc]=useState(null);
 const load=()=>{listWatches().then(setW);listAdminIds().then(setAdm).catch(()=>{});getCosts().then(setCosts).catch(()=>{})};useEffect(load,[]);
 const seen=useRef(null);
 // Orders and customers update live: no refreshing needed. A toast appears when a new order comes in.
 useEffect(()=>{const off=watchOrders(list=>{const prev=seen.current;seen.current=new Set(list.map(x=>x.id));if(prev){const fresh=list.filter(x=>!prev.has(x.id));if(fresh.length)toast(fresh.length===1?`New order from ${fresh[0].customer||'a customer'}`:`${fresh.length} new orders`)}setO(list)},()=>toast('Live order updates stopped. Refresh the page to reconnect.'));return off},[]);
 useEffect(()=>watchUsers(setU,()=>{}),[]);
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const setCol=(i,p)=>setF(s=>({...s,colors:s.colors.map((c,n)=>n===i?{...c,...p}:c)}));
 async function up(i,files){setBusy(true);try{const urls=await Promise.all([...files].map(uploadImage));setF(s=>({...s,colors:s.colors.map((c,n)=>n===i?{...c,images:[...c.images,...urls]}:c)}))}catch(e){toast(msg(e,'We couldn’t upload that photo. Check your connection or try a smaller image.'))}setBusy(false)}
 async function upDemo(file){if(!file)return;setBusy(true);try{const url=await uploadImage(file);setF(s=>({...s,demo:url}))}catch(e){toast(msg(e,'We couldn’t upload that photo. Check your connection or try a smaller image.'))}setBusy(false)}
 const reset=()=>{setF(blank());setEid(null)};
 function edit(x){setEid(x.id);setF({name:x.name||'',brand:x.brand||'',strap:x.strap||'',price:String(x.listPrice||x.price||''),discount:off(x)?String(off(x)):'',cost:costs[x.id]?.cost!=null&&costs[x.id]?.cost!==''?String(costs[x.id].cost):'',description:x.description||'',inStock:!!x.inStock,featured:!!x.featured,gender:x.gender||'',demo:x.demo||'',colors:colorsOf(x).map(c=>({name:c.name,images:[...(c.images||[])]}))});setTab('Watches');scrollTo(0,0)}
 async function save(){
  const colors=f.colors.filter(c=>c.name.trim());
  const dp=Math.round(Number(f.discount)||0);
  if(!f.name||!f.price||!colors.length)return toast('Name, price and at least one colour are required');
  if(dp<0||dp>90)return toast('Discount must be between 0 and 90%');
  if(f.cost!==''&&(isNaN(Number(f.cost))||Number(f.cost)<0))return toast('Enter what the watch cost you as a number');
  setBusy(true);const d={name:f.name,brand:f.brand,strap:f.strap,description:f.description,inStock:f.inStock,featured:!!f.featured,gender:f.gender||'',demo:f.demo||'',price:salePrice(Number(f.price),dp),listPrice:Number(f.price),discount:dp,colors};
  try{let wid=eid;if(eid)await updateWatch(eid,d);else wid=(await addWatch(d)).id;if(f.cost!=='')await saveCost(wid,{cost:f.cost});toast(eid?'Watch updated':'Watch added');reset();load()}catch(e){toast(msg(e,'We couldn’t save the watch. Please try again.'))}setBusy(false)}
 function discountIt(x){const v=window.prompt(`Discount for ${x.name} in % (0 removes it)`,off(x)||'');if(v===null)return;const d=Math.round(Number(v));if(!(d>=0&&d<=90))return toast('Enter a discount between 0 and 90');const list=Number(x.listPrice||x.price);run(()=>updateWatch(x.id,{listPrice:list,discount:d,price:salePrice(list,d)}),d?`${d}% off applied`:'Discount removed')}
 const run=async(fn,m)=>{try{await fn();toast(m);load()}catch(e){toast(msg(e,'That didn’t work. Please try again.'))}};
 const doConfirm=async x=>{setBusy(true);try{const j=await confirmOrder(x);toast(j.emailed===false?'Payment confirmed. Email not sent: '+j.emailError:'Payment confirmed. Thank-you email sent'+(j.receipt==='text'?' (receipt as text, picture failed: '+(j.receiptError||'unknown')+')':''));load()}catch(e){toast(e.message||'Failed')}setBusy(false)};
 const act={busy,costs,reload:load,toast,confirm:doConfirm,next:async x=>{const n=NEXT[stageOf(x)][0];try{await setStage(x,n);let m='Order updated';if(n==='delivered'){try{const j=await requestReview(x.id);m=j.emailed?'Delivered. Review request emailed to the customer':'Delivered. Review email not sent: '+j.error}catch(e){m='Delivered. Review email failed: '+e.message}}toast(m);load()}catch(e){toast(msg(e,'That didn’t work. Please try again.'))}},review:async x=>{try{const j=await requestReview(x.id,true);toast(j.emailed?'Review request emailed':'Not sent: '+j.error)}catch(e){toast(e.message)}},cancel:x=>run(()=>cancelOrder(x),'Cancelled'),studio:setRc};
 const cu=u.filter(x=>!adm.includes(x.id)),emails=cu.filter(x=>x.marketing!==false).map(x=>x.email).filter(Boolean),paid=o.filter(x=>x.status==='paid'),ps=summarize(paid,costs);
 async function send(test){
  if(!mail.subject||!mail.message)return toast('Add a subject and message');
  if(!test&&!window.confirm(`Send this to ${emails.length} customers?`))return;
  setBusy(true);
  try{const t=await auth.currentUser.getIdToken(),r=await fetch('/api/send-promo',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({...mail,test:!!test})}),j=await r.json().catch(()=>({error:'Server error '+r.status}));if(!r.ok)throw new Error(j.error);toast(test?'Test sent to your email':`Sent to ${j.sent} customers`);if(!test){setMail({subject:'',message:'',watchId:''});setTpl('blank')}}catch(e){toast(e.message||'Could not send')}
  setBusy(false)}
 const pickTpl=(id,wid)=>{setTpl(id);const t=TEMPLATES.find(x=>x.id===id),wt=w.find(x=>x.id===wid);if(t?.watch&&!wt){setMail(m=>({...m,watchId:wid||''}));return}setMail({...fill(id,wt),watchId:t?.watch?wid:''})};
 async function saveWa(){const n=normalizePhone(waIn);if(!validPhone(n))return toast('Enter a valid phone number, for example 0803 123 4567.');setBusy(true);try{await saveWhatsapp(n);setWhatsapp(n);setWaIn('');toast('WhatsApp number updated everywhere')}catch(e){toast(msg(e,'We couldn’t save the number. Please try again.'))}setBusy(false)}
 return <div className="adm"><h1 className="title">Dashboard</h1>
  <div className="chips" role="tablist">{TABS.map(t=><button key={t} className={t===tab?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
  {tab==='Overview'&&<><div className="stats"><div className="stat g"><span>Profit</span><b>{naira(ps.profit)}</b></div><div className="stat"><span>Sales</span><b>{naira(ps.sales)}</b></div><div className="stat"><span>Paid orders</span><b>{paid.length}</b></div><div className="stat"><span>Awaiting payment</span><b>{o.filter(x=>x.status==='pending').length}</b></div><div className="stat"><span>Customers</span><b>{cu.length}</b></div><div className="stat"><span>Watches</span><b>{w.length}</b></div></div>
   {ps.missing>0&&<p className="muted" style={{margin:'0 0 12px'}}>Profit leaves out {ps.missing} paid order{ps.missing===1?'':'s'} missing a watch cost or a delivery cost. Add the watch cost when you edit the watch, and the delivery cost on the order in the Orders tab.</p>}
   <ProfitTab o={o} costs={costs}/>
   <div className="panel"><h2>Recent orders</h2>{!o.length&&<p className="muted">No orders yet.</p>}{o.slice(0,5).map(x=><OrderRow key={x.id} x={x}/>)}</div></>}
  {tab==='Watches'&&<><div className="panel"><h2>{eid?'Edit watch':'Add a watch'}</h2>
   <div className="fgrid"><input placeholder="Name" value={f.name} onChange={set('name')}/><input placeholder="Brand" value={f.brand} onChange={set('brand')}/><input placeholder="Strap" value={f.strap} onChange={set('strap')}/><input placeholder="Price (₦)" type="number" value={f.price} onChange={set('price')}/><input placeholder="Discount % (optional)" type="number" min="0" max="90" value={f.discount} onChange={set('discount')}/><input placeholder="Cost price ₦ (private)" type="number" min="0" value={f.cost} onChange={set('cost')}/></div>
   {f.cost!==''&&Number(f.price)>0&&<p className="muted">Private: you paid {naira(Number(f.cost))}. At the selling price that leaves {naira(salePrice(Number(f.price),Math.round(Number(f.discount)||0))-Number(f.cost))} per watch before delivery, which you enter on each order.</p>}
   {Number(f.discount)>0&&Number(f.price)>0&&<p className="muted">Customers will pay {naira(salePrice(Number(f.price),Math.round(Number(f.discount))))} instead of {naira(Number(f.price))}.</p>}
   <textarea placeholder="Description" rows="3" value={f.description} onChange={set('description')}/>
   <h3>Who is it for?</h3><div className="chips" role="group" aria-label="Who is it for?">{GENDERS.map(g=><button type="button" key={g.id} className={f.gender===g.id?'on':''} aria-pressed={f.gender===g.id} onClick={()=>setF({...f,gender:f.gender===g.id?'':g.id})}>{g.label}</button>)}</div>
   <h3>Display image</h3><p className="muted">The clean studio shot shown on the shop and home page. Customers see the real photos below once they tap the watch.</p>
   <div className="colrow"><input type="file" accept="image/*" onChange={e=>upDemo(e.target.files[0])}/>{f.demo&&<div className="thumbs"><span className="tw"><img src={f.demo} alt=""/><a href="#" aria-label="Remove display image" onClick={e=>{e.preventDefault();setF({...f,demo:''})}}>✕</a></span></div>}</div>
   <h3>Colours and real photos</h3>{f.colors.map((c,i)=><div className="colrow" key={i}><div className="fgrid"><input placeholder="Colour name (e.g. Black)" value={c.name} onChange={e=>setCol(i,{name:e.target.value})}/><input type="file" accept="image/*" multiple onChange={e=>up(i,e.target.files)}/></div>
    <div className="thumbs">{c.images.map((s,n)=><span className="tw" key={s}><img src={s} alt=""/><a href="#" aria-label="Remove image" onClick={e=>{e.preventDefault();setCol(i,{images:c.images.filter((_,k)=>k!==n)})}}>✕</a></span>)}</div>
    {f.colors.length>1&&<a href="#" onClick={e=>{e.preventDefault();setF({...f,colors:f.colors.filter((_,k)=>k!==i)})}}>Remove this colour</a>}</div>)}
   <button className="pill ghost" onClick={()=>setF({...f,colors:[...f.colors,{name:'',images:[]}]})}>+ Add another colour</button>
   <label><input type="checkbox" checked={f.inStock} onChange={e=>setF({...f,inStock:e.target.checked})}/> In stock</label>
   <label><input type="checkbox" checked={f.featured} onChange={e=>setF({...f,featured:e.target.checked})}/> Show in “The latest” on the home page</label>
   <div className="ctas left"><button className="pill" disabled={busy} onClick={save}>{busy?'Please wait…':eid?'Save changes':'Add watch'}</button>{eid&&<button className="pill ghost" onClick={reset}>Cancel edit</button>}</div></div>
   <div className="panel"><h2>All watches ({w.length})</h2>{w.map(x=><div className="arow" key={x.id}><Thumb s={cover(x)}/><div className="grow"><b>{x.name}</b><p className="muted">{x.brand} · {GENDERS.find(g=>g.id===x.gender)?.label||'No category'} · {colorsOf(x).map(c=>c.name).join(', ')} · {off(x)>0?`${naira(x.price)} (${off(x)}% off ${naira(x.listPrice)})`:naira(x.price)}{x.featured?' · ★ In The latest':''}</p></div>
    <a href="#" onClick={e=>{e.preventDefault();run(()=>updateWatch(x.id,{featured:!x.featured}),x.featured?'Removed from The latest':'Added to The latest')}}>{x.featured?'★ Unfeature':'☆ Feature'}</a><a href="#" onClick={e=>{e.preventDefault();discountIt(x)}}>{off(x)>0?'Change discount':'Discount'}</a><a href="#" onClick={e=>{e.preventDefault();edit(x)}}>Edit</a><a href="#" onClick={e=>{e.preventDefault();run(()=>updateWatch(x.id,{inStock:!x.inStock}),'Updated')}}>{x.inStock?'Mark sold out':'Restock'}</a><a href="#" onClick={e=>{e.preventDefault();window.confirm('Delete this watch?')&&run(()=>deleteWatch(x.id),'Deleted')}}>Delete</a></div>)}</div></>}
  {tab==='Orders'&&<Orders o={o} act={act}/>}
  {tab==='Reviews'&&<ReviewsTab toast={toast}/>}
  {tab==='Content'&&<ContentStudio w={w}/>}
  {tab==='Customers'&&<CustomersTab cu={cu} u={u} o={o} adm={adm} w={w} emails={emails} mail={mail} setMail={setMail} tpl={tpl} pickTpl={pickTpl} send={send} busy={busy} run={run} toast={toast}/>}
  {tab==='Settings'&&<><div className="panel"><h2>WhatsApp number</h2><p className="muted">Customers use this number for orders and support. Saving it updates the whole website.</p><input placeholder="e.g. 0803 123 4567" value={waIn} onChange={e=>setWaIn(e.target.value)}/><p className="muted">Currently: {fmtPhone(whatsapp)}</p><div className="ctas left"><button className="pill" disabled={busy} onClick={saveWa}>Save number</button></div></div>
   <div className="panel"><h2>Christmas look</h2><p className="muted">Red and gold colours, falling snow and festive lights across the website. Automatic switches it on by itself on 1 December and off after 26 December. You can turn it off at any time.</p>
    <select aria-label="Christmas look" value={season} onChange={async e=>{const v=e.target.value;try{await saveSeason(v);setSeason(v);toast('Christmas look updated')}catch(err){toast(msg(err,'We couldn’t save that. Please try again.'))}}}>{SEASON_OPTIONS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
    <p className="muted">Showing now: {activeSeason(season)?'Christmas look':'Normal look'}</p></div>
   <AboutEditor toast={toast}/></>}
  {rc&&<AdminReceipt o={rc} onClose={()=>setRc(null)}/>}
 </div>;}