// Lecture du flux Apex Timing : chaque message contient des lignes « cible|type|valeur ».
// « grid » envoie le tableau complet, « r12|#|3 » déplace une ligne, « r12c6|tn|1:02.345 » change une case.
export function createApex(onChange){
  let cols={},rows=new Map(),s;
  const blank=()=>({race:false,title1:'',title2:'',track:'',flag:'',note:'',clock:null,rows:[]});
  const reset=()=>{cols={};rows=new Map();s=blank()};
  const text=h=>new DOMParser().parseFromString(String(h),'text/html').body.textContent.trim();
  const cell=(row,col,cls,val)=>{const c=cols[col];if(!c)return;
    if(c.type)row.v[c.type]={t:val,c:cls};
    else if(/first|pr[ée]nom/i.test(c.label))row.first=val;
    else if(/last name|^nom$/i.test(c.label))row.last=val;};
  const grid=html=>{cols={};rows=new Map();
    const d=new DOMParser().parseFromString('<table>'+html+'</table>','text/html');
    d.querySelectorAll('tr').forEach(tr=>{const id=tr.dataset.id;
      if(tr.classList.contains('head')){tr.querySelectorAll('td').forEach(td=>cols[td.dataset.id]={type:td.dataset.type||'',label:td.textContent.trim()});return}
      if(!id)return;
      const row={id,pos:+tr.dataset.pos||99,v:{},first:'',last:'',laps:new Map()};rows.set(id,row);
      tr.querySelectorAll('[data-id]').forEach(el=>{const m=/^(r\d+)(c\d+)$/.exec(el.dataset.id);if(m)cell(row,m[2],el.className,el.textContent.trim())})});
    s.fresh=true};
  const line=l=>{const p=l.split('|'),a=p[0],b=p[1]||'',c=p.slice(2).join('|');
    if(a=='init'){reset();s.race=b=='r';s.none=b=='n'}
    else if(a=='grid')grid(c);
    else if(a=='title1'||a=='title2'||a=='track')s[a]=text(c);
    else if(a=='light')s.flag=b;
    else if(a=='com'){const d=new DOMParser().parseFromString(c,'text/html').querySelector('p');s.note=d?d.textContent.trim().replace(/^(\d\d:\d\d)/,'$1 '):''}
    else if(a=='msg')s.msg=text(c);
    else if(a=='dyn1'){let v=c.split('_')[0],n=v.includes('.')&&b!='text'?parseFloat(v)*1e3:parseFloat(v);
      s.clock=b.startsWith('countdown')?{down:true,ms:n,at:Date.now()}:b=='count'?{ms:n,at:Date.now()}:v?{text:text(c)}:null}
    else if(b=='#'){const r=rows.get(a);if(r)r.pos=+c||r.pos}
    else if(b=='*'){const r=rows.get(a);if(r)r.pass=Date.now()}
    else{const m=/^(r\d+)(c\d+)$/.exec(a),r=m&&rows.get(m[1]);if(r)cell(r,m[2],b,text(c))}};
  reset();
  return{reset,feed(data){String(data).split('\n').forEach(l=>{l=l.replace(/\r$/,'');if(l)line(l)});
    s.rows=[...rows.values()].sort((x,y)=>x.pos-y.pos);
    // garde chaque tour vu passer : numéro, temps, couleur, place
    s.rows.forEach((r,i)=>{const t=r.v.llp?.t,ms=toMs(t),n=parseInt(r.v.tlp?.t)||(r.seen&&r.seen!=t?r.laps.size+1:0);
      if(ms&&n&&(r.pass!=r.lp||r.seen!=t)&&!(s.fresh&&!r.pass)){r.laps.set(n,{n,ms,c:r.v.llp.c=='tb'?'p':r.v.llp.c=='ti'?'g':'',pos:i+1})}
      r.seen=t;r.lp=r.pass});
    onChange(s);s.fresh=false}};
}
export const toMs=t=>{const m=/^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(t||'');return m?Math.round(((+m[1]||0)*60+ +m[2])*1000):0};
// Tous les tours d'un pilote depuis le départ, même si la page vient d'être ouverte
export async function history(port,id){
  const d=id.replace('r',''),r=await fetch('https://live-data.apex-timing.com/live-timing/commonv2/functions/request.php',{method:'POST',body:new URLSearchParams({port,request:`D#-999#D${d}.L`})});
  return(await r.text()).split('\n').map(l=>/^D\d+\.L(\d+)#[^|]*\|[^|]*\|[^|]*\|([a-z]*)(\d*)/.exec(l)).filter(m=>m&&+m[3]).map(m=>({n:+m[1],ms:+m[3],c:m[2]}))}
// Connexion au serveur Apex, avec reconnexion automatique
export function connect(port,onData,onState){
  let ws,stop=false,wait=1500,t;
  const open=()=>{if(stop)return;onState('connexion');
    try{ws=new WebSocket(globalThis.APEX_URL||'wss://live-data.apex-timing.com:'+(port+3)+'/')}catch{onState('bloque');return}
    ws.onopen=()=>{wait=1500;onState('ouvert')};
    ws.onmessage=e=>onData(e.data);
    ws.onclose=()=>{if(stop)return;onState('coupe');t=setTimeout(open,wait);wait=Math.min(wait*1.7,20000)}};
  open();return()=>{stop=true;clearTimeout(t);try{ws?.close()}catch{}}}
