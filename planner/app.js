{
// ---------- utilidades ----------
const $=s=>document.querySelector(s),G=Store.get,A=Store.all;
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const iso=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const plus=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const gap=(a,b)=>Math.round((D(b)-D(a))/864e5);
const lunes=s=>plus(s,-((D(s).getDay()+6)%7));
const wd=s=>(D(s).getDay()+6)%7;
const fmt=(s,o)=>D(s).toLocaleDateString('es-MX',o);
const corta=s=>s?fmt(s,{day:'numeric',month:'short'}):'';
const larga=s=>{const t=fmt(s,{weekday:'long',day:'numeric',month:'long'});return t[0].toUpperCase()+t.slice(1)};
const pesos=n=>(+n||0).toLocaleString('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]||''}</svg>`;
const src=p=>h(/^data:image\//.test(p)?p:'/_blob/'+p);
const pr=b=>`aria-pressed="${!!b}"`;
const cfg=()=>({nombre:'Thalía',tema:0,hijas:true,sueno:7.5,recogen:['Yo'],...G('cfg')});
const dia=d=>G('d-'+d)||{};
const setDia=(d,o)=>Store.put('d-'+d,{k:'day',d,...o});
const orden=(a,b)=>(a.h||'99').localeCompare(b.h||'99')||a.id.localeCompare(b.id);
const plural=(n,a,b)=>n+' '+(n==1?a:b);
let toastT;
window.toast=(m,undo)=>{const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Deshacer';b.onclick=()=>{undo();t.classList.remove('on')};t.append(b)}t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),undo?6000:3500)};

// ---------- estado de pantalla (no se guarda en la base) ----------
let ui={v:'hoy',sem:lunes(iso()),q:'',cq:'Thalía',cf:'toca',mes:iso().slice(0,7),dd:iso(),ct:'hoy',cg:'carrera',cm:iso().slice(0,7),cd:'',un:iso(),area:'salud',rec:null,kid:'',libro:null,nota:null,vela:{left:1500,end:0}};
const drafts={};

// ---------- piezas ----------
const card=(i,t,sub,body,cls='',extra='')=>`<section class="c ${cls}"><div class="ch"><span>${ic(i)}</span><div><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</div>${extra}</div>${body}</section>`;
const mas=(k,def='',label='Agregar')=>`<button class="plus" data-a="nuevo" data-k="${k}" data-d="${h(def&&JSON.stringify(def))}" aria-label="${label}">+</button>`;
const top_=(t,sub,x='')=>`<header class="top"><div><h1>${t}</h1><p>${sub}</p></div>${x}</header>`;
const vacio=t=>`<p class="empty">${t}</p>`;
const addf=(f,ph,d='')=>`<form class="add" data-f="${f}" data-d="${h(d)}"><input id="in-${f}-${h(d)}" name="t" placeholder="${ph}" aria-label="${ph}" autocomplete="off" maxlength="200"><button class="b">Agregar</button></form>`;
const row=(o,tx,sub='',done)=>`<div class="row ${done?'done':''}">${done===undefined?'':`<button class="ck" data-a="ok" data-id="${o.id}" ${pr(done)} aria-label="Marcar ${h(tx)}"></button>`}<button class="tx" data-a="editar" data-id="${o.id}">${h(tx)}${sub?`<small>${sub}</small>`:''}</button><button class="x" data-a="borrar" data-id="${o.id}" aria-label="Borrar ${h(tx)}">×</button></div>`;
const bar=(x,over)=>`<div class="bar ${over?'over':''}"><i style="width:${Math.max(0,Math.min(100,x*100||0))}%"></i></div>`;
const star='<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200l-5.600 3.100L7.600 14 3 9.600l6.300-.8z"/></svg>';
const nav=(k,t)=>`<div class="chips"><button class="chip" data-a="mover" data-k="${k}" data-n="-1" aria-label="Anterior">‹</button><button class="chip" data-a="mover" data-k="${k}" data-n="0">${t}</button><button class="chip" data-a="mover" data-k="${k}" data-n="1" aria-label="Siguiente">›</button></div>`;
const recetas=()=>[...RECETAS.map(([id,t,min,ing,dib])=>({id,t,min,ing,dib})),...A('rec').map(r=>({...r,ing:String(r.ing||'').split(',').map(x=>x.trim()).filter(Boolean)}))];
const receta=id=>recetas().find(r=>r.id===id);
const plato=r=>`<svg class="pl" viewBox="0 0 64 64" aria-hidden="true">${r.dib||P('var(--p)',`<text x="32" y="41" text-anchor="middle" font-size="26" font-family="Newsreader,serif" fill="var(--a)">${h((r.t||'?')[0].toUpperCase())}</text>`)}</svg>`;
const escena=(hr=new Date().getHours())=>{const n=hr>=19||hr<6,y=n?48:hr<12?92:58;return `<svg viewBox="0 0 1000 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="var(${n?'--deep':'--orb'})"/><stop offset="1" stop-color="var(${n?'--orb':'--warm'})"/></linearGradient></defs><path fill="url(#ci)" d="M0 0h1000v190H0z"/><circle cx="${n?770:690}" cy="${y}" r="78" fill="#fff" opacity=".14"/><circle cx="${n?770:690}" cy="${y}" r="44" fill="${n?'#fff6e6':'#ffe9b8'}"/>${n?[60,190,330,470,560,900,960].map((x,i)=>`<circle cx="${x}" cy="${20+i*29%70}" r="2" fill="#fff"/>`).join(''):'<path d="M180 62h130a14 14 0 000-28q-8-24-36-16-30-14-44 14-50-4-50 30zM850 92h90a11 11 0 000-22q-8-17-28-10-20-8-30 12-32 0-32 20z" fill="#fff" opacity=".55"/>'}<path d="M0 130q130-60 290-18t330-20 380 20v78H0z" fill="var(--p)" opacity=".8"/><path d="M0 158q190-58 390-12t360-18 250 14v48H0z" fill="var(--orb)" opacity=".75"/><path d="M0 178q260-42 500-12t500-18v42H0z" fill="var(--a)"/><g fill="var(--deep)"><path d="M118 172q-22-62 0-88 22 26 0 88zM150 172q-16-44 0-64 16 20 0 64zM868 164q-20-56 0-80 20 24 0 80z"/></g></svg>`};
const cara=i=>`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M12 13v1M20 13v1M11 ${[22,21,20,19,18][i]}q5 ${[-6,-3,0,3,6][i]} 10 0"/></svg>`;
const clima=i=>{const sol='<circle cx="20" cy="20" r="8" fill="#f3b23e"/><path d="M20 6v3m0 22v3M6 20h3m22 0h3M10 10l2 2m16 16 2 2m0-20-2 2M12 28l-2 2" stroke="#f3b23e" stroke-width="2.500" stroke-linecap="round"/>',nube='<path d="M11 28a6 6 0 010-12q2-8 10-7 6 1 7 7 6 1 6 6t-6 6z" fill="#fff" stroke="#9aa6bd" stroke-width="1.600"/>';return `<svg viewBox="0 0 40 40" aria-hidden="true">${[sol,`<g transform="translate(5 -5)">${sol}</g>`+nube,nube,nube+'<path d="M14 31l-2 5m9-5-2 5m9-5-2 5" stroke="#5f8fc4" stroke-width="2.200" stroke-linecap="round"/>',nube+'<path d="M21 25l-5 7h5l-2 6 7-9h-5l2-4z" fill="#eaa52c"/>'][i]}</svg>`};

// Diales que se arrastran: pasos (círculo completo) y sueño (medio arco)
const DIAL={pasos:{min:0,max:12000,st:100,get:()=>dia(iso()).pasos||0,set:v=>setDia(iso(),{pasos:v}),lab:'Pasos de hoy'},sueno:{min:4,max:10,st:.25,get:()=>dia(iso()).sueno??cfg().sueno,set:v=>setDia(iso(),{sueno:v}),lab:'Horas que dormí'}};
const horas=v=>Math.floor(v)+' h'+(v%1?' '+p2(v%1*60):'');
const dibuja=(k,v)=>{const o=DIAL[k],f=(v-o.min)/(o.max-o.min),R=80;
 if(k==='pasos'){const L=2*Math.PI*R,a=f*2*Math.PI-Math.PI/2;return `<circle cx="100" cy="100" r="80" fill="none" stroke="var(--p)" stroke-width="13"/><circle cx="100" cy="100" r="80" fill="none" stroke="var(--a)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${f*L} ${L}" transform="rotate(-90 100 100)"/><circle cx="${100+R*Math.cos(a)}" cy="${100+R*Math.sin(a)}" r="12" fill="#fff" stroke="var(--a)" stroke-width="3"/><text x="100" y="108" font-size="36">${v.toLocaleString('es-MX')}</text><text x="100" y="130" font-size="15">pasos</text>`}
 let s='';for(let i=0;i<=40;i++){const a=Math.PI*(1+i/40),c=Math.cos(a),n=Math.sin(a);s+=`<path d="M${100+70*c} ${104+70*n}L${100+86*c} ${104+86*n}" stroke="var(${i/40<=f?'--a':'--p'})" stroke-width="3" stroke-linecap="round"/>`}
 const a=Math.PI*(1+f);return s+`<circle cx="${100+78*Math.cos(a)}" cy="${104+78*Math.sin(a)}" r="12" fill="#fff" stroke="var(--a)" stroke-width="3"/><text x="100" y="96" font-size="34">${horas(v)}</text>`};
const dial=k=>{const o=DIAL[k],v=o.get();return `<svg class="dial" id="dial-${k}" data-dial="${k}" viewBox="0 0 200 ${k==='pasos'?200:118}" tabindex="0" role="slider" aria-label="${o.lab}" aria-valuemin="${o.min}" aria-valuemax="${o.max}" aria-valuenow="${v}">${dibuja(k,v)}</svg>`};
const vela=()=>{const r=ui.vela.left/1500,on=!!ui.vela.end;return `<div class="candle ${on?'lit':''}" id="vela"><div class="cb"><div class="wax" style="height:${22+98*r}px"><div class="flame"></div></div></div><div><div class="time">${p2(Math.floor(ui.vela.left/60))}:${p2(ui.vela.left%60)}</div><div class="chips"><button class="b ${on?'a':''}" data-a="vela">${on?'Apagar':'Encender'}</button>${!on&&ui.vela.left<1500?'<button class="b l" data-a="velanueva">Vela nueva</button>':''}</div></div></div>`};
const tareas=d=>A('task').filter(t=>t.d===d).sort((a,b)=>!!a.done-!!b.done||orden(a,b));
const hijasOn=()=>cfg().hijas,ninas=()=>A('kid');
const actos=d=>{const ks=ninas();return A('act').filter(a=>+a.wd===wd(d)&&ks.some(k=>k.id===a.kid)).sort(orden)};
const kn=id=>ninas().findIndex(k=>k.id===id);
const cumple=p=>{if(!p.bd)return null;const y=+iso().slice(0,4);let f=y+p.bd.slice(4);if(f<iso())f=y+1+p.bd.slice(4);return{f,n:gap(iso(),f)}};
const proy=()=>A('proj');
// ---------- clientes: la hoja manda; lo que cambias aquí se guarda encima, en tu planner ----------
let crm={cargando:false,error:'',t:0};
const pros=()=>{const de=new Set(),r=(G('crm')?.r||[]).map(p=>{const o=G(p.id)||{};de.add(p.id);const x={...p,...o,id:p.id,hoja:p};
  if(o.sf!==undefined&&o.sf!==p.ft)x.nx=p.nx; // cambiaron la fecha o la etapa en la hoja: gana la hoja
  if(o.se!==undefined&&o.se!==p.e)x.e=p.e;return x});
 return[...r,...A('pro').filter(o=>!de.has(o.id)&&o.emp&&!o.sf&&o.sf!=='').map(o=>({...o,propio:1}))]};
const vivo=p=>!/^Cerrado/.test(p.e),toca=p=>vivo(p)&&(!p.nx||p.nx<=iso());
const peso=p=>ETAPAS.indexOf(p.e)*3+(p.alta||0)*4+(p.nota&&/2027/.test(p.nota)?3:0);
const rank=(a,b)=>peso(b)-peso(a)||(a.nx||'9').localeCompare(b.nx||'9')||a.emp.localeCompare(b.emp);
const cuando=p=>!vivo(p)?p.e:!p.nx?'Sin fecha de seguimiento':p.nx<iso()?'Atrasado '+plural(gap(p.nx,iso()),'día','días'):p.nx===iso()?'Toca hoy':'Toca el '+corta(p.nx);
const setPro=(p,o)=>Store.put(p.id,{k:'pro',...(p.hoja?{sf:p.hoja.ft,se:p.hoja.e,nx:p.nx,e:p.e}:{}),...o});
const ficha=p=>`<article class="pro"><button class="tx" data-a="edpro" data-id="${p.id}"><h3>${h(p.emp)}</h3><small>${h([p.con,p.pue].filter(Boolean).join(' · '))}</small></button><p class="est"><span class="${toca(p)?'tarde':''}">${cuando(p)}</span><span>${h(p.e)}</span>${p.n?`<span>${pesos(p.n)}</span>`:''}<span>${h(p.quien||'Thalía')}</span></p>${p.paso?`<p><b>Sigue:</b> ${h(p.paso)}</p>`:''}${p.nota?`<p class="s">${h(p.nota)}</p>`:''}${vivo(p)?`<div class="chips"><button class="chip" data-a="msj" data-id="${p.id}">Mensaje</button><button class="chip" data-a="escribi" data-id="${p.id}">Ya le escribí</button></div>`:''}</article>`;
const leeHoja=async forzar=>{const hoja=cfg().hoja;if(!hoja||!Store.ready||crm.cargando||(!forzar&&Date.now()-crm.t<3e5))return;
 crm={cargando:true,error:'',t:Date.now()};if(forzar)pinta();
 try{const m=await window.claude?.use?.('mcp');if(!m)throw{code:'sin'};
  const r=await m.callTool('Google Sheets','get_values',{spreadsheetId:hoja,range:'Prospectos!A1:AZ600'});
  let d=r?.payload;if(typeof d==='string')d=JSON.parse(d);if(!d?.values){const t=(r?.content||r?.result?.content||[]).find(z=>z.type==='text')?.text;d=t?JSON.parse(t):d}
  if(!d?.values?.length)throw{code:'vacia'};
  const l=Clientes.lee(d.values,iso());if(!l.length)throw{code:'vacia'};
  if(JSON.stringify(l)!==JSON.stringify(G('crm')?.r))Store.put('crm',{k:'crm',r:l,at:iso()});
  if(forzar)toast('Hoja al día');
 }catch(e){crm.error=e?.code==='sin'?'Abre el planner desde tu cuenta de Claude para leer la hoja.':e?.code==='vacia'?'No encontré prospectos en la pestaña "Prospectos" de tu hoja.':'No pude leer tu hoja. Revisa que Google Sheets siga conectado en Claude y toca Actualizar.'}
 crm.cargando=false;llega()};
// ---------- cielo y números ----------
const nat=()=>{const o=G('natal');return o?.bd?o:null},vive=()=>nat()?.vive||'Ciudad de México';
const HM=t=>new Date(Math.round(t/6e4)*6e4).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'});
const rango=v=>{const a=iso(new Date(v.a)),b=iso(new Date(v.b));return `${HM(v.a)} a ${a===b?'':fmt(b,{weekday:'short',day:'numeric'})+', '}${HM(v.b)}`};
const luna=(a,s=74)=>{const r=30,k=Math.cos(a*Math.PI/180)*r,cre=a<180;return `<svg class="moon" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--deep)"/><path d="M32 2A30 30 0 0 ${cre?1:0} 32 62A${Math.abs(k)} 30 0 0 ${(k>0)===cre?0:1} 32 2z" fill="#fbf1e6"/><g fill="var(--orb)" opacity=".28"><circle cx="24" cy="22" r="6"/><circle cx="40" cy="30" r="4"/><circle cx="30" cy="42" r="7"/><circle cx="44" cy="44" r="3"/></g></svg>`};
const pideNatal=t=>`<p class="empty">${t}</p><button class="b" data-a="natal">Poner mis datos de nacimiento</button>`;
const G2=(s,x,y,z,c='')=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" dominant-baseline="central" class="gl" ${c}>${s}\uFE0E</text>`;
const rueda=(n,s)=>{const asc=n.p.Asc===undefined?0:Math.floor(n.p.Asc/30)*30,P=(l,r)=>{const a=(180-(l-asc))*Math.PI/180;return[200+r*Math.cos(a),200+r*Math.sin(a)].map(v=>v.toFixed(1))};
 const pon=(ps,r)=>{const o=ps.map(p=>({...p,v:p.l})).sort((a,b)=>a.l-b.l);for(let k=0;k<30;k++)for(let i=0;i<o.length;i++){const j=(i+1)%o.length,d=((o[j].v-o[i].v)%360+360)%360;if(d<10&&o.length>1){o[i].v-=(10-d)/2;o[j].v+=(10-d)/2}}return o.map(p=>{const[x,y]=P(p.v,r),[a,b]=P(p.l,p.t?172:128),[c,d]=P(p.l,p.t?166:134);return `<path d="M${a} ${b}L${c} ${d}" stroke="${p.t?'var(--orb)':'var(--a)'}" stroke-width="2"/>`+G2(p.g,x,y,p.t?17:20,`fill="${p.t?'var(--soft)':'var(--ink)'}"`)}).join('')};
 const c=Cielo.cieloDia(s),pl=PLAN.map(([b,,g])=>({b,g,l:n.p[b]})),li=[];for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const d=Cielo.sep(pl[i].l,pl[j].l);for(const[g,,v]of Cielo.ASP)if(g&&Math.abs(d-g)<5){const a=P(pl[i].l,96),b=P(pl[j].l,96);li.push(`<path d="M${a}L${b}" stroke="${v>0?'var(--orb)':'var(--soft)'}" ${v>0?'':'stroke-dasharray="3 4"'} opacity=".7"/>`)}}
 return `<svg class="natal" viewBox="0 0 400 400" role="img" aria-label="Tu carta natal con los planetas de hoy alrededor"><circle cx="200" cy="200" r="197" fill="var(--p2)"/><circle cx="200" cy="200" r="166" fill="#fff"/>${SIGNOS.map((t,i)=>{const[a,b]=P(i*30,197),[x,y]=P(i*30,96),[q,z]=P(i*30+15,182);return `<path d="M${a} ${b}L${x} ${y}" stroke="var(--p)"/>`+G2('♈♉♊♋♌♍♎♏♐♑♒♓'[i],q,z,18,'fill="var(--a)"')}).join('')}<circle cx="200" cy="200" r="134" fill="none" stroke="var(--p)"/><circle cx="200" cy="200" r="96" fill="var(--bg)" stroke="var(--p)"/>${li.join('')}${pon(PLAN.map(([b,,g])=>({g,l:c[b],t:1})),150)}${pon(pl,114)}${n.p.Asc===undefined?'':['Asc','MC'].map(k=>{const[a,b]=P(n.p[k],166),[x,y]=P(n.p[k],96),[q,z]=P(n.p[k]+5,85);return `<path d="M${a} ${b}L${x} ${y}" stroke="var(--deep)" stroke-width="2.500"/><text x="${q}" y="${z}" font-size="13" text-anchor="middle" font-weight="700">${k==='Asc'?'AC':'MC'}</text>`}).join('')}</svg>`};
const curvas=(n,y,g)=>{const X=i=>20+i/364*560,Y=v=>170-v*140,T=t=>Math.max(0,Math.min(364,(t-new Date(y,0,1))/864e5)),an=Cielo.anio(y),z=Cielo.curva(n,y,g),pk=z.indexOf(1),ln=k=>Cielo.curva(n,y,k).filter((_,i)=>i%4===0).map((v,i)=>(i?'L':'M')+X(i*4).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 return `<svg class="curva" viewBox="0 -8 600 215" role="img" aria-label="Curva de ${y}. El punto más alto de ${Cielo.OBJ[g][0].toLowerCase()} es el ${corta(iso(new Date(y,0,1+pk)))}">${an.ret.filter(r=>r.b==='Mercury').map(r=>`<rect x="${X(T(r.a))}" y="18" width="${X(T(r.b2))-X(T(r.a))}" height="160" fill="var(--p)" opacity=".7"/>`).join('')}${['carrera','amor','dinero','crecimiento'].filter(k=>k!==g).map(k=>`<path d="${ln(k)}" fill="none" stroke="var(--orb)" opacity=".35" stroke-width="1.500"/>`).join('')}<path d="${ln(g)}" fill="none" stroke="var(--a)" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(pk)}" cy="${Y(1)}" r="6" fill="var(--a)"/><text x="${Math.max(50,Math.min(550,X(pk)))}" y="15" text-anchor="middle" font-size="15" font-weight="600">${corta(iso(new Date(y,0,1+pk)))}</text>${'EFMAMJJASOND'.split('').map((m,i)=>`<text x="${20+(i+.5)*46.7}" y="198" text-anchor="middle" font-size="13" fill="var(--soft)">${m}</text>`).join('')}</svg>`};
// universo: los planetas en su ángulo real alrededor del Sol; las distancias van comprimidas para que quepan
const UNI={g:.5,i:1.05},COL={Mercury:'#c9b8a8',Venus:'#f0cf9a',Earth:'#7fb2e5',Mars:'#e2795b',Jupiter:'#e3b98f',Saturn:'#ecd9a4',Uranus:'#a6dce0',Neptune:'#7f9cf0',Pluto:'#c7a9c9'};let uniPos=[];
const universo=()=>{const c=$('#uni');if(!c)return;const w=c.clientWidth,q=Math.min(2,devicePixelRatio||1),H=c.clientHeight;c.width=w*q;c.height=H*q;const x=c.getContext('2d');x.scale(q,q);const R=Math.min(w*.47,H*.62)/9.3,t=Cielo.local(ui.un),pr3=(a,b,z=0)=>{const e=a*Math.cos(UNI.g)-b*Math.sin(UNI.g),f=a*Math.sin(UNI.g)+b*Math.cos(UNI.g);return[w/2+e,H/2-f*Math.cos(UNI.i)-z*Math.sin(UNI.i),f]};
 x.fillStyle='#1b1022';x.fillRect(0,0,w,H);for(let i=0;i<130;i++){x.fillStyle=`rgba(255,240,230,${.2+i%5*.13})`;x.fillRect((i*197.3)%w,(i*i*31.7+i*83)%H,i%9?1:2,i%9?1:2)}
 const ks=Object.keys(COL),ob=ks.map((k,i)=>{const v=Cielo.E.HelioVector(k,t),l=Cielo.E.Ecliptic(v).elon*Math.PI/180,r=(i+1.300)*R*.95;x.strokeStyle='rgba(255,230,210,.18)';x.beginPath();for(let a=0;a<=64;a++){const[p,s]=pr3(r*Math.cos(a/32*Math.PI),r*Math.sin(a/32*Math.PI));a?x.lineTo(p,s):x.moveTo(p,s)}x.stroke();const p=pr3(r*Math.cos(l),r*Math.sin(l));return{k,p,z:{Jupiter:9,Saturn:8,Uranus:6.5,Neptune:6.5,Earth:5.5,Venus:5,Mars:4.5,Mercury:3.5,Pluto:3}[k]}});
 const s=x.createRadialGradient(w/2,H/2,2,w/2,H/2,R*1.6);s.addColorStop(0,'#fff3c9');s.addColorStop(.3,'#ffc258');s.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=s;x.beginPath();x.arc(w/2,H/2,R*1.6,0,7);x.fill();
 x.font='13px Figtree,sans-serif';x.textAlign='center';const lab=[];for(const o of ob.sort((a,b)=>b.p[2]-a.p[2])){const[a,b]=o.p;x.fillStyle=COL[o.k];x.beginPath();x.arc(a,b,o.z,0,7);x.fill();if(o.k==='Saturn'){x.strokeStyle='#ecd9a4';x.beginPath();x.ellipse(a,b,14,4,-.3,0,7);x.stroke()}x.fillStyle=ui.us===o.k?'#ffd27a':'rgba(255,240,230,.85)';const L=[a,b-o.z-6];if(ui.us===o.k||!lab.some(q=>Math.abs(q[0]-L[0])<50&&Math.abs(q[1]-L[1])<14)){lab.push(L);x.fillText(o.k==='Earth'?'Tierra':PN[o.k],...L)}}uniPos=ob};
const uniTxt=()=>{const k=ui.us;if(!k)return'Arrastra para girarlo y toca un planeta.';const t=Cielo.local(ui.un);if(k==='Earth'){const f=Cielo.fase(t);return`Desde aquí se ve la Luna en ${f.s}, en fase de ${f.t.toLowerCase()}.`}const l=Cielo.lon(k,t),n=Cielo.natal(nat()),c=n?Cielo.casa(n,l):0;return`${PN[k]} visto desde la Tierra: ${Cielo.grado(l)}${Cielo.retro(k,t)?', retrógrado':''}${c?`. Pasa por tu casa ${c}, ${CASAS[c-1]}`:''}.`};
const CASAS=['tú y tu imagen','tu dinero y tu valor','tu palabra y tu entorno','tu casa y tus raíces','tu creatividad y tus hijas','tu trabajo diario y tu salud','tu pareja y tus socios','lo compartido y lo profundo','los viajes y lo que enseñas','tu carrera y tu nombre','tus redes y tu comunidad','tu descanso y tu mundo interior'];
const patron=()=>{const ds=A('day').filter(z=>z.animo!==undefined||z.energia!==undefined),g=[[],[],[],[]];ds.forEach(z=>g[Math.round(Cielo.fase(Cielo.local(z.d)).a/90)%4].push(z));const av=(l,c)=>{const v=l.filter(z=>z[c]!==undefined);return v.length?v.reduce((s,z)=>s+z[c],0)/v.length:null};
 return (ds.length<12?`<p class="empty">Llevas ${plural(ds.length,'día registrado','días registrados')}. Con unos 12 empieza a verse tu patrón; marca tu ánimo y energía en Hoy.</p>`:'')+['Luna nueva','Creciente','Luna llena','Menguante'].map((t,i)=>{const a=av(g[i],'animo'),e=av(g[i],'energia');return `<div class="row">${luna(i*90+.01,40)}<div class="tx">${t}<small>${g[i].length?[a!==null&&'ánimo '+ANIMOS[Math.round(a)].toLowerCase(),e!==null&&'energía '+['baja','media','alta'][Math.round(e)]].filter(Boolean).join(', ')+` · ${plural(g[i].length,'día','días')}`:'Sin registros'}</small></div></div>`}).join('')};
const mesNom=m=>fmt(m+'-01',{month:'long',year:'numeric'});
const enDias=n=>n<=0?'hoy':n==1?'mañana':'en '+n+' días';

// ---------- secciones ----------
const V={
hoy(){const d=iso(),x=dia(d),c=cfg(),hr=new Date().getHours(),sal=hr<12?'Buenos <em>días,</em>':hr<19?'Buenas <em>tardes,</em>':'Buenas <em>noches,</em>';
 const fotos=A('vis').filter(v=>v.ph).slice(-6),ini=d<'2027-01-01',n=ini?gap(d,'2027-01-01'):gap(d.slice(0,4)+'-01-01',d)+1;
 const ts=tareas(d),atr=A('task').filter(t=>t.d&&t.d<d&&!t.done).sort((a,b)=>a.d.localeCompare(b.d)),pen=ts.filter(t=>!t.done);
 const suave=x.energia===0&&pen.length>3&&!ui.todo,ver=suave?ts.filter(t=>t.done||pen.indexOf(t)<3):ts;
 const n0=nat(),cli=pros().filter(p=>toca(p)&&(p.quien||'Thalía')==='Thalía').sort(rank).slice(0,3),L=lunes(d),habs=A('hab'),com=TURNOS.map((t,i)=>[t,receta(G(`m-${d}-${i}`)?.r)]).filter(z=>z[1]);
 const cum=A('per').map(p=>({p,c:cumple(p)})).filter(z=>z.c&&z.c.n<=30).sort((a,b)=>a.c.n-b.c.n),act=hijasOn()?actos(d):[];
 return `<div class="scene">${fotos.length>2?fotos.map(f=>`<img src="${src(f.ph)}" alt="${h(f.t||'Vision board')}">`).join(''):escena()}</div>`
 +top_(`${sal} ${h(c.nombre)}`,larga(d),`<div class="dayn"><span>${ini?'Faltan':'Día'}</span><b>${n}</b><span>${ini?'para 2027':'de '+(gap(d.slice(0,4)+'-01-01',d.slice(0,4)+'-12-31')+1)}</span></div>`)
 +`<div class="strip">${DIAS.map((t,i)=>{const q=plus(L,i),k=Math.min(4,A('task').filter(z=>z.d===q).length);return `<button data-a="ir" data-v="semana" class="${q===d?'now':''}" aria-label="${larga(q)}">${t}<b>${+q.slice(8)}</b><span class="dots">${'<i></i>'.repeat(k)}</span></button>`}).join('')}</div><div class="g">`
 +card('hoy','¿Cómo andas <em>hoy?</em>','Dos toques y tu día se acomoda',
  `<p class="lab">Energía</p><div class="chips">${['Baja','Media','Alta'].map((t,i)=>`<button class="chip" data-a="dia" data-c="energia" data-n="${i}" ${pr(x.energia===i)}>${t}</button>`).join('')}</div><p class="lab">Ánimo</p><div class="faces">${ANIMOS.map((t,i)=>`<button data-a="dia" data-c="animo" data-n="${i}" ${pr(x.animo===i)} aria-label="${t}">${cara(i)}</button>`).join('')}</div>`
  +(x.energia===undefined?'':`<p class="soft">${['Día suave. Te dejo solo tres pendientes a la vista; lo demás puede esperar.','Buen ritmo. Empieza por lo que más te pesa y suéltalo temprano.','Traes gasolina. Hoy es para la llamada que has estado posponiendo.'][x.energia]}</p>`))
 +card('semana','Tu <em>día</em>',ts.length?`${ts.length-pen.length} de ${ts.length} listos`:'Sin pendientes todavía',
  ver.map(t=>row(t,t.t,h(t.h||''),!!t.done)).join('')+(suave?`<button class="chip" data-a="todo">Ver ${pen.length-3} más</button>`:'')+addf('task','¿Qué sigue?',d)+(pen.some(t=>!t.h)?'<button class="b l" data-a="alinea" style="margin-top:12px">Alinear mi día</button>':'')
  +(atr.length?`<p class="lab">Se quedaron pendientes</p>${atr.slice(0,5).map(t=>row(t,t.t,corta(t.d),false)).join('')}<button class="chip" data-a="traer">Pasar ${atr.length>1?'las '+atr.length:'esta'} a hoy</button>`:''))
 +cieloHoy(d,n0)
 +(cli.length?card('clientes','A quién <em>le escribes</em> hoy','Tres conversaciones y ya moviste el negocio',cli.map(p=>`<div class="row"><button class="tx" data-a="msj" data-id="${p.id}">${h(p.emp)}<small>${h([p.con,cuando(p)].filter(Boolean).join(' · '))}</small></button><button class="chip" data-a="escribi" data-id="${p.id}">Ya le escribí</button></div>`).join('')+'<button class="b l" data-a="ir" data-v="clientes" style="margin-top:12px">Ver todos</button>','w'):'')
 +card('lista','Hábitos de <em>hoy</em>',habs.length?`${habs.filter(z=>x.hab?.[z.id]).length} de ${habs.length}`:'Una estrella por cada uno',
  (habs.map(z=>`<div class="row hab"><button class="st" data-a="habito" data-id="${z.id}" ${pr(x.hab?.[z.id])} aria-label="${h(z.t)}">${star}</button><button class="tx" data-a="editar" data-id="${z.id}">${h(z.t)}<small>${racha(z.id)}</small></button><button class="x" data-a="borrar" data-id="${z.id}" aria-label="Borrar ${h(z.t)}">×</button></div>`).join('')
  ||vacio('Elige los que sí vas a cuidar.')+`<div class="chips">${BASICOS.hab.map(t=>`<button class="chip" data-a="basico" data-k="hab" data-t="${t}">+ ${t}</button>`).join('')}</div>`),'',mas('hab'))
 +card('hoy','Vela de <em>enfoque</em>','Una sola cosa mientras arde'+(x.foco?`. Hoy llevas ${plural(x.foco,'vela','velas')}`:''),vela())
 +card('retos','<em>Pasos</em>','Arrastra el círculo',dial('pasos'),'t')
 +card('luna','Anoche <em>dormí</em>','Meta: '+horas(c.sueno),dial('sueno')+`<div class="nights">${[6,5,4,3,2,1,0].map(i=>{const q=plus(d,-i),s=dia(q).sueno||0;return `<div><i style="height:${s*4.6}px" title="${s?horas(s):'Sin dato'}"></i>${DIAS[wd(q)][0]}</div>`}).join('')}</div>`,'t')
 +card('agua','<em>Agua</em>',`${x.agua||0} de ${c.vasos||8} vasos`,`<svg class="vaso" viewBox="0 0 100 120" aria-hidden="true"><path d="M22 ${110-Math.min(1,(x.agua||0)/(c.vasos||8))*92}H78V104a6 6 0 01-6 6H28a6 6 0 01-6-6z" fill="#8db8ee"/><path d="M20 10V104a8 8 0 008 8H72a8 8 0 008-8V10" fill="none" stroke="#b9cdeb" stroke-width="4" stroke-linecap="round"/></svg><div class="count"><button class="plus" data-a="vaso" data-n="-1" aria-label="Quitar un vaso">−</button><button class="b" data-a="vaso" data-n="1">Servir un vaso</button></div>`,'t')
 +card('comidas','Se <em>antoja</em>','El menú de hoy',com.length?com.map(([t,r])=>`<div class="row">${plato(r).replace('class="pl"','style="width:46px;height:46px"')}<div class="tx">${h(r.t)}<small>${t}</small></div></div>`).join(''):vacio('Todavía no hay menú para hoy.')+'<button class="b l" data-a="ir" data-v="comidas">Planear comidas</button>',act.length+cum.length?'':'w')
 +(act.length?card('hijas','Hoy con <em>tus hijas</em>','',act.map(a=>`<button class="ev k${kn(a.kid)%4}" data-a="editar" data-id="${a.id}">${h(a.t)}<small>${h([a.h,ninas()[kn(a.kid)].t].filter(Boolean).join(' · '))}</small></button>`).join('')):'')
 +(cum.length?card('gente','Cumpleaños <em>cerca</em>','',cum.map(({p,c})=>row(p,p.t,`${corta(c.f)}, ${enDias(c.n)}`)).join('')):'')+'</div>'},

widget(){const d=iso(),x=dia(d),c=cfg(),ts=tareas(d),pen=ts.filter(t=>!t.done),T=pros(),cli=T.filter(p=>toca(p)&&(p.quien||'Thalía')==='Thalía').sort(rank).slice(0,2),n0=nat(),f=Cielo.fase(Date.now()),v=Cielo.vaciasDia(d).filter(v=>v.b>Date.now()),N=n0&&Numeros.dia(n0,d);
 const gan=T.filter(p=>p.e==='Cerrado ganado'&&(p.cd||'').startsWith(d.slice(0,7))).reduce((a,p)=>a+(+p.n||0),0),meta=+c.meta||0;
 return `<header class="wgh"><div><b>${fmt(d,{weekday:'long',day:'numeric',month:'long'})}</b><small>${pen.length?plural(pen.length,'pendiente','pendientes'):'Todo listo por hoy'}</small></div>${desk?.window?'<button class="chip" data-a="ocultar">Ocultar</button>':''}<button class="chip" data-a="completo">Abrir todo</button></header>`
 +(desk?.window&&!flota?'<button class="b" data-a="widget" style="width:100%;margin-bottom:10px">Dejarlo flotando</button>':'')
 +`<section class="c">${pen.slice(0,5).map(t=>row(t,t.t,h(t.h||''),false)).join('')||vacio('Nada pendiente. Disfrútalo.')}${pen.length>5?`<p class="s">Y ${pen.length-5} más</p>`:''}${addf('task','¿Qué sigue?',d)}</section>`
 +(cli.length?`<section class="c"><h2>A quién <em>le escribes</em></h2>${cli.map(p=>`<div class="row"><button class="tx" data-a="msj" data-id="${p.id}">${h(p.emp)}<small>${h([p.con,cuando(p)].filter(Boolean).join(' · '))}</small></button><button class="chip" data-a="escribi" data-id="${p.id}">Listo</button></div>`).join('')}</section>`:'')
 +(meta?`<section class="c"><p>${pesos(gan)} <span class="s">de ${pesos(meta)} este mes</span></p>${bar(gan/meta)}</section>`:'')
 +`<section class="c"><div class="lun">${luna(f.a,48)}<p>${f.t} en ${f.s}<small>${v.length?'Luna vacía: '+v.map(rango).join(' y '):'Sin Luna vacía por ahora'}</small>${N?`<small>Día personal ${N}. ${NUM[N][7]}</small>`:''}</p></div></section>`
 +`<section class="c wga"><span>Agua<small>${x.agua||0} de ${c.vasos||8} vasos</small></span><button class="plus" data-a="vaso" data-n="-1" aria-label="Quitar un vaso">−</button><button class="plus" data-a="vaso" data-n="1" aria-label="Servir un vaso">+</button></section>`
 +(flota?`<button class="chip" data-a="encima" ${pr(encima())}>Siempre encima</button>`:'')},

clientes(){const T=pros(),mio=T.filter(p=>ui.cq==='Todos'||(p.quien||'Thalía')===ui.cq),c=cfg(),mes=iso().slice(0,7);
 const tq=mio.filter(toca).sort(rank),q=ui.q.trim().toLowerCase(),L=(q?T.filter(p=>[p.emp,p.con,p.nota,p.mail].join(' ').toLowerCase().includes(q)):ui.cf==='toca'?tq:mio.filter(p=>ui.cf==='todos'||p.e===ui.cf).sort(rank));
 const gan=T.filter(p=>p.e==='Cerrado ganado'&&(p.cd||'').startsWith(mes)).reduce((s,p)=>s+(+p.n||0),0),prop=T.filter(p=>['Propuesta enviada','Negociación'].includes(p.e)),meta=+c.meta||0,ros=T.filter(p=>p.quien==='Rosalía'&&toca(p)).length;
 const op=(v,t)=>`<option value="${h(v)}" ${ui.cf===v?'selected':''}>${h(t)}</option>`;
 return top_('Tus <em>clientes</em>',T.length?`${plural(T.filter(vivo).length,'prospecto activo','prospectos activos')}${G('crm')?'. Hoja leída el '+corta(G('crm').at):''}`:'Aquí se cierra el siguiente taller',`<div class="chips">${c.hoja?`<button class="chip" data-a="hoja">${crm.cargando?'Leyendo…':'Actualizar'}</button>`:''}<button class="b" data-a="nuevo" data-k="pro" data-d="${h(JSON.stringify({e:'Prospecto nuevo',quien:'Thalía',nx:iso()}))}">+ Prospecto</button></div>`)
 +(crm.error?`<p class="soft" style="margin:0 0 16px">${h(crm.error)}</p>`:'')+(!c.hoja?`<p class="soft" style="margin:0 0 16px">Pega el link de tu hoja de prospectos en <button data-a="pref" style="text-decoration:underline;min-height:32px">Preferencias</button> y se llena sola.</p>`:'')
 +`<div class="nums" style="margin-bottom:16px"><div><b>${T.filter(toca).length}</b><small>por contactar</small></div><div><b>${pesos(prop.reduce((s,p)=>s+(+p.n||0),0))}</b><small>en propuestas</small></div><button class="nm" data-a="pref"><b>${pesos(gan)}</b><small>${meta?'cerrado de '+pesos(meta):'cerrado. Pon tu meta'}</small></button></div>${meta?bar(gan/meta):''}`
 +`<div class="chips" style="margin-bottom:12px">${['Thalía','Rosalía','Todos'].map(z=>`<button class="chip" data-a="cq" data-n="${z}" ${pr(ui.cq===z)}>${z==='Thalía'?'Míos':z}</button>`).join('')}${ros?'<button class="chip" data-a="msjros">Lista para Rosalía</button>':''}</div><div class="filtro"><input id="cli-q" type="search" placeholder="Buscar empresa o persona" aria-label="Buscar" value="${h(ui.q)}"><select id="cli-f" aria-label="Etapa">${op('toca','Por contactar')+op('todos','Todas las etapas')+ETAPAS.map(e=>op(e,e)).join('')}</select></div>`
 +(!q&&ui.cf==='toca'&&tq.length?`<h2 style="margin:20px 0 12px">Empieza por <em>estos</em></h2><div class="pros">${tq.slice(0,5).map(ficha).join('')}</div>${tq.length>5?`<h2 style="margin:26px 0 12px">Después, <em>los demás</em></h2><div class="pros">${tq.slice(5).map(ficha).join('')}</div>`:''}`:`<div class="pros" style="margin-top:16px">${L.map(ficha).join('')||vacio(crm.cargando&&!T.length?'Leyendo tu hoja…':'Nadie por aquí. Buen momento para abrir una conversación nueva.')}</div>`)},

semana(){const sin=A('task').filter(t=>!t.d).sort((a,b)=>!!a.done-!!b.done||orden(a,b));
 return top_('Tu <em>semana</em>',`${corta(ui.sem)} al ${corta(plus(ui.sem,6))}`,nav('sem','Esta semana'))+`<div class="wk">${DIAS.map((t,i)=>{const d=plus(ui.sem,i),act=hijasOn()?actos(d):[];return `<section class="wd ${d===iso()?'now':''}"><div class="sp"><span>${t} <b>${+d.slice(8)}</b></span>${mas('task',{d},'Agregar al '+t)}</div>${Cielo.vaciasDia(d).map(v=>`<p class="lv">Luna vacía ${iso(new Date(v.a))<d?'hasta '+HM(v.b):HM(v.a)+(iso(new Date(v.b))>d?' en adelante':' a '+HM(v.b))}</p>`).join('')}${nat()?Object.keys(Cielo.OBJ).filter(g=>g!=='crecimiento'&&Cielo.dorados(Cielo.natal(nat()),d.slice(0,7),g).some(z=>z.s===d)).map(g=>`<p class="lv dor">Dorado: ${Cielo.OBJ[g][0].toLowerCase()}</p>`).join(''):''}${tareas(d).map(z=>`<button class="ev ${z.done?'done':''}" data-a="editar" data-id="${z.id}">${h(z.t)}${z.h?`<small>${h(z.h)}</small>`:''}</button>`).join('')}${act.map(a=>`<button class="ev k${kn(a.kid)%4}" data-a="editar" data-id="${a.id}">${h(a.t)}<small>${h([a.h,ninas()[kn(a.kid)].t].filter(Boolean).join(' · '))}</small></button>`).join('')}</section>`}).join('')}</div><div class="g" style="margin-top:16px">`
 +card('notas','Sin <em>fecha</em>','Lo que no quieres olvidar. Toca una para darle día',sin.map(t=>row(t,t.t,'',!!t.done)).join('')+addf('task','Suéltalo aquí',''),'w')+'</div>'},

proyectos(){const E=['Por empezar','En marcha','Terminado'],ps=proy();
 return top_('Tus <em>proyectos</em>',ps.length?`${ps.filter(p=>+p.e===1).length} en marcha`:'Todo lo que traes abierto, en un solo lugar',`<button class="b" data-a="nuevo" data-k="proj">+ Proyecto</button>`)+`<div class="g">${E.map((t,e)=>card('proyectos',t,'',ps.filter(p=>+(p.e||0)===e).map(p=>{const ts=A('task').filter(z=>z.p===p.id).sort((a,b)=>!!a.done-!!b.done||orden(a,b)),n=ts.filter(z=>z.done).length;return `<div style="margin-bottom:20px"><div class="sp"><button class="tx" data-a="editar" data-id="${p.id}"><h3>${h(p.t)}</h3></button><small>${n} de ${ts.length}</small></div>${bar(n/ts.length)}${ts.map(z=>row(z,z.t,corta(z.d),!!z.done)).join('')}${addf('ptask','Siguiente paso',p.id)}</div>`}).join('')||vacio(['Nada en espera.','Aún no hay proyectos en marcha.','Aquí van a llegar los terminados.'][e]),'t')).join('')}</div>`},

notas(){const ns=A('note').sort((a,b)=>(b.u||0)-(a.u||0)),n=ns.find(z=>z.id===ui.nota)||ns[0];
 return top_('Tus <em>notas</em>','Ideas sueltas, antes de que se vayan','<button class="b" data-a="nota">+ Nota</button>')+(n?`<div class="g">${card('notas','Todas','',ns.map(z=>`<div class="row"><button class="tx" data-a="vernota" data-id="${z.id}" ${z.id===n.id?'style="font-weight:700"':''}>${h((z.b||'').trim().split('\n')[0].slice(0,60)||'Nota nueva')}<small>${z.u?corta(iso(new Date(z.u))):''}</small></button><button class="x" data-a="borrar" data-id="${z.id}" aria-label="Borrar nota">×</button></div>`).join(''),'t')}<section class="c f"><textarea class="nt" id="nt-${n.id}" data-save="${n.id}|b" aria-label="Nota" placeholder="Escribe aquí. La primera línea es el título.">${h(n.b)}</textarea></section></div>`:vacio('Tu primera nota puede ser una sola frase.'))},

comidas(){const L=ui.sem,ms=[],cnt=new Map();for(let i=0;i<7;i++)for(let t=0;t<3;t++){const r=receta(G(`m-${plus(L,i)}-${t}`)?.r);ms.push(r);r?.ing.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1))}
 const tk=G('s-'+L)?.x||{},ex=A('shop');
 return top_('¿Qué vamos a <em>comer?</em>',`${corta(L)} al ${corta(plus(L,6))}`,nav('sem','Esta semana'))+'<div class="g">'
 +card('comidas','Tus <em>recetas</em>','Arrástrala a un día, o tócala y luego toca el día',`<div class="recs">${recetas().map(r=>`<button class="rec" data-a="rec" data-rec="${r.id}" ${pr(ui.rec===r.id)}>${plato(r)}${h(r.t)}<small>${r.min?r.min+' min':''}</small></button>`).join('')}</div>${A('rec').length?`<div class="chips">${A('rec').map(r=>`<button class="chip" data-a="editar" data-id="${r.id}">Editar ${h(r.t)}</button>`).join('')}</div>`:''}`,'w',mas('rec','','Agregar receta'))
 +card('semana','Esta <em>semana</em>',ui.rec?`Toca dónde va: ${h(receta(ui.rec)?.t)}`:'Toca un platillo para quitarlo',`<div class="meals"><span></span>${TURNOS.map(t=>`<span class="rl hd">${t}</span>`).join('')}${DIAS.map((t,i)=>{const d=plus(L,i);return `<span class="hd ${d===iso()?'now':''}">${t}<b>${+d.slice(8)}</b></span>`+TURNOS.map((q,j)=>{const r=ms[i*3+j],id=`m-${d}-${j}`;return `<button class="slot ${r?'full':''}" data-a="slot" data-id="${id}" aria-label="${t} ${q}${r?': '+h(r.t):''}">${r?plato(r)+h(r.t):'+'}</button>`}).join('')}).join('')}</div>`,'w')
 +card('lista','La lista del <em>súper</em>','Se escribe sola con tu menú',`${cnt.size?`<div class="chips">${[...cnt].map(([t,n])=>`<button class="chip tk" data-a="tick" data-t="${h(t)}" ${pr(tk[t])}>${h(t)}${n>1?' ×'+n:''}</button>`).join('')}</div>`:vacio('Pon un platillo en la semana y aquí aparecen los ingredientes.')}<p class="lab">Además</p>${ex.map(s=>row(s,s.t,'',!!s.done)).join('')}${addf('shop','Jabón, café, flores…')}`,'w')+'</div>'},

hijas(){const ks=ninas(),L=lunes(iso()),wk=[0,1,2,3,4,5,6].filter(i=>i<5||A('act').some(a=>+a.wd===i)),w=cfg().recogen;
 return top_('Tus <em>hijas</em>','Escuela, actividades y quién pasa por ellas','<button class="b" data-a="nuevo" data-k="kid">+ Hija</button>')+(ks.length?'<div class="g">'
 +card('semana','Su <em>semana</em>','Toca un nombre para ver solo la suya',`<div class="chips" style="margin-bottom:14px"><button class="chip" data-a="kid" data-id="" ${pr(!ui.kid)}>Todas</button>${ks.map(k=>`<button class="chip" data-a="kid" data-id="${k.id}" ${pr(ui.kid===k.id)}>${h(k.t)}</button>`).join('')}${ui.kid&&G(ui.kid)?`<button class="chip" data-a="editar" data-id="${ui.kid}">Editar</button>`:''}</div><div class="wk" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${wk.map(i=>`<div class="wd" style="min-height:130px"><div class="sp"><span>${DIAS[i]}</span>${mas('act',{wd:i,kid:ui.kid||ks[0].id},'Agregar el '+DIAS[i])}</div>${A('act').filter(a=>+a.wd===i&&kn(a.kid)>=0&&(!ui.kid||a.kid===ui.kid)).sort(orden).map(a=>`<button class="ev k${kn(a.kid)%4}" data-a="editar" data-id="${a.id}">${h(a.t)}<small>${h([a.h,ks[kn(a.kid)].t].filter(Boolean).join(' · '))}</small>${a.bag?`<small>Lleva: ${h(a.bag)}</small>`:''}</button>`).join('')}</div>`).join('')}</div>`,'w')
 +card('gente','¿Quién <em>pasa</em> por ellas?','Toca para cambiar',`<div class="pick">${DIAS.slice(0,5).map((t,i)=>{const q=w[(G('p-'+plus(L,i))?.n||0)%w.length];return `<div>${t}<button data-a="pasa" data-d="${plus(L,i)}" aria-label="${t}: ${h(q)}">${h(q.slice(0,2))}</button>${h(q)}</div>`}).join('')}</div><p class="empty" style="margin-top:12px">Agrega a más personas en <button data-a="ir" data-v="ajustes" style="text-decoration:underline;color:var(--a);min-height:32px">Hazlo tuyo</button>.</p>`)
 +card('lista','Frascos de <em>estrellas</em>','Toca el frasco cuando hicieron algo lindo',`<div class="jars">${ks.map(k=>`<div><button class="jar" data-a="frasco" data-id="${k.id}" aria-label="Estrella para ${h(k.t)}">${star.repeat(Math.min(20,k.s%20||(k.s?20:0)))}</button><b>${h(k.t)}</b><br><small>${plural(k.s||0,'estrella','estrellas')}</small></div>`).join('')}</div>`)+'</div>'
 :vacio('Agrega el nombre de cada una y arma su semana. Si no la necesitas, apágala en Hazlo tuyo y no vuelve a aparecer.'))},

casa(){const cs=A('care').map(c=>({...c,f:c.u?plus(c.u,+c.n||7):iso()})).sort((a,b)=>a.f.localeCompare(b.f)),falta=BASICOS.care.filter(b=>!cs.some(c=>c.t===b[0]));
 return top_('La casa, <em>en orden</em>','Cada cosa cuando toca, no todo en sábado','<button class="b" data-a="nuevo" data-k="care">+ Pendiente</button>')+'<div class="g">'
 +card('casa','Lo que <em>toca</em>','Márcalo y se agenda solo para la próxima',cs.map(c=>{const n=gap(iso(),c.f);return row(c,c.t,`Cada ${plural(+c.n||7,'día','días')} · ${n<0?plural(-n,'día','días')+' de atraso':n==0?'toca hoy':'toca '+enDias(n)}`,c.u===iso())}).join('')||vacio('Empieza con lo que siempre se te olvida.'),'f')
 +card('mas','Para <em>empezar</em>','Toca para sumarlo',`<div class="chips">${falta.map(b=>`<button class="chip" data-a="basico" data-k="care" data-t="${b[0]}" data-n="${b[1]}">+ ${b[0]}</button>`).join('')||'Ya los tienes todos.'}</div>`,'t')+'</div>'},

dinero(){const ms=A('mov').filter(m=>(m.d||'').startsWith(ui.mes)).sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id)),sum=f=>ms.filter(f).reduce((s,m)=>s+(+m.n||0),0),ing=sum(m=>m.tipo==='ingreso'),gas=sum(m=>m.tipo!=='ingreso');
 return top_('Dinero, <em>con calma</em>',fmt(ui.mes+'-01',{month:'long',year:'numeric'}),nav('mes','Este mes'))+'<div class="g">'
 +card('dinero','El <em>mes</em>','',`<div class="nums"><div><b>${pesos(ing)}</b><small>Entró</small></div><div><b>${pesos(gas)}</b><small>Salió</small></div><div><b>${pesos(ing-gas)}</b><small>Queda</small></div></div>`,'w',mas('mov',{d:ui.mes===iso().slice(0,7)?iso():ui.mes+'-01'},'Agregar movimiento'))
 +card('metas','En qué se <em>va</em>','Toca una categoría para ponerle tope mensual',CATS.map(([k,t])=>{const g=sum(m=>m.tipo!=='ingreso'&&m.cat===k),b=+G('b-'+k)?.n||0,mx=b||gas;return `<button data-a="tope" data-k="${k}" style="display:block;width:100%;text-align:left;min-height:44px"><span class="sp"><b>${t}</b><small>${pesos(g)}${b?' de '+pesos(b):''}</small></span>${bar(mx?g/mx:0,b&&g>b)}</button>`}).join(''))
 +card('notas','Tus <em>movimientos</em>','',ms.map(m=>row(m,m.t,`${corta(m.d)} · ${m.tipo==='ingreso'?'+':'−'}${pesos(m.n)}${m.tipo==='ingreso'?'':' · '+(CATS.find(c=>c[0]===m.cat)?.[1]||'Otros')}`)).join('')||vacio('Anota el primer movimiento del mes con el botón +.'))+'</div>'},

viajes(){const ts=A('trip').sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
 return top_('Lo que sigue, <em>pronto</em>','Pase de abordar, maleta y presupuesto','<button class="b" data-a="nuevo" data-k="trip">+ Viaje</button>')+(ts.length?ts.map(t=>{const co=A('cost').filter(c=>c.trip===t.id),pk=A('pack').filter(c=>c.trip===t.id),s=co.reduce((a,c)=>a+(+c.n||0),0),n=t.d?gap(iso(),t.d):null;
 return `<div class="g" style="margin-bottom:28px"><div style="grid-column:1/-1"><button class="pass" data-a="editar" data-id="${t.id}"><div class="ps">${t.ph?`<img src="${src(t.ph)}" alt="${h(t.t)}">`:escena(10)}</div><div class="pi"><div class="ro">${h(t.de||'Casa')} <em>→</em> ${h(t.t)}</div><div class="meta"><span><small>Fecha</small>${corta(t.d)||'Por definir'}</span>${t.h?`<span><small>Sale</small>${h(t.h)}</span>`:''}${t.no?`<span><small>Noches</small>${h(t.no)}</span>`:''}${n===null||n<0?'':`<span><small>Faltan</small>${n?plural(n,'día','días'):'Es hoy'}</span>`}</div></div></button><label class="chip" style="margin-top:10px;cursor:pointer;position:relative">${t.ph?'Cambiar foto':'Poner foto'}<input class="fi" type="file" accept="image/*" data-foto="${t.id}"></label></div>`
 +card('viajes','La <em>maleta</em>',`${pk.filter(p=>p.done).length} de ${pk.length}`,pk.map(p=>row(p,p.t,'',!!p.done)).join('')+addf('pack','¿Qué llevas?',t.id))
 +card('dinero','El <em>presupuesto</em>',`${pesos(s)}${t.n?' de '+pesos(t.n):''}`,(t.n?bar(s/t.n,s>+t.n):'')+(co.map(c=>row(c,c.t,pesos(c.n))).join('')||vacio('Vuelos, hospedaje, comidas, antojos.')),'',mas('cost',{trip:t.id},'Agregar gasto'))+'</div>'}).join(''):`<div class="scene">${escena(10)}</div>`+vacio('¿A dónde te quieres ir en 2027? Ponle nombre aunque todavía no tenga fecha.'))},

gente(){const ps=A('per').map(p=>({...p,c:cumple(p)})).sort((a,b)=>(a.c?.n??999)-(b.c?.n??999));
 return top_('Mi <em>gente</em>','Cumpleaños y a quién le debes una llamada','<button class="b" data-a="nuevo" data-k="per">+ Persona</button>')+'<div class="g">'+card('gente','Los <em>tuyos</em>','',ps.map(p=>`<div class="row"><button class="tx" data-a="editar" data-id="${p.id}">${h(p.t)}<small>${h([p.rel,p.c&&'cumple '+corta(p.c.f)+', '+enDias(p.c.n),p.nota].filter(Boolean).join(' · '))}</small><small>${p.u?'Hablaron '+(p.u===iso()?'hoy':'hace '+plural(gap(p.u,iso()),'día','días')):'Sin contacto registrado'}</small></button><button class="chip" data-a="hable" data-id="${p.id}" ${pr(p.u===iso())}>Hablamos</button><button class="x" data-a="borrar" data-id="${p.id}" aria-label="Borrar ${h(p.t)}">×</button></div>`).join('')||vacio('Empieza por las cinco personas a las que siempre quieres llamar.'),'w')+'</div>'},

metas(){const w=G('rueda')||{},gs=A('goal'),ar=AREAS.find(a=>a[0]===ui.area);
 const seg=AREAS.map(([k,t,hu],i)=>{const v=w[k]??5,r=34+v*10.5,a=(i*60-90)*Math.PI/180,b=a+Math.PI/3-.05,q=(R,z)=>`${150+R*Math.cos(z)} ${150+R*Math.sin(z)}`;return `<path data-a="area" data-k="${k}" d="M${q(34,a)}L${q(r,a)}A${r} ${r} 0 0 1 ${q(r,b)}L${q(34,b)}z" fill="oklch(${ui.area===k?'.65 .15':'.84 .06'} ${hu})"/>`}).join('');
 return top_('Metas <em>2027</em>','Seis áreas, un paso a la vez','<button class="b" data-a="nuevo" data-k="goal" data-d="'+h(JSON.stringify({area:ui.area}))+'">+ Meta</button>')+'<div class="g">'
 +card('metas','Rueda de la <em>vida</em>','Toca un área y ponle número',`<svg class="wheel" viewBox="0 0 300 300" role="img" aria-label="Rueda de la vida">${[5,10].map(v=>`<circle cx="150" cy="150" r="${34+v*10.5}" fill="none" stroke="var(--orb)" stroke-dasharray="2 5"/>`).join('')}${seg}<circle cx="150" cy="150" r="32" fill="#fff"/><text x="150" y="162" text-anchor="middle" font-size="34" font-family="Newsreader,serif">${w[ui.area]??5}</text></svg><div class="count"><button class="plus" data-a="rueda" data-n="-1" aria-label="Menos">−</button><b>${ar[1]} hoy</b><button class="plus" data-a="rueda" data-n="1" aria-label="Más">+</button></div><div class="chips" style="justify-content:center">${AREAS.map(a=>`<button class="chip" data-a="area" data-k="${a[0]}" ${pr(ui.area===a[0])}>${a[1]}</button>`).join('')}</div>`)
 +card('lista',`Metas de <em>${ar[1].toLowerCase()}</em>`,'Palomea un paso y mira cómo avanza',gs.filter(g=>g.area===ui.area).map(g=>{const s=g.s||[],n=s.filter(z=>z.done).length;return `<div style="margin-bottom:22px"><div class="sp"><button class="tx" data-a="editar" data-id="${g.id}"><h3>${h(g.t)}</h3></button><b style="color:var(--a)">${s.length?Math.round(n/s.length*100):0}%</b></div>${bar(n/s.length)}${s.map((z,i)=>`<div class="row ${z.done?'done':''}"><button class="ck" data-a="paso" data-id="${g.id}" data-n="${i}" ${pr(z.done)} aria-label="Marcar ${h(z.t)}"></button><span class="tx">${h(z.t)}</span><button class="x" data-a="qpaso" data-id="${g.id}" data-n="${i}" aria-label="Quitar paso">×</button></div>`).join('')}${addf('step','Un paso chiquito',g.id)}</div>`}).join('')||vacio(`Todavía no hay metas de ${ar[1].toLowerCase()}. Una sola basta.`))+'</div>'},

vision(){const vs=A('vis').sort((a,b)=>b.id.localeCompare(a.id));
 return top_('Vision <em>board</em>','Lo que quieres ver todos los días',`<div class="chips">${Store.photos?`<label class="b" style="cursor:pointer;position:relative">+ Foto<input class="fi" type="file" accept="image/*" multiple data-foto="vis"></label>`:''}<button class="b l" data-a="nuevo" data-k="vis">+ Frase</button></div>`)+(vs.length?`<div class="board">${vs.map(v=>`<figure>${v.ph?`<img src="${src(v.ph)}" alt="${h(v.t||'Foto del vision board')}">${v.t?`<figcaption>${h(v.t)}</figcaption>`:''}`:`<blockquote>${h(v.t)}</blockquote>`}<button class="x" data-a="borrar" data-id="${v.id}" aria-label="Quitar">×</button></figure>`).join('')}</div>`:`<div class="scene">${escena(9)}</div>`+vacio('Sube fotos de lo que quieres para 2027. Con tres o más, aparecen arriba en tu página de Hoy.'))},

lista(){const bs=A('bucket').sort((a,b)=>!!a.done-!!b.done||orden(a,b));return top_('Lista de <em>vida</em>',bs.length?`${bs.filter(b=>b.done).length} de ${bs.length} cumplidos`:'Todo eso que un día vas a contar')+'<div class="g">'+card('lista','Antes de que se <em>pase</em>','Grandes, chicos y ridículos',bs.map(b=>row(b,b.t,b.done&&b.u?'Cumplido el '+corta(b.u):'',!!b.done)).join('')+addf('bucket','Algo que siempre has querido hacer'),'w')+'</div>'},

retos(){const rs=A('reto');return top_('Tus <em>retos</em>','Días contados, sin castigo si fallas uno','<button class="b" data-a="nuevo" data-k="reto">+ Reto</button>')+(rs.length?`<div class="g">${rs.map(r=>{const N=Math.min(366,Math.max(1,+r.n||21)),m=r.m||{},n=Object.keys(m).filter(z=>m[z]&&z<N).length;return card('retos',h(r.t),`${n} de ${plural(N,'día','días')}`,bar(n/N)+`<div class="marks">${Array.from({length:N},(_,i)=>`<button data-a="marca" data-id="${r.id}" data-n="${i}" ${pr(m[i])}>${i+1}</button>`).join('')}</div><div class="chips" style="margin-top:12px"><button class="chip" data-a="editar" data-id="${r.id}">Editar</button><button class="chip" data-a="borrar" data-id="${r.id}">Borrar</button></div>`)}).join('')}</div>`:vacio('21 días sin dar descuento. 30 días caminando. Tú pones el reto y los días.'))},

libros(){const bs=A('book'),b=bs.find(z=>z.id===ui.libro)||bs.find(z=>+z.at<+z.pg)||bs[0],y=iso().slice(0,4),fin=bs.filter(z=>+z.pg&&+z.at>=+z.pg);
 return top_('En mi <em>librero</em>',`${plural(fin.length,'terminado','terminados')}, ${bs.length-fin.length} por leer`,'<button class="b" data-a="nuevo" data-k="book">+ Libro</button>')+'<div class="g">'
 +card('libros','El <em>librero</em>','Toca un libro para sacarlo',bs.length?`<div class="shelf">${bs.map((z,i)=>`<button class="bk" data-a="libro" data-id="${z.id}" ${pr(z.id===b.id)} style="height:${146+(z.t.length*13)%44}px;background:oklch(.56 .1 ${[5,165,75,250,325,40,140,290][i%8]})">${h(z.t)}</button>`).join('')}</div>`:vacio('Pon el libro que tienes en el buró, aunque lleves meses en la página 12.'),'w')
 +(b?card('libros',h(b.t),h(b.au||'Mantén presionado para ir más rápido'),`<div class="count"><button class="plus" data-hold="-1" aria-label="Menos páginas">−</button><span class="big" id="pag">${+b.at||0}</span><button class="plus" data-hold="1" aria-label="Más páginas">+</button></div><p style="text-align:center" class="s">de ${plural(+b.pg||0,'página','páginas')}</p>${bar(b.at/b.pg)}<div class="chips"><button class="chip" data-a="editar" data-id="${b.id}">Editar</button><button class="chip" data-a="borrar" data-id="${b.id}">Borrar</button></div>`)
 +card('retos','Mi <em>lectura</em>','',`<div class="nums" style="grid-template-columns:1fr 1fr"><div><b>${bs.reduce((s,z)=>s+(+z.at||0),0).toLocaleString('es-MX')}</b><small>páginas</small></div><div><b>${fin.length}</b><small>terminados</small></div></div>`):'')+'</div>'},

diario(){const d=ui.dd,x=dia(d),q=x.q||PREGUNTAS[(gap('2026-01-01',d)%PREGUNTAS.length+PREGUNTAS.length)%PREGUNTAS.length],hist=A('day').filter(z=>z.d!==d&&(z.r||z.ph)).sort((a,b)=>b.d.localeCompare(a.d));
 return top_('Querido <em>diario</em>',larga(d)+'. '+(f=>f.t+' en '+f.s)(Cielo.fase(Cielo.local(d))),nav('dd','Hoy'))+'<div class="g"><div style="grid-column:span 3;display:grid;gap:16px" class="dcol">'
 +card('hoy','Mi clima <em>adentro</em>','',`<div class="wx">${CLIMAS.map((t,i)=>`<button data-a="dia" data-dd="${d}" data-c="clima" data-n="${i}" ${pr(x.clima===i)}>${clima(i)}${t}</button>`).join('')}</div>`)
 +card('diario','Esta noche <em>te preguntas</em>','',`<h3 style="margin-bottom:12px">${h(q)}</h3><textarea id="di-${d}" data-save="d-${d}|r" data-x="${h(JSON.stringify({k:'day',d,q}))}" aria-label="Tu respuesta" placeholder="Con una línea basta">${h(x.r)}</textarea>`,'','<button class="chip" data-a="otra">Otra</button>')+'</div>'
 +card('vision','La foto del <em>día</em>','',`<div class="pola">${x.ph?`<img src="${src(x.ph)}" alt="Foto del día">`:Store.photos?`<label class="up">Subir una foto<input class="fi" type="file" accept="image/*" data-foto="d-${d}"></label>`:'<div class="up">Sin foto</div>'}${larga(d).split(',')[0]}</div>${x.ph?`<div style="text-align:center"><button class="chip" data-a="qfoto">Quitar foto</button></div>`:''}`)
 +(hist.length?card('notas','Páginas <em>pasadas</em>','',hist.map(z=>`<div class="row"><button class="tx" data-a="verdia" data-d="${z.d}">${h((z.r||'Foto del día').slice(0,140))}<small>${larga(z.d)}${z.r&&z.q?' · '+h(z.q):''}</small></button></div>`).join(''),'w'):'')+'</div>'},

cielo(){const n=Cielo.natal(nat()),d=iso(),t=ui.ct,tabs=[['hoy','Hoy'],['carta','Mi carta'],['dorados','Días dorados'],['vacia','Luna vacía'],['anio','Mi año'],['uni','Universo'],['patron','La Luna y yo']];
 const nm=()=>nav('cm','Este mes'),mt=o=>`<div class="chips" style="margin-bottom:14px">${o.map(g=>`<button class="chip" data-a="cg" data-n="${g}" ${pr(ui.cg===g)}>${Cielo.OBJ[g][0]}</button>`).join('')}</div>`;
 const P={
 hoy(){const f=Cielo.fase(Date.now()),vs=Cielo.vaciasDia(d),px=[...Cielo.vacias(d.slice(0,7)),...Cielo.vacias(plus(d.slice(0,7)+'-28',7).slice(0,7))].find(v=>v.b>Date.now()),hs=Cielo.horas(d,vive()),ah=Date.now(),tr=n?Cielo.transitos(n,d).slice(0,4):[];
  return card('cielo',`${f.t} en <em>${f.s}</em>`,'',`<div class="lun">${luna(f.a,96)}<p>${f.c}</p></div>`+(px?`<p class="soft"><b>${px.a<=ah?'Luna vacía ahora':'Próxima Luna vacía'}</b><br>${px.a<=ah?'Hasta '+(iso(new Date(px.b))===d?'las ':corta(iso(new Date(px.b)))+', ')+HM(px.b):larga(iso(new Date(px.a)))+', '+rango(px)}<br>Termina cosas; lo nuevo, después.</p>`:''))
  +card('hoy','Tu cielo, <em>hoy</em>',n?'El cielo de hoy sobre tu carta':'',n?tr.map(x=>`<div class="row"><div class="tx">${Cielo.lee(x)}<small>${PN[x.b]} en ${x.nom} con tu ${PN[x.k]}</small></div></div>`).join('')||vacio('Cielo tranquilo. Hoy mandas tú.'):pideNatal('Con tu fecha, hora y ciudad leo el cielo de hoy sobre tu propia carta.'))
  +card('semana','Horas <em>planetarias</em>','Para '+h(vive())+'. La tuya de ahora va marcada',`<div class="horas">${hs.filter(x=>x.a>Cielo.local(d)-7*36e5&&x.a<+Cielo.local(d)+11*36e5).map(x=>`<div class="${x.a<=ah&&x.b>ah?'now':''}"><b>${PN[x.p]}</b><small>${HM(x.a)}</small><small>${HORA[x.p]}</small></div>`).join('')}</div><button class="b" data-a="alinea" style="margin-top:14px">Alinear mi día</button>`,'w')},
 carta(){if(!n)return card('cielo','Tu <em>carta natal</em>','',pideNatal('Necesito fecha, hora y ciudad. Quedan guardadas solo en tu planner privado.'),'w');const ks=[...PLAN.map(p=>p[0]),'Nodo','Asc','MC'].filter(k=>n.p[k]!==undefined);
  return card('cielo','Tu <em>carta</em>, viva','Adentro, tu nacimiento. Afuera, los planetas de hoy',rueda(n,d))+card('lista','Dónde está <em>cada uno</em>',n.hora?'Casas por signo entero':'Sin hora no hay ascendente ni casas, y la Luna es aproximada',ks.map(k=>{const c=Cielo.casa(n,n.p[k]);return `<div class="row"><div class="tx">${PN[k]} en <b>${Cielo.signo(n.p[k])}</b><small>${Math.floor(n.p[k]%30)}°${c?` · casa ${c}, ${CASAS[c-1]}`:''}</small></div></div>`}).join('')+'<button class="chip" data-a="natal" style="margin-top:12px">Cambiar mis datos</button>')},
 dorados(){const g=ui.cg==='crecimiento'?'carrera':ui.cg;if(!n)return card('metas','Días <em>dorados</em>','',pideNatal('Elige una meta y te marco los días del mes que están de tu lado, según tu carta.'),'w');const L=Cielo.dorados(n,ui.cm,g),s=L.find(z=>z.s===ui.cd)||L[0],ds=Cielo.diasMes(ui.cm);
  return card('metas',mesNom(ui.cm),'Elige una meta y mira sus mejores días',mt(['carrera','amor','dinero','comienzo'])+`<div class="cal">${['L','M','M','J','V','S','D'].map(z=>`<small>${z}</small>`).join('')}${'<i></i>'.repeat(wd(ds[0]))}${ds.map(z=>{const o=L.some(q=>q.s===z);return o?`<button data-a="cdia" data-d="${z}" class="oro" ${pr(s?.s===z)} aria-label="${larga(z)}, día dorado">${+z.slice(8)}</button>`:`<span class="${z===d?'now':''}">${+z.slice(8)}</span>`}).join('')}</div><div style="margin-top:14px">${nm()}</div>`)
  +card('hoy',s?larga(s.s):'Mes <em>parejo</em>',s?Cielo.OBJ[g][0]:'',s?`<p class="lab">Por qué</p>${s.por.slice(0,3).map(z=>`<div class="row"><span class="tx">${z}</span></div>`).join('')}${Cielo.vaciasDia(s.s).map(v=>`<p class="soft">Ojo con la Luna vacía: ${rango(v)}. Firma o lanza fuera de ese rato.</p>`).join('')}<p class="lab">Úsalo</p>${addf('task','¿Qué vas a hacer ese día?',s.s)}`:vacio('No hay un día que sobresalga para esta meta. Prueba otra o cambia de mes.'))},
 vacia(){const vs=Cielo.vacias(ui.cm);return card('cielo','Lunas vacías de <em>'+mesNom(ui.cm)+'</em>','Termina, ordena y descansa. Firma, lanza y manda propuestas fuera de estos ratos',nm()+vs.map(v=>`<div class="row ${v.b<Date.now()?'pas':''}"><div class="tx">${larga(iso(new Date(v.a)))}<small>${rango(v)}</small></div><small>entra a ${v.s}</small></div>`).join(''),'f')+card('hoy','Lunas del <em>mes</em>','',Cielo.lunas(ui.cm).map(l=>`<div class="row">${luna(l.n==='Luna llena'?180:.01,40)}<div class="tx">${l.n} en ${l.s}<small>${corta(iso(new Date(l.t)))}, ${HM(l.t)}</small></div></div>`).join(''),'t')},
 anio(){const y=Math.max(2027,+d.slice(0,4)),a=Cielo.anio(y),g=ui.cg==='comienzo'?'carrera':ui.cg;return card('metas',`Tu <em>${y}</em>, en cuatro líneas`,'Toca una para verla. La franja es Mercurio retrógrado',n?mt(['carrera','amor','dinero','crecimiento'])+curvas(n,y,g)+(z=>{const pm=Array.from({length:12},(_,m)=>{const i=gap(y+'-01-01',`${y}-${p2(m+1)}-01`),k=Cielo.diasMes(`${y}-${p2(m+1)}`).length;return[z.slice(i,i+k).reduce((s,v)=>s+v,0)/k,m]}).sort((a,b)=>b[0]-a[0]),N=m=>fmt(`${y}-${p2(m+1)}-01`,{month:'long'});return `<p class="soft"><b>${Cielo.OBJ[g][0]}:</b> tus meses fuertes son ${N(pm[0][1])} y ${N(pm[1][1])}. El más lento, ${N(pm[11][1])}: planéalo ligero.</p>`})(Cielo.curva(n,y,g)):pideNatal('Tus curvas de carrera, amor, dinero y crecimiento salen de tu propia carta.'),'w')
  +card('cielo','Eclipses del <em>año</em>','No lances en estos días; observa qué se mueve',a.ev.map(e=>`<div class="row"><div class="tx">${e.n} en ${e.s}<small>${larga(iso(new Date(e.t)))}</small></div></div>`).join(''))
  +card('retos','Planetas <em>retrógrados</em>','Revisar, reparar, retomar',a.ret.map(r=>`<div class="row"><div class="tx">${PN[r.b]}<small>${corta(iso(new Date(r.a)))} al ${corta(iso(new Date(r.b2)))} · ${{Mercury:'relee contratos y confirma citas',Venus:'no cambies precios ni de look',Mars:'dosifica energía y pleitos'}[r.b]}</small></div></div>`).join(''))},
 uni(){const b=nat()?.bd;return `<section class="c w uni"><canvas id="uni" aria-label="Sistema solar en 3D"></canvas><div class="up2"><h2>${larga(ui.un)}, ${ui.un.slice(0,4)}</h2><p id="uni-t">${uniTxt()}</p><input type="range" id="uni-r" min="0" max="364" value="${Math.max(0,Math.min(364,gap('2027-01-01',ui.un)))}" aria-label="Viaja por 2027"><div class="chips"><button class="chip" data-a="un" data-d="${d}" ${pr(ui.un===d)}>Hoy</button>${b?`<button class="chip" data-a="un" data-d="${b}" ${pr(ui.un===b)}>El día que nací</button>`:''}<button class="chip" data-a="un" data-d="2027-01-01" ${pr(ui.un==='2027-01-01')}>Empieza 2027</button></div></div></section>`},
 patron(){return card('cielo','La Luna <em>y yo</em>','Cómo te sientes en cada fase, con lo que registras en Hoy',patron(),'w')}};
 return top_('Mi <em>cielo</em>','Una brújula para planear. La decisión es tuya')+`<div class="chips tabs2">${tabs.map(([k,z])=>`<button class="chip" data-a="ct" data-n="${k}" ${pr(t===k)}>${z}</button>`).join('')}</div><div class="g">${P[t]()}</div>`},

numeros(){const o=nat(),y=Math.max(2027,+iso().slice(0,4)),d=iso();if(!o)return top_('Mis <em>números</em>','Tu coordenada de nacimiento')+'<div class="g">'+card('numeros','Empieza por <em>tu fecha</em>','',pideNatal('Con tu fecha salen tu sendero de vida, tu coordenada y tu año personal. Con tu nombre completo, también los números de tu nombre.'),'w')+'</div>';
 const c=Numeros.carta(o),a=Numeros.anio(o,y),q=N=>`<div class="tx"><b>${NUM[N][0]}</b><small>${[NUM[N][1],NUM[N][2],NUM[N][3]].filter(Boolean).join(' · ')}</small></div>`,num=(t,N,s)=>`<div class="row nu"><span class="nb">${N}</span><div class="tx">${t}<small>${NUM[N][0]}${s?'. '+s:''}</small></div></div>`,dp=Numeros.dia(o,d),mp=Numeros.mes(o,d);
 return top_('Mis <em>números</em>','Tu coordenada de nacimiento','<button class="chip" data-a="natal">Mis datos</button>')+'<div class="g">'
 +card('numeros','Sendero de <em>vida</em>',c.pasos.length>1?`Tu fecha suma ${c.pasos.join(', y eso da ')}`:'',`<div class="lun"><span class="nb xl">${c.sendero}</span>${q(c.sendero)}</div><p>${NUM[c.sendero][4]}</p><p class="soft">${NUM[c.sendero][5]}${c.karma?` Tu suma pasa por el ${c.karma}, número kármico: ${KARMA[c.karma]}.`:''}</p>`)
 +card('hoy','Hoy, día <em>personal '+dp+'</em>',`Mes personal ${mp}`,`<div class="lun"><span class="nb xl">${dp}</span><p>${NUM[dp][7]}</p></div><p class="lab">Los que siguen</p>${[1,2,3,4].map(i=>{const s=plus(d,i),N=Numeros.dia(o,s);return num(fmt(s,{weekday:'long',day:'numeric'}),N)}).join('')}`)
 +card('metas',`Tu <em>${y}</em> es año ${a}`,'Dónde vas en tu ciclo de nueve',`<div class="ciclo">${[1,2,3,4,5,6,7,8,9].map(i=>`<span class="${i===a?'on':''}">${i}<small>${y-a+i}</small></span>`).join('')}</div><p>${NUM[a][6]}</p><p class="lab">Mes a mes</p><div class="meses">${Array.from({length:12},(_,i)=>{const s=`${y}-${p2(i+1)}-01`,N=Numeros.mes(o,s);return `<div class="${s.slice(0,7)===d.slice(0,7)?'now':''}"><small>${fmt(s,{month:'short'})}</small><b>${N}</b><small>${NUM[N][0].split(',')[0]}</small></div>`}).join('')}</div>`,'w')
 +card('hijas','Tu <em>coordenada</em>','Día, mes y año de tu llegada',num(`Día ${c.dd}, la línea de tu padre`,c.d,NUM[c.d][4])+num(`Mes ${c.mm}, la línea de tu madre`,c.m,NUM[c.m][4])+num(`Año ${c.yy}`,c.y)+`<details><summary>Heridas de infancia, con cuidado</summary><p class="s" style="margin:8px 0">Cada herida es también tu potencial. Tómalo como pregunta, no como sentencia.</p><p><b>Con papá:</b> ${NUM[c.d][5]}</p><p style="margin-top:8px"><b>Con mamá:</b> ${NUM[c.m][5]}</p></details>`)
 +card('gente','Tu <em>nombre</em>','Tabla pitagórica',c.nom!==undefined||c.expresion?num('Alma, lo que quieres por dentro',c.alma)+num('Imagen, lo que ven de ti',c.imagen)+num('Expresión, tu talento',c.expresion):`<p class="empty">Agrega tu nombre completo, como está en tu acta.</p><button class="b l" data-a="natal">Poner mi nombre</button>`)+'</div>'},

ajustes(){const c=cfg();return top_('Hazlo <em>tuyo</em>',Store.note||'Se guarda en tu cuenta y se ve igual en tu celular y tu laptop')+'<div class="g">'
 +card('ajustes','<em>Color</em>','Todo el planner cambia al tocarlo',`<div class="orbs">${TEMAS.map(([t,hu,cr],i)=>`<button data-a="tema" data-n="${i}" ${pr(c.tema===i)}><i style="background:radial-gradient(circle at 34% 26%,#fff,oklch(.75 ${.13*cr} ${hu}) 52%,oklch(.66 ${.14*cr} ${hu}))"></i>${t}</button>`).join('')}</div>`)
 +card('casa','En tu <em>escritorio</em>','',escritorio())
 +card('hijas','<em>Preferencias</em>','',`<div class="row"><span class="tx">Cómo te saludo<small>${h(c.nombre)}</small></span><button class="chip" data-a="pref">Cambiar</button></div><div class="row"><span class="tx">Meta de ventas del mes<small>${c.meta?pesos(c.meta):'Sin definir'}</small></span><button class="chip" data-a="pref">Cambiar</button></div><div class="row"><span class="tx">Hoja de prospectos<small>${c.hoja?'Conectada, solo lectura':'Sin conectar'}</small></span><button class="chip" data-a="pref">Cambiar</button></div><div class="row"><span class="tx">Meta de sueño<small>${horas(+c.sueno)}</small></span><button class="chip" data-a="pref">Cambiar</button></div><div class="row"><span class="tx">Quién pasa por ellas<small>${h(c.recogen.join(', '))}</small></span><button class="chip" data-a="pref">Cambiar</button></div><div class="row"><span class="tx">Página de hijas<small>Apagada no aparece en ningún lado</small></span><button class="sw" data-a="sw" data-c="hijas" ${pr(c.hijas)} aria-label="Página de hijas"></button></div>`)+'</div>'}
};
// ---------- escritorio: app instalada, y cortina en el navegador ----------
let desk=null,inst='',per={},atajo=false;const TECLA='Alt+Shift+H';
const escritorio=()=>desk?.window?`<p>Ya es una app en tu computadora. Hazla widget y queda como ventanita flotante con tu día. Ocultar la quita de la pantalla.</p>${atajo?`<p class="soft">Atajo: Alt (Option en Mac) + Shift + H la esconde y la regresa, estés en el programa que estés.</p>`:'<p class="soft">Activa el atajo para esconderla y regresarla desde cualquier programa.</p>'}<div class="chips"><button class="b" data-a="widget">Hacerlo widget</button><button class="b l" data-a="ocultar">Ocultar ahora</button>${atajo?'':'<button class="b l" data-a="atajo">Activar atajo</button>'}</div>`
 :(inst==='available'?'<p>Instálalo como app, con su propia ventana e ícono. Ya instalado lo puedes hacer widget flotante.</p><button class="b" data-a="instala">Instalar en mi escritorio</button>':inst==='installed'?'<p>Ya está instalado en esta computadora.</p><button class="b" data-a="instala">Abrir la app</button>':'<p>Para tenerlo como app, abre este planner desde Claude para escritorio y elige instalarlo como app.</p>')+'<p class="soft">Aquí, Ocultar pone una pantalla neutra encima. Alt (Option en Mac) + Shift + H hace lo mismo.</p><button class="b l" data-a="ocultar">Ocultar ahora</button>';
