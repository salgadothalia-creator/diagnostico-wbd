// Cielo y números. Posiciones: Astronomy Engine (astronomia.js, licencia MIT). Las lecturas son interpretación simbólica.
const SIGNOS=['Aries','Tauro','Géminis','Cáncer','Leo','Virgo','Libra','Escorpio','Sagitario','Capricornio','Acuario','Piscis'];
const PLAN=[['Sun','Sol','☉'],['Moon','Luna','☽'],['Mercury','Mercurio','☿'],['Venus','Venus','♀'],['Mars','Marte','♂'],['Jupiter','Júpiter','♃'],['Saturn','Saturno','♄'],['Uranus','Urano','♅'],['Neptune','Neptuno','♆'],['Pluto','Plutón','♇']];
const PN=Object.fromEntries(PLAN.map(p=>[p[0],p[1]]).concat([['Asc','Ascendente'],['MC','Medio Cielo'],['Nodo','Nodo Norte']]));
const CIUDADES=[['Ciudad de México',19.43,-99.13,'America/Mexico_City'],['Acapulco',16.86,-99.88,'America/Mexico_City'],['Aguascalientes',21.88,-102.29,'America/Mexico_City'],['Cancún',21.16,-86.85,'America/Cancun'],['Chihuahua',28.63,-106.08,'America/Chihuahua'],['Ciudad Juárez',31.74,-106.49,'America/Ciudad_Juarez'],['Cuernavaca',18.92,-99.23,'America/Mexico_City'],['Culiacán',24.81,-107.39,'America/Mazatlan'],['Durango',24.02,-104.66,'America/Monterrey'],['Guadalajara',20.67,-103.35,'America/Mexico_City'],['Hermosillo',29.07,-110.96,'America/Hermosillo'],['La Paz, BCS',24.14,-110.31,'America/Mazatlan'],['León',21.12,-101.68,'America/Mexico_City'],['Mérida',20.97,-89.62,'America/Merida'],['Mexicali',32.62,-115.45,'America/Tijuana'],['Monterrey',25.69,-100.32,'America/Monterrey'],['Morelia',19.7,-101.19,'America/Mexico_City'],['Oaxaca',17.07,-96.72,'America/Mexico_City'],['Pachuca',20.12,-98.73,'America/Mexico_City'],['Puebla',19.04,-98.2,'America/Mexico_City'],['Puerto Vallarta',20.65,-105.23,'America/Mexico_City'],['Querétaro',20.59,-100.39,'America/Mexico_City'],['San Luis Potosí',22.16,-100.98,'America/Mexico_City'],['Tampico',22.25,-97.86,'America/Monterrey'],['Tijuana',32.51,-117.04,'America/Tijuana'],['Toluca',19.29,-99.65,'America/Mexico_City'],['Torreón',25.54,-103.41,'America/Monterrey'],['Tuxtla Gutiérrez',16.75,-93.12,'America/Mexico_City'],['Veracruz',19.17,-96.13,'America/Mexico_City'],['Villahermosa',17.99,-92.93,'America/Mexico_City'],['Xalapa',19.54,-96.91,'America/Mexico_City'],['Zacatecas',22.77,-102.58,'America/Mexico_City'],['Bogotá',4.71,-74.07,'America/Bogota'],['Buenos Aires',-34.6,-58.38,'America/Argentina/Buenos_Aires'],['Caracas',10.48,-66.9,'America/Caracas'],['Guatemala',14.63,-90.51,'America/Guatemala'],['Lima',-12.05,-77.04,'America/Lima'],['Madrid',40.42,-3.7,'Europe/Madrid'],['Miami',25.76,-80.19,'America/New_York'],['Los Ángeles',34.05,-118.24,'America/Los_Angeles'],['Houston',29.76,-95.37,'America/Chicago'],['Nueva York',40.71,-74.01,'America/New_York'],['Panamá',8.98,-79.52,'America/Panama'],['Quito',-.18,-78.47,'America/Guayaquil'],['San José, Costa Rica',9.93,-84.08,'America/Costa_Rica'],['Santiago de Chile',-33.45,-70.67,'America/Santiago']];

