// Lee la pestaña "Prospectos" de la hoja de seguimiento. Solo lectura: nunca escribe en la hoja.
const ETAPAS=['Prospecto nuevo','Contactado','Diagnóstico enviado','Diagnóstico respondido','Reunión agendada','Reunión realizada','Propuesta enviada','Seguimiento','Negociación','Cerrado ganado','Cerrado perdido'];
const Clientes=(()=>{
 const sin=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
 const f=(y,m,d)=>y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 // "5 oct", "05 de oct", "NOVIEMBRE", "2027" y "18/05/2026" se vuelven fecha; lo demás queda sin fecha
 function fecha(t,ingreso,hoy){
  const s=sin(t);let m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(m)return f(+m[3],+m[2],+m[1]);
  if(/^20\d\d$/.test(s))return s+'-01-01';
  m=s.match(/(?:(\d{1,2})\s*(?:de\s+)?)?\b(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*(?:\s+(?:de\s+)?(20\d\d))?/);if(!m)return'';
  const mes=MES.indexOf(m[2])+1,d=+m[1]||1;if(m[3])return f(+m[3],mes,d);
  let y=+(ingreso||hoy).slice(0,4),r=f(y,mes,d);
  if(ingreso){if(r.slice(0,7)<ingreso.slice(0,7))r=f(y+1,mes,d)}
  else if((Date.parse(r)-Date.parse(hoy))/864e5>180)r=f(y-1,mes,d);
  return r}
 function lee(v,hoy){
  const H=(v[0]||[]).map(sin),ix=(re,def)=>{const i=H.findIndex(x=>re.test(x));return i<0?def:i};
  const c={id:ix(/^id$/,0),ing:ix(/^fecha ingreso/,1),con:ix(/^nombre/,2),emp:ix(/^empresa/,3),pue:ix(/^puesto/,4),tel:ix(/^telefono/,5),mail:ix(/^correo/,6),resp:ix(/^responsable/,8),serv:ix(/^tipo de serv/,9),et:ix(/^etapa/,11),paso:ix(/^proximo paso/,12),dg:ix(/^diagnostico enviado/,13),prox:ix(/^fecha proximo/,15),val:ix(/^valor/,16),pro:ix(/^probab/,17),pri:ix(/^prioridad/,18),nota:ix(/^notas/,20),sig:ix(/^.?que sigue/,22),qui:ix(/^quien/,23)};
  const seg=H.map((x,i)=>/^seguimiento/.test(x)?i:-1).filter(i=>i>=0),ya={};
  return v.slice(1).map(r=>{
   const g=k=>String(r[c[k]]??'').trim(),emp=g('emp')||g('con'),con=g('emp')?g('con'):'';if(!emp)return null;
   const ing=fecha(g('ing'),'',hoy),txt=seg.map(i=>String(r[i]??'').trim()).filter(Boolean).pop()||g('prox'),val=g('val'),et=ETAPAS.find(e=>sin(e)===sin(g('et')));
   let id='c-'+(g('id')||sin(emp)).replace(/[^A-Za-z0-9]+/g,'-');while(ya[id])id+='x';ya[id]=1;
   return{id,emp,con,pue:g('pue'),tel:g('tel'),mail:g('mail'),serv:g('serv'),e:/perdido/i.test(val)?'Cerrado perdido':et||(/^si$/.test(sin(g('dg')))?'Diagnóstico enviado':'Contactado'),paso:g('sig')||g('paso'),n:+val.replace(/[^\d.]/g,'')||0,alta:(/alta/i.test(g('pri'))?2:0)+(/alta/i.test(g('pro'))?1:0),nota:g('nota'),quien:/rosal/.test(sin(g('qui')))?'Rosalía':/thal/.test(sin(g('qui')))?'Thalía':/rosal/.test(sin(g('resp')))?'Rosalía':'Thalía',nx:fecha(txt,ing,hoy),ft:txt}
  }).filter(Boolean)}
 const nombre=c=>{const t=String(c||'').split(/\s*\/\s*|(?<=\S{4})\.\s+(?=[A-ZÁÉÍÓÚ])/)[0].trim().split(/\s+/),n=t[0]||'';return /^.{0,2}\.?$/.test(n)?t.slice(0,2).join(' '):n[0].toUpperCase()+n.slice(1).toLowerCase()};
 // Mensajes de arranque por etapa: se editan en pantalla antes de copiar
 function mensaje(p,hoy){
  const n=nombre(p.con),a=`Hola${n?' '+n:''}, ¿cómo estás? Soy Thalía Salgado. `,md=hoy.slice(5),fin=md>='12-15'||md<='01-10',cierre=fin?' Si te late, lo dejamos agendado para arrancar enero.':'';
  const x={'Diagnóstico enviado':`Te compartí un cuestionario corto para entender cómo está hoy tu equipo en ${p.emp}. Con tus respuestas te armo algo a su medida, no un curso de catálogo. ¿Lo contestas tú o prefieres que lo veamos juntos en una llamada de 15 minutos?`,
  'Diagnóstico respondido':`Ya revisé lo que me contaste de ${p.emp} y hay dos o tres cosas que quiero platicarte antes de mandarte una propuesta. ¿Tienes 20 minutos esta semana?`,
  'Reunión agendada':`Te escribo para confirmar nuestra reunión. ¿Hay algo del equipo de ${p.emp} que quieras que lleve preparado?`,
  'Reunión realizada':`Me quedé pensando en lo que platicamos de tu equipo en ${p.emp}. ¿Qué tendría que pasar para que este proyecto valga la pena para ustedes?`,
  'Propuesta enviada':`¿Pudiste ver la propuesta para ${p.emp}? Más que un sí o un no, me interesa saber qué te hizo ruido, para ajustarla a lo que de verdad necesitan.`,
  'Seguimiento':`Quiero retomar lo que platicamos para el equipo de ${p.emp}. ¿Sigue siendo prioridad, o cambió algo de su lado?`,
  'Negociación':`Para cerrar lo de ${p.emp}, ¿qué te falta de mi parte para tomar la decisión con tranquilidad?`}[p.e]
  ||`Trabajo con equipos comerciales para que vendan más desde la conexión, no desde la presión. Me gustaría conocer qué está viviendo el equipo de ${p.emp}. ¿Eres la persona indicada para platicarlo, o me ayudas a llegar con quien lo ve?`;
  return a+x+cierre}
 return{fecha,lee,mensaje,nombre}
})();