// widget: la misma app en una ventana chica sin marco. Cambiar de opciones recarga la página, por eso el modo se recuerda en este equipo
let flota=false;const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem('mi2027-'+k);v===null?localStorage.removeItem('mi2027-'+k):localStorage.setItem('mi2027-'+k,v)}catch{return null}};
const encima=()=>mem('encima')!=='no',acomoda=()=>desk.window.place({anchor:'top_right',margin:20,width:340,height:600}).catch(()=>{});
const ventana=async()=>{const o=await desk.window.setOptions(mem('widget')?{frame:false,dragHeight:0,alwaysOnTop:encima(),width:340,height:600,minWidth:300,minHeight:300}:{width:1200,height:820});if(o.applied==='next_open')toast('Cierra la app y vuelve a abrirla para ver el cambio');return o};
const modo=async()=>{let a={};try{a=(await desk.window.getOptions()).applied||{}}catch{}flota=a.frame===false;
 if(flota||mem('widget')){mem('widget','1');ui.v='widget';if(flota&&mem('nuevo')){mem('nuevo',null);acomoda()}pinta()}};
let tapado=false;const cortina=on=>{const c=$('#cubre');tapado=on;document.documentElement.classList.toggle('tapa',on);try{sessionStorage.cubre=on?'1':''}catch{}if(on&&!c.open)c.showModal();if(!on&&c.open)c.close()};
const esconde=()=>desk?.window?(document.visibilityState==='hidden'?desk.window.show():desk.window.hide()).catch(()=>cortina(true)):cortina(!$('#cubre').open);
const icono=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fbd3dc';x.beginPath();x.roundRect(8,8,240,240,56);x.fill();x.fillStyle='#a93358';x.beginPath();x.arc(128,128,74,0,7);x.fill();x.fillStyle='#fbd3dc';x.beginPath();x.arc(158,108,62,0,7);x.fill();return c.toDataURL('image/png')};
const conecta=async()=>{try{per=await desk.permissions.state()}catch{return}
 if(per.shortcuts==='granted'&&!atajo)atajo=await desk.globalShortcut.register(TECLA,esconde).catch(()=>false);
 if(per['menu-bar']==='granted')desk.tray.set({icon:icono(),iconIsTemplate:false,toolTip:'Mostrar u ocultar',click:esconde}).catch(()=>{})};
