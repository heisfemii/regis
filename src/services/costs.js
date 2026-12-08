import {collection,getDocs,doc,setDoc,serverTimestamp,deleteField} from 'firebase/firestore';import {db} from './firebase';
// Private admin-only collection "costs" (customers can never read it).
//  costs/<watchId>   -> {cost}: what you paid for that watch.
//  costs/order_<id>  -> {delivery}: ONE delivery fee for that whole order (you enter it), plus {watchCost,watchCostKnown}, a snapshot taken when the order is paid.
export const getCosts=async()=>Object.fromEntries((await getDocs(collection(db,'costs'))).docs.map(d=>[d.id,d.data()]));
export const saveCost=(id,{cost})=>setDoc(doc(db,'costs',id),{cost:Number(cost),updatedAt:serverTimestamp()},{merge:true});
export const saveOrderDelivery=(orderId,delivery)=>setDoc(doc(db,'costs','order_'+orderId),{delivery:delivery===''?deleteField():Number(delivery),updatedAt:serverTimestamp()},{merge:true});