const Cielo=(()=>{
 const E=Astronomy,m360=x=>(x%360+360)%360,sep=(a,b)=>{const d=Math.abs(m360(a-b));return d>180?360-d:d},H=36e5,memo=new Map();
 const cache=(k,f)=>{if(!memo.has(k)){if(memo.size>900)memo.clear();memo.set(k,f())}return memo.get(k)};
 const lon=(b,t)=>{const d=new Date(+t);return b==='Moon'?E.EclipticGeoMoon(d).lon:b==='Sun'?E.SunPosition(d).elon:b==='Nodo'?m360(125.04452-.0529537648*((+t-Date.UTC(2000,0,1,12))/864e5)):E.Ecliptic(E.GeoVector(b,d,true)).elon};
 const retro=(b,t)=>b!=='Sun'&&b!=='Moon'&&((lon(b,+t+12*H)-lon(b,+t-12*H)+540)%360-180)<0;
 const signo=l=>SIGNOS[Math.floor(m360(l)/30)],grado=l=>Math.floor(m360(l)%30)+'° '+signo(l);
 const local=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
 // hora local del lugar de nacimiento a tiempo universal, con el horario de verano que hubiera ese año
 const aUTC=(bd,bh,tz)=>{const[y,m,d]=bd.split('-').map(Number),[h,n]=bh.split(':').map(Number),w=Date.UTC(y,m-1,d,h,n);let t=w;
  const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
  for(let i=0;i<2;i++){const p=Object.fromEntries(f.formatToParts(new Date(t)).map(x=>[x.type,+x.value]));t=w-(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t)}return t};
 const ciudad=n=>CIUDADES.find(c=>c[0]===n)||CIUDADES[0];
 function natal(o){if(!o?.bd)return null;return cache('n'+[o.bd,o.bh,o.lugar],()=>{
  const c=ciudad(o.lugar),t=aUTC(o.bd,o.bh||'12:00',c[3]),r={t,hora:!!o.bh,p:{}};
  for(const[b]of PLAN)r.p[b]=lon(b,t);r.p.Nodo=lon('Nodo',t);
  if(o.bh){const T=(t-Date.UTC(2000,0,1,12))/864e5/36525,e=(23.43929-.0130042*T)*Math.PI/180,q=m360(E.SiderealTime(new Date(t))*15+c[2])*Math.PI/180,la=c[1]*Math.PI/180;
   r.p.MC=m360(Math.atan2(Math.sin(q),Math.cos(q)*Math.cos(e))*180/Math.PI);
   r.p.Asc=m360(Math.atan2(Math.cos(q),-(Math.sin(q)*Math.cos(e)+Math.tan(la)*Math.sin(e)))*180/Math.PI)}
  return r})}
 const casa=(n,l)=>n.p.Asc===undefined?0:(Math.floor(l/30)-Math.floor(n.p.Asc/30)+12)%12+1;
 // ---- Luna ----
 const FASES=['Luna nueva','Luna creciente','Cuarto creciente','Gibosa creciente','Luna llena','Gibosa menguante','Cuarto menguante','Luna menguante'];
 const CONSEJO=['Siembra en privado: escribe qué quieres y todavía no lo anuncies.','Da el primer paso chiquito. Lo que arranca hoy agarra vuelo.','Decide y empuja. Si algo se atora, muévelo de lugar, no lo sueltes.','Afina detalles antes de mostrarlo. Ya casi.','Se ve todo. Celebra, comparte y cierra conversaciones pendientes.','Agradece y enseña lo que aprendiste. Buen momento para dar seguimiento.','Suelta un pendiente que ya no te toca cargar.','Descansa y ordena. Lo nuevo empieza en unos días.'];
 const fase=t=>{const a=E.MoonPhase(new Date(+t)),i=Math.floor(((a+22.5)%360)/45);return{a,i,t:FASES[i],c:CONSEJO[i],s:signo(lon('Moon',t))}};
 const biseca=(f,a,b)=>{const s=f(a)>0;for(let i=0;i<22;i++){const m=(a+b)/2;f(m)>0===s?a=m:b=m}return(a+b)/2};
 const ang=x=>(m360(x)+180)%360-180;
 // Luna vacía: del último aspecto mayor de la Luna a su cambio de signo
 function vacias(mes){return cache('v'+mes,()=>{const[y,m]=mes.split('-').map(Number),fin=+new Date(y,m,1),ini=+new Date(y,m-1,1),out=[];let t=ini-3*864e5,l=lon('Moon',t);
  // primer cambio de signo
  const sig=x=>{const meta=(Math.floor(lon('Moon',x)/30)+1)*30,f=z=>ang(lon('Moon',z)-meta);let a=x,b=x;do{a=b;b+=6*H}while(f(b)<0);return biseca(f,a,b)};
  let a=sig(t);while(a<fin){const b=sig(a+H);let u=a;
   for(const[p]of PLAN){if(p==='Moon')continue;for(const g of[0,60,90,120,180,240,270,300]){const f=z=>ang(lon('Moon',z)-lon(p,z)-g),fa=f(a),fb=f(b);if(fa<0&&fb>=0&&fb-fa<60){const x=biseca(f,a,b);if(x>u)u=x}}}
   if(b>ini&&u<fin)out.push({a:u,b,s:signo(lon('Moon',b+H))});a=b}
  return out})}
 const vaciasDia=s=>{const a=+local(s)-12*H,b=a+24*H;return vacias(s.slice(0,7)).filter(v=>v.a<b&&v.b>a)};
 // ---- horas planetarias ----
 const CALD=['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'],REG=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
 function horas(s,vive){return cache('h'+s+vive,()=>{const c=ciudad(vive),o=new E.Observer(c[1],c[2],0),d=+local(s)-12*H,sol=(dir,t)=>+E.SearchRiseSet('Sun',o,dir,new Date(t),2).date,a=sol(1,d),b=sol(-1,a),z=sol(1,b);let i=CALD.indexOf(REG[local(s).getDay()]);
  return Array.from({length:24},(_,k)=>{const dia=k<12,w=dia?(b-a)/12:(z-b)/12,q=dia?a+k*w:b+(k-12)*w;return{p:CALD[(i+k)%7],a:q,b:q+w}})})}
 // ---- tránsitos sobre la carta ----
 const ASP=[[0,'conjunción',1.5],[60,'sextil',2],[90,'cuadratura',-2],[120,'trígono',3],[180,'oposición',-1.5]];
 const ORB={Moon:4,Sun:2.5,Mercury:2,Venus:2.500,Mars:2.5,Jupiter:2.5,Saturn:2,Uranus:1.5,Neptune:1.5,Pluto:1.5};
 const puntos=n=>['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Asc','MC'].filter(k=>n.p[k]!==undefined&&(n.hora||k!=='Moon'));
 const cieloDia=s=>cache('c'+s,()=>Object.fromEntries(PLAN.map(([b])=>[b,lon(b,local(s))])));
 function transitos(n,s){const c=cieloDia(s),out=[];for(const[b]of PLAN)for(const k of puntos(n)){const d=sep(c[b],n.p[k]);for(const[g,nom,v]of ASP){const o=Math.abs(d-g);if(o<=ORB[b])out.push({b,k,nom,f:1-o/ORB[b],o,v:g===0&&['Mars','Saturn','Pluto'].includes(b)?-1:v})}}return out.sort((x,y)=>y.f*(y.b==='Moon'?.6:1)-x.f*(x.b==='Moon'?.6:1))}
 const QUE={Sun:'tu presencia',Moon:'el ánimo del día',Mercury:'las palabras y los acuerdos',Venus:'el gusto, el cariño y el dinero',Mars:'el empuje',Jupiter:'las oportunidades',Saturn:'la disciplina',Uranus:'los cambios de último momento',Neptune:'la intuición',Pluto:'una transformación de fondo'};
 const DONDE={Sun:'tu identidad',Moon:'tus emociones',Mercury:'tu manera de hablar y negociar',Venus:'tu manera de querer y de valorarte',Mars:'tu impulso',Jupiter:'tu crecimiento',Saturn:'lo que construyes a largo plazo',Asc:'la imagen que das',MC:'tu carrera y tu nombre'};
 const lee=x=>x.v>0?(x.nom==='conjunción'?`Se juntan ${QUE[x.b]} y ${DONDE[x.k]}. Se nota, úsalo.`:`A favor: ${QUE[x.b]}, de la mano con ${DONDE[x.k]}.`):`Roce entre ${QUE[x.b]} y ${DONDE[x.k]}. Baja la velocidad y no contestes en caliente.`;
 // ---- días dorados y curva del año ----
 const OBJ={carrera:['Carrera',{Sun:1,Mars:.8,Jupiter:1.2,Saturn:.8,Mercury:.6},{Sun:1,MC:1.3,Saturn:.7,Mars:.7,Mercury:.5}],amor:['Amor',{Venus:1.3,Moon:.5,Jupiter:.8,Sun:.6,Mars:.5},{Venus:1.3,Moon:1,Sun:.6,Asc:.7}],dinero:['Dinero',{Venus:1,Jupiter:1.3,Mercury:.7,Saturn:.6,Sun:.6},{Venus:1.1,Jupiter:1.2,Mercury:.7,Sun:.6,Saturn:.6}],comienzo:['Nuevo comienzo',{Sun:1,Mars:1,Jupiter:1.1,Uranus:.8,Moon:.5},{Asc:1.2,Sun:1,Mars:.9,Moon:.6}],crecimiento:['Crecimiento',{Jupiter:1.2,Saturn:.9,Uranus:.8,Neptune:.7,Pluto:.8,Mercury:.5},{Sun:1,Moon:.8,Mercury:.8,Jupiter:1,Asc:.8}]};
 const clave=n=>n.t+'|'+n.hora;
 function puntaje(n,s,g){return cache('p'+clave(n)+s+g,()=>{const[,B,K]=OBJ[g],por=[];let p=0;for(const x of transitos(n,s)){const w=(B[x.b]||0)*(K[x.k]||0);if(!w)continue;const v=w*x.v*x.f;p+=v;if(v>.25)por.push([v,`${PN[x.b]} en ${x.nom} con tu ${PN[x.k]}`])}
  const a=m360(cieloDia(s).Moon-cieloDia(s).Sun);if(a<180&&g!=='amor'){p+=.5;por.push([.3,'Luna creciente, a favor de lo que empieza'])}
  if(g!=='amor'&&g!=='crecimiento'&&retro('Mercury',local(s)))p-=1;
  return{p,por:por.sort((x,y)=>y[0]-x[0]).map(x=>x[1])}})}
 const diasMes=m=>{const[y,q]=m.split('-').map(Number);return Array.from({length:new Date(y,q,0).getDate()},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))};
 const dorados=(n,m,g)=>cache('d'+clave(n)+m+g,()=>diasMes(m).map(s=>({s,...puntaje(n,s,g)})).filter(x=>x.p>.8&&x.por.length).sort((a,b)=>b.p-a.p).slice(0,4));
 const curva=(n,y,g)=>cache('y'+clave(n)+y+g,()=>{const r=[];for(let m=1;m<=12;m++)for(const s of diasMes(y+'-'+String(m).padStart(2,'0')))r.push(puntaje(n,s,g).p);
  const W=15,z=r.map((_,i)=>{let a=0,w=0;for(let j=-W;j<=W;j++)if(r[i+j]!==undefined){const k=1-Math.abs(j)/(W+1);a+=r[i+j]*k;w+=k}return a/w}),lo=Math.min(...z),hi=Math.max(...z);return z.map(v=>(v-lo)/(hi-lo||1))});
 // ---- fechas del año: eclipses, retrógrados, lunas ----
 const anio=y=>cache('a'+y,()=>{const ini=new Date(y,0,1),fin=+new Date(y+1,0,1),ev=[],ret=[];
  for(let e=E.SearchGlobalSolarEclipse(ini);+e.peak.date<fin;e=E.NextGlobalSolarEclipse(e.peak))ev.push({t:+e.peak.date,n:'Eclipse solar',s:signo(lon('Sun',e.peak.date))});
  for(let e=E.SearchLunarEclipse(ini);+e.peak.date<fin;e=E.NextLunarEclipse(e.peak))ev.push({t:+e.peak.date,n:e.kind==='penumbral'?'Eclipse lunar tenue':'Eclipse lunar',s:signo(lon('Moon',e.peak.date))});
  for(const b of['Mercury','Venus','Mars']){let a=null;for(let t=+ini;t<=fin;t+=864e5){const r=retro(b,t);if(r&&a===null)a=t;if((!r||t+864e5>fin)&&a!==null){ret.push({b,a,b2:t});a=null}}}
  return{ev:ev.sort((a,b)=>a.t-b.t),ret}});
 const lunas=m=>cache('l'+m,()=>{const[y,q]=m.split('-').map(Number),fin=+new Date(y,q,1),o=[];for(let e=E.SearchMoonQuarter(new Date(y,q-1,1));+e.time.date<fin;e=E.NextMoonQuarter(e))if(e.quarter%2===0)o.push({t:+e.time.date,n:e.quarter?'Luna llena':'Luna nueva',s:signo(lon('Moon',e.time.date))});return o});
 // ---- a cada pendiente, su hora ----
 const TIPO=[['Jupiter',/cotiz|propuest|client|cobr|factur|vend|venta|junta|reuni|depto|departamento|taller|negoci|prospect|presupuest/],['Mercury',/corre[oa]|mail|llam|marcar|mensaj|whats|escrib|envi|mand|public|post|leer|contest|respond|agendar/],['Venus',/regal|cita|amig|pelo|uñas|sephora|belleza|spa|flores|cumple|ropa|cena/],['Mars',/ejercicio|gym|gimnas|pilates|yoga|camin|correr|gasolina|arregl|repar|mover|entren/],['Moon',/hij|niñ|mam[aá]|s[uú]per|cocin|comida|doctor|dentista|pediatra/],['Saturn',/pag[ao]|limpi|orden|tr[aá]mite|banco|sat\b|contrat|firm|impuest|notar|archiv|licencia/],['Sun',/present|grab|video|conferenc|podcast|entrevist|foto|live/]];
 const tipo=t=>(TIPO.find(([,r])=>r.test(String(t).toLowerCase()))||['Mercury'])[0];
 const hhmm=t=>{const d=new Date(Math.round(t/6e4)*6e4);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
 function alinea(ts,s,vive,ahora){const H8=+local(s)-4*H,ini=Math.max(H8,ahora||0),fin=+local(s)+9*H,hs=horas(s,vive),vs=vaciasDia(s),oc=ts.filter(t=>t.h).map(t=>{const[a,b]=t.h.split(':').map(Number);return+local(s)-12*H+a*H+b*6e4}),r=[];
  const libre=q=>q>=ini&&q<=fin&&oc.every(o=>Math.abs(o-q)>=40*6e4),v=q=>vs.some(z=>q>=z.a&&q<z.b);
  for(const t of ts.filter(t=>!t.h)){const p=tipo(t.t),serio=['Jupiter','Saturn'].includes(p),ops=[];
   for(const x of hs)for(let q=Math.ceil(Math.max(x.a,ini)/3e5)*3e5;q<x.b-15*6e4;q+=9e5)if(libre(q))ops.push([(x.p===p?0:x.p==='Jupiter'||x.p==='Venus'?3:5)+(serio&&v(q)?4:0),q,x.p]);
   ops.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const o=ops[0];if(o){oc.push(o[1]);r.push({id:t.id,t:t.t,h:hhmm(o[1]),q:o[1],p:o[2],bien:o[2]===p,vac:v(o[1])})}else r.push({id:t.id,t:t.t})}
  return r.sort((a,b)=>(a.q||9e15)-(b.q||9e15))}
 return{lon,retro,signo,grado,natal,casa,fase,vacias,vaciasDia,horas,transitos,lee,OBJ,puntaje,dorados,curva,anio,lunas,alinea,cieloDia,local,diasMes,hhmm,sep,ASP,E}
})();

