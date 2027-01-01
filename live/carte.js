import{PISTES}from'./pistes.js';
// Carte du circuit : un point par pilote, placé d'après son dernier passage sur la ligne et son rythme
const NS='http://www.w3.org/2000/svg',E=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
export function carte(box){
  const s=E('svg',{role:'img','aria-label':'Position estimée des pilotes sur le circuit'}),fond=E('g',{}),pts=E('g',{});s.append(fond,pts);box.append(s);
  let P,k=1,D=new Map(),pad=0;
  const dessine=()=>{if(!P)return;const w=box.clientWidth||340,h=box.clientHeight||220;pad=24;const z=Math.min((w-2*pad)/P.w,(h-2*pad)/P.h);k=z;s.setAttribute('viewBox',`0 0 ${w} ${h}`);const ox=(w-P.w*z)/2,oy=(h-P.h*z)/2;P.o=[ox,oy];
    const g=`translate(${ox} ${oy}) scale(${z})`,x=P.t[0],y=P.t[1];fond.replaceChildren(E('path',{d:P.d,transform:g,class:'ho','stroke-width':15/z}),E('path',{d:P.d,transform:g,class:'pi','stroke-width':10/z}));
    // damier de la ligne, en travers de la piste, et flèche du sens
    const L=E('g',{transform:`translate(${ox+x*z} ${oy+y*z}) rotate(${P.a})`});for(let i=0;i<8;i++)for(let j=0;j<2;j++)L.append(E('rect',{x:-4+j*4,y:-12+i*3,width:4,height:3,fill:(i+j)%2?'#000':'#fff'}));L.append(E('path',{d:'M12 -20l9 5-9 5z',fill:'#fff'}));fond.append(L)};
  const pos=u=>{u=((u%1)+1)%1*300;const i=Math.floor(u),f=u-i,j=(i+1)%300,t=P.t;return[P.o[0]+(t[2*i]+(t[2*j]-t[2*i])*f)*k,P.o[1]+(t[2*i+1]+(t[2*j+1]-t[2*i+1])*f)*k]};
  new ResizeObserver(dessine).observe(box);
  return{piste(n){P=PISTES[n]?{...PISTES[n]}:null;D.forEach(d=>d.g.remove());D.clear();dessine();return P},
    // L : [{id, code, c1, u (0 à 1 depuis la ligne), rang, moi}]
    // Le rond est sur la piste ; l'étiquette se décale quand plusieurs pilotes se suivent de près
    place(L){if(!P)return;const vu=new Set,W=box.clientWidth,Hh=box.clientHeight,lw=33,lh=18,Q=L.map(d=>({d,p:pos(d.u)}));
      for(const{d,p:[x,y]}of Q){vu.add(d.id);let e=D.get(d.id);if(!e){const l=E('line',{'stroke-width':1.5}),r=E('rect',{x:-lw/2,y:-lh/2,width:lw,height:lh,rx:5}),ci=E('circle',{r:8}),cn=E('text',{y:3.6,'text-anchor':'middle',style:'font-size:10px'}),c=E('g',{}),tx=E('text',{y:4.3,'text-anchor':'middle'}),b=E('g',{});b.append(r,tx);c.append(ci,cn);e={l,c,b,r,t:tx,n:cn,ci,o:0,w:0,ok:0,a:0,vx:0,vy:-20};D.set(d.id,e);if(!pts.childNodes.length)for(let i=0;i<3;i++)pts.append(E('g',{}));const[a,z,y2]=pts.childNodes;a.append(l);z.append(b);y2.append(c)}
        if(e.rg!=d.rang)e.n.textContent=(e.rg=d.rang)+1;const k=d.code+d.c1+d.moi+(d.rang==0);if(e.k!=k){e.k=k;e.t.textContent=d.code;const z=[1,3,5].reduce((a,i,q)=>a+parseInt(d.c1.slice(i,i+2),16)*[.3,.59,.11][q],0),bd=d.moi?'#e8b84e':d.rang==0?'#f2c14e':'#ffffffb0';e.r.setAttribute('fill',d.c1);e.t.setAttribute('fill',z>140?'#000':'#fff');e.r.setAttribute('stroke',bd);e.r.setAttribute('stroke-width',d.moi||d.rang==0?2.5:1);e.ci.setAttribute('fill',d.c1);e.ci.setAttribute('stroke',bd);e.ci.setAttribute('stroke-width',1.5);e.n.setAttribute('fill',z>140?'#000':'#fff');e.l.setAttribute('stroke','#ffffff80')}
        }
      const pris=[],f=v=>v.toFixed(1),libre=(x,y,id)=>x>lw/2+2&&x<W-lw/2-2&&y>lh/2+2&&y<Hh-lh/2-2&&!pris.some(b=>Math.abs(b[0]-x)<lw+2&&Math.abs(b[1]-y)<lh+2)&&!Q.some(o=>o.d.id!=id&&Math.abs(o.p[0]-x)<lw/2+6&&Math.abs(o.p[1]-y)<lh/2+6);
      // Le leader choisit sa place en premier, puis les suivants
      for(const{d,p:[x,y]}of Q){const e=D.get(d.id),va=i=>libre(x+OFF[i][0],y+OFF[i][1],d.id);e.w++;
        if(!va(e.o)||e.w>150){const m=OFF.findIndex((_,i)=>va(i));if(m>=0){if(m!=e.o)e.w=0;e.o=m;e.ok=1}else e.ok=0}else e.ok=1;
        const[ax,ay]=OFF[e.o];e.z=e.ok?Math.min(30,(e.z||0)+1):0;if(e.ok)pris.push([x+ax,y+ay]);if(e.a<.06){e.vx=ax;e.vy=ay}e.a=e.z>3?Math.min(1,e.a+.12):Math.max(0,e.a-.2);e.vx+=(ax-e.vx)*.35;e.vy+=(ay-e.vy)*.35;
        const X=f(x+e.vx),Y=f(y+e.vy);e.c.setAttribute('transform',`translate(${f(x)} ${f(y)})`);e.b.setAttribute('transform',`translate(${X} ${Y})`);for(const[k,v]of[['x1',f(x)],['y1',f(y)],['x2',X],['y2',Y]])e.l.setAttribute(k,v);e.b.style.opacity=e.l.style.opacity=e.a.toFixed(2)}
      const og=L.map(d=>d.id).join();if(og!=ord){ord=og;[...L].reverse().forEach(d=>{const e=D.get(d.id);pts.childNodes[1].append(e.b);pts.childNodes[2].append(e.c)})}
      for(const[id,e]of D)if(!vu.has(id)){e.b.remove();e.c.remove();e.l.remove();D.delete(id)}}}}
let ord='';const OFF=[[0,-20],[0,20],[27,0],[-27,0],[25,-13],[-25,-13],[25,13],[-25,13],[13,-21],[-13,-21],[13,21],[-13,21],[0,-32],[0,32],[38,0],[-38,0],[34,-22],[-34,-22],[34,22],[-34,22]];
// Trois premières lettres du nom, sans doublon dans la séance
export const codes=L=>{const n=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(de|du|le|la)\s+/i,'').replace(/[^a-z]/gi,'').toUpperCase(),c=L.map(x=>n(x.l).slice(0,3)||'?');
  return c.map((v,i)=>c.indexOf(v)==c.lastIndexOf(v)?v:v.slice(0,2)+(n(L[i].f)[0]||i%10))};