(async()=>{try{desk=await globalThis.claude?.use?.('desktop')||null}catch{}if(!desk)return;
 if(desk.window){desk.app.dock.setIcon(icono()).catch(()=>{});await conecta();await modo();setInterval(()=>ui.v==='widget'&&llega(),9e5)}else inst=await desk.install?.state().catch(()=>'')||'';
 if(ui.v==='ajustes'&&!$('#dlg').open)pinta()})();
try{if(sessionStorage.cubre)cortina(true)}catch{}
$('#cubre').addEventListener('cancel',e=>e.preventDefault());$('#cubre').addEventListener('close',()=>{if(tapado)$('#cubre').showModal()});
addEventListener('keydown',e=>{if(e.altKey&&e.shiftKey&&e.code==='KeyH'&&!atajo){e.preventDefault();esconde()}});
const HORA={Sun:'mostrarte',Moon:'los tuyos',Mercury:'escribir, llamar',Venus:'gusto, trato',Mars:'moverte',Jupiter:'vender, cobrar',Saturn:'orden, pagos'};
const cieloHoy=(d,o)=>{const f=Cielo.fase(Date.now()),n=Cielo.natal(o),t=n&&Cielo.transitos(n,d)[0],v=Cielo.vaciasDia(d),N=o&&Numeros.dia(o,d);
 return card('cielo',`${f.t} en <em>${f.s}</em>`,v.length?'Luna vacía: '+v.map(rango).join(' y '):'Sin Luna vacía hoy',`<div class="lun">${luna(f.a,76)}<div><p>${t?Cielo.lee(t):f.c}</p>${N?`<p style="margin-top:6px"><b>Día personal ${N}.</b> ${NUM[N][7]}</p>`:''}</div></div><div class="chips" style="margin-top:14px"><button class="chip" data-a="ir" data-v="cielo">Ver mi cielo</button>${o?'<button class="chip" data-a="ir" data-v="numeros">Mis números</button>':'<button class="chip" data-a="natal">Poner mis datos de nacimiento</button>'}</div>`,'w')};
