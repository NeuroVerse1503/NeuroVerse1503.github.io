// Notes storage. On the Claude page it uses the artifact database; on GitHub Pages it uses notes.json in the repo.
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u8=>{let s='';u8.forEach(c=>s+=String.fromCharCode(c));return btoa(s);};
const unb64=t=>Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0));
const clean=j=>({notes:(j&&typeof j.notes==='object'&&j.notes)||{},landmarks:(j&&typeof j.landmarks==='object'&&j.landmarks)||{}});
export const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

export function createStore({onChange,requestUnlock}){
 const state={notes:{},marks:{},ready:false,mode:'none',error:''};
 const emit=()=>onChange({...state});
 const isGH=location.hostname.endsWith('.github.io');
 let api=null;

 if(!isGH&&window.claude&&window.claude.use){
  state.mode='claude';
  const timer=setTimeout(()=>{if(!state.ready){state.error='Your notes are taking a while to load.';emit();}},10000);
  window.claude.use('db').then(db=>{
   if(!db){clearTimeout(timer);state.error='Sign in to Claude to see and save your notes.';emit();return;}
   let gn=false,gm=false;
   const done=()=>{if(gn&&gm){state.ready=true;state.error='';clearTimeout(timer);}emit();};
   db.collection('notes').onSnapshot(s=>{const o={};s.docs.forEach(x=>o[x.id]=x.data());state.notes=o;gn=true;done();},()=>{state.error='Your notes could not load just now.';emit();});
   db.collection('landmarks').onSnapshot(s=>{const o={};s.docs.forEach(x=>o[x.id]=x.data());state.marks=o;gm=true;done();},()=>{});
   api={
    addNote:(target,text)=>db.doc('notes/'+newId()).set({target,text,at:Date.now()}),
    editNote:(id,text)=>db.doc('notes/'+id).update({text,starter:false}),
    delNote:id=>db.doc('notes/'+id).delete(),
    addMark:(region,name)=>db.doc('landmarks/'+newId()).set({region,name,at:Date.now()}),
    delMark:async id=>{for(const [nid,n] of Object.entries(state.notes))if(n.target==='lm:'+id)await db.doc('notes/'+nid).delete();await db.doc('landmarks/'+id).delete();}
   };
  }).catch(()=>{state.error='Saving is not available in this view.';emit();});
 } else {
  state.mode='github';
  const KEY='aiworld-auth';
  const defRepo=isGH?location.hostname.split('.')[0]+'/'+location.hostname:'NeuroVerse1503/NeuroVerse1503.github.io';
  let auth=null;try{auth=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
  let token=null;
  const repo=()=>(auth&&auth.repo)||defRepo;
  const keyFrom=async(pw,salt)=>{const base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);
   return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);};
  const gh=(path,opt={})=>fetch('https://api.github.com/repos/'+repo()+'/contents/'+path,{...opt,headers:{'Accept':'application/vnd.github+json',...(token?{'Authorization':'Bearer '+token}:{}),'X-GitHub-Api-Version':'2022-11-28'}});
  const readRemote=async()=>{const r=await gh('notes.json?ref=main&t='+Date.now(),{cache:'no-store'});
   if(r.status===404)return {json:{},sha:null};
   if(!r.ok)throw new Error(r.status===401?'Your token was refused. Check it in Edit access.':'GitHub answered '+r.status+'.');
   const j=await r.json();return {json:JSON.parse(dec.decode(unb64(j.content))),sha:j.sha};};
  const publish=j=>{const c=clean(j);state.notes=c.notes;state.marks=c.landmarks;state.ready=true;emit();};
  const mutate=async(fn,msg)=>{
   if(!token)await requestUnlock();
   for(let i=0;i<3;i++){
    const cur=await readRemote(),next=clean(cur.json);fn(next);
    const body={message:msg,content:b64(enc.encode(JSON.stringify(next,null,2)+'\n')),branch:'main'};if(cur.sha)body.sha=cur.sha;
    const r=await gh('notes.json',{method:'PUT',body:JSON.stringify(body)});
    if(r.ok){publish(next);return;}
    if(r.status===409||r.status===422)continue;
    throw new Error(r.status===401||r.status===403?'GitHub refused the save. Check the token can write to '+repo()+'.':'GitHub answered '+r.status+'.');
   }
   throw new Error('The notes file kept changing while saving. Please try again.');
  };
  (async()=>{try{publish((await readRemote()).json);return;}catch(e){}
   try{const r=await fetch('notes.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;publish(await r.json());}
   catch(e){publish({});state.error='Your notes file could not load.';emit();}})();
  api={
   addNote:(target,text)=>mutate(x=>{x.notes[newId()]={target,text,at:Date.now()};},'Add note'),
   editNote:(id,text)=>mutate(x=>{if(x.notes[id])Object.assign(x.notes[id],{text,starter:false});},'Edit note'),
   delNote:id=>mutate(x=>{delete x.notes[id];},'Delete note'),
   addMark:(region,name)=>mutate(x=>{x.landmarks[newId()]={region,name,at:Date.now()};},'Add object'),
   delMark:id=>mutate(x=>{for(const n in x.notes)if(x.notes[n].target==='lm:'+id)delete x.notes[n];delete x.landmarks[id];},'Remove object'),
   // edit access
   hasAuth:()=>!!auth, unlocked:()=>!!token, repo,
   setup:async(r,tok,pw)=>{const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFrom(pw,salt),enc.encode(tok));
    auth={repo:r,salt:b64(salt),iv:b64(iv),ct:b64(new Uint8Array(ct))};localStorage.setItem(KEY,JSON.stringify(auth));token=tok;await readRemote();},
   unlock:async pw=>{const k=await keyFrom(pw,unb64(auth.salt));token=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(auth.iv)},k,unb64(auth.ct)));},
   forget:()=>{localStorage.removeItem(KEY);auth=null;token=null;}
  };
 }
 return {get api(){return api;},state};
}
