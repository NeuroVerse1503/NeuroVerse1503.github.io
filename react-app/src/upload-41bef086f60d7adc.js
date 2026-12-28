// Room list and note saving, in one place.

export const REGIONS=[
 {id:'ai',name:'Artificial intelligence',place:'the hut',col:'#f2a65a',lms:['Search and planning','Logic and rules','Expert systems']},
 {id:'ml',name:'Machine learning',place:'Machine learning room',col:'#8fd08a',wall:'#6b5a3e',lms:['Python','SQL']},
 {id:'dl',name:'Deep learning',place:'Deep learning room',col:'#f0d48a',wall:'#6e5634',lms:['Neural nets and backprop','CNNs','RNNs and LSTMs','Transformers','Embeddings']},
 {id:'gen',name:'Generative AI',place:'Generative AI room',col:'#ff9a5c',wall:'#6e4a34',lms:['LLMs','RAG','Fine-tuning and LoRA','Prompting','Diffusion','VLMs']},
 {id:'agent',name:'Agentic AI',place:'Agentic AI room',col:'#ff5fb0',wall:'#5e3f48',lms:['Tools','Planning','Memory','Multi-agent','MCP']},
 // the System design house: an entrance hall with three numbered doors

 {id:'sd',house:'sd',doors:['sdb','hld','lld'],name:'System design',place:'System design house',col:'#7fc8ff',wall:'#5c6470',lms:[]},
 {id:'sdb',house:'sd',parent:'sd',num:1,name:'Basic concepts',place:'Basic concepts room',col:'#ffd27a',wall:'#62605a',lms:['Intro to system design','OOP pillars','Inheritance and polymorphism','UML diagrams','SOLID principles','DRY, KISS and YAGNI','CAP theorem','Latency vs throughput','Networking basics']},
 {id:'hld',house:'sd',parent:'sd',num:2,name:'HLD',place:'HLD room',col:'#7fe0d0',wall:'#56625e',lms:['Load balancing','Caching','SQL vs NoSQL','Sharding and replication','Message queues','CDN','Consistent hashing','Monolith vs microservices','Classic problems','ML system design']},
 {id:'lld',house:'sd',parent:'sd',num:3,name:'LLD',place:'LLD room',col:'#c79bff',wall:'#5a5466',lms:[]},
 // the DSA house: an entrance hall with three numbered doors and the practice board
 {id:'dsa',house:'dsa',doors:['ds','algo','pat'],name:'DSA',place:'DSA house',col:'#ffb86b',wall:'#5e5a52',lms:[]},
 {id:'ds',house:'dsa',parent:'dsa',num:1,name:'Data structures',place:'Data structures room',col:'#8fe0ff',wall:'#55606a',lms:['Arrays','Strings','Hashing','Linked list','Stack and queues','Binary trees','BSTs','Heaps','Graphs','Tries']},
 {id:'algo',house:'dsa',parent:'dsa',num:2,name:'Algorithms',place:'Algorithms room',col:'#ffa8d8',wall:'#62505a',lms:['Sorting','Binary search','Recursion and backtracking','Bit manipulation','Greedy','Dynamic programming','Advanced string algorithms','Maths','Tree algorithms','Graph algorithms']},
 {id:'pat',house:'dsa',parent:'dsa',num:3,name:'Patterns',place:'Patterns room',col:'#b8ff7a',wall:'#56604e',lms:['Sliding window','Two pointers','Prefix sums','Fast and slow pointers','Monotonic stack','Top-K with heaps']}
];
// Striver's SDE sheet (the 180 problem sheet on takeuforward), by topic, as listed on its page on Dec 28, 2026
export const SDE_URL='https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns';
export const SDE_TOPICS=[['Arrays',12],['Hashing',5],['Binary Search',13],['Sliding Window and Two Pointers',9],['Recursion and Backtracking',10],['Linked List',16],['Stack and Queues',14],['Greedy Algorithms',8],['Heaps',5],['Binary Trees',15],['Binary Search Trees',10],['Graphs',29],['Dynamic Programming',19],['Tries',5],['Strings',4],['Bit Manipulation',4],['Mathematics',1]];
// LLD room: design patterns as potions, coloured by group, and a separate shelf of build examples
export const LLD_GROUPS=[
 {name:'Creational',col:'#6dff8e',items:['Factory','Singleton','Builder','Prototype']},
 {name:'Structural',col:'#6fb8ff',items:['Decorator','Adapter','Facade','Composite','Proxy','Bridge','Flyweight']},
 {name:'Behavioural',col:'#c58bff',items:['Strategy','Observer','Command','Template Method','Chain of Responsibility','Iterator','State','Mediator','Visitor','Memento','Null Object']}
];
export const LLD_EXAMPLES=['Google Docs','Zomato','Notification engine','Spotify','File system','ATM cash dispenser','Payment gateway','Discount coupon engine','Zepto','Tinder','Splitwise','Vending machine','Tic Tac Toe','Snake and Ladder','Chat room','Chess'];
REGIONS.find(r=>r.id==='lld').lms=[...LLD_GROUPS.flatMap(g=>g.items),'Anti-patterns',...LLD_EXAMPLES];
export const hallOf=id=>{const r=reg(id);return r&&r.house?r.house:null;};
export const doorsOf=id=>{const h=hallOf(id);return h?reg(h).doors:[];};
const COL={};LLD_GROUPS.forEach(g=>g.items.forEach(n=>COL[n]=g.col));
['#8fe0ff','#ffd27a','#ff8fa8','#9bff8f','#c79bff','#7fe0d0','#ffb86b','#ff7ad9','#7fb8ff','#e8ff7a'].forEach((c,i)=>COL[REGIONS.find(r=>r.id==='ds').lms[i]]=c);
const INFO={'Binary trees':'how it is stored and represented','BSTs':'how it is stored and represented','Graphs':'how it is stored and represented','Tree algorithms':'traversals and the other algorithms on trees','Graph algorithms':'BFS, DFS, Dijkstra, topo sort and union find'};
export const ROOMS=['ml','dl','gen','agent'];
// side rooms off Machine learning; key keeps the old object's id so its notes carry over
export const SUBS=[
 {id:'sup',parent:'ml',key:'lm:ml:supervised',name:'Supervised learning',place:'Supervised learning room',col:'#7fd6a8',wall:'#5a5e44',lms:['Regression','Classification','Train, validation and test','Loss and gradient descent','Overfitting and regularisation']},
 {id:'unsup',parent:'ml',key:'lm:ml:unsupervised',name:'Unsupervised learning',place:'Unsupervised learning room',col:'#b4e07a',wall:'#5e5a3a',lms:['Clustering','PCA and dimension reduction','Anomaly detection','Association rules']},
 {id:'rl',parent:'ml',key:'lm:ml:reinforcement-learning',name:'Reinforcement learning',place:'Reinforcement learning room',col:'#5fd0c9',wall:'#4e5a52',lms:['Agent and environment','Reward','Policy','Q-learning','Exploration and exploitation']},
 {id:'classic',parent:'ml',key:'lm:ml:classic-models',name:'Classical models',place:'Classical models room',col:'#d8d47a',wall:'#64583a',lms:['Linear regression','Logistic regression','Decision trees','Random forests','SVM','k-NN','Naive Bayes','Gradient boosting']}
];
export const KIND={'Python':'bigbook','SQL':'bigbook',
 'Intro to system design':'book','OOP pillars':'crystal','Inheritance and polymorphism':'orb','UML diagrams':'mirror','SOLID principles':'tablets','DRY, KISS and YAGNI':'hourglass','CAP theorem':'crystal','Latency vs throughput':'hourglass','Networking basics':'wand',
 'Load balancing':'orb','Caching':'jar','SQL vs NoSQL':'book','Sharding and replication':'crystal','Message queues':'hourglass','CDN':'orb','Consistent hashing':'mirror','Monolith vs microservices':'crystal','Classic problems':'book','ML system design':'book',
 'Anti-patterns':'badpotion',
 'Sorting':'spellbook','Binary search':'spellbook','Recursion and backtracking':'spellbook','Bit manipulation':'spellbook','Greedy':'spellbook','Dynamic programming':'spellbook','Advanced string algorithms':'spellbook','Maths':'spellbook','Tree algorithms':'spellbook','Graph algorithms':'spellbook',
 'Sliding window':'rune','Two pointers':'rune','Prefix sums':'rune','Fast and slow pointers':'rune','Monotonic stack':'rune','Top-K with heaps':'rune',
 'Neural nets and backprop':'orb','CNNs':'crystal','RNNs and LSTMs':'hourglass','Transformers':'jar','Embeddings':'orb',
 'LLMs':'book','RAG':'cauldron','Fine-tuning and LoRA':'potion','Prompting':'scroll','Diffusion':'crystal','VLMs':'mirror',
 'Tools':'wand','Planning':'scroll','Memory':'jar','Multi-agent':'orb','MCP':'crystal',
 'Regression':'scroll','Classification':'book','Train, validation and test':'hourglass','Loss and gradient descent':'potion','Overfitting and regularisation':'mirror',
 'Clustering':'orb','PCA and dimension reduction':'crystal','Anomaly detection':'jar','Association rules':'scroll',
 'Agent and environment':'orb','Reward':'crystal','Policy':'book','Q-learning':'jar','Exploration and exploitation':'wand',
 'Linear regression':'scroll','Logistic regression':'potion','Decision trees':'crystal','Random forests':'jar','SVM':'mirror','k-NN':'orb','Naive Bayes':'book','Gradient boosting':'hourglass'};