// ---------- numerología: coordenada de nacimiento ----------
// [palabras, arcano, astro, elemento, en armonía, para trabajar, año personal, día personal]
const NUM={
1:['Iniciativa, voluntad, yo soy','El Mago','Sol','Fuego','Abres camino. Tienes ideas y las echas a andar sin pedir permiso.','Aprendiste a hacerlo todo sola. Pedir ayuda no te quita mérito.','Año de sembrar. Lo que arranques marca los siguientes nueve.','Empieza algo. La primera llamada del día es la importante.'],
2:['Sensibilidad, cooperación, escucha','La Papisa','Luna','Agua','Lees a la gente antes de que hable. Creces en equipo y en pareja.','Miedo a la separación. Tu valor no depende de que se queden.','Año de alianzas y paciencia. Lo que se teje en pareja o en sociedad rinde más que lo que empujas sola.','Escucha más de lo que hablas. Buen día para retomar una relación.'],
3:['Expresión, creatividad, alegría','La Emperatriz','Júpiter','Aire','Comunicas y contagias. Tu voz es tu herramienta de trabajo.','La tristeza escondida detrás del show. Lo que dices vale aunque no haga reír.','Año de mostrarte: escribir, grabar, publicar y divertirte haciéndolo.','Graba, publica, platica. Hoy se te oye bien.'],
4:['Orden, estructura, constancia','El Emperador','Urano','Tierra','Construyes cosas que duran. Le das piso a los demás.','Inseguridad sobre la base. Tu casa la haces tú, a tu ritmo.','Año de cimientos: procesos, contratos, rutinas y papeles en regla.','Ordena, agenda y termina. Hoy el detalle paga.'],
5:['Libertad, movimiento, cambio','El Papa','Mercurio','Fuego','Te adaptas rápido y abres puertas donde otros ven pared.','Los excesos y la prisa. Libertad también es quedarte cuando quieres.','Año de cambios y viajes. Deja espacio en la agenda para lo que no planeaste.','Sal de la rutina. Prueba otro canal u otra manera de decirlo.'],
6:['Amor, armonía, responsabilidad','El Enamorado','Venus','Agua','Cuidas, embelleces y haces que la gente se sienta en casa.','Cuidar a todos menos a ti. Tú también mereces que te nutran.','Año de familia, casa y vínculos. Pon límites con cariño.','Atiende a los tuyos y consiéntete. Buen día para fidelizar clientes.'],
7:['Reflexión, estudio, espíritu','El Carro','Neptuno','Aire','Vas al fondo. Tu intuición y tu análisis trabajan juntos.','La autoexigencia. No tienes que saberlo todo para merecer.','Año de estudiar, escribir e ir hacia adentro. Menos eventos, más profundidad.','Piensa antes de contestar. Aparta una hora de silencio.'],
8:['Prosperidad, poder, confianza','La Justicia','Saturno','Tierra','Mueves recursos y sabes negociar. Lo material y lo espiritual van juntos.','Medir tu valor por lo que tienes. Recibir también es fluir.','Año de cosecha y dinero. Cobra lo que vale tu trabajo.','Cobra, negocia, propón precio. Hoy sin pena.'],
9:['Sabiduría, servicio, cierre de ciclo','El Ermitaño','Marte','Fuego','Ves el panorama completo y ayudas a otros a llegar.','Sentir que nunca es suficiente. Ya es suficiente.','Año de cerrar, perdonar y soltar lo que ya cumplió.','Termina un pendiente viejo y suéltalo.'],
11:['Intuición maestra, inspiración','La Fuerza','Neptuno y Plutón','Agua, en octava alta del 2','Percibes lo que nadie ha dicho y lo conviertes en inspiración.','El ego y la tensión. Baja a tierra lo que recibes.'],
22:['Construcción maestra, obra grande','El Loco','','Tierra, en octava alta del 4','Llevas una visión al mundo concreto y dejas estructura para muchos.','El peso de la misión. Se construye por etapas.']};
const KARMA={13:'terminar y volver a empezar con orden',14:'desapego y moderación',16:'soltar el orgullo',19:'regenerarte sin aislarte'};
const Numeros=(()=>{
 const dig=n=>[...String(n)].reduce((s,c)=>s+(+c||0),0);
 const red=(n,mae=true)=>{while(n>9&&!(mae&&(n===11||n===22)))n=dig(n);return n};
 const TAB={a:1,j:1,s:1,b:2,k:2,t:2,c:3,l:3,u:3,d:4,m:4,v:4,e:5,n:5,w:5,f:6,o:6,x:6,g:7,p:7,y:7,h:8,q:8,z:8,i:9,r:9};
 const letras=(s,f)=>[...String(s).toLowerCase().normalize('NFD')].filter(c=>TAB[c]&&f(c)).reduce((a,c)=>a+TAB[c],0),voc=c=>'aeiou'.includes(c);
 const carta=o=>{const[y,m,d]=o.bd.split('-').map(Number),suma=dig(o.bd);let k=suma;const pasos=[suma];while(k>9&&k!==11&&k!==22){k=dig(k);pasos.push(k)}
  const nom=o.nom?.trim();return{d:red(d),dd:d,m:red(m),mm:m,y:red(dig(y)),yy:y,sendero:k,pasos,karma:pasos.find(x=>KARMA[x]),alma:nom&&red(letras(nom,voc)),imagen:nom&&red(letras(nom,c=>!voc(c))),expresion:nom&&red(letras(nom,()=>true))}};
 const anio=(o,y)=>{const[,m,d]=o.bd.split('-').map(Number);return red(dig(d)+dig(m)+dig(y),false)};
 const mes=(o,s)=>red(anio(o,+s.slice(0,4))+ +s.slice(5,7),false),dia=(o,s)=>red(mes(o,s)+dig(s.slice(8)),false);
 return{carta,anio,mes,dia,red}
})();
