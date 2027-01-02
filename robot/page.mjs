// Essai de la vraie page live sur un vrai flux : ouvre le site en format téléphone et note des comptes, jamais de noms
import{createRequire}from'node:module';const require=createRequire(process.env.OUTILS),pp=require('puppeteer-core');
const nav=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),p=await nav.newPage(),err=new Set;
p.on('pageerror',e=>err.add(String(e.message).slice(0,120)));await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://2tsafran.github.io/live/');await p.select('#ci',process.env.CIRCUIT||'rkc').catch(()=>{});
for(let i=0;i<(+process.env.MINUTES||8)*3;i++){await new Promise(r=>setTimeout(r,2e4));
  const o=await p.evaluate(()=>{const $=s=>[...document.querySelectorAll(s)],R=$('#tw .r').sort((a,b)=>a.children[0].textContent-b.children[0].textContent),t=s=>R.map(r=>r.querySelector(s)?.textContent.trim()||'');
    const pos=$('#mb circle').map(c=>c.parentNode.getAttribute('transform')||'');
    return{etat:document.querySelector('#st').textContent,mode:document.querySelector('#hr')?.innerText.replace(/\s+/g,' '),horloge:document.querySelector('#ck').textContent,drapeau:document.querySelector('#fl').textContent,lignes:R.length,ronds:pos.length,rondsBouges:pos.filter(x=>!(window.__p||[]).includes(x)).length,_:(window.__p=pos,0),karts:t('.k').slice(0,8).join(' '),leader:t('.gp').slice(0,6).join(' '),devant:t('.it').slice(0,6).join(' '),dernier:t('.l').slice(0,4).join(' '),meilleur:t('.b').slice(0,4).join(' '),deborde:document.documentElement.scrollWidth>innerWidth,
      coupes:$('#tw .r').flatMap(r=>['.gp','.it','.l','.b'].filter(s=>{const e=r.querySelector(s);return e&&e.scrollWidth>e.clientWidth+1}).map(s=>s+' '+r.querySelector(s).textContent)),finDeGrille:t('.gp').slice(-6).join(' | ')+' // '+t('.it').slice(-6).join(' | ')}});delete o._;
  console.log(new Date().toISOString().slice(11,19),JSON.stringify(o))}
console.log('erreurs',[...err]);await nav.close();