const racha=id=>{let n=0,d=iso();if(!dia(d).hab?.[id])d=plus(d,-1);while(dia(d).hab?.[id]){n++;d=plus(d,-1)}return n?plural(n,'día seguido','días seguidos'):'Empieza hoy'};

// ---------- formularios: agregar y editar ----------
const F={
natal:['Tu nacimiento',[['bd','Fecha de nacimiento','date'],['bh','Hora, la de tu acta','time'],['lugar','Ciudad donde naciste, o la más cercana','sel',()=>CIUDADES.map(c=>[c[0],c[0]])],['vive','Ciudad donde vives','sel',()=>CIUDADES.map(c=>[c[0],c[0]])],['nom','Nombre completo, como en tu acta']]],
task:['Pendiente',[['t','Qué hay que hacer'],['d','Día','date'],['h','Hora','time'],['p','Proyecto','sel',()=>[['','Ninguno'],...proy().map(p=>[p.id,p.t])]]]],
hab:['Hábito',[['t','Hábito']]],proj:['Proyecto',[['t','Nombre'],['e','Va en','sel',()=>[[0,'Por empezar'],[1,'En marcha'],[2,'Terminado']]]]],
rec:['Receta',[['t','Nombre'],['min','Minutos','number'],['ing','Ingredientes, separados por comas','area']]],shop:['Súper',[['t','Qué falta']]],
kid:['Hija',[['t','Nombre']]],act:['Actividad',[['t','Actividad'],['kid','De quién','sel',()=>ninas().map(k=>[k.id,k.t])],['wd','Día','sel',()=>DIAS.map((t,i)=>[i,t])],['h','Hora','time'],['bag','Qué lleva en la mochila']]],
care:['Pendiente de casa',[['t','Qué'],['n','Cada cuántos días','number'],['u','Última vez','date']]],
mov:['Movimiento',[['t','Concepto'],['n','Cantidad en pesos','number'],['tipo','Tipo','sel',()=>[['gasto','Gasto'],['ingreso','Ingreso']]],['cat','Categoría del gasto','sel',()=>CATS],['d','Fecha','date']]],
bud:['Tope mensual',[['n','Cantidad en pesos','number']]],
trip:['Viaje',[['t','Destino'],['de','Sales de'],['d','Fecha','date'],['h','Hora de salida','time'],['no','Noches','number'],['n','Presupuesto en pesos','number']]],
cost:['Gasto del viaje',[['t','Concepto'],['n','Cantidad en pesos','number']]],pack:['Maleta',[['t','Qué llevas']]],
per:['Persona',[['t','Nombre'],['rel','Quién es para ti'],['bd','Cumpleaños','date'],['nota','Algo que quieres recordar']]],
goal:['Meta',[['t','Meta'],['area','Área','sel',()=>AREAS]]],vis:['Frase',[['t','Tu frase','area']]],bucket:['Lista de vida',[['t','Qué quieres vivir']]],
reto:['Reto',[['t','Reto'],['n','Cuántos días','number']]],book:['Libro',[['t','Título'],['au','Autor'],['pg','Páginas','number'],['at','Voy en la página','number']]],
pro:['Prospecto',[['emp','Empresa'],['con','Contacto'],['tel','WhatsApp con lada'],['mail','Correo'],['e','Etapa','sel',()=>ETAPAS.map(e=>[e,e])],['n','Valor en pesos','number'],['nx','Próximo contacto','date'],['paso','Qué sigue'],['quien','Quién lo lleva','sel',()=>[['Thalía','Thalía'],['Rosalía','Rosalía']]],['nota','Notas','area']]],
pref:['Tus preferencias',[['nombre','Cómo te saludo'],['meta','Meta de ventas del mes en pesos','number'],['hoja','Link de tu hoja de prospectos'],['sueno','Meta de sueño en horas','number'],['recogen','Quién pasa por tus hijas, separado por comas']]]};
const OPC=new Set('d h p bag u de no rel bd nota au at min ing con tel mail nx paso meta hoja bh nom'.split(' '));
let form=null;
const abre=(k,id,v={})=>{const[t,fs]=F[k];form={k,id,v};
 $('#dlg').innerHTML=`<form method="dialog" id="fd"><h2>${t}</h2>${fs.map(([n,l,ty='text',op])=>{const val=v[n]??'',req=OPC.has(n)||(k==='trip'&&n==='n')||(k==='bud')||(k==='pro'&&n==='n')?'':'required';return `<label>${l}${ty==='sel'?`<select id="f-${n}" name="${n}">${op().map(([a,b])=>`<option value="${h(a)}" ${String(a)===String(val)?'selected':''}>${h(b)}</option>`).join('')}</select>`:ty==='area'?`<textarea id="f-${n}" name="${n}" ${req} maxlength="600">${h(val)}</textarea>`:`<input id="f-${n}" name="${n}" type="${ty}" ${ty==='number'?`inputmode="decimal" step="any" min="${n==='sueno'?4:0}" ${n==='sueno'?'max="10"':k==='reto'?'max="366"':''}`:'maxlength="200"'} value="${h(val)}" ${req} autocomplete="off">`}</label>`}).join('')}<div class="acts"><button class="b">Guardar</button>${id&&!['pref','bud'].includes(k)&&!(k==='pro'&&v.hoja)?'<button type="button" class="b l" data-a="borrar" data-id="'+h(id)+'">Borrar</button>':''}<button type="button" class="b l" data-a="cerrar">Cancelar</button></div></form>`;
 if(!$('#dlg').open)$('#dlg').showModal()};
