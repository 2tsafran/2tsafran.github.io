// Reconnaît un pilote d'après le texte affiché par Apex. sur=1 : prénom seul, à confirmer
import{PILOTES}from'./pilotes.js';
export const low=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),tok=s=>low(s).split(/[^a-z]+/).filter(Boolean);
export const R=PILOTES.map(p=>{const i=p.n.indexOf(' ');return{...p,f:p.n.slice(0,i),l:p.n.slice(i+1),tf:tok(p.n.slice(0,i)).join(''),tl:tok(p.n.slice(i+1)).join('')}}),by=id=>R.find(p=>p.id==id);
export const who=(t,fix={})=>{const k=low(t).trim();if(k in fix)return{p:by(fix[k])};const a=tok(t),j=a.join('');if(!j)return{};
  const r=R.filter(p=>j.startsWith(p.tf)).map(p=>[p,j.slice(p.tf.length)]);
  const al=R.find(p=>(p.alias||[]).some(a=>a==j&&a.length>6));if(al)return{p:al};
  const x=r.filter(([p,q])=>q&&p.tl.startsWith(q));if(x.length==1)return{p:x[0][0]};
  const y=r.filter(([,q])=>!q);if(y.length==1)return{p:y[0][0],sur:1};
  for(const p of R)if(j.includes(p.tl)){const q=j.replace(p.tl,'');if(!q)return{p,sur:1};if(q.includes(p.tf)||p.tf.startsWith(q))return{p}}
  const p=R.find(p=>(p.alias||[]).includes(j));return p?{p,sur:1}:{}};
// Séance du championnat : au moins 4 pilotes connus. Renvoie un pilote (ou rien) par nom, sans doublon
export const match=(names,fix)=>{const W=names.map(n=>who(n,fix)),chp=W.filter(w=>w.p).length>=4,used=new Set;
  return{chp,p:W.map(w=>{if(!w.p||w.sur&&!chp||used.has(w.p.id))return null;used.add(w.p.id);return w.p})}};
