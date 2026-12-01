// Gentle snowfall on one canvas: soft flakes at three depths drifting on a slow wind.
// Loaded only in season, after the page is idle. Pauses when the tab is hidden and stays off for people who prefer reduced motion.
export function startSnow(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return()=>{};
 const c=document.createElement('canvas');c.className='snow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
 const x=c.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2),weak=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4);
 // white core with a cool halo, so flakes read on both the light page and the dark sections
 const sprite=k=>{const s=64,o=document.createElement('canvas');o.width=o.height=s;const q=o.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.36+.06*(1-k),'rgba(255,255,255,.98)');g.addColorStop(.62,'rgba(190,208,236,'+(.55-.2*k)+')');g.addColorStop(1,'rgba(190,208,236,0)');q.fillStyle=g;q.beginPath();q.arc(32,32,32,0,7);q.fill();return o};
 const crystal=()=>{const s=64,o=document.createElement('canvas');o.width=o.height=s;const q=o.getContext('2d');q.translate(32,32);q.lineCap='round';
  const arms=(w,col)=>{q.lineWidth=w;q.strokeStyle=col;for(let i=0;i<6;i++){q.save();q.rotate(i*Math.PI/3);q.beginPath();q.moveTo(0,0);q.lineTo(0,-27);q.moveTo(0,-15);q.lineTo(-7,-22);q.moveTo(0,-15);q.lineTo(7,-22);q.stroke();q.restore()}};
  arms(6,'rgba(150,176,222,.5)');arms(3,'rgba(255,255,255,1)');q.fillStyle='#fff';q.beginPath();q.arc(0,0,3.2,0,7);q.fill();return o};
 const S=[sprite(0),sprite(.5),sprite(1),crystal()];let W=0,H=0,fl=[],raf=0,last=0,on=true;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const make=(y)=>{const k=Math.random(),l=k<.46?0:k<.78?1:k<.9?3:2;return{l,x:rnd(0,W),y,rot:rnd(0,6.28),vr:rnd(-.5,.5),r:l===0?rnd(2.4,3.8):l===1?rnd(4.6,7):l===3?rnd(7,11):rnd(9,14),vy:l===0?rnd(22,36):l===1?rnd(40,62):l===3?rnd(34,52):rnd(80,118),a:l===0?rnd(.7,.95):l===1?rnd(.85,1):l===3?rnd(.9,1):rnd(.3,.45),ph:rnd(0,6.28),fq:rnd(.0006,.0016),sw:l===0?rnd(4,9):l===1?rnd(8,16):l===3?rnd(10,20):rnd(14,28)}};
 const fit=()=>{W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(Math.max(44,Math.min(120,W*H/15000))*(weak?.6:1));while(fl.length<n)fl.push(make(rnd(0,H)));fl.length=n};
 const tick=t=>{raf=0;if(!on)return;const dt=Math.min(.05,(t-(last||t))/1000);last=t;
  const wind=Math.sin(t*.00011)*20+Math.sin(t*.00037+1)*9;x.clearRect(0,0,W,H);
  for(const f of fl){const depth=f.l===0?.35:f.l===1?.7:f.l===3?.85:1.1;f.y+=f.vy*dt;f.x+=(wind*depth+Math.sin(t*f.fq+f.ph)*f.sw)*dt;
   if(f.y>H+f.r*2){Object.assign(f,make(-f.r*2))}if(f.x<-20)f.x=W+20;if(f.x>W+20)f.x=-20;
   const tw=f.l===0?.82+.18*Math.sin(t*.003+f.ph):1,edge=Math.min(1,(H-f.y)/(H*.1)+.2);
   x.globalAlpha=Math.max(0,f.a*tw*Math.min(1,edge));if(f.l===3){f.rot+=f.vr*dt;x.save();x.translate(f.x,f.y);x.rotate(f.rot);x.drawImage(S[3],-f.r,-f.r,f.r*2,f.r*2);x.restore()}else x.drawImage(S[f.l],f.x-f.r,f.y-f.r,f.r*2,f.r*2)}
  x.globalAlpha=1;raf=requestAnimationFrame(tick)};
 const vis=()=>{on=!document.hidden;if(on&&!raf){last=0;raf=requestAnimationFrame(tick)}};
 let rt;const rs=()=>{clearTimeout(rt);rt=setTimeout(fit,150)};
 fit();raf=requestAnimationFrame(tick);document.addEventListener('visibilitychange',vis);addEventListener('resize',rs);
 return()=>{on=false;cancelAnimationFrame(raf);clearTimeout(rt);document.removeEventListener('visibilitychange',vis);removeEventListener('resize',rs);c.remove()}}