import * as THREE from 'three'
const cache=new Map();
function make(key,w,h,draw,{repeat,srgb=true}={}){
 const k=key+'|'+(repeat||'');
 if(cache.has(k))return cache.get(k);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext&&c.getContext('2d');
 if(!x){cache.set(k,null);return null;}
 draw(x,w,h);
 const t=new THREE.CanvasTexture(c);
 if(srgb)t.colorSpace=THREE.SRGBColorSpace;
 if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
 t.anisotropy=4;cache.set(k,t);return t;
}
let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
const noise=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const g=Math.floor(r()*255);x.fillStyle=`rgba(${g},${g},${g},${a})`;x.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}};

export const planks=(repeat,vertical)=>make('planks'+(vertical?'v':''),512,512,(x,w,h)=>{
 if(vertical){x.translate(w,0);x.rotate(Math.PI/2);}
 const rows=8;for(let i=0;i<rows;i++){const y=i*h/rows,l=40+((i*37)%5)*6;
  x.fillStyle=`rgb(${l+70},${l+42},${l+18})`;x.fillRect(0,y,w,h/rows);
  for(let k=0;k<14;k++){x.strokeStyle=`rgba(40,20,8,${.12+r()*.15})`;x.lineWidth=1+r()*1.5;x.beginPath();const yy=y+4+r()*(h/rows-8);x.moveTo(0,yy);x.bezierCurveTo(w*.3,yy+(r()-.5)*8,w*.7,yy+(r()-.5)*8,w,yy+(r()-.5)*6);x.stroke();}
  x.fillStyle='rgba(15,8,3,.85)';x.fillRect(0,y,w,3);
  const j=((i*157)%400)+50;x.fillRect(j,y,3,h/rows);
  x.fillStyle='rgba(30,18,10,.8)';[j-14,j+16].forEach(px=>{x.beginPath();x.arc(px,y+10,2.5,0,7);x.arc(px,y+h/rows-10,2.5,0,7);x.fill();});
  if(r()<.5){x.fillStyle='rgba(30,15,5,.5)';x.beginPath();x.ellipse(r()*w,y+h/rows/2,10+r()*8,5,0,0,7);x.fill();}}
 noise(x,w,h,4000,.08);
},{repeat});
export const stones=(repeat)=>make('stones',512,512,(x,w,h)=>{
 x.fillStyle='#2a2622';x.fillRect(0,0,w,h);
 const rows=6;for(let i=0;i<rows;i++){const off=i%2?42:0;for(let c=-1;c<7;c++){const g=95+Math.floor(r()*50);
  x.fillStyle=`rgb(${g+18},${g+8},${g-6})`;const px=c*85+off+3,py=i*h/rows+3;x.beginPath();x.roundRect?x.roundRect(px,py,79,h/rows-6,8):x.rect(px,py,79,h/rows-6);x.fill();
  const gr=x.createLinearGradient(px,py,px,py+h/rows);gr.addColorStop(0,'rgba(255,240,220,.12)');gr.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=gr;x.fill();}}
 noise(x,w,h,6000,.1);
},{repeat});
export const shingles=(repeat)=>make('shingles',256,256,(x,w,h)=>{
 x.fillStyle='#231a2b';x.fillRect(0,0,w,h);
 for(let i=0;i<8;i++)for(let c=-1;c<9;c++){const g=40+Math.floor(r()*25);x.fillStyle=`rgb(${g+8},${g-4},${g+16})`;
  x.beginPath();const px=c*32+(i%2?16:0),py=i*32;x.moveTo(px,py);x.lineTo(px+30,py);x.lineTo(px+30,py+26);x.quadraticCurveTo(px+15,py+34,px,py+26);x.fill();}
 noise(x,w,h,2000,.1);
},{repeat});
export const grass=(repeat)=>make('grass',512,512,(x,w,h)=>{
 x.fillStyle='#1b2a1a';x.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){const g=30+Math.floor(r()*45);x.strokeStyle=`rgba(${g-8},${g+18},${g-12},.7)`;x.beginPath();const px=r()*w,py=r()*h;x.moveTo(px,py);x.lineTo(px+(r()-.5)*4,py-3-r()*6);x.stroke();}
 for(let i=0;i<40;i++){x.fillStyle=`rgba(40,30,20,${.2+r()*.2})`;x.beginPath();x.ellipse(r()*w,r()*h,8+r()*20,5+r()*10,r()*3,0,7);x.fill();}
},{repeat});
export const bark=(repeat)=>make('bark',256,256,(x,w,h)=>{
 x.fillStyle='#3a2b20';x.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){x.strokeStyle=`rgba(${10+r()*30},${8+r()*20},5,.6)`;x.lineWidth=1+r()*3;const px=r()*w;x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+(r()-.5)*20,h*.3,px+(r()-.5)*20,h*.7,px+(r()-.5)*10,h);x.stroke();}
},{repeat});
export const leafCard=()=>make('leafcard',64,512,(x,w,h)=>{
 x.clearRect(0,0,w,h);x.strokeStyle='rgba(70,90,40,1)';x.lineWidth=2;x.beginPath();x.moveTo(w/2,0);x.quadraticCurveTo(w/2+4,h/2,w/2-2,h);x.stroke();
 for(let i=0;i<70;i++){const y=6+i*(h-12)/70,side=i%2?1:-1,g=80+Math.floor(r()*70);
  x.fillStyle=`rgb(${g-30},${g+30},${g-50})`;x.save();x.translate(w/2+side*4,y);x.rotate(side*(.5+r()*.4));x.beginPath();x.ellipse(side*9,0,11,3.2,0,0,7);x.fill();x.restore();}
},{});
export const flame=()=>make('flame',128,256,(x,w,h)=>{
 const g=x.createRadialGradient(w/2,h*.72,4,w/2,h*.6,w*.55);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.25,'rgba(255,200,90,.95)');g.addColorStop(.6,'rgba(255,110,20,.6)');g.addColorStop(1,'rgba(255,60,0,0)');
 x.fillStyle=g;x.beginPath();x.moveTo(w/2,8);x.bezierCurveTo(w*.95,h*.45,w*.9,h*.95,w/2,h-6);x.bezierCurveTo(w*.1,h*.95,w*.05,h*.45,w/2,8);x.fill();
},{});
export const glow=()=>make('glow',128,128,(x,w,h)=>{
 const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
},{});
export const skyView=()=>make('skyview',512,400,(x,w,h)=>{
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e2f3e');g.addColorStop(.7,'#22585c');g.addColorStop(1,'#1c4a46');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,240,${.3+r()*.6})`;x.fillRect(r()*w,r()*h*.5,1.5,1.5);}
 x.fillStyle='#f6f0c8';x.shadowColor='#f6f0c8';x.shadowBlur=30;x.beginPath();x.arc(320,95,38,0,7);x.fill();x.shadowBlur=0;x.fillStyle='#123848';x.beginPath();x.arc(338,82,35,0,7);x.fill();
 for(let i=0;i<90;i++){const g2=30+Math.floor(r()*60);x.fillStyle=`rgba(${g2-10},${g2+40},${g2},.95)`;x.beginPath();x.arc(r()*w,h-r()*h*.55,14+r()*28,0,7);x.fill();}
},{});
