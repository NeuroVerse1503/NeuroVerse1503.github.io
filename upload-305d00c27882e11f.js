export const REGIONS=[
 {id:'ai',name:'Artificial intelligence',place:'the hut',col:'#f2a65a',lms:['Search and planning','Logic and rules','Expert systems']},
 {id:'ml',name:'Machine learning',place:'Machine learning room',col:'#8fd08a',wall:'#6b5a3e',lms:[]},
 {id:'dl',name:'Deep learning',place:'Deep learning room',col:'#f0d48a',wall:'#6e5634',lms:['Neural nets and backprop','CNNs','RNNs and LSTMs','Transformers','Embeddings']},
 {id:'gen',name:'Generative AI',place:'Generative AI room',col:'#ff9a5c',wall:'#6e4a34',lms:['LLMs','RAG','Fine-tuning and LoRA','Prompting','Diffusion','VLMs']},
 {id:'agent',name:'Agentic AI',place:'Agentic AI room',col:'#ff5fb0',wall:'#5e3f48',lms:['Tools','Planning','Memory','Multi-agent','MCP']}
];
export const ROOMS=['ml','dl','gen','agent'];
// side rooms off Machine learning; key keeps the old object's id so its notes carry over
export const SUBS=[
 {id:'sup',parent:'ml',key:'lm:ml:supervised',name:'Supervised learning',place:'Supervised learning room',col:'#7fd6a8',wall:'#5a5e44',lms:['Regression','Classification','Train, validation and test','Loss and gradient descent','Overfitting and regularisation']},
 {id:'unsup',parent:'ml',key:'lm:ml:unsupervised',name:'Unsupervised learning',place:'Unsupervised learning room',col:'#b4e07a',wall:'#5e5a3a',lms:['Clustering','PCA and dimension reduction','Anomaly detection','Association rules']},
 {id:'rl',parent:'ml',key:'lm:ml:reinforcement-learning',name:'Reinforcement learning',place:'Reinforcement learning room',col:'#5fd0c9',wall:'#4e5a52',lms:['Agent and environment','Reward','Policy','Q-learning','Exploration and exploitation']},
 {id:'classic',parent:'ml',key:'lm:ml:classic-models',name:'Classical models',place:'Classical models room',col:'#d8d47a',wall:'#64583a',lms:['Linear regression','Logistic regression','Decision trees','Random forests','SVM','k-NN','Naive Bayes','Gradient boosting']}
];
export const KIND={'Neural nets and backprop':'orb','CNNs':'crystal','RNNs and LSTMs':'hourglass','Transformers':'jar','Embeddings':'orb',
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
export const parentOf=id=>{if(sub(id))return sub(id).parent;const i=ROOMS.indexOf(id);return i>0?ROOMS[i-1]:null;};
export function itemsOf(id,marks){
 const r=reg(id);
 const list=r.lms.map(n=>({k:'lm:'+id+':'+slug(n),name:n,region:id,kind:KIND[n]||'jar'}));
 Object.entries(marks).filter(([,m])=>m&&m.region===id).sort((a,b)=>(a[1].at||0)-(b[1].at||0))
  .forEach(([mid,m])=>list.push({k:'lm:'+mid,name:String(m.name||''),region:id,kind:'jar',mine:mid}));
 return list;
}
export function targets(marks){
 const t={};
 REGIONS.concat(SUBS).forEach(r=>{t[roomKey(r.id)]={title:r.name,where:r.id==='ai'?'The whole hut':r.parent?'A side room off the Machine learning room':r.place,region:r.id,isRoom:true};
  itemsOf(r.id,marks).forEach(it=>t[it.k]={title:it.name,where:(it.mine?'Your object in ':'In ')+(r.id==='ai'?'the yard around the hut':'the '+r.place),region:r.id,mine:it.mine});});
 return t;
}
