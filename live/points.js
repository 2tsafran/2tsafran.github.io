import{match,tok}from'./noms.js';
// Barème 2027 du championnat (tableaux d'Etienne Collet, 1er janvier 2027)
// Poids : 1 point par kilo au-dessus de 85 kg. Accidents : jamais comptés. Absent : 0 point, donc un joker.
const L=s=>s.trim().split('\n').map(l=>l.trim().split(/\s+/).map(Number));
// une ligne par nombre de pilotes, de 8 à 20 ; la position donne la colonne
export const MANCHE=L(`25 18 15 12 10 7 3 1
25 18 15 12 10 7 5 3 1
25 18 15 13 11 9 7 5 3 1
25 18 15 12 10 8 6 4 3 2 1
25 19 16 13 10 9 8 6 4 3 2 1
25 19 17 15 13 11 9 7 5 4 3 2 1
25 20 17 15 13 12 10 8 7 5 4 3 2 1
25 20 18 16 14 12 10 8 7 6 5 4 3 2 1
25 20 18 16 14 12 10 9 8 7 6 5 4 3 2 1
25 20 18 16 14 12 11 10 9 8 7 6 5 4 3 2 1
25 20 18 16 14 13 12 11 10 9 8 7 6 5 4 3 2 1
25 21 19 17 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1
25 21 19 17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1`);
export const FINALE=L(`70 61 55 51 47 43 39 35
70 61 56 52 48 45 41 38 35
70 62 57 53 49 47 43 40 38 35
70 62 58 54 50 48 45 42 40 38 35
70 63 59 55 51 49 46 44 42 40 37 35
70 64 60 56 53 50 47 45 43 41 39 37 35
70 65 61 58 55 52 49 47 45 43 41 39 37 35
70 65 61 58 55 51 49 47 45 43 41 39 37 36 35
70 65 62 60 57 53 51 49 47 45 43 41 39 37 36 35
70 65 62 60 58 54 52 50 48 46 44 42 40 38 37 36 35
70 66 63 61 59 55 53 51 49 47 45 43 41 39 38 37 36 35
70 66 63 61 59 55 54 52 50 48 46 44 42 40 39 38 37 36 35
70 66 63 61 59 56 55 53 51 49 47 45 43 41 40 39 38 37 36 35`);
export const POIDS={A:1,B:.4717,C:.2},TOUR=1,JOURNEE=5,KG=1,MINI=85;
const tab=(T,n,p)=>T[Math.min(20,Math.max(8,n))-8][p-1]||0;
// essais : classement général, tous groupes confondus, de 12,5 au premier à 0,5 au dernier
export const essais=(n,p)=>n>1?12.5-12*(p-1)/(n-1):12.5;
export const manche=(n,p)=>tab(MANCHE,n,p);
export const finale=(n,p,l='A')=>tab(FINALE,n,p)*POIDS[l];
export const lest=(kg,mini=MINI)=>kg>mini?(kg-mini)*KG:0;
const ms=x=>{const m=/^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(x||'');return m?Math.round(((+m[1]||0)*60+ +m[2])*1000):0};
const min=a=>{const b=a.filter(Boolean);return b.length?Math.min(...b):0};
const cap=s=>s.toLowerCase().replace(/(^|[\s'-])\p{L}/gu,c=>c.toUpperCase());
// « GERMAIN BRICE » ou « Brice » : rend l'identifiant, le prénom et le nom. L'ordre nom / prénom est déduit des pilotes connus
export function propres(noms,fix){const p=match(noms,fix).p,ok=p.map((q,i)=>q&&noms[i].toLowerCase().trim().startsWith(q.f.toLowerCase())),inv=ok.filter(x=>x===false).length>ok.filter(Boolean).length;
  return noms.map((x,i)=>{if(p[i])return{id:p[i].id,p:p[i],f:p[i].f,l:p[i].l,n:p[i].n};const w=cap(x.trim().replace(/\.$/,'')).split(/\s+/),[l,f]=w.length<2?[w[0],'']:inv?[w[0],w.slice(1).join(' ')]:[w.slice(1).join(' '),w[0]];return{id:'zz'+tok(x).sort().join(''),p:null,f,l,n:(f+' '+l).trim()}})}
// Type de séance d'après son titre (« ESSAIS CHRONOS 1 », « COURSE 1 GRP A », « COURSE 3 GRP B », « FINALE A »), sinon d'après l'ordre
export function types(S){
  const vus={},R=S.map(s=>{const t=(s.t1+' '+s.t2).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),g=/(?:GRP|GROUPE|GR|FINALE)\.?\s*([A-D1-4])\b/.exec(t)?.[1]||'';
    let k=/ESSAI|CHRONO|QUALIF/.test(t)?'E':/FINALE|(COURSE|MANCHE)\s*3/.test(t)?'F':/(COURSE|MANCHE)\s*2/.test(t)?'M2':/(COURSE|MANCHE)\s*1/.test(t)?'M1':'';
    if(!k){if(!s.race)k='E';else{const n=s.l.map(x=>vus[x.id]||0).sort((a,b)=>a-b);k=['M1','M2','F'][Math.min(2,n[n.length>>1]||0)]}}
    if(s.race)s.l.forEach(x=>vus[x.id]=(vus[x.id]||0)+1);
    return{...s,type:k,g:k=='F'&&/\d/.test(g)?'ABCD'[g-1]:g}});
  // une séance relancée remplace la précédente
  const M=new Map();R.forEach((s,i)=>{const k=s.type+(s.g||(s.type=='E'?(s.t2||s.t1||i):i)),o=M.get(k);if(!o||s.l.reduce((a,x)=>a+(x.t||0),0)>=o.l.reduce((a,x)=>a+(x.t||0),0)*.6)M.set(k,s)});
  return[...M.values()]}
// Une journée enregistrée par le robot. Rend un tableau de pilotes triés par points, avec le détail de chaque séance
export function journee(J,encours){
  const brut=[...J.seances,...(encours?[encours]:[])].filter(s=>s.l.length),noms={};
  const S=types(brut.map(s=>{const q=propres(s.l.map(x=>x.n));return{...s,l:s.l.map((x,i)=>{noms[q[i].id]=q[i].n;return{...x,id:q[i].id,ms:ms(x.b)}})}}));
  const P={},get=id=>P[id]??={id,n:noms[id],E:0,M1:0,M2:0,F:0,bonus:0,tours:[],jour:false,seances:{},ms:0},of=t=>S.filter(s=>s.type==t),best={};
  // finales sans lettre : la mieux dotée en points de manche est la A
  for(const t of['E','M1','M2','F']){const g=of(t);if(!g.length)continue;
    if(t=='E'){const all=g.flatMap(s=>s.l.map((x,i)=>({x,s,i}))).sort((a,b)=>(a.x.ms||9e9)-(b.x.ms||9e9));const p0=all[0].x.ms;
      all.forEach(({x,s,i},k)=>{const p=get(x.id);p.E=essais(all.length,k+1);p.seances.E={pos:k+1,n:all.length,groupe:i+1,ms:x.ms,ecart:x.ms&&p0?x.ms-p0:null,ref:x.k,h:x.h,hp:x.hp}})}
    else{if(t=='F'){const f=s=>s.l.reduce((a,x)=>a+(P[x.id]?P[x.id].M1+P[x.id].M2:0),0)/s.l.length;if(g.some(s=>!s.g))[...g].sort((a,b)=>f(b)-f(a)).forEach((s,i)=>s.g='ABCD'[i]);g.sort((a,b)=>a.g<b.g?-1:1)}
      let avant=0;for(const s of g){const n=s.l.length,
        // grille : qualif pour la manche 1, arrivée de la manche 1 pour la manche 2, points puis meilleur tour des manches pour la finale
        cle=x=>{const q=P[x.id]?.seances||{};return t=='M1'?[q.E?.pos||99]:t=='M2'?[q.M1?.pos||99]:[-((P[x.id]?.M1||0)+(P[x.id]?.M2||0)),min([q.M1?.ms,q.M2?.ms])||9e9]},
        su=s.l.filter(x=>t=='M1'?P[x.id]?.seances.E:P[x.id]?.seances.M1).length>=n*.8,gr=[...s.l].sort((a,b)=>{const u=cle(a),v=cle(b);return u[0]-v[0]||(u[1]||0)-(v[1]||0)}).map(x=>x.id);
        s.l.forEach((x,i)=>{const p=get(x.id);p[t]=t=='F'?finale(n,i+1,s.g):manche(n,i+1);if(t=='F')p.lettre=s.g;
          p.seances[t]={pos:i+1,n,g:s.g,grille:su?gr.indexOf(x.id)+1:null,total:avant+i+1,ms:x.ms,ref:x.k,h:x.h,hp:x.hp,t:x.t}});avant+=n}}
    // un seul meilleur tour par type de séance, tous groupes confondus
    const m=min(g.flatMap(s=>s.l.map(x=>x.ms)));if(m){best[t]=m;g.flatMap(s=>s.l).filter(x=>x.ms==m).forEach(x=>{const p=get(x.id);p.bonus+=TOUR;p.tours.push(t)})}
    g.flatMap(s=>s.l).forEach(x=>{const p=get(x.id);if(x.ms&&(!p.ms||x.ms<p.ms))p.ms=x.ms})}
  const L=Object.values(P),fini=of('F').length>0&&of('F').every(s=>s.fini!==false);
  if(fini&&J.fini!==false){const m=min(Object.values(best));L.filter(p=>p.ms==m).forEach(p=>{p.bonus+=JOURNEE;p.jour=true})}
  for(const p of L){p.calcul=p.E+p.M1+p.M2+p.F+p.bonus;p.officiel=J.officiel?.[p.id]??null;p.total=p.officiel??p.calcul}
  for(const id in J.officiel||{})if(!P[id])L.push({id,n:id,seances:{},tours:[],total:J.officiel[id],officiel:J.officiel[id],bonus:0});
  L.sort((a,b)=>b.total-a.total||a.ms-b.ms).forEach((p,i)=>p.rang=i+1);return Object.assign(L,{provisoire:!J.officiel})}
// Statistiques d'un pilote sur une saison. J : une fiche par course (ou null s'il était absent)
const moy=a=>{const b=a.filter(x=>x!=null&&isFinite(x));return b.length?b.reduce((x,y)=>x+y,0)/b.length:null},som=a=>a.reduce((x,y)=>x+(y||0),0);
export const regularite=h=>{const a=(h||[]).slice(1).filter(Boolean);if(a.length<4)return null;const b=Math.min(...a),k=a.filter(x=>x<b*1.05),m=moy(k);return Math.sqrt(moy(k.map(x=>(x-m)**2)))};
export function stats(J){
  const C=J.filter(Boolean),s=t=>C.map(c=>c.seances[t]).filter(Boolean),crs=[...s('M1'),...s('M2'),...s('F')],M=[...s('M1'),...s('M2')],F=s('F'),A=F.filter(f=>f.g=='A'),
  gain=a=>a.filter(x=>x.grille).map(x=>x.grille-x.pos),g=gain(crs),qf=C.filter(c=>c.seances.E&&c.seances.F).map(c=>c.seances.E.pos-c.seances.F.total),toutes=C.flatMap(c=>Object.values(c.seances)),tours=crs.flatMap(x=>x.hp||[]),pts=C.map(c=>c.total).filter(x=>x!=null);
  return{courses:C.length,moy:{qualif:moy(s('E').map(x=>x.pos)),grille:moy(crs.map(x=>x.grille)),grille1:moy(s('M1').map(x=>x.grille)),grille2:moy(s('M2').map(x=>x.grille)),grilleF:moy(F.map(x=>x.grille)),m1:moy(s('M1').map(x=>x.pos)),m2:moy(s('M2').map(x=>x.pos)),finale:moy(F.map(x=>x.total)),course:moy(crs.map(x=>x.pos))},
    gain:{total:g.length?som(g):null,moyen:moy(g),m1:moy(gain(s('M1'))),m2:moy(gain(s('M2'))),f:moy(gain(F)),max:g.length?Math.max(...g):null,min:g.length?Math.min(...g):null,qf:moy(qf),qfMax:qf.length?Math.max(...qf):null,m12:moy(C.filter(c=>c.seances.M1&&c.seances.M2).map(c=>c.seances.M1.pos-c.seances.M2.pos))},
    poles:s('E').filter(x=>x.pos==1).length,top5q:s('E').filter(x=>x.pos<=5).length,bestQ:min(s('E').map(x=>x.pos)),vm:M.filter(x=>x.pos==1).length,pm:M.filter(x=>x.pos<=3).length,nm:M.length,
    finA:A.length,nf:F.length,v:A.filter(x=>x.pos==1).length,p2:A.filter(x=>x.pos==2).length,p3:A.filter(x=>x.pos==3).length,top5:A.filter(x=>x.pos<=5).length,bestF:min(F.map(x=>x.total)),pireF:F.length?Math.max(...F.map(x=>x.total)):0,
    jv:C.filter(c=>c.rang==1).length,jp:C.filter(c=>c.rang<=3).length,jr:moy(C.map(c=>c.rang)),pts:{moy:moy(pts),max:pts.length?Math.max(...pts):null,min:pts.length?Math.min(...pts):null,E:moy(C.map(c=>c.E)),M:moy(C.filter(c=>c.M1!=null).map(c=>c.M1+c.M2)),F:moy(C.map(c=>c.F)),bonus:som(C.map(c=>c.bonus))},
    mt:som(C.map(c=>c.tours?.length)),mj:C.filter(c=>c.jour).length,ecartPole:moy(s('E').map(x=>x.ecart)),reg:moy(toutes.map(x=>regularite(x.h))),nt:som(toutes.map(x=>x.t||x.h?.length)),tete:tours.filter(x=>x==1).length,top3:tours.length?tours.filter(x=>x<=3).length/tours.length:null,
    serie:J.map(c=>c?{q:c.seances.E?.pos??null,m1:c.seances.M1?.pos??null,m2:c.seances.M2?.pos??null,f:c.seances.F?.total??null}:null)}}