$('#dlg').addEventListener('submit',e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target)),{k,id,v}=form;for(const x in o)o[x]=o[x].trim();
 const falta=[...e.target.querySelectorAll('[required]')].find(i=>!i.value.trim());if(falta)return falta.focus();
 let ok;if(k==='mov'&&!o.d)o.d=iso();
 if(k==='pref'){const r=o.recogen.split(',').map(x=>x.trim()).filter(Boolean);const hj=(o.hoja.match(/\/d\/([\w-]{20,})/)||[])[1]||o.hoja;if(hj!==cfg().hoja)crm.t=0;ok=Store.put('cfg',{k:'cfg',meta:+o.meta||0,hoja:hj,nombre:o.nombre,sueno:+o.sueno,recogen:r.length?r:['Yo']})}
 else if(k==='pro'){o.n=+o.n||0;if(o.e==='Cerrado ganado'&&v.e!==o.e)o.cd=iso();const s=v.hoja,d={};for(const x in o)if(!s||String(o[x])!==String(v[x]??'')||x==='cd')d[x]=o[x];ok=s?setPro(v,d):Store.put(id||uid(),{...o,k})}
 else ok=Store.put(id||uid(),{...(id?{}:v),...o,k});
 if(ok){if(k==='natal')ui.cd='';if(k==='mov')ui.mes=(o.d||iso()).slice(0,7);if(k==='goal')ui.area=o.area;$('#dlg').close();pinta()}});
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg')&&!$('#fd'))$('#dlg').close()});

