import {createContext,useContext,useEffect,useState} from 'react';import {loadSettings} from '../services/settings';import {WHATSAPP_NUMBER} from '../services/config';
const C=createContext({whatsapp:WHATSAPP_NUMBER,setWhatsapp(){},season:'auto',setSeason(){}});export const useSettings=()=>useContext(C);
export default function SettingsProvider({children}){
 const [whatsapp,setWhatsapp]=useState(WHATSAPP_NUMBER),[season,setSeason]=useState('auto');
 useEffect(()=>{loadSettings().then(s=>{setWhatsapp(s.whatsapp);setSeason(s.season)})},[]);
 return <C.Provider value={{whatsapp,setWhatsapp,season,setSeason}}>{children}</C.Provider>;}