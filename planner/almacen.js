// Guardado: un documento por cosa. En claude.ai usa la base privada de quien lo abre;
// abierto como página suelta usa el navegador de ese dispositivo.
const Store=(()=>{
 const M=new Map(),pend=new Map(),KEY='mi2027';let col=null,ready=false,onchange=()=>{},assets=null,note='';
 const clean=o=>JSON.parse(JSON.stringify(o));
 const local=()=>{try{localStorage.setItem(KEY,JSON.stringify([...M]))}catch{toast('Este dispositivo ya no tiene espacio para guardar')}};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function flush(id){ // una escritura a la vez por documento; siempre la más reciente
  if(pend.get(id)==='on')return;
  while(pend.has(id)){
   const v=M.get(id);pend.set(id,'on');
   const go=()=>v?col.doc(id).set(v):col.doc(id).delete();
   try{await go().catch(async e=>{if(e.code!=='unavailable'&&e.code!=='resource_exhausted')throw e;await wait(900+Math.random()*900);await go()})}
   catch(e){toast(e.code==='quota_exceeded'?'Se llenó el espacio del planner. Borra algo para seguir guardando':'No se guardó el último cambio. Revisa tu conexión e intenta otra vez')}
   if(M.get(id)===v)pend.delete(id);
  }}
 function write(id,v){v?M.set(id,clean(v)):M.delete(id);if(col){if(!pend.has(id))pend.set(id,'q');flush(id)}else local()}
 return{
  get:id=>M.get(id),all:k=>[...M].filter(([,v])=>v.k===k).map(([id,v])=>({id,...v})),
  get ready(){return ready},get note(){return note},get photos(){return !col||!!assets},
  put(id,patch){if(!ready){toast('Un segundo, sigo sincronizando');return false}write(id,{...M.get(id),...patch});return true},
  del(id){if(!ready)return;const o=M.get(id);write(id,null);return o},
  async photo(file){ // reduce la foto antes de guardarla
   const u=URL.createObjectURL(file);
   try{const im=new Image();im.src=u;await im.decode();
    const max=col?1400:640,s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    if(!col)return c.toDataURL('image/jpeg',.72);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.84));return(await assets.upload(b,{type:'image/jpeg'})).id;
   }finally{URL.revokeObjectURL(u)}},
  async start(cb){onchange=cb;
   const loc=n=>{note=n;try{for(const[k,v]of JSON.parse(localStorage.getItem(KEY)||'[]'))M.set(k,v)}catch{}ready=true;onchange()};
   if(!window.claude?.use)return loc('Se guarda solo en este dispositivo');
   const t=setTimeout(()=>{note='Está tardando en sincronizar';onchange()},10000);
   let db,uid;try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);db=d;uid=await u?.id()}catch{}
   if(!db||!uid){clearTimeout(t);return loc('Se guarda solo en este dispositivo')}
   claude.use('assets').then(a=>{assets=a;onchange()}).catch(()=>{});
   col=db.collection('data/users/'+uid);
   col.onSnapshot(s=>{
    const seen=new Set();let ch=false;
    for(const d of s.docs){seen.add(d.id);if(pend.has(d.id))continue;const v=d.data();if(JSON.stringify(M.get(d.id))!==JSON.stringify(v)){M.set(d.id,v);ch=true}}
    for(const id of[...M.keys()])if(!seen.has(id)&&!pend.has(id)){M.delete(id);ch=true}
    if(!s.metadata.fromCache&&(!ready||note)){clearTimeout(t);ready=true;note='';ch=true}
    if(ch)onchange();
   },()=>{clearTimeout(t);ready=false;note='Se perdió la conexión. Vuelve a abrir el planner para seguir guardando';onchange()});
  }}
})();