// ---------- pintar ----------
const tema=()=>{const[,hu,c]=TEMAS[cfg().tema]||TEMAS[0],r=document.documentElement.style;r.setProperty('--h',hu);r.setProperty('--c',c)};
const items=()=>MENU.map(([g,l])=>[g,l.filter(([k])=>k!=='hijas'||hijasOn())]);
const menu=()=>items().map(([g,l])=>(g?`<p class="grp">${g}</p>`:'')+l.map(([k,t])=>`<button class="go" data-a="ir" data-v="${k}" ${ui.v===k?'aria-current="page"':''}>${ic(k)}${t}</button>`).join('')).join('');
const pinta=()=>{guardaYa();document.body.classList.toggle('wg',ui.v==='widget');tema();if(ui.v==='hijas'&&!hijasOn())ui.v='hoy';
 const f=document.activeElement,fid=f&&f.id,sel=f&&f.selectionStart,sc=document.querySelector('.recs')?.scrollLeft,sh=$('.shelf')?.scrollLeft;
 $('#side').innerHTML=`<div><div class="logo">Mi <i>2027</i></div><button class="b" data-a="rapido">+ Agregar rápido</button>${desk?.window?'<button class="b l" data-a="widget">Hacerlo widget</button>':''}<button class="b l" data-a="ocultar">Ocultar</button>${menu()}</div>`;
 const tb=(k,t)=>`<button data-a="ir" data-v="${k}" ${ui.v===k?'aria-current="page"':''}>${ic(k)}${t}</button>`;
 $('#tabs').innerHTML=tb('hoy','Hoy')+tb('semana','Semana')+`<button class="qa" data-a="rapido" aria-label="Agregar rápido">${ic('mas')}</button>`+tb('clientes','Clientes')+`<button data-a="menu" ${['hoy','semana','clientes'].includes(ui.v)?'':'aria-current="page"'}>${ic('menu')}Todo</button>`;
 $('#v').innerHTML=(Store.note&&(ui.v==='hoy'||!Store.ready)?`<p class="soft" style="margin:0 0 16px">${h(Store.note)}</p>`:'')+(Store.ready||A('cfg').length||A('day').length?V[ui.v]():'<p class="load">Abriendo tu planner…</p>');
 universo();
 for(const k in drafts){const i=document.getElementById(k);if(i)i.value=drafts[k]}
 if(sc&&$('.recs'))$('.recs').scrollLeft=sc;if(sh&&$('.shelf'))$('.shelf').scrollLeft=sh;
 if(fid&&!$('#dlg').open){const n=document.getElementById(fid);if(n&&n!==document.activeElement){n.focus({preventScroll:true});try{n.setSelectionRange(sel,sel)}catch{}}}
};
const ir=v=>{guardaYa();ui.v=V[v]?v:'hoy';ui.rec=null;if($('#dlg').open)$('#dlg').close();if(location.hash!=='#'+ui.v)location.hash=ui.v;pinta();scrollTo(0,0)};
// Cambios que llegan de otro dispositivo: no interrumpen lo que estás escribiendo o arrastrando
let espera=false,arr=null;
const ocupada=()=>arr||document.activeElement?.matches?.('#v input:not([type=file]),#v textarea');
const llega=()=>{setTimeout(leeHoja);if(ocupada())espera=true;else pinta()};
addEventListener('focusout',()=>setTimeout(()=>{if(espera&&!ocupada()){espera=false;pinta()}},50));

