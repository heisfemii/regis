import {useState} from 'react';
import {saveOrderDelivery} from '../services/costs';
import {naira} from '../services/config';
// Admin only: ONE delivery fee for the whole order, however many watches are in it.
export default function DeliveryCost({x,costs,reload,toast}){
 const saved=costs['order_'+x.id]?.delivery,has=saved!==undefined&&saved!==null&&saved!=='',[v,setV]=useState(null),[busy,setBusy]=useState(false);
 const shown=v??(has?String(saved):''),dirty=v!==null&&v!==(has?String(saved):'');
 const save=async()=>{if(shown!==''&&isNaN(+shown))return toast('Enter the delivery cost as a number');
  setBusy(true);try{await saveOrderDelivery(x.id,shown);setV(null);toast(shown===''?'Delivery cost removed':'Delivery cost saved');reload()}catch{toast('We couldn’t save that. Please try again.')}setBusy(false)};
 return <div className="arow" style={{flexWrap:'wrap',gap:10}}>
  <div className="grow" style={{minWidth:200}}><b>Delivery cost</b><p className="muted">What you paid to get {x.items.length>1||x.items.some(i=>i.qty>1)?'these watches':'this watch'} delivered, once for the whole order. Only you can see this.{!has&&x.costKnown===true&&x.costTotal!=null?` Profit for this order still uses the old cost of ${naira(x.costTotal)} until you enter a delivery cost.`:''}</p></div>
  {!has&&!dirty&&<span className="tag">Missing</span>}
  <input inputMode="decimal" aria-label="Delivery cost for this order" placeholder="Delivery ₦" value={shown} onChange={e=>setV(e.target.value.replace(/[^\d.]/g,''))} style={{width:120}}/>
  {dirty&&<button className="pill" disabled={busy} onClick={save}>{busy?'Saving…':'Save'}</button>}
 </div>}