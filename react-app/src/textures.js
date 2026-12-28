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
// warm orange wood shingles (cottage walls)
export const orangeShingles=(repeat)=>make('orshingle',256,256,(x,w,h)=>{
 x.fillStyle='#3b1f10';x.fillRect(0,0,w,h);
 const rowH=16;for(let row=0;row<h/rowH+1;row++){let px=-(row%2)*8;const y=row*rowH;
  while(px<w){const sw=10+Math.floor(r()*10),l=36+Math.floor(r()*18),hue=24+Math.floor(r()*10);
   x.fillStyle=`hsl(${hue},${55+Math.floor(r()*15)}%,${l}%)`;x.beginPath();x.moveTo(px+1,y);x.lineTo(px+sw-1,y);x.lineTo(px+sw-1,y+rowH-3);x.quadraticCurveTo(px+sw/2,y+rowH+2,px+1,y+rowH-3);x.closePath();x.fill();
   x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px+1,y,sw-2,2);
   x.strokeStyle='rgba(60,25,8,.35)';x.lineWidth=1;for(let k=0;k<2;k++){const gx=px+2+r()*(sw-4);x.beginPath();x.moveTo(gx,y+2);x.lineTo(gx+(r()-.5)*2,y+rowH-4);x.stroke();}
   px+=sw;}}
 noise(x,w,h,1500,.07);
},{repeat});
// dark slate roof tiles, some rows scalloped
export const slate=(repeat)=>make('slate',256,256,(x,w,h)=>{
 x.fillStyle='#14110f';x.fillRect(0,0,w,h);
 const rowH=21;for(let row=0;row<Math.ceil(h/rowH)+1;row++){let px=-(row%2)*11;const y=row*rowH,scal=row%3===1;
  while(px<w){const sw=17+Math.floor(r()*12),g=48+Math.floor(r()*34),warm=Math.floor(r()*12);
   x.fillStyle=`rgb(${g+warm},${g+Math.floor(warm/2)},${g-4})`;x.beginPath();
   if(scal){x.moveTo(px+1,y);x.lineTo(px+sw-1,y);x.lineTo(px+sw-1,y+rowH*.55);x.arc(px+sw/2,y+rowH*.55,sw/2-1,0,Math.PI);x.closePath();}
   else x.rect(px+1,y,sw-2,rowH-2);
   x.fill();const gr=x.createLinearGradient(0,y,0,y+rowH);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.3,'rgba(255,255,255,.04)');gr.addColorStop(1,'rgba(255,255,255,.1)');x.fillStyle=gr;x.fill();
   px+=sw;}}
 noise(x,w,h,2500,.08);
},{repeat});
// round cobblestones in dark mortar, tiles seamlessly
export const cobbles=(repeat)=>make('cobbles',512,512,(x,w,h)=>{
 x.fillStyle='#2e2a24';x.fillRect(0,0,w,h);
 const pal=[[184,156,110],[140,138,130],[138,106,74],[109,106,98],[160,140,112],[120,112,96],[196,170,120]];
 const cell=46,n=Math.ceil(w/cell);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=i*cell+cell/2+(r()-.5)*14,cy=j*cell+cell/2+(r()-.5)*14,rx=17+r()*9,ry=13+r()*8,rot=(r()-.5)*.8,c=pal[Math.floor(r()*pal.length)],v=Math.floor((r()-.5)*24);
  for(const ox of [-w,0,w])for(const oy of [-h,0,h]){const X=cx+ox,Y=cy+oy;if(X<-40||X>w+40||Y<-40||Y>h+40)continue;
   x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(X+2,Y+3,rx,ry,rot,0,7);x.fill();
   x.fillStyle=`rgb(${c[0]+v},${c[1]+v},${c[2]+v})`;x.beginPath();x.ellipse(X,Y,rx,ry,rot,0,7);x.fill();
   const gr=x.createRadialGradient(X-rx*.35,Y-ry*.4,1,X,Y,rx*1.1);gr.addColorStop(0,'rgba(255,245,225,.32)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=gr;x.beginPath();x.ellipse(X,Y,rx,ry,rot,0,7);x.fill();}}
 noise(x,w,h,5000,.08);
},{repeat});

// big book cover with its title, and the wooden sign over the Pre Requisite rack
export const bookCover=(title,bg,fg,band)=>make('cover:'+title,512,704,(x,w,h)=>{
 x.fillStyle=bg;x.fillRect(0,0,w,h);
 const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.08,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.15)');x.fillStyle=gr;x.fillRect(0,0,w,h);
 x.fillStyle=band;x.fillRect(0,h*.62,w,26);x.fillRect(0,h*.62+40,w,8);
 x.strokeStyle=fg;x.globalAlpha=.55;x.lineWidth=6;x.strokeRect(34,34,w-68,h-68);x.globalAlpha=1;
 x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
 x.font='bold '+(title.length>4?118:150)+'px Georgia, serif';x.fillText(title,w/2,h*.36);
 x.font='italic 38px Georgia, serif';x.fillText('Pre Requisite',w/2,h*.8);
 noise(x,w,h,3000,.06);
});
export const sign=(text)=>make('sign:'+text,1024,256,(x,w,h)=>{
 x.fillStyle='#5a3a22';x.fillRect(0,0,w,h);
 for(let k=0;k<30;k++){x.strokeStyle=`rgba(30,15,5,${.15+r()*.2})`;x.lineWidth=1+r()*2;x.beginPath();const y=r()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+(r()-.5)*10,w*.7,y+(r()-.5)*10,w,y);x.stroke();}
 x.strokeStyle='#2a180c';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);
 x.fillStyle='#f3dfae';x.textAlign='center';x.textBaseline='middle';let fs=112;x.font='bold 112px Georgia, serif';while(x.measureText(text).width>w-90&&fs>48){fs-=4;x.font=`bold ${fs}px Georgia, serif`;}x.fillText(text,w/2,h/2+6);
 noise(x,w,h,3000,.08);
});
// a carved stone tablet for one SOLID letter
export const tablet=(letter,word)=>make('tablet:'+letter,256,384,(x,w,h)=>{
 x.fillStyle='#8d877c';x.fillRect(0,0,w,h);
 const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,250,235,.18)');gr.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=gr;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(40,34,28,.6)';x.lineWidth=8;x.strokeRect(14,14,w-28,h-28);
 x.textAlign='center';x.textBaseline='middle';
 x.fillStyle='rgba(255,250,235,.25)';x.font='bold 170px Georgia, serif';x.fillText(letter,w/2+3,h*.38+3);
 x.fillStyle='#2e2822';x.fillText(letter,w/2,h*.38);
 x.font='bold 30px Georgia, serif';word.split(' ').forEach((p,i)=>x.fillText(p,w/2,h*.7+i*36));
 noise(x,w,h,4000,.12);
});
// a big carved numeral for the plaques over the numbered doors
export const numeral=(n)=>make('num:'+n,256,256,(x,w,h)=>{
 x.fillStyle='#5a3a22';x.fillRect(0,0,w,h);x.strokeStyle='#2a180c';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);
 x.fillStyle='#f3dfae';x.textAlign='center';x.textBaseline='middle';x.font='bold 170px Georgia, serif';x.fillText(String(n),w/2,h/2+10);
 noise(x,w,h,1500,.08);
});
// a glowing rune glyph on a transparent ground, one shape per pattern
const RUNES=[[[.2,.85,.5,.15,.8,.85],[.32,.58,.68,.58]],[[.35,.12,.35,.88],[.65,.12,.65,.88],[.35,.5,.65,.5]],[[.2,.8,.8,.8],[.2,.8,.2,.2],[.2,.5,.6,.5],[.2,.2,.8,.2]],[[.25,.85,.25,.15,.75,.45,.25,.6]],[[.2,.85,.2,.5,.45,.5,.45,.3,.7,.3,.7,.15],[.2,.85,.8,.85]],[[.5,.12,.5,.88],[.2,.35,.5,.12,.8,.35],[.3,.62,.7,.62]]];
export const rune=(i)=>make('rune:'+i,256,256,(x,w,h)=>{
 x.clearRect(0,0,w,h);x.strokeStyle='#ffffff';x.lineWidth=20;x.lineCap='round';x.lineJoin='round';x.shadowColor='#ffffff';x.shadowBlur=18;
 RUNES[i%RUNES.length].forEach(pts=>{x.beginPath();x.moveTo(pts[0]*w,pts[1]*h);for(let k=2;k<pts.length;k+=2)x.lineTo(pts[k]*w,pts[k+1]*h);x.stroke();});
});
// a wooden name tag with the object's colour on its left edge; long names wrap onto a second line
export const tagLines = (text) => { if (text.length <= 13) return [text]; const ws = text.split(' '), out = ['']
 ws.forEach(w => { const cur = out[out.length - 1]; if (cur && (cur + ' ' + w).length > 13 && out.length < 2) out.push(w); else out[out.length - 1] = cur ? cur + ' ' + w : w }); return out }
export const tagSize = (text) => { const L = tagLines(text); return [Math.min(1024, Math.max(256, 110 + Math.max(...L.map(l => l.length)) * 31)), 40 + L.length * 64] }
export const tag = (text, col = '#f3dfae') => { const [W, H] = tagSize(text); return make('tag:' + text + col, W, H, (x, w, h) => {
 x.fillStyle = '#3a2414'; x.fillRect(0, 0, w, h)
 x.fillStyle = '#5a3a22'; x.fillRect(6, 6, w - 12, h - 12)
 for (let k = 0; k < 10; k++) { x.strokeStyle = `rgba(30,15,5,${.15 + r() * .2})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const y = 8 + r() * (h - 16); x.moveTo(8, y); x.lineTo(w - 8, y + (r() - .5) * 4); x.stroke() }
 x.fillStyle = col; x.fillRect(6, 6, 18, h - 12)
 x.fillStyle = '#fbeccb'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 56px Georgia, serif'
 const L = tagLines(text); L.forEach((l, i) => x.fillText(l, w / 2 + 9, h / 2 + 3 + (i - (L.length - 1) / 2) * 62, w - 46))
}) }