// Textos largos: se guardan solos mientras escribes
const cola=new Map();let ct;
const guardaYa=()=>{clearTimeout(ct);for(const[k,[v,x]]of[...cola]){cola.delete(k);const[id,c]=k.split('|');if(x||G(id))if(!Store.put(id,{...x,[c]:v,...(c==='b'?{u:Date.now()}:{})}))cola.set(k,[v,x])}};
addEventListener('input',e=>{const t=e.target;if(t.dataset.save){cola.set(t.dataset.save,[t.value,t.dataset.x?JSON.parse(t.dataset.x):null]);clearTimeout(ct);ct=setTimeout(guardaYa,700)}else if(t.closest('.add'))drafts[t.id]=t.value;else if(t.id==='cli-q'){ui.q=t.value;pinta()}});
addEventListener('input',e=>{if(e.target.id!=='uni-r')return;ui.un=plus('2027-01-01',+e.target.value);$('.up2 h2').textContent=larga(ui.un)+', 2027';$('#uni-t').textContent=uniTxt();universo()});addEventListener('resize',universo);
addEventListener('change',e=>{if(e.target.id==='uni-r')pinta();if(e.target.id==='cli-f'){ui.cf=e.target.value;ui.q='';pinta()}});
addEventListener('pagehide',guardaYa);document.addEventListener('visibilitychange',()=>document.hidden&&guardaYa());

// ---------- acciones ----------
addEventListener('submit',e=>{const f=e.target;if(!f.matches('.add'))return;e.preventDefault();const i=f.elements.t,t=i.value.trim(),d=f.dataset.d;if(!t)return i.focus();
 let ok;switch(f.dataset.f){
 case'task':ok=Store.put(uid(),{k:'task',t,d});break;
 case'ptask':ok=Store.put(uid(),{k:'task',t,d:'',p:d});break;
 case'pack':ok=Store.put(uid(),{k:'pack',t,trip:d});break;
 case'step':ok=Store.put(d,{s:[...(G(d).s||[]),{t}]});break;
 default:ok=Store.put(uid(),{k:f.dataset.f,t})}
 if(ok){delete drafts[i.id];i.value='';pinta()}});
