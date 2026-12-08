import {useState} from 'react';
import {summarize,byMonth,monthKey,when,workbook} from '../services/profit';
import {naira} from '../services/config';
// Shown on the Overview: real profit by month and the downloadable monthly spreadsheet.
const pct=n=>(n*100).toFixed(1)+'%';
export default function ProfitTab({o,costs}){
 const paid=o.filter(x=>x.status==='paid'),months=byMonth(paid,costs),[k,setK]=useState('all');
 const sel=k==='all'?paid:paid.filter(x=>monthKey(when(x))===k),S=summarize(sel,costs);
 const dl=()=>{const b=workbook(paid,costs,k),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`regis-sales-${k}.xlsx`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 return <div className="panel"><h2>Profit and monthly spreadsheet</h2>
  <div className="chips" style={{margin:'8px 0 14px'}}><button type="button" className={k==='all'?'on':''} onClick={()=>setK('all')}>All time</button>{months.map(m=><button type="button" key={m.key} className={k===m.key?'on':''} onClick={()=>setK(m.key)}>{m.label}</button>)}</div>
  <div className="stats"><div className="stat g"><span>Profit</span><b>{naira(S.profit)}</b></div><div className="stat"><span>Sales</span><b>{naira(S.sales)}</b></div><div className="stat"><span>Cost</span><b>{naira(S.cost)}</b></div><div className="stat"><span>Margin</span><b>{S.costedSales?pct(S.margin):'-'}</b></div></div>
  {S.missing>0&&<p className="muted" style={{margin:'10px 0'}}>{S.missing} paid order{S.missing===1?'':'s'} left out of cost and profit: {S.missing===1?'it is':'they are'} missing a watch cost or a delivery cost. Add the watch cost when you edit the watch, and the delivery cost on the order in the Orders tab.</p>}
  {!paid.length&&<p className="muted" style={{margin:'10px 0'}}>No paid orders yet.</p>}
  <div className="ctas left" style={{marginTop:12}}><button className="pill" disabled={!paid.length} onClick={dl}>Download spreadsheet (.xlsx)</button></div>
  <p className="muted" style={{marginTop:8}}>The spreadsheet has a monthly summary, every order with its delivery cost, and sales by watch for {k==='all'?'all time':months.find(m=>m.key===k)?.label}.</p>
  {months.length>0&&<div style={{marginTop:18}}>{months.map(m=><div className="arow" key={m.key}><div className="grow"><b>{m.label}</b><p className="muted">{m.count} order{m.count===1?'':'s'} · {m.items} watch{m.items===1?'':'es'} · sales {naira(m.sales)}{m.missing?` · ${m.missing} missing costs`:''}</p></div><b>{naira(m.profit)}</b></div>)}</div>}
 </div>}