import {collection,getDocs,getDoc,addDoc,updateDoc,deleteDoc,doc,serverTimestamp,query,orderBy} from 'firebase/firestore';
import {db} from './firebase';
const m=d=>({id:d.id,...d.data()});
let C=null,P=null;export const cached=()=>C;
// One shared request: the app, home and shop all ask at once, so they must not each hit Firestore.
export const listWatches=()=>C?Promise.resolve(C):P||(P=getDocs(query(collection(db,'watches'),orderBy('createdAt','desc'))).then(s=>(C=s.docs.map(m))).finally(()=>{P=null}));
export const getWatch=async id=>{const s=await getDoc(doc(db,'watches',id));return s.exists()?m(s):null};
export const addWatch=w=>addDoc(collection(db,'watches'),{...w,createdAt:serverTimestamp()}).then(r=>{C=null;return r});
export const updateWatch=(id,w)=>updateDoc(doc(db,'watches',id),w).then(r=>{C=null;return r});
export const deleteWatch=id=>deleteDoc(doc(db,'watches',id)).then(r=>{C=null;return r});
// Discount: `price` is always what the customer pays. `listPrice` is the original price and `discount` the % off.
export const off=w=>{const d=Number(w?.discount)||0;return d>0&&Number(w.listPrice)>Number(w.price)?d:0};
export const salePrice=(list,d)=>d>0?Math.round(list*(1-d/100)):list;
export const colorsOf=w=>w.colors?.length?w.colors:[{name:w.color||'Standard',images:w.image?[w.image]:[]}];
export const cover=w=>w.demo||colorsOf(w)[0].images?.[0]||'';
export async function uploadImage(file){
 const e=import.meta.env,f=new FormData();f.append('file',file);f.append('upload_preset',e.VITE_CLOUDINARY_PRESET);
 const r=await fetch(`https://api.cloudinary.com/v1_1/${e.VITE_CLOUDINARY_CLOUD}/image/upload`,{method:'POST',body:f});
 if(!r.ok)throw new Error('Image upload failed');return (await r.json()).secure_url;}