const tog=(id,c,k)=>{const o={...(G(id)?.[c]||{})};o[k]?delete o[k]:o[k]=1;return o};
const ACC={
ir:b=>ir(b.dataset.v),
menu(){$('#dlg').innerHTML=`<h2>Mi <em>2027</em></h2><div class="menu">${menu()}</div><div class="acts"><button class="b l" data-a="cerrar">Cerrar</button></div>`;$('#dlg').showModal()},
rapido(){$('#dlg').innerHTML=`<h2>Agregar <em>rápido</em></h2><div class="menu">${[['task','semana','Pendiente',{d:iso()}],['mov','dinero','Gasto o ingreso',{d:iso()}],['shop','comidas','Para el súper'],['nota','notas','Nota'],['per','gente','Persona'],['bucket','lista','Lista de vida'],['goal','metas','Meta',{area:ui.area}],['trip','viajes','Viaje']].map(([k,i,t,d])=>`<button class="go" data-a="${k==='nota'?'nota':'nuevo'}" data-k="${k}" data-d="${d?h(JSON.stringify(d)):''}">${ic(i)}${t}</button>`).join('')}</div><div class="acts"><button class="b l" data-a="cerrar">Cerrar</button></div>`;$('#dlg').showModal()},
hoja:()=>leeHoja(true),
async widget(){if(!desk?.window)return ir('widget');
 try{let p=await desk.permissions.request(['overlay','shortcuts','menu-bar']);if(p.overlay==='denied'){await desk.permissions.manage();p=await desk.permissions.state()}if(p.overlay!=='granted')return toast('Falta el permiso de ventana flotante');
  mem('widget','1');mem('nuevo','1');const o=await ventana();if(!o.reloading){await conecta();await modo()}}catch{mem('widget',null);mem('nuevo',null);toast('No se pudo hacer flotante. Cierra la app, ábrela e intenta otra vez')}},
async completo(){if(!desk?.window)return ir('hoy');mem('widget',null);ir('hoy');try{const o=await ventana();if(!o.reloading)await modo()}catch{toast('Cierra la app y ábrela para verla completa')}},
async encima(){mem('encima',encima()?'no':null);mem('nuevo','1');try{await ventana()}catch{toast('No se pudo cambiar')}pinta()},
ocultar(){esconde()},destapa(){cortina(false)},
async instala(){try{const o=await desk.install[inst==='installed'&&desk.install.open?'open':'request']();if(o==='installed'){inst=o;toast('Listo. Búscalo entre tus aplicaciones')}else if(o==='failed'||o==='unavailable')toast('No se pudo. Intenta desde el menú del planner en Claude')}catch{toast('No se pudo. Intenta desde el menú del planner en Claude')}pinta()},
async atajo(){try{const p=await desk.permissions.request(['shortcuts','menu-bar']);if(p.shortcuts==='denied')await desk.permissions.manage()}catch{}await conecta();pinta();toast(atajo?'Atajo activado':'No quedó el atajo. Usa el botón Ocultar')},
natal(){abre('natal','natal',{lugar:'Ciudad de México',vive:'Ciudad de México',...G('natal')})},
ct(b){ui.ct=b.dataset.n;pinta()},cg(b){ui.cg=b.dataset.n;ui.cd='';pinta()},cdia(b){ui.cd=b.dataset.d;pinta()},un(b){ui.un=b.dataset.d;pinta()},
vaso(b){setDia(iso(),{agua:Math.max(0,(dia(iso()).agua||0)+ +b.dataset.n)});pinta()},
alinea(){let d=iso(),ts=tareas(d).filter(t=>!t.done);if(!ts.some(t=>!t.h))return toast('Agrega pendientes de hoy sin hora y te los acomodo');
 plan=Cielo.alinea(ts,d,vive(),Date.now()).filter(x=>x.h);if(!plan.length)return toast('Ya no quedan ratos libres hoy. Mañana los acomodamos');
 $('#dlg').innerHTML=`<h2>Tu día, <em>alineado</em></h2>${plan.map(x=>`<div class="row"><div class="tx">${h(x.t)}<small>${HM(x.q)} · hora de ${PN[x.p]}${x.vac?' · con Luna vacía, solo para terminar o revisar':''}</small></div></div>`).join('')}<div class="acts"><button class="b" data-a="aplica">Guardar estas horas</button><button class="b l" data-a="cerrar">Ahora no</button></div>`;$('#dlg').showModal()},
aplica(){const p=plan;p.forEach(x=>Store.put(x.id,{h:x.h}));$('#dlg').close();pinta();toast('Listo, cada cosa con su hora',()=>{p.forEach(x=>G(x.id)&&Store.put(x.id,{h:''}));pinta()})},
cq(b){ui.cq=b.dataset.n;ui.q='';pinta()},
edpro(b){const p=pros().find(z=>z.id===b.dataset.id);if(p)abre('pro',p.id,p)},
escribi(b){const p=pros().find(z=>z.id===b.dataset.id),ant=G(p.id),nx=plus(iso(),5);if(!setPro(p,{u:iso(),nx,...(p.e==='Prospecto nuevo'?{e:'Contactado'}:{})}))return;if($('#dlg').open)$('#dlg').close();pinta();toast('Te lo recuerdo el '+corta(nx),()=>{ant?Store.put(p.id,{...Object.fromEntries(Object.keys(G(p.id)).map(k=>[k,undefined])),...ant}):Store.del(p.id);pinta()})},
msj(b){const p=pros().find(z=>z.id===b.dataset.id);texto(h(p.emp),Clientes.mensaje(p,iso()),p)},
msjros(){const l=pros().filter(p=>p.quien==='Rosalía'&&toca(p)).sort(rank);texto('Lista para <em>Rosalía</em>','Ros, estos son los que toca retomar, en orden de prioridad:\n\n'+l.map((p,i)=>`${i+1}. ${p.emp}${p.con?' ('+p.con+')':''}${p.paso?': '+p.paso:''}`).join('\n')+'\n\n¿Me vas diciendo cómo te va con cada uno?')},
async copiar(){const t=$('#msj-t');try{await navigator.clipboard.writeText(t.value);toast('Copiado')}catch{t.select();toast('Selecciona el texto y cópialo')}},
cerrar:()=>$('#dlg').close(),
nuevo:b=>abre(b.dataset.k,null,b.dataset.d?JSON.parse(b.dataset.d):{}),
editar(b){const o=G(b.dataset.id);if(o)abre(o.k,b.dataset.id,o)},
borrar(b){const id=b.dataset.id;cola.forEach((_,k)=>k.startsWith(id+'|')&&cola.delete(k));const o=Store.del(id);if($('#dlg').open)$('#dlg').close();pinta();if(o)toast('Borrado',()=>{Store.put(id,o);pinta()})},
ok(b){const id=b.dataset.id,o=G(id);if(!o)return;if(o.k==='care'){const y=o.u===iso();Store.put(id,y?{u:o.prev||null,prev:null}:{u:iso(),prev:o.u||null})}else Store.put(id,{done:!o.done,...(o.k==='bucket'?{u:iso()}:{})});pinta()},
dia(b){const d=b.dataset.dd||iso(),c=b.dataset.c,n=+b.dataset.n;ui.todo=false;setDia(d,{[c]:dia(d)[c]===n?undefined:n});pinta()},
todo(){ui.todo=true;pinta()},
traer(){A('task').filter(t=>t.d&&t.d<iso()&&!t.done).forEach(t=>Store.put(t.id,{d:iso()}));pinta()},
habito(b){setDia(iso(),{hab:tog('d-'+iso(),'hab',b.dataset.id)});pinta()},
basico(b){const{k,t,n}=b.dataset;Store.put(uid(),{k,t,...(n?{n:+n,u:iso()}:{})});pinta()},
vela(){const v=ui.vela;if(v.end){v.left=Math.max(0,Math.ceil((v.end-Date.now())/1000));v.end=0}else{if(!v.left)v.left=1500;v.end=Date.now()+v.left*1000}pinta()},
velanueva(){ui.vela={left:1500,end:0};pinta()},
mover(b){const{k}=b.dataset,n=+b.dataset.n;guardaYa();if(k==='mes'){const d=D(ui.mes+'-01');d.setMonth(d.getMonth()+n);ui.mes=(n?iso(d):iso()).slice(0,7)}else if(k==='cm'){const d=D(ui.cm+'-01');d.setMonth(d.getMonth()+n);ui.cm=(n?iso(d):iso()).slice(0,7);ui.cd=''}else if(k==='sem')ui.sem=n?plus(ui.sem,7*n):lunes(iso());else ui.dd=n?plus(ui.dd,n):iso();pinta()},
nota(){if($('#dlg').open)$('#dlg').close();const id=uid();if(!Store.put(id,{k:'note',b:'',u:Date.now()}))return;ui.nota=id;ir('notas');$('#nt-'+id)?.focus()},
vernota(b){guardaYa();ui.nota=b.dataset.id;pinta();$('.nt')?.scrollIntoView({block:'nearest'})},
rec(b){ui.rec=ui.rec===b.dataset.rec?null:b.dataset.rec;pinta()},
slot(b){const id=b.dataset.id;if(ui.rec){Store.put(id,{k:'meal',r:ui.rec});ui.rec=null}else if(G(id)){const o=Store.del(id);toast('Platillo fuera',()=>{Store.put(id,o);pinta()})}else return toast('Primero toca una receta y luego el día');pinta()},
tick(b){const id='s-'+ui.sem;Store.put(id,{k:'tick',x:tog(id,'x',b.dataset.t)});pinta()},
kid(b){ui.kid=b.dataset.id;pinta()},
pasa(b){const id='p-'+b.dataset.d,w=cfg().recogen;if(w.length<2)return toast('Agrega a más personas en Hazlo tuyo');Store.put(id,{k:'pasa',n:((G(id)?.n||0)+1)%w.length});pinta()},
frasco(b){const id=b.dataset.id,s=G(id).s||0;Store.put(id,{s:s+1});pinta();toast('Una estrella más',()=>{Store.put(id,{s});pinta()})},
tope(b){const id='b-'+b.dataset.k;abre('bud',id,G(id)||{})},
hable(b){Store.put(b.dataset.id,{u:G(b.dataset.id).u===iso()?null:iso()});pinta()},
area(b){ui.area=b.dataset.k;pinta()},
rueda(b){const w=G('rueda')||{};Store.put('rueda',{k:'rueda',[ui.area]:Math.max(1,Math.min(10,(w[ui.area]??5)+ +b.dataset.n))});pinta()},
paso(b){const id=b.dataset.id;Store.put(id,{s:G(id).s.map((z,i)=>i==b.dataset.n?{...z,done:!z.done}:z)});pinta()},
qpaso(b){const id=b.dataset.id,s=G(id).s;Store.put(id,{s:s.filter((_,i)=>i!=b.dataset.n)});pinta();toast('Paso fuera',()=>{Store.put(id,{s});pinta()})},
marca(b){const id=b.dataset.id;Store.put(id,{m:tog(id,'m',b.dataset.n)});pinta()},
libro(b){ui.libro=b.dataset.id;pinta()},
otra(){const d=ui.dd,q=dia(d).q||$('[data-save]')&&JSON.parse($('[data-save]').dataset.x).q;setDia(d,{q:PREGUNTAS[(PREGUNTAS.indexOf(q)+1)%PREGUNTAS.length]});pinta()},
qfoto(){const d=ui.dd,ph=dia(d).ph;setDia(d,{ph:null});pinta();toast('Foto fuera',()=>{setDia(d,{ph});pinta()})},
verdia(b){ui.dd=b.dataset.d;pinta();scrollTo(0,0)},
tema(b){Store.put('cfg',{k:'cfg',tema:+b.dataset.n});pinta()},
sw(b){const c=b.dataset.c;Store.put('cfg',{k:'cfg',[c]:!cfg()[c]});pinta()},
pref(){const c=cfg();abre('pref','cfg',{...c,recogen:c.recogen.join(', ')})}
};
const texto=(t,m,p)=>{const tel=String(p?.tel||'').replace(/\D/g,'');$('#dlg').innerHTML=`<h2>${t}</h2>${p?.nota?`<p class="soft" style="margin:0 0 14px">${h(p.nota)}</p>`:''}<label for="msj-t">Ajústalo a tu voz antes de copiar</label><textarea id="msj-t" style="min-height:230px">${h(m)}</textarea>${p?.mail?`<p class="s" style="margin-top:10px;overflow-wrap:anywhere">Correo: ${h(p.mail)}</p>`:''}<div class="acts"><button class="b" data-a="copiar">Copiar</button>${tel.length>=10?`<a class="b l" target="_blank" rel="noopener" style="text-decoration:none" href="https://wa.me/${tel.length===10?'52'+tel:tel}">Abrir WhatsApp</a>`:''}${p?`<button class="b l" data-a="escribi" data-id="${p.id}">Ya le escribí</button>`:''}<button class="b l" data-a="cerrar">Cerrar</button></div>`;$('#dlg').showModal()};
let plan=[];
let sinClick=0;
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||Date.now()<sinClick)return;const d=$('#dlg');if(d.open&&!d.contains(b))return;ACC[b.dataset.a]?.(b)});

addEventListener('change',async e=>{const t=e.target,k=t.dataset.foto;if(!k||!t.files.length)return;toast('Subiendo…');
 try{for(const f of[...t.files]){const ph=await Store.photo(f);if(k==='vis')Store.put(uid(),{k:'vis',ph});else if(k.startsWith('d-'))setDia(k.slice(2),{ph});else Store.put(k,{ph})}toast('Listo')}
 catch(x){toast(x?.code==='quota_or_state'?'Ya no cabe otra foto. Borra alguna primero':'No pude leer esa foto. Prueba con otra en JPG o PNG')}pinta()});

// ---------- arrastrar: recetas y diales; mantener presionado: páginas ----------
let hold,gu=null;
addEventListener('pointerdown',e=>{if(e.target.id==='uni'){gu={x:e.clientX,y:e.clientY,m:0};e.target.setPointerCapture(e.pointerId)}});
addEventListener('pointermove',e=>{if(!gu)return;const dx=e.clientX-gu.x,dy=e.clientY-gu.y;gu.m+=Math.abs(dx)+Math.abs(dy);gu.x=e.clientX;gu.y=e.clientY;UNI.g+=dx*.008;UNI.i=Math.max(.1,Math.min(1.45,UNI.i-dy*.006));universo()});
addEventListener('pointercancel',()=>gu=null);
addEventListener('pointerup',e=>{if(!gu)return;const m=gu.m;gu=null;if(m>8)return;const q=$('#uni').getBoundingClientRect(),d=o=>Math.hypot(o.p[0]-(e.clientX-q.left),o.p[1]-(e.clientY-q.top)),o=[...uniPos].sort((a,b)=>d(a)-d(b))[0];if(o&&d(o)<30){ui.us=o.k;$('#uni-t').textContent=uniTxt();universo()}});
const sueltaHold=()=>{if(!hold)return;clearTimeout(hold.t);const{id,v}=hold;hold=null;arr=null;Store.put(id,{at:v});pinta()};
addEventListener('pointerdown',e=>{if(e.button)return;const t=e.target,r=t.closest('.rec'),d=t.closest('[data-dial]'),b=t.closest('[data-hold]');
 if(r)arr={r,id:r.dataset.rec,x:e.clientX,y:e.clientY,p:e.pointerId};
 else if(d&&Store.ready){arr={d,k:d.dataset.dial};d.setPointerCapture(e.pointerId);gira(e)}
 else if(b){const id=$('.bk[aria-pressed=true]').dataset.id,o=G(id);hold={id,v:+o.at||0};arr={};let ms=380;const go=()=>{hold.v=Math.max(0,Math.min(+o.pg||9999,hold.v+ +b.dataset.hold));$('#pag').textContent=hold.v;hold.t=setTimeout(go,ms);ms=Math.max(35,ms*.8)};go()}});
const gira=e=>{const o=DIAL[arr.k],q=arr.d.getBoundingClientRect(),cx=q.left+q.width/2,cy=q.top+q.width*(arr.k==='pasos'?.5:.52);let a=Math.atan2(e.clientY-cy,e.clientX-cx),f;
 if(arr.k==='pasos'){f=((a+Math.PI/2)/(2*Math.PI)+1)%1;if(arr.f>.8&&f<.3)f=1;if(arr.f<.2&&f>.7)f=0}else f=a>0?(a>Math.PI/2?0:1):1+a/Math.PI;
 arr.f=f;arr.v=Math.round((o.min+f*(o.max-o.min))/o.st)*o.st;arr.d.innerHTML=dibuja(arr.k,arr.v);arr.d.setAttribute('aria-valuenow',arr.v)};
const bajo=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');
addEventListener('pointermove',e=>{if(!arr)return;if(arr.d)return gira(e);if(!arr.r)return;
 if(!arr.g){if(Math.hypot(e.clientX-arr.x,e.clientY-arr.y)<9)return;if(e.pointerType==='touch'&&Math.abs(e.clientX-arr.x)>Math.abs(e.clientY-arr.y)){arr=null;return} // de lado es deslizar la fila, no arrastrar
 arr.g=document.createElement('div');arr.g.id='ghost';arr.g.innerHTML=plato(receta(arr.id));document.body.append(arr.g);try{arr.r.setPointerCapture(e.pointerId)}catch{}}
 arr.g.style.left=e.clientX+'px';arr.g.style.top=e.clientY+'px';
 if(e.clientY>innerHeight-130)scrollBy(0,12);else if(e.clientY<90)scrollBy(0,-12);
 document.querySelector('.slot.over')?.classList.remove('over');bajo(e)?.classList.add('over')});
const fin=(e,ok)=>{if(hold)return sueltaHold();if(!arr)return;const q=arr;arr=null;
 if(q.d){DIAL[q.k].set(q.v);return pinta()}
 if(q.g){q.g.remove();sinClick=Date.now()+80;const s=ok&&bajo(e);if(s){Store.put(s.dataset.id,{k:'meal',r:q.id});ui.rec=null}pinta()}else if(espera&&!ok){espera=false;pinta()}};
addEventListener('pointerup',e=>fin(e,true));addEventListener('pointercancel',e=>fin(e,false));
addEventListener('contextmenu',e=>{if(e.target.closest('.rec,[data-hold]'))e.preventDefault()});
addEventListener('keydown',e=>{const d=e.target.closest?.('[data-dial]'),b=e.target.closest?.('[data-hold]'),s={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];
 if(d&&s){e.preventDefault();const o=DIAL[d.dataset.dial];o.set(Math.max(o.min,Math.min(o.max,o.get()+s*o.st*(d.dataset.dial==='pasos'?5:1))));pinta()}
 if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const id=$('.bk[aria-pressed=true]').dataset.id,o=G(id);Store.put(id,{at:Math.max(0,Math.min(+o.pg||9999,(+o.at||0)+ +b.dataset.hold))});pinta()}});

// ---------- reloj: vela y cambio de día ----------
let hoy=iso();
setInterval(()=>{const v=ui.vela;if(v.end){v.left=Math.max(0,Math.ceil((v.end-Date.now())/1000));
  if(!v.left){v.end=0;if(Store.ready)setDia(iso(),{foco:(dia(iso()).foco||0)+1});toast('Se consumió la vela. Bien hecho');llega()}
  const t=$('#vela .time');if(t){t.textContent=p2(Math.floor(v.left/60))+':'+p2(v.left%60);$('#vela .wax').style.height=22+98*v.left/1500+'px'}}
 if(iso()!==hoy){hoy=iso();ui.sem=lunes(hoy);llega()}},1000);

// ---------- arranque ----------
const hash=()=>{const v=location.hash.slice(1);if(V[v]&&v!==ui.v)ir(v)};
addEventListener('hashchange',hash);
const arranca=d=>{if(d?.ui){Object.assign(ui,d.ui);Object.assign(drafts,d.drafts);for(const[k,v]of d.cola||[])cola.set(k,v)}if(V[location.hash.slice(1)])ui.v=location.hash.slice(1);Store.start(llega);pinta()};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({ui,drafts,cola:[...cola]}));
hot?.ready?hot.ready(arranca):arranca(hot?.data);
}