export const sub=id=>SUBS.find(x=>x.id===id);
export const reg=id=>REGIONS.find(r=>r.id===id)||sub(id);
export const roomKey=id=>sub(id)?sub(id).key:id;
export const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const parentOf=id=>{if(sub(id))return sub(id).parent;const rr=reg(id);if(rr&&rr.parent)return rr.parent;const i=ROOMS.indexOf(id);return i>0?ROOMS[i-1]:null;};
export function itemsOf(id,marks){
 const r=reg(id);
 const list=r.lms.map(n=>({k:'lm:'+id+':'+slug(n),name:n,region:id,kind:id==='lld'&&LLD_EXAMPLES.includes(n)?'scroll':id==='ds'?'crystal':COL[n]?'potion':KIND[n]||'jar',col:COL[n]}));
 Object.entries(marks).filter(([,m])=>m&&m.region===id).sort((a,b)=>(a[1].at||0)-(b[1].at||0))
  .forEach(([mid,m])=>list.push({k:'lm:'+mid,name:String(m.name||''),region:id,kind:'jar',mine:mid}));
 return list;
}
export function targets(marks){
 const t={};
 REGIONS.concat(SUBS).forEach(r=>{t[roomKey(r.id)]={title:r.num?r.num+'. '+r.name:r.name,where:r.id==='ai'?'The whole hut':r.doors?'The whole '+r.place:r.house?'Room '+r.num+' in the '+reg(r.house).place:r.parent?'A side room off the Machine learning room':r.place,region:r.id,isRoom:true};
  itemsOf(r.id,marks).forEach(it=>{const g=LLD_GROUPS.find(x=>x.items.includes(it.name));
   t[it.k]={title:it.name,where:(it.mine?'Your object in ':'In ')+(r.id==='ai'?'the yard around the hut':'the '+r.place)+(g?', a '+g.name.toLowerCase()+' pattern':r.id==='lld'&&LLD_EXAMPLES.includes(it.name)?', on the build examples shelf':INFO[it.name]?': '+INFO[it.name]:''),region:r.id,mine:it.mine};});});
 return t;
}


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
