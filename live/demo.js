// Course inventée, envoyée au même format qu'Apex, pour voir la page vivre sans séance en cours
export function demo(send){
  const N=['Thierry','Loic F','Boris','Jules','Clement','Brice','Joss','Florentin','Etienne','Pierre-Georges','Loic B','Alexis','Olivier','Jeremy'],LAPS=14,V=5;
  const f=t=>{const m=Math.floor(t/60),s=(t%60).toFixed(3).padStart(6,'0');return m?m+':'+s:s};
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const k=N.map((n,i)=>({n,id:'r'+(40+i),no:[7,23,4,16,31,12,1,18,9,27,5,14,21,30][i],base:61.15+i*.045+rnd()*.25,t:i*.35,laps:0,best:1e9,pos:i+1}));
  const col=['no','grp','sta','rk','dr','llp','blp','gap','tlp'],ids=Object.fromEntries(col.map((c,i)=>[c,'c'+(i+1)]));
  const grid=()=>'<tbody><tr data-id="r0" class="head" data-pos="0">'+col.map(c=>`<td data-id="${ids[c]}" data-type="${c}">${c}</td>`).join('')+'</tr>'+k.map(d=>`<tr data-id="${d.id}" data-pos="${d.pos}"><td class="no"><div data-id="${d.id}c1" class="no1">${d.no}</div></td><td data-id="${d.id}c2"></td><td data-id="${d.id}c3" class="sr"></td><td><p data-id="${d.id}c4">${d.pos}</p></td><td data-id="${d.id}c5" class="dr">${d.n}</td><td data-id="${d.id}c6"></td><td data-id="${d.id}c7"></td><td data-id="${d.id}c8"></td><td data-id="${d.id}c9">0</td></tr>`).join('')+'</tbody>';
  send(['init|r|','title1||Championnat 2T Safran','title2||Finale A','track||RKC, piste 1200 m','light|lg|','dyn1|text|Tour 0 / '+LAPS,'com||<p><b>17:30</b>Départ</p>','grid||'+grid(),'msg||'].join('\n'));
  let all=1e9,top=0,stop=false;const tm=[];
  const next=d=>{if(stop||d.laps>=LAPS)return;const lap=d.base+(rnd()-.5)*.9+(rnd()<.06?rnd()*2.2:0)+(d.laps?0:1.6);
    tm.push(setTimeout(()=>{if(stop)return;d.t+=lap;d.laps++;const o=[];let c='tn';
      if(lap<all){all=lap;c='tb'}else if(lap<d.best)c='ti';
      if(lap<d.best){d.best=lap;o.push(`${d.id}c7|ib|${f(lap)}`)}
      o.push(`${d.id}c6|${c}|${f(lap)}`,`${d.id}c9|in|${d.laps}`,`${d.id}|*|${Math.round(lap*1000)}|`);
      const r=[...k].sort((a,b)=>b.laps-a.laps||a.t-b.t),L=r[0];
      r.forEach((x,i)=>{if(x.pos!=i+1){x.pos=i+1;o.push(`${x.id}|#|${i+1}`,`${x.id}c4||${i+1}`)}
        const g=x==L?'':x.laps==L.laps?(x.t-L.t).toFixed(3):null;if(g!=null&&g!=x.g){x.g=g;o.push(`${x.id}c8|in|${g}`)}});
      if(L.laps>top){top=L.laps;o.push('dyn1|text|'+(top>=LAPS?'Arrivée':`Tour ${top} / ${LAPS}`));if(top==LAPS)o.push('light|lf|','com||<p><b>17:45</b>Arrivée</p>')}
      if(d.laps>=LAPS)o.push(`${d.id}c3|sf|`);
      send(o.join('\n'));next(d);
      if(k.every(x=>x.laps>=LAPS))tm.push(setTimeout(()=>{if(!stop){stop=true;demoEnd()}},14000))},lap*1000/V-(d.laps?0:0)+(d.laps?0:d.t*1000/V)))};
  let demoEnd=()=>{};k.forEach(next);
  const h=()=>{stop=true;tm.forEach(clearTimeout)};h.onend=fn=>demoEnd=fn;return h}
