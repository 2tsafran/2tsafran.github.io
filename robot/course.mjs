// Robot des jours de course : écoute le live Apex du circuit et enregistre le classement de chaque séance.
// node robot/course.mjs            jour de course (date du calendrier), écrit live/seances/<date>.json
// ESSAI_PORT=7910 MINUTES=5 node…  essai : rien n'est enregistré ni envoyé, le journal dit seulement ce qui arrive
import{createRequire}from'node:module';import{execFileSync}from'node:child_process';import fs from'node:fs';
const require=createRequire(process.env.OUTILS||import.meta.url);globalThis.DOMParser=new(require('jsdom').JSDOM)('').window.DOMParser;
if(!globalThis.WebSocket)globalThis.WebSocket=require('ws');
const{createApex,connect}=await import('../live/apex.js'),{match}=await import('../live/noms.js');
const env=process.env,essai=+env.ESSAI_PORT||0,day=env.JOUR||new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});
const cal=JSON.parse(fs.readFileSync(new URL('calendrier.json',import.meta.url))),c=essai?{lieu:'Essai',port:essai}:cal.find(x=>x.date==day);
if(!c){console.log('Pas de course le',day);process.exit(0)}
if(!c.port){console.log('Pas de live connu pour',c.lieu);process.exit(0)}
const dir=new URL('../live/seances/',import.meta.url),file=new URL(day+'.json',dir),idx=new URL('index.json',dir);
const J=!essai&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{lieu:c.lieu,seances:[]};
const log=(...a)=>console.log(new Date().toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris'}),...a);
let cur=null,dirty=false,saveAt=0,msgs=0;
const tours=l=>l.reduce((s,x)=>s+x.t,0);
function seen(s){msgs++;const l=s.rows.map(r=>({id:r.id,n:[r.v.dr?.t,r.first,r.last].filter(Boolean).join(' '),k:r.v.no?.t||'',b:r.v.blp?.t||'',g:r.v.gap?.t||'',t:parseInt(r.v.tlp?.t)||r.laps.size,...(r.laps.size?{h:[...r.laps.values()].sort((a,b)=>a.n-b.n).map(x=>x.ms),hp:[...r.laps.values()].sort((a,b)=>a.n-b.n).map(x=>x.pos)}:{})})).filter(x=>x.n);
  if(!l.length)return;const T=tours(l),key=[s.title1,s.title2,s.race].join('|');
  // même séance si le titre est le même, avec des pilotes en commun, et que les tours n'ont pas reculé (reconnexion)
  const same=cur&&cur.key==key&&T>=cur.T&&l.some(x=>cur.ids.has(x.id+x.n));
  if(!same){if(cur&&dirty)saveAt=Date.now();
    // reprise après un redémarrage du robot : retrouve la séance dans le fichier
    const old=J.seances.at(-1),re=!cur&&old&&[old.t1,old.t2,old.race].join('|')==key&&l.some(x=>old.l.some(y=>y.n==x.n))&&T>=tours(old.l);
    cur={key,T,ids:new Set,o:re?old:{de:new Date().toISOString(),t1:s.title1,t2:s.title2,race:s.race,fini:false,l:[]},kept:re};log('Nouvelle séance',essai?'':key,l.length,'pilotes')}
  cur.T=T;l.forEach(x=>cur.ids.add(x.id+x.n));if(!T&&!l.some(x=>x.b))return;
  // on ne garde que les séances du championnat, jamais celles des autres clients du circuit
  if(!cur.kept){if(!match(l.map(x=>x.n)).chp&&!/2T|SAFRAN|CKRS|JAUSSAUD/i.test(s.title1+' '+s.title2))return;cur.kept=true;J.seances.push(cur.o)}
  cur.o.l=l.map(({id,...x})=>x);dirty=true;
  if(s.flag=='lf'&&!cur.o.fini){cur.o.fini=true;saveAt=Date.now()+(+env.ATTENTE||120)*1e3;log('Arrivée')}}
function save(){saveAt=0;if(!dirty)return;dirty=false;if(essai){log('Essai : séance du championnat reconnue, non enregistrée');return}
  J.maj=new Date().toISOString();fs.writeFileSync(file,JSON.stringify(J).replaceAll('{"n":','\n{"n":'));const L=JSON.parse(fs.readFileSync(idx));if(!L.includes(day))fs.writeFileSync(idx,JSON.stringify([...L,day].sort()));log(J.seances.length,'séances enregistrées');
  if(env.SANS_GIT)return;const git=(...a)=>execFileSync('git',a,{stdio:'inherit'});
  try{git('add','live/seances');git('commit','-m',`${c.lieu} ${day} : ${J.seances.length} séances`);for(let i=0;;i++)try{git('pull','--rebase');git('push');break}catch(e){if(i==3)throw e}}catch(e){log('Envoi raté, nouvel essai à la prochaine séance');dirty=true}}
// essai : un résumé anonyme par minute pour vérifier que tout est bien lu (jamais de noms)
if(essai){let n0=0,ord='';const vu=seen;seen=s=>{vu(s);der=s};var der=null;setInterval(()=>{const s=der;if(!s?.rows.length){log('Rien en piste,',msgs,'messages');return}
  const R=s.rows,o=R.map(r=>r.id).join(),n=f=>R.filter(f).length,ms=x=>/^(\d+:)?\d+\.\d{3}$/.test(x||''),g=R.slice(1).map(r=>r.v.gap?.t||'');
  log(JSON.stringify({messages:msgs-n0,course:s.race,drapeau:s.flag,chrono:s.clock?1:0,karts:R.length,tours:R.map(r=>r.v.tlp?.t||r.laps.size).join(' '),dernier:n(r=>ms(r.v.llp?.t)),meilleur:n(r=>ms(r.v.blp?.t)),meilleurTour:R.map(r=>r.v.blp?.t).filter(ms).sort()[0]||'',ecarts:g.slice(0,4),toursLus:n(r=>r.laps.size),passages:n(r=>r.pass),ordreChange:!!ord&&ord!=o,colonnes:Object.keys(R[0].v).join(' ')}));n0=msgs;ord=o},6e4)}
const apex=createApex(s=>seen(s)),stop=connect(c.port,d=>apex.feed(d),s=>log(c.lieu,s));
const t=setInterval(()=>{if(saveAt&&Date.now()>=saveAt)save()},1000);
setTimeout(()=>{clearInterval(t);stop();save();log('Fin,',msgs,'messages reçus');process.exit(msgs||!essai?0:1)},(+env.MINUTES||340)*6e4);
