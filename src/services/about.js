import {doc,getDoc,setDoc,serverTimestamp} from 'firebase/firestore';import {db} from './firebase';
// The About page text is stored in settings/about (public to read, admin only to write, already allowed by your rules).
export const loadAbout=async()=>{try{return (await getDoc(doc(db,'settings','about'))).data()||{}}catch{return {}}};
export const saveAbout=d=>setDoc(doc(db,'settings','about'),{...d,updatedAt:serverTimestamp()},{merge:true});