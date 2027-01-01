// Séances inventées, envoyées au même format qu'Apex, pour voir la page vivre quand rien ne roule
export const VITESSE=3;
export function demo(send,qualif){
  const N=['ENGEL THIERRY','FRANCOIS LOIC','DESPRES BORIS','LAFFEACH JULES','QUATRAIN CLEMENT','GERMAIN BRICE','JAUSSAUD ERIC','JOYEUX FLORENTIN','COLLET ETIENNE','PANDRAUD PIERRE-GEORGES','BONNIN LOIC','SALLES ALEXIS','RITTER OLIVIER','PAULINE JEREMY'],LAPS=14,DUR=540,V=VITESSE;
  const f=t=>{const m=Math.floor(t/60),s=(t%60).toFixed(3).padStart(6,'0');return m?m+':'+s:s};
  let seed=qualif?29:11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const k=N.map((n,i)=>({n,id:'r'+(40+i),no:[7,23,4,16,31,12,1,18,9,27,5,14,21,30][i],base:61.15+i*.045+rnd()*.25,t:qualif?i*3.4:i*.35,laps:0,best:1e9,pos:i+1}));
  const col=['no','grp','sta','rk','dr','llp','blp','gap','tlp'],ids=Object.fromEntries(col.map((c,i)=>[c,'c'+(i+1)]));
  const grid=()=>'<tbody><tr data-id="r0" class="head" data-pos="0">'+col.map(c=>`<td data-id="${ids[c]}" data-type="${c}">${c}</td>`).join('')+'</tr>'+k.map(d=>`<tr data-id="${d.id}" data-pos="${d.pos}"><td class="no"><div data-id="${d.id}c1" class="no1">${d.no}</div></td><td data-id="${d.id}c2"></td><td data-id="${d.id}c3" class="sr"></td><td><p data-id="${d.id}c4">${d.pos}</p></td><td data-id="${d.id}c5" class="dr">${d.n}</td><td data-id="${d.id}c6"></td><td data-id="${d.id}c7"></td><td data-id="${d.id}c8"></td><td data-id="${d.id}c9">0</td></tr>`).join('')+'</tbody>';
  send(['init|'+(qualif?'p':'r')+'|','title1||Démo, vitesse ×3','title2||'+(qualif?'ESSAIS CHRONOS 1':'COURSE 3 GRP A'),'track||','light|lg|','dyn1|text|'+(qualif?f(DUR).slice(0,-4):'Tour 0 / '+LAPS),'grid||'+grid(),'msg||'].join('\n'));
  let all=1e9,top=0,stop=false,fini=false,end=()=>{};const tm=[],t0=Date.now();
  const clock=qualif&&setInterval(()=>{const r=DUR-(Date.now()-t0)/1e3*V;if(r<=0){if(!fini){fini=true;send('light|lf|\ndyn1|text|Arrivée')}}else send('dyn1|text|'+f(r).split('.')[0])},1000);
  const next=d=>{if(stop||(qualif?d.out:d.laps>=LAPS))return;const lap=d.base+(rnd()-.5)*.9+(rnd()<.07?rnd()*2.2:0)+(d.laps?0:qualif?5:1.6)-(qualif?Math.min(d.laps,5)*.12:0);
    tm.push(setTimeout(()=>{if(stop)return;d.t+=lap;d.laps++;const o=[],chr=!qualif||d.laps>1;let c='tn';
      if(chr){if(lap<all){all=lap;c='tb'}else if(lap<d.best)c='ti';if(lap<d.best){d.best=lap;o.push(`${d.id}c7|ib|${f(lap)}`)}o.push(`${d.id}c6|${c}|${f(lap)}`)}
      o.push(`${d.id}c9|in|${d.laps}`,`${d.id}|*|${Math.round(lap*1000)}|`);
      const r=[...k].sort(qualif?(a,b)=>a.best-b.best||a.pos-b.pos:(a,b)=>b.laps-a.laps||a.t-b.t),L=r[0];
      r.forEach((x,i)=>{if(x.pos!=i+1){x.pos=i+1;o.push(`${x.id}|#|${i+1}`,`${x.id}c4||${i+1}`)}
        const g=x==L||x.best>1e8?'':qualif?(x.best-L.best).toFixed(3):x.laps==L.laps?(x.t-L.t).toFixed(3):null;if(g!=null&&g!=x.g){x.g=g;o.push(`${x.id}c8|in|${g}`)}});
      if(!qualif&&L.laps>top){top=L.laps;o.push('dyn1|text|'+(top>=LAPS?'Arrivée':`Tour ${top} / ${LAPS}`));if(top==LAPS)o.push('light|lf|')}
      if(qualif?fini:d.laps>=LAPS){d.out=1;o.push(`${d.id}c3|sf|`)}
      send(o.join('\n'));next(d);if(k.every(x=>qualif?x.out:x.laps>=LAPS))tm.push(setTimeout(()=>{if(!stop){h();end()}},12000))},(lap+(d.laps?0:d.t))*1000/V))};
  k.forEach(next);
  const h=()=>{stop=true;clearInterval(clock);tm.forEach(clearTimeout)};h.onend=fn=>end=fn;return h}
