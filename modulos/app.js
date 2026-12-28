
{
const SB_URL='https://qhamqwyuujlykhoenvjc.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFoYW1xd3l1dWpseWtob2VudmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDgxODUsImV4cCI6MjExMTk4NDE4NX0.qaq3H6O4E0q8egE-JxDGBOZ_seOeF7qguUg5-aM_wKA';
const sb=window.supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=v=>v==null||v===''?'':Number(v).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const n2=(v,d=2)=>v==null||v===''?'':Number(v).toLocaleString('es-ES',{maximumFractionDigits:d});
const MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const hoy=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2200)};
let CATS=[],CTAS=[],VEH=[],HIJOS=[];
const st={mes:new Date().getMonth()+1,anio:new Date().getFullYear()};
try{Object.assign(st,JSON.parse(localStorage.getItem('ef_st')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('ef_st',JSON.stringify(st))}catch(e){}};

async function q(p){const {data,error}=await p;if(error){toast('Error: '+error.message);throw error}return data}
async function all(table,build){let out=[],from=0;for(;;){const d=await q(build(sb.from(table).select('*')).range(from,from+999));out=out.concat(d);if(d.length<1000)break;from+=1000}return out}

/* ---------- formulario genérico ---------- */
function openForm({title,fields,values={},onSave,onDelete}){
  const f=$('#dlgForm');
  f.innerHTML=`<h2>${esc(title)}</h2><div class="f2">${fields.map(x=>{
    const v=values[x.k]??x.def??'';
    if(x.type==='select')return `<label class="l" style="grid-column:${x.wide?'1/-1':'auto'}">${esc(x.label)}<select name="${x.k}">${x.opts.map(o=>`<option value="${esc(o.v)}" ${String(o.v)===String(v)?'selected':''}>${esc(o.t)}</option>`).join('')}</select></label>`;
    if(x.type==='check')return `<label class="l" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="${x.k}" style="width:auto" ${v?'checked':''}>${esc(x.label)}</label>`;
    if(x.type==='area')return `<label class="l" style="grid-column:1/-1">${esc(x.label)}<textarea name="${x.k}" rows="2">${esc(v)}</textarea></label>`;
    return `<label class="l" style="grid-column:${x.wide?'1/-1':'auto'}">${esc(x.label)}<input name="${x.k}" type="${x.type||'text'}" ${x.type==='number'?'step="any" inputmode="decimal"':''} value="${esc(v)}"></label>`}).join('')}</div>
  <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap">${onDelete?'<button type="button" class="btn del" id="fDel">Borrar</button>':'<span></span>'}
  <span style="display:flex;gap:8px"><button type="button" class="btn" id="fCancel">Cancelar</button><button type="submit" class="btn pri">Guardar</button></span></div><p class="neg" id="fErr" style="margin:0"></p>`;
  const d=$('#dlg');d.showModal();
  $('#fCancel').onclick=()=>d.close();
  if(onDelete)$('#fDel').onclick=async()=>{const b=$('#fDel');if(b.dataset.c){await onDelete();d.close();}else{b.dataset.c=1;b.textContent='¿Seguro? Pulsa otra vez'}};
  f.onsubmit=async e=>{e.preventDefault();const o={};for(const x of fields){const el=f.elements[x.k];let v=x.type==='check'?el.checked:el.value.trim();
      if(x.type==='number')v=v===''?null:Number(v.replace(',','.'));else if(x.type!=='check'&&v==='')v=null;o[x.k]=v}
    try{await onSave(o);d.close();toast('Guardado')}catch(err){$('#fErr').textContent=err.message||String(err)}};
}
function crudTable({table,cols,rows,fields,title,reload,defaults={}}){
  const id='t'+Math.random().toString(36).slice(2,7);
  setTimeout(()=>{const t=document.getElementById(id);if(!t)return;t.onclick=e=>{const tr=e.target.closest('tr[data-i]');if(!tr)return;const r=rows[+tr.dataset.i];
    openForm({title:'Editar '+title,fields,values:r,onSave:async o=>{await q(sb.from(table).update(o).eq('id',r.id));reload()},onDelete:async()=>{await q(sb.from(table).delete().eq('id',r.id));reload()}})}},0);
  return `<div class="scroll"><table id="${id}"><thead><tr>${cols.map(c=>`<th class="${c.n?'n':''} ${c.h?'hide-s':''}">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${
    rows.map((r,i)=>`<tr data-i="${i}" style="cursor:pointer">${cols.map(c=>`<td class="${c.n?'n':''} ${c.h?'hide-s':''}">${c.f?c.f(r):esc(r[c.k])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}" class="muted">Sin registros todavía.</td></tr>`}</tbody></table></div>`;
}
function addBtn(label,title,table,fields,reload,defaults={}){
  const id='a'+Math.random().toString(36).slice(2,7);
  setTimeout(()=>{const b=document.getElementById(id);if(b)b.onclick=()=>openForm({title,fields,values:defaults,onSave:async o=>{await q(sb.from(table).insert(o));reload()}})},0);
  return `<button class="btn pri sm" id="${id}">${esc(label)}</button>`;
}
/* ---------- gráfico de barras simple ---------- */
function bars(el,data,{fmt=eur,color='var(--sky)',dentro=false,suf='',min='n'}={}){
  const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const max=Math.max(1,...data.map(d=>Math.abs(d.v)));const bw=W/data.length;const top=dentro?30:16;
    const lab=(d,i,h)=>{if(!dentro||bw<=12||!d.v)return '';const ab=dentro==='abajo',x=i*bw+bw/2,n=Math.round(d.v).toLocaleString('es-ES'),ns=n+suf,c=(d.y?d.y+' – ':'')+ns;
      const fs=Math.min(13,bw*.55),fit=(h-8)/(c.length*.62);let out='';
      const vt=(t,f)=>{const y=ab?H-22:H-18-h/2;return `<text x="${x}" y="${y}" font-size="${f.toFixed(1)}" font-weight="600" text-anchor="${ab?'start':'middle'}" dominant-baseline="central" fill="#fff" transform="rotate(-90 ${x} ${y})">${esc(t)}</text>`};
      if(fit>=8)return vt(c,Math.min(fs,fit));
      if(d.y){const fy=Math.min(fs,(h-8)/(d.y.length*.62));if(fy>=6)out+=vt(d.y,fy)}
      const fa=Math.min(11,bw*.95/(n.length*.6));out+=`<text x="${x}" y="${H-18-h-4}" font-size="${fa.toFixed(1)}" font-weight="600" text-anchor="middle" fill="currentColor">${esc(n)}</text>`;return out};
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${data.map((d,i)=>{const h=(Math.abs(d.v)/max)*(H-18-top);return `<rect x="${i*bw+bw*.15}" y="${H-18-h}" width="${bw*.7}" height="${h}" rx="3" fill="${d.c||color}"><title>${esc(d.l)}: ${esc(fmt(d.v))}</title></rect>
      ${lab(d,i,h)}
      ${W/data.length>26?`<text x="${i*bw+bw/2}" y="${H-4}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">${esc(d.l)}</text>`:''}`}).join('')}</svg>`};
  const ro=new ResizeObserver(draw);ro.observe(el);draw();
}

/* ---------- vistas ---------- */
const VIEWS={inicio,movs,resumen,nominas,luz,agua,vivienda,clima,coches,consumo,super_,cumples,familia};
const NAV=[['inicio','⌂','Inicio'],['movs','≡','Movimientos'],['resumen','▤','Años'],['nominas','€','Nóminas'],['luz','ϟ','Luz'],['agua','💧','Agua'],['clima','❄','A/C y Calefacción'],['vivienda','🏡','Vivienda e hipoteca'],['coches','🚗','Coches'],['consumo','⛽','Consumo'],['super_','🛒','Súper'],['cumples','🎂','Cumpleaños'],['familia','♥','Familia']];
function route(){const h=(location.hash||'#inicio').slice(1);const v=VIEWS[h]?h:'inicio';if(v==='movs'){const d=new Date();st.anio=d.getFullYear();st.mes=d.getMonth()+1}
  $('#nav').innerHTML=NAV.map(([k,i,t])=>`<a href="#${k}" class="${k===v?'on':''}"><b>${i}</b>${t}</a>`).join('');
  $('#hTitle').textContent=NAV.find(n=>n[0]===v)[2];{let d=$('#hDate');if(!d){d=document.createElement('span');d.id='hDate';$('#hTitle').after(d)}const t=new Date();d.textContent=String(t.getDate()).padStart(2,'0')+'/'+String(t.getMonth()+1).padStart(2,'0')+'/'+t.getFullYear()}$('#view').innerHTML='<p class="muted">Cargando…</p>';VIEWS[v]().catch(e=>{$('#view').innerHTML=`<p class="neg">${esc(e.message)}</p>`})}
window.addEventListener('hashchange',route);

const movFields=()=>[
  {k:'tipo',label:'Tipo',type:'select',opts:[{v:'gasto',t:'Gasto'},{v:'ingreso',t:'Ingreso'},{v:'traspaso',t:'Traspaso entre cuentas'}],def:'gasto'},
  {k:'importe',label:'Importe (€)',type:'number'},
  {k:'categoria_id',label:'Categoría',type:'select',wide:true,opts:CATS.filter(c=>c.activa).map(c=>({v:c.id,t:`${c.nombre}${c.tipo!=='gasto'?' ('+c.tipo+')':''}`}))},
  {k:'cuenta_id',label:'Cuenta',type:'select',opts:CTAS.map(c=>({v:c.id,t:c.nombre}))},
  {k:'fecha',label:'Fecha',type:'date',def:hoy()},
  {k:'nota',label:'Nota',wide:true}];
/* ---------- apuntar movimiento rápido (estilo Money Lover) ---------- */
const PADRES={'Quintanar':['🏡','#f0b429'],'Rivas':['🏠','#2bb6a3'],'Coches':['🚗','#3e5c76'],'Casa y día a día':['🛒','#2bb673'],'Niños':['🧸','#ff9f1c'],
  'Salud y deporte':['❤️','#ff6b9a'],'Ocio, viajes y regalos':['🎉','#7b61ff'],'Nóminas':['💶','#f0b429'],'Alquiler Quintanar':['🔑','#f05a5a'],
  'Otros ingresos':['📦','#22a2d6'],'Traspasos':['🔁','#8a94a6'],'Otros':['•','#9aa5b1']};
const PORDEN=Object.keys(PADRES);
const padreDe=c=>c?.padre&&PADRES[c.padre]?c.padre:(c?.tipo==='traspaso'?'Traspasos':'Otros');
const circ=(ico,col,big)=>`<span class="qa-ic${big?' big':''}" style="--c:${col}">${esc(ico||'•')}</span>`;
const catIco=c=>circ(c.icono||PADRES[padreDe(c)][0],PADRES[padreDe(c)][1]);
let QA_FREC=null,QA_HIST=null;
async function qaHist(){if(QA_HIST)return QA_HIST;try{const d=new Date();d.setMonth(d.getMonth()-18);QA_HIST=await all('movimientos',b=>b.gte('fecha',d.toISOString().slice(0,10)))}catch(e){QA_HIST=[]}return QA_HIST}
function sugiereCat(v,tipo){if(!QA_HIST||!(v>0))return null;const m={};
  const cR=CATS.find(c=>c.grupo==='__reparto');if(cR&&tipo==='gasto'){const n=QA_HIST.filter(x=>/Parte salud del recibo Mapfre salud\+hogar ([\d,]+)/.test(x.nota||'')&&Math.abs(parseFloat(RegExp.$1.replace(',','.'))-v)<0.005).length;if(n>=2)return{cat:cR,n}}QA_HIST.forEach(x=>{if(Math.abs(Math.abs(+x.importe)-v)<0.005){const c=CATS.find(c=>c.id===x.categoria_id);if(c&&c.tipo===tipo&&c.activa!==false)m[c.id]=(m[c.id]||0)+1}});
  const b=Object.entries(m).sort((a,z)=>z[1]-a[1])[0];return b&&b[1]>=2?{cat:CATS.find(c=>c.id===+b[0]),n:b[1]}:null}
const fechaLarga=f=>{const d=new Date(f+'T12:00:00'),h=hoy();const t=d.toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
  return (f===h?'Hoy · ':'')+t.charAt(0).toUpperCase()+t.slice(1)+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')};
const mueveDia=(f,n)=>{const d=new Date(f+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};

function movForm(r,reload){
  const cat0=r?CATS.find(c=>c.id===r.categoria_id):null;
  const S={importe:r?String(Math.abs(r.importe)).replace('.',','):'',tipo:cat0?.tipo||'gasto',cat:cat0||null,nota:r?.nota||'',fecha:r?.fecha||hoy(),
    cuenta:r?.cuenta_id||+(st.qaCuenta||1),dest:+(st.qaDest||0)};
  if(!S.dest||S.dest===S.cuenta)S.dest=S.cuenta===3?1:3;
  document.querySelector('.qa')?.remove();
  const el=document.createElement('div');el.className='qa';document.body.appendChild(el);document.body.style.overflow='hidden';
  const cerrar=()=>{el.remove();document.body.style.overflow=''};
  const draw=()=>{
    const TR=!r&&S.tipo==='traspaso';const okF=()=>parseFloat(S.importe.replace(',','.'))>0&&(TR?S.cuenta!==S.dest:!!S.cat);const ok=okF();
    const chips=(sel,attr)=>CTAS.filter(c=>c.activa!==false).map(c=>`<button data-${attr}="${c.id}" class="${sel===c.id?'on':''}">${esc(c.nombre)}</button>`).join('');
    el.innerHTML=`<div class="qa-top"><button class="qa-x" id="qaX" aria-label="Cerrar">✕</button><b>${r?'Editar movimiento':'Apuntar movimiento'}</b>${r?'<button class="qa-del" id="qaDel">Borrar</button>':'<span></span>'}</div>
      <div class="qa-body">
        <div class="qa-seg">${[['gasto','Gasto'],['ingreso','Ingreso'],['traspaso','Traspaso']].map(([k,t])=>`<button data-t="${k}" class="${S.tipo===k?'on t-'+k:''}">${t}</button>`).join('')}</div>
        <label class="qa-imp t-${S.tipo}"><input id="qaImp" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(S.importe)}"><span>€</span></label>
        ${TR?'':`<button class="qa-row qa-cat${S.sug?' sug':''}" id="qaCat">${S.cat?catIco(S.cat)+`<span class="qa-cn">${esc(S.cat.nombre)}<small>${S.sug?'✨ Sugerida: '+S.sug+' veces con este importe':esc(padreDe(S.cat))}</small></span>`:circ('?','#c5ccd6')+'<span class="qa-cn ph">Elige categoría</span>'}<span class="qa-go">›</span></button>`}
        <label class="qa-row qa-nota"><span class="qa-ri">📝</span><input id="qaNota" placeholder="Escribe una nota" value="${esc(S.nota)}"></label>
        <div class="qa-row qa-dt"><span class="qa-ri">📅</span><button class="qa-arr" data-d="-1">‹</button><label class="qa-fecha">${fechaLarga(S.fecha)}<input type="date" id="qaF" value="${S.fecha}"></label><button class="qa-arr" data-d="1">›</button></div>
        ${TR?`<div class="qa-row qa-ctas qa-tr"><span class="qa-ri"><small>Sale de</small>📤</span><div>${chips(S.cuenta,'c')}</div></div><div class="qa-row qa-ctas qa-tr"><span class="qa-ri"><small>Entra en</small>📥</span><div>${chips(S.dest,'d')}</div></div>${S.cuenta===S.dest?'<p class="muted" style="margin:0 4px">Elige dos cuentas distintas.</p>':''}`:`<div class="qa-row qa-ctas"><span class="qa-ri">👛</span><div>${chips(S.cuenta,'c')}</div></div>`}
      </div>
      <div class="qa-bot"><button class="btn pri qa-save" id="qaSave" ${ok?'':'disabled'}>Guardar</button></div>`;
    const imp=$('#qaImp');
    const catHtml=()=>S.cat?catIco(S.cat)+`<span class="qa-cn">${esc(S.cat.nombre)}<small>${S.sug?'✨ Sugerida: '+S.sug+' veces con este importe':esc(padreDe(S.cat))}</small></span>`:circ('?','#c5ccd6')+'<span class="qa-cn ph">Elige categoría</span>';
    let tsg;imp.oninput=()=>{S.importe=imp.value.replace(/[^0-9.,]/g,'');if(imp.value!==S.importe)imp.value=S.importe;$('#qaSave').disabled=!okF();
      if(TR||r)return;clearTimeout(tsg);tsg=setTimeout(async()=>{await qaHist();const v=parseFloat(S.importe.replace(',','.'));const g=sugiereCat(v,S.tipo);
        if(!S.cat||S.sug){if(g){S.cat=g.cat;S.sug=g.n}else if(S.sug){S.cat=null;S.sug=0}const b=$('#qaCat');if(b){b.innerHTML=catHtml()+'<span class="qa-go">›</span>';b.classList.toggle('sug',!!S.sug)}$('#qaSave').disabled=!okF()}},250)};
    if(!r&&!TR)qaHist();
    $('#qaNota').oninput=e=>S.nota=e.target.value;
    $('#qaX').onclick=cerrar;
    el.querySelectorAll('.qa-seg [data-t]').forEach(b=>b.onclick=()=>{S.tipo=b.dataset.t;if(S.cat&&S.cat.tipo!==S.tipo){S.cat=null;S.sug=0}draw()});
    el.querySelectorAll('.qa-arr').forEach(b=>b.onclick=()=>{S.fecha=mueveDia(S.fecha,+b.dataset.d);draw()});
    $('#qaF').onchange=e=>{if(e.target.value){S.fecha=e.target.value;draw()}};
    el.querySelectorAll('.qa-ctas [data-c]').forEach(b=>b.onclick=()=>{S.cuenta=+b.dataset.c;draw()});
    el.querySelectorAll('.qa-ctas [data-d]').forEach(b=>b.onclick=()=>{S.dest=+b.dataset.d;draw()});
    if(!TR)$('#qaCat').onclick=()=>pickCat(S.tipo,c=>{S.cat=c;S.sug=0;S.tipo=c.tipo;draw()});
    if(r)$('#qaDel').onclick=async()=>{const b=$('#qaDel');if(!b.dataset.c){b.dataset.c=1;b.textContent='¿Seguro?';return}
      await q(sb.from('movimientos').delete().eq('id',r.id));cerrar();toast('Borrado');reload()};
    $('#qaSave').onclick=async()=>{const v=parseFloat(S.importe.replace(',','.'));if(!okF())return;
      if(TR){const nm=id=>CTAS.find(c=>c.id===id)?.nombre||'';const cs=CATS.find(c=>c.tipo==='traspaso'&&/saliente/i.test(c.nombre)),ce=CATS.find(c=>c.tipo==='traspaso'&&/entrante/i.test(c.nombre));
        const extra=S.nota?' · '+S.nota:'';$('#qaSave').disabled=true;
        try{await q(sb.from('movimientos').insert([{fecha:S.fecha,importe:-v,categoria_id:cs.id,cuenta_id:S.cuenta,nota:'Enviado a '+nm(S.dest)+extra,origen:'app'},{fecha:S.fecha,importe:v,categoria_id:ce.id,cuenta_id:S.dest,nota:'Recibido de '+nm(S.cuenta)+extra,origen:'app'}]))}
        catch(e){$('#qaSave').disabled=false;return}
        st.qaCuenta=S.cuenta;st.qaDest=S.dest;save();QA_FREC=null;QA_HIST=null;cerrar();toast('Traspaso guardado');reload();return}
      const signo=(S.cat.tipo==='gasto'||(S.cat.tipo==='traspaso'&&S.cat.nombre.toLowerCase().includes('saliente')))?-1:1;
      const rec={fecha:S.fecha,importe:signo*v,categoria_id:S.cat.id,cuenta_id:S.cuenta,nota:S.nota||null};
      $('#qaSave').disabled=true;
      const cH=CATS.find(c=>c.nombre==='Seguro hogar Rivas'),cS=CATS.find(c=>c.nombre==='Seguro Salud Maphre');
      const rep=S.cat.grupo==='__reparto'&&cH&&cS;
      try{if(rep){const h=Math.round(v*318.11/3013.17*100)/100,tt=v.toFixed(2).replace('.',','),ex=S.nota?' · '+S.nota:'';
          const rows=[{...rec,importe:signo*(Math.round((v-h)*100)/100),categoria_id:cS.id,nota:'Parte salud del recibo Mapfre salud+hogar '+tt+ex},{...rec,importe:signo*h,categoria_id:cH.id,nota:'Parte hogar del recibo Mapfre salud+hogar '+tt+ex}];
          if(r){await q(sb.from('movimientos').update(rows[0]).eq('id',r.id));await q(sb.from('movimientos').insert({...rows[1],origen:'app'}))}else await q(sb.from('movimientos').insert(rows.map(x=>({...x,origen:'app'}))))}
        else if(r)await q(sb.from('movimientos').update(rec).eq('id',r.id));else await q(sb.from('movimientos').insert({...rec,origen:'app'}));}
      catch(e){$('#qaSave').disabled=false;return}
      st.qaCuenta=S.cuenta;save();QA_FREC=null;QA_HIST=null;cerrar();toast('Guardado');reload()};
  };
  draw();
  if(!r)setTimeout(()=>$('#qaImp')?.focus(),50);
}

async function pickCat(tipo,cb){
  if(!QA_FREC){try{const d=new Date();d.setDate(d.getDate()-150);
    const m=await q(sb.from('movimientos').select('categoria_id').gte('fecha',d.toISOString().slice(0,10)).limit(3000));
    QA_FREC={};m.forEach(x=>QA_FREC[x.categoria_id]=(QA_FREC[x.categoria_id]||0)+1)}catch(e){QA_FREC={}}}
  const P={tipo,txt:''};
  const el=document.createElement('div');el.className='qa qa-pick';document.body.appendChild(el);
  const draw=()=>{
    const t=P.txt.toLowerCase();
    const L=CATS.filter(c=>c.activa!==false&&c.tipo===P.tipo&&(!t||c.nombre.toLowerCase().includes(t)||padreDe(c).toLowerCase().includes(t)));
    const frec=t?[]:L.filter(c=>QA_FREC[c.id]).sort((a,b)=>QA_FREC[b.id]-QA_FREC[a.id]).slice(0,8);
    const grupos={};L.forEach(c=>(grupos[padreDe(c)]=grupos[padreDe(c)]||[]).push(c));
    const ks=Object.keys(grupos).sort((a,b)=>PORDEN.indexOf(a)-PORDEN.indexOf(b));
    el.innerHTML=`<div class="qa-top"><button class="qa-x" id="pkX" aria-label="Volver">←</button><b>Elige categoría</b><span></span></div>
      <div class="qa-pk-head"><input id="pkQ" placeholder="🔎 Buscar categoría" value="${esc(P.txt)}">
        <div class="qa-seg">${[['gasto','Gasto'],['ingreso','Ingreso'],['traspaso','Traspaso']].map(([k,tt])=>`<button data-t="${k}" class="${P.tipo===k?'on t-'+k:''}">${tt}</button>`).join('')}</div></div>
      <div class="qa-body">
      ${frec.length?`<div class="qa-frec"><small>Las que más usas</small><div>${frec.map(c=>`<button data-id="${c.id}">${catIco(c)}<span>${esc(c.nombre)}</span></button>`).join('')}</div></div>`:''}
      ${ks.map(k=>`<div class="qa-grp"><div class="qa-gh">${circ(PADRES[k][0],PADRES[k][1],1)}<b>${esc(k)}</b></div>
        ${grupos[k].map(c=>`<button class="qa-it" data-id="${c.id}">${catIco(c)}<span>${esc(c.nombre)}</span></button>`).join('')}</div>`).join('')||'<p class="muted" style="padding:16px">Ninguna categoría con ese nombre.</p>'}
      </div>`;
    const qi=$('#pkQ');qi.oninput=()=>{P.txt=qi.value;const pos=qi.selectionStart;draw();const n=$('#pkQ');n.focus();n.setSelectionRange(pos,pos)};
    $('#pkX').onclick=()=>el.remove();
    el.querySelectorAll('.qa-seg [data-t]').forEach(b=>b.onclick=()=>{P.tipo=b.dataset.t;draw()});
    el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const c=CATS.find(x=>x.id==b.dataset.id);el.remove();cb(c)});
  };
  draw();
}

$('#fab').onclick=()=>movForm(null,route);

/* ---------- próxima revisión de coches ---------- */
function revInfo(v,kmAct){if(!v.prox_rev_fecha&&!v.prox_rev_km)return null;
  const dias=v.prox_rev_fecha?Math.round((new Date(v.prox_rev_fecha+'T12:00:00')-new Date())/864e5):null;
  const kmF=v.prox_rev_km&&kmAct!=null?(+v.prox_rev_km)-kmAct:null;
  const urg=(dias!=null&&dias<=0)||(kmF!=null&&kmF<=0)?'ya':(dias!=null&&dias<=60)||(kmF!=null&&kmF<=2000)?'pronto':'ok';
  const t=[];if(dias!=null)t.push(dias<=0?'fecha pasada':dias<62?`faltan ${dias} días`:`faltan ${Math.round(dias/30.44)} meses`);if(kmF!=null)t.push(kmF<=0?'km superados':`faltan ${n2(kmF,0)} km`);
  return {dias,kmF,urg,txt:t.join(' · ')}}
function revCard(v,kmAct){const r=revInfo(v,kmAct);if(!r)return '';const col=r.urg==='ya'?'#e5484d':r.urg==='pronto'?'#f0a030':'#2bb673';
  return `<div class="card" style="border-left:5px solid ${col}"><h3>🔧 Próxima revisión${r.urg==='ya'?' · ¡toca ya!':r.urg==='pronto'?' · se acerca':''}</h3>
   <p style="margin:4px 0">${v.prox_rev_fecha?'<b>'+MESL[+v.prox_rev_fecha.slice(5,7)-1]+' de '+v.prox_rev_fecha.slice(0,4)+'</b>':''}${v.prox_rev_fecha&&v.prox_rev_km?' o ':''}${v.prox_rev_km?'<b>'+n2(v.prox_rev_km,0)+' km</b>':''}${v.prox_rev_fecha&&v.prox_rev_km?' (lo que llegue antes)':''}</p>
   <p class="muted" style="margin:4px 0">${esc(r.txt)}${kmAct!=null?' · ahora '+n2(kmAct,0)+' km':''}</p>${v.prox_rev_que?`<p style="margin:4px 0">${esc(v.prox_rev_que)}</p>`:''}</div>`}
/* ---------- Descargar Excel: rellena la plantilla del usuario con los datos de la app ---------- */
const XNS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const XRNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const xColN=s=>{let n=0;for(const ch of s)n=n*26+ch.charCodeAt(0)-64;return n};
const xColL=n=>{let s='';while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=(n-m-1)/26}return s};
const xRef=r=>{const m=/^([A-Z]+)(\d+)$/.exec(r);return {c:xColN(m[1]),r:+m[2]}};
const xNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const xSerial=f=>{const [y,m,d]=f.split('-').map(Number);return (Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5};
const xNum=v=>String(Math.round(v*100)/100);
function xSheet(doc,sst){
  const sd=doc.getElementsByTagNameNS(XNS,'sheetData')[0];
  const rows=new Map();for(const r of Array.from(sd.children))rows.set(+r.getAttribute('r'),r);
  const S={doc,sd,rows,
    row(n,create){let r=rows.get(n);if(r||!create)return r;r=doc.createElementNS(XNS,'row');r.setAttribute('r',n);
      let nx=null;for(const [k,el] of rows)if(k>n&&(!nx||k<+nx.getAttribute('r')))nx=el;sd.insertBefore(r,nx);rows.set(n,r);return r},
    cell(n,c,create,styleFrom){const r=S.row(n,create);if(!r)return null;const ref=xColL(c)+n;let nx=null;
      for(const el of Array.from(r.children)){const cc=xRef(el.getAttribute('r')).c;if(cc===c)return el;if(cc>c){nx=el;break}}
      if(!create)return null;const el=doc.createElementNS(XNS,'c');el.setAttribute('r',ref);
      if(styleFrom!=null&&styleFrom!=='')el.setAttribute('s',styleFrom);r.removeAttribute('spans');r.insertBefore(el,nx);return el},
    text(n,c){const el=S.cell(n,c);if(!el)return '';const t=el.getAttribute('t');
      if(t==='s'){const v=el.getElementsByTagNameNS(XNS,'v')[0];return v?sst[+v.textContent]||'':''}
      if(t==='inlineStr'){return Array.from(el.getElementsByTagNameNS(XNS,'t')).map(x=>x.textContent).join('')}
      const v=el.getElementsByTagNameNS(XNS,'v')[0];return v?v.textContent:''},
    style(n,c){const el=S.cell(n,c);return el?el.getAttribute('s'):null},
    clear(el){if(!el)return;while(el.firstChild)el.removeChild(el.firstChild);el.removeAttribute('t')},
    num(n,c,v,st){const el=S.cell(n,c,true,st);S.clear(el);const x=doc.createElementNS(XNS,'v');x.textContent=xNum(v);el.appendChild(x)},
    fml(n,c,f,st){const el=S.cell(n,c,true,st);S.clear(el);const x=doc.createElementNS(XNS,'f');x.textContent=f.replace(/^=/,'');el.appendChild(x)},
    str(n,c,s,st){const el=S.cell(n,c,true,st);S.clear(el);el.setAttribute('t','inlineStr');const is=doc.createElementNS(XNS,'is'),t=doc.createElementNS(XNS,'t');
      t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=s;is.appendChild(t);el.appendChild(is)},
    maxRow(){return Math.max(0,...rows.keys())},
    find(re,cols){for(const [n] of [...rows].sort((a,b)=>a[0]-b[0]))for(const c of cols)if(re.test(S.text(n,c)))return {r:n,c};return null}};
  return S}
/* Rellena una hoja de año. D: {anio, mesHasta, movs:[{fecha,importe,categoria_id,cuenta_id,nota}], cats, ctas, saldos, hoy} */
function xRellenaAnio(S,D,nueva){
  const A=n=>xNorm(S.text(n,1));const max=S.maxRow();
  let hdr=0,totG=0,ing=0,totI=0,ahF=0;
  for(let n=1;n<=Math.min(max,200);n++){const a=A(n);
    if(!hdr&&/^gastos/.test(a)&&xNorm(S.text(n,2))==='ene')hdr=n;
    else if(hdr&&!totG&&/^total gastos/.test(a))totG=n;
    else if(totG&&!ing&&/^ingresos/.test(a))ing=n;
    else if(ing&&!totI&&/^total ingresos/.test(a))totI=n;
    else if(/^ahorro final de mes/.test(a))ahF=n}
  if(!hdr||!totG)throw new Error('No encuentro la tabla de GASTOS en la hoja '+D.anio);
  if(nueva){S.str(hdr,1,'GASTOS '+D.anio,S.style(hdr,1));
    const lim=[[hdr+1,totG-1],[ing+1,(totI||ing+1)-1]];if(ahF)lim.push([ahF,ahF]);
    for(const [a,b] of lim)for(let n=a;n<=b;n++)for(let c=2;c<=13;c++){const el=S.cell(n,c);if(el)S.clear(el)}}
  // filas por categoría
  const filas={gasto:[],ingreso:[]};
  for(let n=hdr+1;n<totG;n++)filas.gasto.push([n,A(n)]);
  if(ing&&totI)for(let n=ing+1;n<totI;n++)filas.ingreso.push([n,A(n)]);
  const filaDe={};
  for(const c of D.cats){if(!c.excel_fila||!filas[c.tipo])continue;const l=xNorm(c.excel_fila);
    const f=filas[c.tipo].find(([,a])=>a===l)||filas[c.tipo].find(([,a])=>a.startsWith(l));if(f)filaDe[c.id]=f[0]}
  const celdas={};const sinFila=new Set();
  for(const m of D.movs){const c=D.catById[m.categoria_id];if(!c||(c.tipo!=='gasto'&&c.tipo!=='ingreso'))continue;
    const n=filaDe[c.id];if(!n){sinFila.add(c.nombre);continue}const mes=+m.fecha.slice(5,7);if(mes>D.mesHasta)continue;
    const k=n+'|'+mes;(celdas[k]=celdas[k]||[]).push(c.tipo==='gasto'?-m.importe:+m.importe)}
  let nCel=0;
  for(const [k,vs] of Object.entries(celdas)){const [n,mes]=k.split('|').map(Number);const st=S.style(n,mes+1)??S.style(n,2);
    if(vs.length===1)S.num(n,mes+1,vs[0],st);else S.fml(n,mes+1,'='+vs.map(xNum).join('+').replace(/\+-/g,'-'),st);nCel++}
  // movimientos
  const mv=S.find(/^MOVIMIENTOS$/i,[1]);let nMov=0;
  if(mv){const h=mv.r+1;const col={};for(let c=1;c<=20;c++){const t=xNorm(S.text(h,c));
      const k=t==='fecha'?'f':/^cuenta/.test(t)?'cu':/ingreso o gasto|^tipo$/.test(t)?'t':t==='cantidad'||t==='importe'?'i':t==='concepto'||t==='categoria'?'ca':t==='nota'?'no':null;
      if(k&&!col[k])col[k]=c;if(t==='saldos de cuentas'||t==='cuenta'&&col.cu&&col.cu!==c)break}
    const cs=Object.values(col);const st={};for(const c of cs)st[c]=S.style(h+1,c);
    const stTot=S.style(h+1,col.t||2);
    for(let n=h+1;n<=S.maxRow();n++)for(const c of cs){const el=S.cell(n,c);if(el)S.clear(el)}
    const L=D.movs.filter(m=>{const c=D.catById[m.categoria_id];return c&&(c.tipo==='gasto'||c.tipo==='ingreso')&&c.id!==52}).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:a.id-b.id);
    let n=h+1;for(const m of L){const c=D.catById[m.categoria_id];
      if(col.f)S.num(n,col.f,xSerial(m.fecha),st[col.f]);if(col.t)S.str(n,col.t,c.tipo==='ingreso'?'Ingreso':'Gasto',st[col.t]);
      if(col.i)S.num(n,col.i,Math.abs(+m.importe)*(c.tipo==='ingreso'&&+m.importe<0||c.tipo==='gasto'&&+m.importe>0?-1:1),st[col.i]);
      if(col.cu)S.str(n,col.cu,(D.ctaById[m.cuenta_id]||{}).nombre||'',st[col.cu]);if(col.ca)S.str(n,col.ca,c.nombre,st[col.ca]);
      if(col.no&&m.nota)S.str(n,col.no,m.nota,st[col.no]);n++}
    nMov=L.length;const last=n-1;
    if(col.t&&col.i&&last>h){S.str(n+1,col.t,'Total gastos',stTot);S.fml(n+1,col.i,`SUMIF(${xColL(col.t)}${h+1}:${xColL(col.t)}${last},"Gasto",${xColL(col.i)}${h+1}:${xColL(col.i)}${last})`,st[col.i]);
      S.str(n+2,col.t,'Total ingresos',stTot);S.fml(n+2,col.i,`SUMIF(${xColL(col.t)}${h+1}:${xColL(col.t)}${last},"Ingreso",${xColL(col.i)}${h+1}:${xColL(col.i)}${last})`,st[col.i])}}
  // saldos
  let nSal=0;const sb_=S.find(/^SALDOS DE CUENTAS$/i,Array.from({length:20},(_,i)=>i+1));
  if(sb_&&D.saldos){const h=sb_.r+1;let cC=0,cS=0,cF=0;for(let c=1;c<=26;c++){const t=xNorm(S.text(h,c));if(t==='cuenta')cC=c;else if(t==='saldo')cS=c;else if(t==='a fecha')cF=c}
    if(cC&&cS)for(let n=h+1;n<=h+40;n++){const nm=xNorm(S.text(n,cC));if(!nm)continue;const s=D.saldos.find(x=>xNorm(x.nombre)===nm);
      if(s){S.num(n,cS,+s.saldo,S.style(n,cS));if(cF)S.num(n,cF,xSerial(D.hoy),S.style(n,cF));nSal++}}}
  // bloque AHORROS TOTALES (Sabadell = Trade Republic desde mitad de 2026)
  const at=D.saldos?S.find(/^AHORROS TOTALES$/i,[1]):null;
  if(at){const AL=[[/ibercaja/,'ibercaja'],[/unicaja/,'unicaja'],[/efectivo/,'efectivo'],[/(sabadell|trade ?republic).*fer/,'trade republic fer'],[/(sabadell|trade ?republic).*marina/,'trade republic marina'],[/axa.*fer/,'axa fer'],[/axa.*marina/,'axa marina']];
    for(let n=at.r+1;n<=at.r+20;n++){const l=xNorm(S.text(n,1));if(!l)continue;if(/^total/.test(l))break;const al=AL.find(([re])=>re.test(l));if(!al)continue;
      const s=D.saldos.find(x=>xNorm(x.nombre)===al[1]);if(s){S.num(n,2,+s.saldo,S.style(n,2));nSal++}}}
  return {nCel,nMov,nSal,sinFila:[...sinFila]}}
async function xGenera(b64,datos){
  const zip=await JSZip.loadAsync(b64,{base64:true});const P=new DOMParser(),X=new XMLSerializer();
  const rd=async p=>P.parseFromString(await zip.file(p).async('string'),'application/xml');const wr=(p,d)=>zip.file(p,X.serializeToString(d));
  const sstF=zip.file('xl/sharedStrings.xml');const sst=[];
  if(sstF){const d=P.parseFromString(await sstF.async('string'),'application/xml');for(const si of Array.from(d.getElementsByTagNameNS(XNS,'si')))sst.push(Array.from(si.getElementsByTagNameNS(XNS,'t')).map(t=>t.textContent).join(''))}
  const wb=await rd('xl/workbook.xml'),rels=await rd('xl/_rels/workbook.xml.rels'),ct=await rd('[Content_Types].xml');
  const RL=Array.from(rels.documentElement.children);const tgt=id=>{const r=RL.find(x=>x.getAttribute('Id')===id);let t=r.getAttribute('Target');return t.startsWith('/')?t.slice(1):'xl/'+t};
  const sheetsEl=wb.getElementsByTagNameNS(XNS,'sheets')[0];
  const hojas=()=>Array.from(sheetsEl.children).map(s=>({el:s,name:s.getAttribute('name'),path:tgt(s.getAttributeNS(XRNS,'id'))}));
  const res=[];const hoy=datos.hoy,yH=+hoy.slice(0,4);
  for(const Y of datos.anios){
    let h=hojas().find(s=>s.name===String(Y)),nueva=false;
    if(!h){if(Y!==yH)continue;const src=hojas().find(s=>s.name===String(Y-1))||hojas().find(s=>/^\d{4}$/.test(s.name));if(!src)continue;
      let xml=await zip.file(src.path).async('string');
      xml=xml.replace(/<(drawing|legacyDrawing|legacyDrawingHF|picture|tableParts|oleObjects|controls)\b[^>]*?(\/>|>[\s\S]*?<\/\1>)/g,'').replace(/<hyperlinks>[\s\S]*?<\/hyperlinks>/g,'').replace(/<dimension [^>]*\/>/,'');
      const nums=Object.keys(zip.files).map(f=>/^xl\/worksheets\/sheet(\d+)\.xml$/.exec(f)).filter(Boolean).map(m=>+m[1]);const N=Math.max(0,...nums)+1;
      const path=`xl/worksheets/sheet${N}.xml`;zip.file(path,xml);
      const rid='rIdX'+N;const rel=rels.createElementNS(rels.documentElement.namespaceURI,'Relationship');rel.setAttribute('Id',rid);
      rel.setAttribute('Type','http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet');rel.setAttribute('Target',`worksheets/sheet${N}.xml`);rels.documentElement.appendChild(rel);RL.push(rel);
      const ov=ct.createElementNS(ct.documentElement.namespaceURI,'Override');ov.setAttribute('PartName','/'+path);ov.setAttribute('ContentType','application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml');ct.documentElement.appendChild(ov);
      const sid=Math.max(0,...Array.from(sheetsEl.children).map(s=>+s.getAttribute('sheetId')))+1;
      const se=wb.createElementNS(XNS,'sheet');se.setAttribute('name',String(Y));se.setAttribute('sheetId',sid);se.setAttributeNS(XRNS,'r:id',rid);
      sheetsEl.insertBefore(se,sheetsEl.firstElementChild);
      for(const dn of Array.from(wb.getElementsByTagNameNS(XNS,'definedName')))if(dn.hasAttribute('localSheetId'))dn.setAttribute('localSheetId',+dn.getAttribute('localSheetId')+1);
      for(const bv of Array.from(wb.getElementsByTagNameNS(XNS,'workbookView'))){bv.setAttribute('activeTab','0');bv.removeAttribute('firstSheet')}
      for(const s of hojas()){if(s.path===path)continue;const f=zip.file(s.path);if(!f)continue;const t=await f.async('string');if(/tabSelected="1"/.test(t))zip.file(s.path,t.replace(/ tabSelected="1"/g,''))}
      h=hojas().find(s=>s.name===String(Y));nueva=true}
    const doc=P.parseFromString(await zip.file(h.path).async('string'),'application/xml');const S=xSheet(doc,sst);
    if(nueva){const sv=doc.getElementsByTagNameNS(XNS,'sheetView')[0];if(sv)sv.setAttribute('tabSelected','1')}
    const r=xRellenaAnio(S,{...datos,anio:Y,mesHasta:Y<yH?12:+hoy.slice(5,7),movs:datos.movs.filter(m=>m.fecha.startsWith(Y+'-')),saldos:Y===yH?datos.saldos:null},nueva);
    const dim=doc.getElementsByTagNameNS(XNS,'dimension')[0];if(dim)dim.parentNode.removeChild(dim);
    wr(h.path,doc);res.push({anio:Y,nueva,...r})}
  // recálculo al abrir y sin calcChain
  let cp=wb.getElementsByTagNameNS(XNS,'calcPr')[0];if(!cp){cp=wb.createElementNS(XNS,'calcPr');wb.documentElement.appendChild(cp)}cp.setAttribute('fullCalcOnLoad','1');
  if(zip.file('xl/calcChain.xml')){zip.remove('xl/calcChain.xml');for(const r of Array.from(rels.documentElement.children))if(/calcChain/.test(r.getAttribute('Target')))r.parentNode.removeChild(r);
    for(const o of Array.from(ct.documentElement.children))if(/calcChain/.test(o.getAttribute('PartName')||''))o.parentNode.removeChild(o)}
  wr('xl/workbook.xml',wb);wr('xl/_rels/workbook.xml.rels',rels);wr('[Content_Types].xml',ct);
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  return {blob,res}}


let JSZIP_OK=null;
function cargaJsZip(){if(window.JSZip)return Promise.resolve();if(JSZIP_OK)return JSZIP_OK;JSZIP_OK=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=ok;s.onerror=()=>{JSZIP_OK=null;ko(new Error('No se pudo cargar el generador de Excel (¿sin conexión?)'))};document.head.appendChild(s)});return JSZIP_OK}
async function descargaExcel(btn){
  const t0=btn?btn.textContent:'';if(btn){btn.disabled=true;btn.textContent='⏳ Preparando Excel…'}
  try{await cargaJsZip();
    const pl=(await q(sb.from('app_plantillas').select('nombre,archivo_b64').order('id',{ascending:false}).limit(1)))[0];
    if(!pl)throw new Error('Primero sube tu Excel como plantilla (botón «Cambiar plantilla»).');
    const hoy=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),yH=+hoy.slice(0,4);
    const anios=[];for(let y=2026;y<=yH;y++)anios.push(y);
    const [movs,sal]=await Promise.all([all('movimientos',b=>b.gte('fecha','2026-01-01').lte('fecha',hoy).order('id')),q(sb.from('v_saldos').select('*'))]);
    const D={hoy,anios,movs,cats:CATS,ctas:CTAS,saldos:sal,catById:Object.fromEntries(CATS.map(c=>[c.id,c])),ctaById:Object.fromEntries(CTAS.map(c=>[c.id,c]))};
    const {blob,res}=await xGenera(pl.archivo_b64,D);
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`ECONO_${hoy}.xlsx`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
    const nv=res.filter(r=>r.nueva).map(r=>r.anio);const sf=[...new Set(res.flatMap(r=>r.sinFila))];
    toast(`✅ Excel descargado · ${res.reduce((a,r)=>a+r.nMov,0)} movimientos`+(nv.length?` · hoja ${nv.join(', ')} creada`:'')+(sf.length?` · sin fila en el Excel: ${sf.join(', ')}`:''))}
  catch(e){alert('No se pudo generar el Excel: '+(e.message||e))}
  finally{if(btn){btn.disabled=false;btn.textContent=t0}}}
async function subePlantilla(file){
  if(!/\.xlsx$/i.test(file.name))return alert('Tiene que ser un archivo .xlsx');
  const b64=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=ko;r.readAsDataURL(file)});
  await q(sb.from('app_plantillas').insert({nombre:file.name,archivo_b64:b64,tam:file.size}));
  const old=await q(sb.from('app_plantillas').select('id').order('id',{ascending:false}).range(3,50));if(old.length)await q(sb.from('app_plantillas').delete().in('id',old.map(o=>o.id)));
  toast('✅ Plantilla actualizada: '+file.name)}

async function inicio(){
  const y=new Date().getFullYear(),m=new Date().getMonth()+1;
  const ini=`${y}-${String(m).padStart(2,'0')}-01`;
  const [mov,res]=await Promise.all([
    q(sb.from('movimientos').select('*').gte('fecha',ini).order('fecha',{ascending:false}).limit(1000)),
    q(sb.from('v_resumen_mensual').select('*').gte('anio',y-1))]);
  let avis='';try{const VR=VEH.filter(v=>v.activo&&(v.prox_rev_fecha||v.prox_rev_km));if(VR.length){const ids=VR.map(v=>v.id);
    const [e1,e2]=await Promise.all([q(sb.from('vehiculo_energia').select('vehiculo_id,km').in('vehiculo_id',ids).not('km','is',null).order('km',{ascending:false}).limit(200)),q(sb.from('vehiculo_mantenimiento').select('vehiculo_id,km').in('vehiculo_id',ids).not('km','is',null).order('km',{ascending:false}).limit(200))]);
    avis=VR.map(v=>{const ks=[...e1,...e2].filter(r=>r.vehiculo_id===v.id).map(r=>+r.km);const r=revInfo(v,ks.length?Math.max(...ks):null);
      return r&&r.urg!=='ok'?`<a class="card" href="#coches" data-cv="${v.id}" style="display:block;border-left:5px solid ${r.urg==='ya'?'#e5484d':'#f0a030'};text-decoration:none;color:inherit">🔧 <b>${esc(v.nombre)}</b>: ${r.urg==='ya'?'toca la revisión':'se acerca la revisión'} <span class="muted">(${esc(r.txt)})</span></a>`:''}).join('')}}catch(e){}
  try{const cl=await q(sb.from('comparador_luz').select('id,casa,fecha,ahorro,mejor,visto,error').is('error',null).order('id',{ascending:false}).limit(10));const aj=await q(sb.from('comparador_ajustes').select('*'));
    const ult={};for(const r of cl)if(!ult[r.casa])ult[r.casa]=r;
    avis+=Object.values(ult).filter(r=>!r.visto&&r.mejor&&+r.ahorro>=(+(aj.find(a=>a.casa===r.casa)||{}).aviso_min||30)).map(r=>`<div class="card cmpav" data-cmp="${r.id}" data-cc="${esc(r.casa)}" style="border-left:5px solid #1c8a4a">💡 <b>Luz ${esc(r.casa)}</b>: con ${esc(r.mejor.oferta)} (${esc(r.mejor.comercializadora)}) ahorrarías unos <b>${eur(+r.ahorro)}/año</b> <button class="btn sm" data-cmpx="${r.id}">✕</button></div>`).join('')}catch(e){}
  const tipo=id=>CATS.find(c=>c.id===id)?.tipo;
  const g=-mov.filter(x=>tipo(x.categoria_id)==='gasto').reduce((a,b)=>a+ +b.importe,0);
  const i=mov.filter(x=>tipo(x.categoria_id)==='ingreso').reduce((a,b)=>a+ +b.importe,0);
  const porMes={};res.forEach(r=>{const k=r.anio*100+r.mes;porMes[k]=porMes[k]||{g:0,i:0};porMes[k][r.tipo==='gasto'?'g':'i']+= +r.importe});
  const prev=Object.entries(porMes).filter(([k])=>+k<y*100+m).sort((a,b)=>b[0]-a[0]).slice(0,12);
  const mediaG=prev.length?prev.reduce((a,[,v])=>a+v.g,0)/prev.length:0;
  const grupos={};mov.forEach(x=>{const c=CATS.find(c=>c.id===x.categoria_id);if(c?.tipo==='gasto'){const k=c.grupo||c.nombre;grupos[k]=(grupos[k]||0)-x.importe}});
  const top=Object.entries(grupos).sort((a,b)=>b[1]-a[1]).slice(0,8);const tmax=top[0]?.[1]||1;
  const ult=Array.from({length:12},(_,k)=>{const d=new Date(y,m-12+k,1);const kk=d.getFullYear()*100+d.getMonth()+1;return {l:MES[d.getMonth()],y:MES[d.getMonth()]+' '+String(d.getFullYear()).slice(2),v:porMes[kk]?.g||0}});
  $('#hSub').textContent=MESL[m-1]+' de '+y;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const inst=standalone||st.noInst?'':`<div class="card" id="cInst" style="border-left:5px solid var(--acc)"><div class="tools" style="margin:0"><div><b>📲 Instala la app en el móvil</b><div class="muted" id="tInst">${ios?'En el iPhone: toca el botón Compartir (el cuadrado con la flecha) y luego «Añadir a pantalla de inicio».':window.__bip?'Se abrirá a pantalla completa, sin la barra de direcciones.':'En Chrome: menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».'}</div></div>
    <div style="display:flex;gap:6px">${!ios?`<button class="btn pri sm" id="bInst" ${window.__bip?'':'hidden'}>Instalar</button>`:''}<button class="btn sm" id="bNoInst">✕</button></div></div></div>`;
  const xlsCard=`<div class="card xls"><div><b>📊 Excel ECONO</b><div class="muted">Tu Excel con todos los datos de la app a día de hoy</div></div><div class="xls-b"><button class="btn pri" id="bXls">⬇️ Descargar Excel</button><label class="btn sm ghost" style="cursor:pointer">Cambiar plantilla<input type="file" id="fXls" accept=".xlsx" hidden></label></div></div>`;
  const accesos=`<div class="accesos">${NAV.filter(n=>n[0]!=='inicio').map(([k,ic,t])=>`<a class="acc-t" href="#${k}"><span class="acc-i">${ic}</span><span>${esc(t)}</span></a>`).join('')}</div>`;
  $('#view').innerHTML=`${inst}${avis}${accesos}${xlsCard}
    <div class="card"><h3>Gastos de los últimos 12 meses</h3><div class="fig" id="figU"></div></div>`;
  document.querySelectorAll('[data-cmpx]').forEach(b=>b.onclick=async e=>{e.stopPropagation();await q(sb.from('comparador_luz').update({visto:true}).eq('id',+b.dataset.cmpx));b.closest('.card').remove()});
  document.querySelectorAll('.cmpav').forEach(d=>d.onclick=()=>{st.lc=d.dataset.cc;save();location.hash='#luz'});
  $('#bXls').onclick=e=>descargaExcel(e.currentTarget);$('#fXls').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)subePlantilla(f)};
  document.querySelectorAll('[data-cv]').forEach(a=>a.onclick=()=>{st.cv=+a.dataset.cv;save()});{const bi=$('#bInst'),bn=$('#bNoInst');if(bn)bn.onclick=()=>{st.noInst=1;save();$('#cInst').remove()};
    const show=()=>{if(bi&&window.__bip){bi.hidden=false;$('#tInst').textContent='Se abrirá a pantalla completa, sin la barra de direcciones.'}};show();window.addEventListener('bip',show,{once:true});
    if(bi)bi.onclick=async()=>{const e=window.__bip;if(!e)return;e.prompt();const r=await e.userChoice;window.__bip=null;if(r.outcome==='accepted')$('#cInst').remove()}}bars($('#figU'),ult,{color:'var(--acc)',dentro:'abajo',suf:' €',min:'y'});
}
const hoyL=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function itemMov(x,k){const c=CATS.find(c=>c.id===x.categoria_id);const cu=CTAS.find(c=>c.id===x.cuenta_id);
  const fut=x.fecha>hoyL();
  return `<div class="it${fut?' fut':''}" data-k="${k}"><div><div>${esc(c?.nombre||'—')}${fut?' <span class="chip">⏳ programado</span>':''}</div><div class="muted">${fut?'Se aplica el ':''}${fdate(x.fecha)} · ${esc(cu?.nombre||'')}${x.nota?' · '+esc(x.nota):''}</div></div><div class="amt ${x.importe<0?'neg':'pos'}">${eur(x.importe)}</div></div>`}

async function movs(){
  {const R=await all('v_resumen_mensual',b=>b.gte('anio',new Date().getFullYear()-4));const m={};
    R.forEach(r=>{const k=r.anio*100+r.mes;m[k]=m[k]||{i:0,g:0};m[k][r.tipo==='gasto'?'g':'i']+= +r.importe});var RM=m}
const now=new Date(),kNow=now.getFullYear()*100+now.getMonth()+1;
  const keys=[];{let y=now.getFullYear(),mm=now.getMonth()+1;for(let n=0;n<36;n++){keys.unshift(y*100+mm);mm--;if(mm<1){mm=12;y--}}}
  {const fut=Object.keys(RM).map(Number).filter(k=>k>kNow&&(RM[k].i||RM[k].g)).sort((a,b)=>a-b);if(fut.length){let k=kNow;const fin=fut[fut.length-1];while(k<fin){let y=Math.floor(k/100),mm=k%100+1;if(mm>12){mm=1;y++}k=y*100+mm;keys.push(k)}}}
  const prevK=(k,n)=>{let y=Math.floor(k/100),mm=k%100-n;while(mm<1){mm+=12;y--}return y*100+mm};
  const media=k=>{const ks=[];for(let n=1;n<=12;n++){const p=prevK(k,n);if(RM[p])ks.push(RM[p])}if(!ks.length)return null;const L=ks.length;const i=ks.reduce((a,b)=>a+b.i,0)/L,g=ks.reduce((a,b)=>a+b.g,0)/L;return{i,g,a:i-g,n:L}};
  const card=k=>{const d=RM[k]||{i:0,g:0},a=d.i-d.g,mm=k%100,y=Math.floor(k/100),M=media(k),cur=k===kNow;
    const pct=d.i?Math.round(a/d.i*100):null;
    return `<div class="mc" data-k="${k}"><div class="mc-h"><b>${MESL[mm-1]} ${y}</b>${cur?'<span class="mc-tag">hasta hoy</span>':k>kNow?'<span class="mc-tag">⏳ programado</span>':''}</div>
     <div class="mc-r ing"><span>Ingresos</span><b>${eur(d.i)}</b></div><div class="mc-r gas"><span>Gastos</span><b>${eur(d.g)}</b></div>
     <div class="mc-r aho"><span>Ahorro${pct!=null?` <small>(${pct} %)</small>`:''}</span><b>${eur(a)}</b></div>
     ${M?`<div class="mc-m"><div class="mc-mt">Media de los ${M.n} meses anteriores</div><div class="mc-mg"><span class="ing">${eur(M.i)}</span><span class="gas">${eur(M.g)}</span><span class="aho">${eur(M.a)}</span></div>
       <div class="mc-cmp">${cur||k>kNow?'Llevas':'Fue'} ${a>=M.a?'<b class="ing">'+eur(a-M.a)+' más</b>':'<b class="gas">'+eur(M.a-a)+' menos</b>'} de ahorro que la media</div></div>`:''}
     <button class="mc-more" data-des="${k}">Ver desglose por categorías ▾</button></div>`};
  const selK=st.anio*100+st.mes;
  $('#view').innerHTML=`<div class="card sav" id="mSav"><div class="sav-h"><span>Ahorro total</span><b class="muted">…</b></div></div><div class="mcar-w"><div class="mcar" id="mCar"><div class="mc-sp"></div>${keys.map(card).join('')}<div class="mc-sp"></div></div></div>
    <div id="mDes"></div><div id="mExtra"></div>
    <div class="tools"><select id="mCat"><option value="">Todas las categorías</option>${CATS.map(c=>`<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select><input id="mBus" placeholder="Buscar en notas o categoría"></div>
    <div class="card list" id="mLst"></div>`;
  const car=$('#mCar');const go=(k,smooth)=>{const el=car.querySelector(`.mc[data-k="${k}"]`)||car.querySelector('.mc:last-of-type');const d=el.getBoundingClientRect().left-car.getBoundingClientRect().left-(car.clientWidth-el.clientWidth)/2;car.scrollTo({left:car.scrollLeft+d,behavior:smooth?'smooth':'auto'})};
  requestAnimationFrame(()=>go(selK));
  let mov=[],tmo,cargando=0;
  const extra=()=>{const kSel=st.anio*100+st.mes;const tipo=id=>CATS.find(c=>c.id===id)?.tipo;
    const grupos={};mov.forEach(x=>{const c=CATS.find(c=>c.id===x.categoria_id);if(c?.tipo==='gasto'){const k=c.grupo||c.nombre;grupos[k]=(grupos[k]||0)-x.importe}});
    const top=Object.entries(grupos).sort((a,b)=>b[1]-a[1]).slice(0,8);const tmax=top[0]?.[1]||1;
    const ult=Array.from({length:12},(_,k)=>{const d=new Date(st.anio,st.mes-12+k,1);const kk=d.getFullYear()*100+d.getMonth()+1;return {l:MES[d.getMonth()],v:RM[kk]?.g||0}});
    $('#mExtra').innerHTML=`<div class="card"><h3>En qué se va ${kSel===kNow?'este mes':'en '+MESL[st.mes-1]}</h3>${top.map(([k,v])=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span>${esc(k)}</span><b>${eur(v)}</b></div><div class="bar acc" style="width:${(v/tmax*100).toFixed(1)}%"></div></div>`).join('')||'<p class="muted">No hay gastos apuntados.</p>'}</div>`};
  const OPEN=st.mdesG=st.mdesG||{};
  const desglose=()=>{const el=$('#mDes');if(!st.mdes){el.innerHTML='';car.querySelectorAll('.mc-more').forEach(b=>b.textContent='Ver desglose por categorías ▾');return}
    car.querySelectorAll('.mc-more').forEach(b=>b.textContent=+b.dataset.des===st.anio*100+st.mes?'Ocultar desglose ▴':'Ver desglose por categorías ▾');
    const sec=tipo=>{const P={};mov.forEach(x=>{const c=CATS.find(c=>c.id===x.categoria_id);if(!c||c.tipo!==tipo)return;const pd=padreDe(c);const v=tipo==='gasto'?-x.importe:+x.importe;
        P[pd]=P[pd]||{t:0,c:{}};P[pd].t+=v;const o=P[pd].c[c.id]=P[pd].c[c.id]||{c,t:0,n:0};o.t+=v;o.n++});
      const ks=Object.keys(P).sort((a,b)=>(PORDEN.indexOf(a)+1||99)-(PORDEN.indexOf(b)+1||99));const tot=ks.reduce((a,k)=>a+P[k].t,0);
      if(!ks.length)return `<p class="muted">Sin ${tipo==='gasto'?'gastos':'ingresos'} apuntados.</p>`;
      return ks.map(k=>{const g=P[k],id=tipo+'|'+k,op=!!OPEN[id],col=(PADRES[k]||PADRES.Otros)[1];
        const cs=Object.values(g.c).sort((a,b)=>(a.c.orden??999)-(b.c.orden??999)||a.c.nombre.localeCompare(b.c.nombre));
        return `<div class="dg"><button class="dg-h" data-dg="${esc(id)}">${circ((PADRES[k]||PADRES.Otros)[0],col)}<span class="dg-n">${esc(k)}<small>${cs.length} categoría${cs.length>1?'s':''} · ${tot?Math.round(g.t/tot*100):0} %</small></span><b>${eur(g.t)}</b><span class="dg-ch">${op?'▴':'▾'}</span></button>
          ${op?`<div class="dg-b">${cs.map(o=>`<button class="dg-r" data-dgc="${o.c.id}"><span>${esc(o.c.nombre)} <small class="muted">· ${o.n} mov.</small></span><b>${eur(o.t)}</b></button>`).join('')}</div>`:''}</div>`}).join('')+`<div class="dg-tot"><span>Total</span><b>${eur(tot)}</b></div>`};
    el.innerHTML=`<div class="card dgc"><div class="tools"><h3>Desglose de ${MESL[st.mes-1]} ${st.anio}</h3><button class="btn sm" id="dgAll">${Object.values(OPEN).some(Boolean)?'Plegar todo':'Desplegar todo'}</button></div>
      <h4 class="dg-t gas">Gastos</h4>${sec('gasto')}<h4 class="dg-t ing">Ingresos</h4>${sec('ingreso')}<p class="muted" style="font-size:12px;margin:8px 0 0">Los traspasos entre cuentas no cuentan. Toca una categoría para ver sus movimientos abajo.</p></div>`;
    el.querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>{OPEN[b.dataset.dg]=!OPEN[b.dataset.dg];save();desglose()});
    el.querySelector('#dgAll').onclick=()=>{const any=Object.values(OPEN).some(Boolean);el.querySelectorAll('[data-dg]').forEach(b=>OPEN[b.dataset.dg]=!any);save();desglose()};
    el.querySelectorAll('[data-dgc]').forEach(b=>b.onclick=()=>{$('#mCat').value=b.dataset.dgc;draw();$('#mLst').scrollIntoView({behavior:'smooth'})})};
  const draw=()=>{const t=($('#mBus').value||'').toLowerCase(),cf=$('#mCat').value;
    const L=mov.filter(x=>(!cf||x.categoria_id==cf)&&(!t||(CATS.find(c=>c.id===x.categoria_id)?.nombre+' '+(x.nota||'')).toLowerCase().includes(t)));
    const tp=x=>CATS.find(c=>c.id===x.categoria_id)?.tipo;const ing=L.filter(x=>tp(x)==='ingreso').reduce((a,b)=>a+ +b.importe,0),gas=-L.filter(x=>tp(x)==='gasto').reduce((a,b)=>a+ +b.importe,0),ntr=L.filter(x=>tp(x)==='traspaso').length;
    $('#mLst').innerHTML=`<p class="muted">${MESL[st.mes-1]} ${st.anio} · ${L.length} movimientos · ingresos ${eur(ing)} · gastos ${eur(gas)}${ntr?` · ${ntr} traspasos (no cuentan como gasto ni ingreso)`:''}</p>`+L.map(x=>itemMov(x,mov.indexOf(x))).join('')};
  const load=async()=>{const ini=`${st.anio}-${String(st.mes).padStart(2,'0')}-01`;const fin=new Date(st.anio,st.mes,1);const fs=`${fin.getFullYear()}-${String(fin.getMonth()+1).padStart(2,'0')}-01`;
    $('#hSub').textContent=MESL[st.mes-1]+' de '+st.anio;const me=++cargando;
    const d=await q(sb.from('movimientos').select('*').gte('fecha',ini).lt('fecha',fs).order('fecha',{ascending:false}).order('id',{ascending:false}).limit(2000));if(me!==cargando)return;mov=d;desglose();extra();draw()};
  car.querySelectorAll('.mc').forEach(c=>c.classList.toggle('on',+c.dataset.k===selK));
  car.onscroll=()=>{clearTimeout(tmo);tmo=setTimeout(()=>{const mid=car.scrollLeft+car.clientWidth/2+car.offsetLeft;let best=null,bd=1e9;
    car.querySelectorAll('.mc').forEach(c=>{const dd=Math.abs(c.offsetLeft+c.clientWidth/2-mid);if(dd<bd){bd=dd;best=c}});
    if(!best)return;const k=+best.dataset.k;car.querySelectorAll('.mc').forEach(c=>c.classList.toggle('on',c===best));
    if(k!==st.anio*100+st.mes){st.anio=Math.floor(k/100);st.mes=k%100;save();load()}},140)};
  car.onclick=e=>{const b=e.target.closest('.mc-more');if(b){const k=+b.dataset.des;if(k===st.anio*100+st.mes){st.mdes=!st.mdes;save();desglose();if(st.mdes)$('#mDes').scrollIntoView({behavior:'smooth',block:'start'})}else{st.mdes=true;save();go(k,1)}return}
    const c=e.target.closest('.mc');if(c)go(+c.dataset.k,1)};
  $('#mBus').oninput=draw;$('#mCat').onchange=draw;load();
  q(sb.from('v_saldos').select('*')).then(S=>{S=S.filter(x=>x.activa!==false&&(+x.saldo||x.ultimo));const tot=S.reduce((a,b)=>a+ +b.saldo,0);
    const inv=x=>/trade|axa|fondo|plan|bolsa/i.test(x.nombre);const sub=f=>S.filter(f).reduce((a,b)=>a+ +b.saldo,0);
    const fila=x=>`<button type="button" class="sav-r" data-cta="${x.cuenta_id}"><span>${esc(x.nombre)}${+x.pendiente?`<small class="muted"> ⏳ ${+x.pendiente>0?'+':''}${eur(+x.pendiente)} programado</small>`:''}</span><b class="${+x.saldo<0?'gas':''}">${eur(+x.saldo)}<i>✎</i></b></button>`;
    $('#mSav').innerHTML=`<details class="sav-d"><summary class="sav-h"><span>💰 Ahorro total</span><b>${eur(tot)}</b></summary>
      <div class="sav-g"><div class="sav-t"><span>Cuentas y efectivo</span><b>${eur(sub(x=>!inv(x)))}</b></div>${S.filter(x=>!inv(x)).sort((a,b)=>b.saldo-a.saldo).map(fila).join('')}</div>
      <div class="sav-g"><div class="sav-t"><span>Inversión</span><b>${eur(sub(inv))}</b></div>${S.filter(inv).sort((a,b)=>b.saldo-a.saldo).map(fila).join('')}</div>
      <p class="muted sav-n">Saldo calculado con los movimientos apuntados. Toca una cuenta para corregir su saldo real.</p></details>`;
    $('#mSav').querySelectorAll('[data-cta]').forEach(b=>b.onclick=()=>{const x=S.find(y=>y.cuenta_id==b.dataset.cta);const ant=+x.saldo;
      openForm({title:'Corregir saldo · '+x.nombre,fields:[{k:'real',label:'Saldo real ahora (€)',type:'number',wide:1},{k:'fecha',label:'Fecha',type:'date'},{k:'nota',label:'Motivo (opcional)'}],
        values:{real:ant.toFixed(2),fecha:new Date().toISOString().slice(0,10)},
        onSave:async o=>{if(o.real==null||isNaN(o.real))throw new Error('Pon el saldo real');const dif=Math.round((o.real-ant)*100)/100;if(!dif)return;
          const ca=CATS.find(c=>c.tipo==='traspaso'&&/ajuste/i.test(c.nombre));
          await q(sb.from('movimientos').insert({fecha:o.fecha||new Date().toISOString().slice(0,10),importe:dif,categoria_id:ca.id,cuenta_id:x.cuenta_id,nota:'Ajuste de saldo: '+eur(ant)+' → '+eur(o.real)+(o.nota?' · '+o.nota:''),origen:'app'}));
          QA_HIST=null;movs()}})});
  }).catch(()=>{});
  $('#mLst').onclick=e=>{const it=e.target.closest('[data-k]');if(it)movForm(mov[+it.dataset.k],movs)};
}

const FAM_G=[['Vivienda','🏠','#f0a030',/hipoteca|comunidad|ibi|basura|vado|derrama|seguro hogar|seguro vida|hogar|limpieza/i],
 ['Suministros','⚡','#7b61ff',/luz|agua|aerotermia|termino fijo|internet|movil|gas/i],
 ['Supermercado','🛒','#2bb673',/super/i],
 ['Ocio y viajes','🎉','#ff6b9a',/ocio|viaje|regalo|gimnasio|voleibol|deporte/i],
 ['Salud','❤️','#f05a5a',/salud|farmacia|fisio|óptica|optica|accidente|dentista/i],
 ['Coches','🚗','#22a2d6',/seat|mg |mg$|coche|gasolina|cargador/i],
 ['Niños','👶','#ffc83d',/niño|nino|alan|logan|colegio|extraescolar|matronat/i],
 ['Ropa y otros','🛍️','#9aa5b1',/.*/]];
const FAM_I=[['Nómina Fer','💶','#22a2d6',/fer/i],['Nómina Marina','💶','#2bb673',/marina/i],['Alquiler','🏘️','#f0a030',/alquiler/i],['Otros ingresos','✨','#7b61ff',/.*/]];
const fam=(tipo,c)=>(tipo==='gasto'?FAM_G:FAM_I).find(f=>f[3].test(c));
function donut(parts,total,label){const R=54,C=2*Math.PI*R;let off=0;
  return `<svg viewBox="0 0 140 140" class="donut"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--line)" stroke-width="18"/>${parts.map(p=>{const l=total?p.v/total*C:0;const s=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=l;return s}).join('')}
  <text x="70" y="66" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${esc(label)}</text><text x="70" y="84" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${esc(n2(total,0))} €</text></svg>`}
async function resumen(){
  const tot=await all('v_resumen_mensual',b=>b.order('anio'));
  const ys=[...new Set(tot.map(r=>r.anio))].sort((a,b)=>b-a);
  let y=st.ry&&ys.includes(st.ry)&&(st.ry>=2022||st.ySolo)?st.ry:ys[0];const solo=!!st.ySolo;
  const res=tot.filter(r=>r.anio===y);
  const anios={};tot.forEach(r=>{anios[r.anio]=anios[r.anio]||{g:0,i:0};anios[r.anio][r.tipo==='gasto'?'g':'i']+= +r.importe});
  const a=anios[y]||{g:0,i:0},prev=anios[y-1];const neto=a.i-a.g;const mx=Math.max(a.i,a.g)||1;
  const grp=tipo=>{const m={};res.filter(r=>r.tipo===tipo).forEach(r=>{const f=fam(tipo,r.concepto);const k=f[0];m[k]=m[k]||{n:k,e:f[1],c:f[2],v:0,sub:{}};m[k].v+= +r.importe;m[k].sub[r.concepto]=(m[k].sub[r.concepto]||0)+ +r.importe});
    return Object.values(m).sort((x,z)=>z.v-x.v)};
  const G=grp('gasto'),I=grp('ingreso');
  const legend=(L,t)=>L.map((p,i)=>`<details class="lg"><summary><span class="ic" style="background:${p.c}">${p.e}</span><span class="nm">${esc(p.n)}</span><span class="pc">${t?n2(p.v/t*100,0):0}%</span><b>${eur(p.v)}</b></summary>
     ${Object.entries(p.sub).sort((x,z)=>z[1]-x[1]).map(([k,v])=>`<div class="sub"><span>${esc(k)}</span><span>${eur(v)}</span></div>`).join('')}</details>`).join('');
  const meses=Array.from({length:12},(_,k)=>({g:0,i:0}));res.forEach(r=>{meses[r.mes-1][r.tipo==='gasto'?'g':'i']+= +r.importe});
  const nm=meses.filter(m=>m.g||m.i).length||1;
  const ORDG=[['🏡 Casa de Quintanar','#f0a030',/quintanar|quinranar|^seguro hogar$/i,['hipoteca','ibi','basura','vado','luz','agua','internet','seguro']],
    ['🏠 Vivienda de Rivas','#22a2d6',/rivas|ibi|basura|comunidad|derrama|aerotermia|t[eé]rmino fijo|agua caliente|^seguro hogar rivas/i,['hipoteca','comunidad','derrama','ibi','seguro','luz','t[eé]rmino','aerotermia','^agua rivas','agua caliente','internet']],
    ['🚗 Coches','#7b61ff',/seat|skoda|^mg |coche|gasolina/i,['^mg','seat','skoda']],
    ['🛒 Supermercado y hogar','#2bb673',/super|hogar|limpieza/i,['super','^hogar','compras hogar','limpieza']],
    ['👶 Niños','#ffc83d',/niño|alan|logan|colegio|extraescolar|matronat/i,['colegio']],
    ['❤️ Salud','#f05a5a',/farmacia|fisio|dentista|óptica|optica|seguro salud|accidente/i,['farmacia','fisio','óptica','salud','accidente']],
    ['🏐 Deporte','#14b8a6',/gimnasio|voleibol|deporte|pilates/i,['gimnasio','voleibol']],
    ['🎉 Ocio, viajes y regalos','#ff6b9a',/ocio|viaje|regalo/i,['ocio','viaje','regalo']],
    ['🛍️ Ropa y otros','#9aa5b1',/.*/,['ropa']]];
  const grupos=rows=>{const G=ORDG.map(g=>({g,rows:[]}));rows.forEach(r=>G.find(x=>x.g[2].test(r[0])).rows.push(r));
    G.forEach(x=>{const si=c=>{const i=x.g[3].findIndex(p=>new RegExp(p,'i').test(c));return i<0?99:i};x.rows.sort((a,b)=>si(a[0])-si(b[0])||b[1].reduce((p,q)=>p+q)-a[1].reduce((p,q)=>p+q))});return G.filter(x=>x.rows.length)};
  const block=tipo=>{const conc={};res.filter(r=>r.tipo===tipo).forEach(r=>{conc[r.concepto]=conc[r.concepto]||Array(12).fill(0);conc[r.concepto][r.mes-1]+= +r.importe});
    const rows=Object.entries(conc).sort((a,b)=>b[1].reduce((x,y)=>x+y)-a[1].reduce((x,y)=>x+y));const ms=Array(12).fill(0);rows.forEach(([,a])=>a.forEach((v,k)=>ms[k]+=v));
    return `<div class="scroll"><table><thead><tr><th>${tipo==='gasto'?'Gastos':'Ingresos'}</th>${MES.map(m=>`<th class="n">${m}</th>`).join('')}<th class="n">Media</th><th class="n">Total</th></tr></thead><tbody>
    ${(tipo==='gasto'?grupos(rows):[{g:null,rows}]).map(x=>{const st_=x.rows.reduce((s,[,a])=>s+a.reduce((p,q)=>p+q),0);return (x.g?`<tr class="gh" style="--c:${x.g[1]}"><td><b>${x.g[0]}</b></td><td colspan="12"></td><td class="n">${n2(st_/nm,0)}</td><td class="n"><b>${n2(st_,0)}</b></td></tr>`:'')+x.rows.map(([k,a])=>{const t=a.reduce((x,y)=>x+y);return `<tr><td>${esc(k)}</td>${a.map(v=>`<td class="n">${v?n2(v,0):''}</td>`).join('')}<td class="n">${n2(t/nm,0)}</td><td class="n"><b>${n2(t,0)}</b></td></tr>`}).join('')}).join('')}
    <tr><td><b>Total</b></td>${ms.map(v=>`<td class="n"><b>${v?n2(v,0):''}</b></td>`).join('')}<td class="n"><b>${n2(ms.reduce((x,y)=>x+y)/nm,0)}</b></td><td class="n"><b>${n2(ms.reduce((x,y)=>x+y),0)}</b></td></tr></tbody></table></div>`};
  const dif=(v,p)=>p?`<span class="${v<=p?'pos':'neg'}">${v<=p?'▼':'▲'} ${n2(Math.abs(v-p)/p*100,0)}%</span> vs ${y-1}${y===2022?' (solo Fer)':''}`:'';
  $('#hSub').textContent='Resumen anual';
  $('#view').innerHTML=`<div class="tabs ytabs"><span class="ylab">👨‍👩‍👦 Familia</span>${ys.filter(k=>k>=2022).map(k=>`<button class="btn sm ${k===y?'on':''}" data-ry="${k}">${k}</button>`).join('')}${ys.some(k=>k<2022)?`<button class="btn sm yfer ${solo?'on2':''}" id="ySolo">👤 Años Fer ${solo?'◂':'▸'}</button>${solo?ys.filter(k=>k<2022).map(k=>`<button class="btn sm ${k===y?'on':''}" data-ry="${k}">${k}</button>`).join(''):''}`:''}</div>
   <div class="card cn"><div class="cnh"><div><small>Ahorro (ingreso neto) ${y}</small><div class="fig-n ${neto>=0?'pos':'neg'}">${neto>=0?'+ ':'− '}${eur(Math.abs(neto))}</div></div><div class="muted" style="text-align:right">${n2(neto/nm,0)} € al mes<br>${a.i?n2(neto/a.i*100,0)+' % de lo ingresado':''}</div></div>
     <div class="hb"><div class="hbn" style="color:#22a2d6">${eur(a.i)}</div><div class="hbb" style="width:${a.i/mx*100}%;background:#22a2d6">Ingreso</div></div>
     <div class="hb"><div class="hbn" style="color:#f05a5a">${eur(a.g)} <small class="muted">${dif(a.g,prev&&prev.g)}</small></div><div class="hbb" style="width:${a.g/mx*100}%;background:#f05a5a">Gasto</div></div></div>
   <div class="card"><h3>Informe de categoría</h3><div class="dn2">
     <div><div class="dnt" style="color:#22a2d6">Ingreso</div>${donut(I,a.i,'Ingreso')}${legend(I,a.i)}</div>
     <div><div class="dnt" style="color:#f05a5a">Gasto</div>${donut(G,a.g,'Gasto')}${legend(G,a.g)}</div></div></div>
   <div class="card"><h3>Mes a mes</h3><div class="fig" id="figM"></div><p class="muted"><span class="dot" style="background:#22a2d6"></span>Ingreso <span class="dot" style="background:#f05a5a;margin-left:10px"></span>Gasto · gasto medio ${eur(a.g/nm)} al mes</p></div>
   <div class="card"><h3>Ahorro por año</h3><div class="fig" id="figY"></div><p class="muted">Verde: año con ahorro · rojo: se gastó más de lo que entró. ${solo?'Colores suaves: años solo de Fer (antes de 2022); colores intensos: economía familiar (desde 2022). Hasta 2014 el Excel solo recoge gastos.':'Economía familiar, desde 2022.'}</p></div>
   <details class="card"><summary><b>Ver tabla completa de ${y}</b></summary>${block('gasto')}<br>${block('ingreso')}</details>`;
  const el=$('#figM');const drawM=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const m=Math.max(1,...meses.map(x=>Math.max(x.g,x.i)));const bw=W/12;
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${meses.map((x,i)=>{const hi=x.i/m*(H-30),hg=x.g/m*(H-30);return `<rect x="${i*bw+bw*.12}" y="${H-18-hi}" width="${bw*.36}" height="${hi}" rx="3" fill="#22a2d6"><title>${MES[i]} ingreso ${eur(x.i)}</title></rect><rect x="${i*bw+bw*.52}" y="${H-18-hg}" width="${bw*.36}" height="${hg}" rx="3" fill="#f05a5a"><title>${MES[i]} gasto ${eur(x.g)}</title></rect><text x="${i*bw+bw/2}" y="${H-4}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">${MES[i].slice(0,1)}</text>`}).join('')}</svg>`};
  new ResizeObserver(drawM).observe(el);drawM();
  bars($('#figY'),Object.keys(anios).sort().filter(k=>anios[k].i>0&&(solo||+k>=2022)).map(k=>({l:"'"+String(k).slice(2),v:anios[k].i-anios[k].g,c:((anios[k].i-anios[k].g)>=0?(+k===y?'#1c8a4a':'#2bb673'):(+k===y?'#c2361f':'#f05a5a'))+(+k<2022&&+k!==y?'66':'')})));
  document.querySelectorAll('[data-ry]').forEach(b=>b.onclick=()=>{st.ry=+b.dataset.ry;save();resumen()});
  const ysb=$('#ySolo');if(ysb)ysb.onclick=()=>{st.ySolo=!solo;if(!st.ySolo&&st.ry<2022)st.ry=null;save();resumen()};
}

async function nominas(){
  const p=st.np||'Fer';
  const rows=await q(sb.from('nominas').select('*').eq('persona',p).order('anio',{ascending:false}).order('mes',{ascending:false}).limit(1000));
  const F=[{k:'persona',label:'Persona',type:'select',opts:[{v:'Fer',t:'Fer'},{v:'Marina',t:'Marina'}]},{k:'anio',label:'Año',type:'number'},{k:'mes',label:'Mes (1-12)',type:'number'},
    {k:'sueldo',label:'Sueldo',type:'number'},{k:'complemento_destino',label:'Compl. destino',type:'number'},{k:'complemento_especifico',label:'Compl. específico',type:'number'},
    {k:'antiguedad',label:'Antigüedad',type:'number'},{k:'formacion',label:'Formación',type:'number'},{k:'paga_extra',label:'Paga extra',type:'number'},{k:'paga_adicional',label:'Paga adicional',type:'number'},
    {k:'otros',label:'Otros abonos',type:'number'},{k:'otros_detalle',label:'Explicación otros'},{k:'deduccion',label:'Deducción',type:'number'},{k:'deduccion_detalle',label:'Explicación deducción'},
    {k:'muface',label:'MUFACE',type:'number'},{k:'derechos_pasivos',label:'Derechos pasivos',type:'number'},{k:'irpf_pct',label:'% IRPF',type:'number'},{k:'irpf',label:'IRPF €',type:'number'},{k:'revisada',label:'Contrastada con el PDF de la nómina',type:'check'},{k:'notas',label:'Notas',type:'area'}];
  const byY={};rows.forEach(r=>{byY[r.anio]=(byY[r.anio]||0)+ +r.liquido});
  const nOk=rows.filter(r=>r.revisada).length;const nEs=rows.filter(r=>!r.revisada&&(r.notas||'').startsWith('Estimación')).length;
  const ys=Object.keys(byY).sort().slice(-12);
  const todo=!!st.nTodo;
  const ori=r=>r.revisada?'<span class="bOk">✓ PDF</span>':(r.notas||'').startsWith('Estimación')?'<span class="bEs" title="'+esc(r.notas)+'">estimada</span>':'<span class="bOr">orientativa</span>';
  const colsB=[{label:'Mes',f:r=>`${MES[r.mes-1]} ${r.anio}`},{label:'Sueldo',n:1,h:1,f:r=>n2(r.sueldo)},{label:'Extra',n:1,h:1,f:r=>n2((+r.paga_extra||0)+(+r.paga_adicional||0))},{label:'Otros',n:1,h:1,f:r=>n2(r.otros)},
     {label:'IRPF',n:1,f:r=>r.irpf_pct?n2(r.irpf_pct)+'%':''},{label:'Deducc.',n:1,h:1,f:r=>n2(r.deducciones)},{label:'Líquido',n:1,f:r=>`<b>${n2(r.liquido)}</b>`},{label:'Origen',f:ori}];
  const CT=[['sueldo','Sueldo'],['complemento_destino','C. destino'],['complemento_especifico','C. específico'],['antiguedad','Antigüedad'],['formacion','Formación'],['paga_extra','Paga extra'],['paga_adicional','Paga adic.'],['otros','Otros abonos'],['abonos','Total abonos'],
     ['muface','MUFACE'],['derechos_pasivos','D. pasivos'],['irpf','IRPF €'],['deduccion','Otra deducción'],['deducciones','Total deducc.']].filter(([k])=>rows.some(r=>+r[k]));
  const colsT=[{label:'Mes',f:r=>`<b>${MES[r.mes-1]} ${r.anio}</b>`},{label:'IRPF',n:1,f:r=>r.irpf_pct?n2(r.irpf_pct)+'%':''},{label:'Líquido',n:1,f:r=>`<b>${n2(r.liquido)}</b>`},{label:'Origen',f:ori},
     ...CT.map(([k,l])=>({label:l,n:1,f:r=>{const v=+r[k]?n2(r[k]):'';const d=k==='otros'?r.otros_detalle:k==='deduccion'?r.deduccion_detalle:null;return d&&v?`<span title="${esc(d)}">${v} ⓘ</span>`:v}}))];
  $('#hSub').textContent='Nóminas de '+p;
  $('#view').innerHTML=`<div class="tools"><div class="seg"><button class="${p==='Fer'?'on i':''}" id="nF">Fer</button><button class="${p==='Marina'?'on i':''}" id="nM">Marina</button></div><span style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn pri sm" style="cursor:pointer" title="Sube el PDF y se rellena sola">📄 PDF<input type="file" id="nPdf" accept="application/pdf" multiple hidden></label>${addBtn('✍️ A mano','Nueva nómina','nominas',F,nominas,{persona:p,anio:new Date().getFullYear(),mes:new Date().getMonth()+1})}</span></div>
   <div class="card"><h3>Líquido cobrado por año</h3><div class="fig" id="figN"></div></div>
   <p class="muted" style="margin:4px 2px 10px"><span class="bOk">✓ PDF</span> contrastada con la nómina en PDF (${nOk}) · <span class="bOr">orientativa</span> dato del Excel sin comprobar (${rows.length-nOk-nEs}) · <span class="bEs">estimada</span> calculada sin nómina (${nEs})</p>
   <div class="card ${todo?'ntodo':''}"><div class="tools" style="margin:0 0 6px"><h3 style="margin:0">Nóminas mes a mes</h3><button class="btn sm ${todo?'on':''}" id="nTodo">${todo?'◂ Ocultar conceptos':'Ver todos los conceptos ▸'}</button></div>
   ${crudTable({table:'nominas',title:'nómina',rows,fields:F,reload:nominas,cols:todo?colsT:colsB})}</div>`;
  bars($('#figN'),ys.map(k=>({l:"'"+k.slice(2),y:k,v:byY[k]})),{color:'var(--ok)',dentro:true});
  $('#nTodo').onclick=()=>{st.nTodo=!todo;save();nominas()};
  $('#nF').onclick=()=>{st.np='Fer';save();nominas()};$('#nM').onclick=()=>{st.np='Marina';save();nominas()};
  $('#nPdf').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length){toast('Leyendo '+fs.length+' PDF…');subirNominas(fs)}};
}
/* ---------- subir nómina en PDF (lectura automática) ---------- */
let PDFJS=null;
async function cargaPdfJs(){if(PDFJS)return PDFJS;await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar el lector de PDF (¿sin conexión?)'));document.head.appendChild(s)});
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';PDFJS=pdfjsLib;return PDFJS}
const NOM_MESES=['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE'];
const NOM_N={'SUELDO':'sueldo','COMPLEMENTO DE DESTINO':'complemento_destino','COMPL.ESPECIFICO GENERAL DOCENTE':'complemento_especifico','ANTIGUEDAD':'antiguedad','ESPECIFICO FORMACION PERMANENTE':'formacion','PAGA EXTRAORDINARIA':'paga_extra','PAGA ADICIONAL COMPLEMENTO ESPECIF':'paga_adicional'};
const NOM_NOM={'SUELDO':'Sueldo','COMPLEMENTO DE DESTINO':'C. destino','COMPL.ESPECIFICO GENERAL DOCENTE':'C. específico','ANTIGUEDAD':'Antigüedad','ESPECIFICO FORMACION PERMANENTE':'Formación','AJUSTE CON TESORERIA 2':'Ajuste Tesorería','COT. AJUS. TES. 2':'Ajuste Tesorería','TRANSPORTE DOCENTES':'Transporte','PR. TUTORIAS INF PRIM. ADUL Y E ESP':'Tutoría','PROD. BILINGÜISMO PRIMARIA 6 A 10 H':'Bilingüismo','AJUSTE SUBIDA RETRIBUTIVA':'Ajuste subida','LIQUID PAGA ADICIONAL':'Liq. paga adicional','LIQUIDACION PAGA EXTRA':'Liq. paga extra','LIQUIDACION PAGA EXTTRA ANTIGUEDAD':'Liq. paga extra antigüedad','PAGAS EXTRAS UNIFICADAS':'Pagas extras unificadas','PAGA EXTRAORDINARIA':'Paga extra','PAGA ADICIONAL COMPLEMENTO ESPECIF':'Paga adicional','COTIZACION S.S. REGIMEN GENERAL':'S.S.','COT. MECANISMO DE EQUIDAD':'MEI'};
function nomNombre(n){if(NOM_NOM[n])return NOM_NOM[n];if(/^PR\. TUTORIAS/.test(n))return 'Tutoría';if(/BILING/.test(n))return 'Bilingüismo';return n.toLowerCase().replace(/(^|\s|\.)\S/g,s=>s.toUpperCase())}
const nomNum=s=>parseFloat(s.replace(/\./g,'').replace(',','.'));
async function leeNominaPdf(file){
  const lib=await cargaPdfJs();const doc=await lib.getDocument({data:await file.arrayBuffer()}).promise;
  let lineas=[],todo='';
  for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();
    const its=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str.trim(),x:i.transform[4],y:Math.round(i.transform[5]),e:i.transform[4]+i.width}));
    const L=[];its.sort((a,b)=>b.y-a.y||a.x-b.x).forEach(i=>{const l=L.find(l=>Math.abs(l.y-i.y)<=2);if(l)l.it.push(i);else L.push({y:i.y,it:[i],p})});
    L.forEach(l=>l.it.sort((a,b)=>a.x-b.x));lineas=lineas.concat(L);todo+=' '+L.map(l=>l.it.map(i=>i.s).join(' ')).join('\n')}
  const mm=todo.match(new RegExp('('+NOM_MESES.join('|')+')\\s+de\\s+(\\d{4})','i'));
  if(!mm)throw new Error('No encuentro el periodo de liquidación: ¿es una nómina de la Comunidad de Madrid?');
  const persona=/DIAZ\s+MANZANO/i.test(todo)?'Marina':/RENESES/i.test(todo)?'Fer':null;
  const R={persona,anio:+mm[2],mes:NOM_MESES.indexOf(mm[1].toUpperCase())+1,ab:{},otros:[],ded:[],muface:0,pasivos:0,irpf:0,pct:null,sumAb:0,sumDed:0,liq:null};
  let dE=null,aE=null;const esNum=s=>/^-?[\d.]*\d,\d{2,4}$/.test(s);
  for(const l of lineas){const t=l.it.map(i=>i.s).join(' ');
    const hD=l.it.find(i=>/^DEDUCCIONES$/.test(i.s)),hA=l.it.find(i=>/^ABONOS$/.test(i.s));if(hD&&hA){dE=hD.e;aE=hA.e;continue}
    if(/TOTAL\s+L[IÍ]QU[IÍ]DO/i.test(t)){const n=l.it.filter(i=>esNum(i.s));if(n.length)R.liq=(R.liq||0)+nomNum(n[n.length-1].s);continue}
    if(/^SUMA\b/.test(l.it.find(i=>!esNum(i.s))?.s||'')||/\bSUMA\b/.test(t)&&l.it.filter(i=>esNum(i.s)).length>=2&&!/^[NARPX]\s/.test(t)){const n=l.it.filter(i=>esNum(i.s));R.sumDed+=nomNum(n[n.length-2].s);R.sumAb+=nomNum(n[n.length-1].s);continue}
    const m=t.match(/^([NARPX])\s+(.*)$/);if(!m||dE==null)continue;
    const tipo=m[1];const nums=l.it.filter(i=>esNum(i.s));if(!nums.length)continue;
    let con=l.it.filter(i=>!esNum(i.s)).map(i=>i.s).join(' ').replace(/^[NARPX]\s+/,'').replace(/\s+/g,' ').trim();
    if(/^[NARPX]$/.test(l.it[0].s))con=l.it.slice(1).filter(i=>!esNum(i.s)).map(i=>i.s).join(' ').trim();
    con=con.replace(/(\s+[A-Z])+$/,'').trim();const mid=(dE+aE)/2;
    for(const n of nums){const v=nomNum(n.s);
      if(/,\d{4}$/.test(n.s)){if(/I\.R\.P\.F/.test(con))R.pct=v;continue}
      const k=n.e>mid?'ab':n.e>dE-35?'ded':'emp';if(k==='emp'||tipo==='P')continue;
      if(k==='ab'){if(tipo==='N'&&NOM_N[con])R.ab[NOM_N[con]]=Math.round(((R.ab[NOM_N[con]]||0)+v)*100)/100;else R.otros.push([/^DEDUCCION POR REGIMEN/.test(con)?'Devol. S.S.':/^DEDUCCION MECANISMO/.test(con)?'Devol. MEI':nomNombre(con)+(tipo==='A'&&NOM_N[con]?' (atrasos)':''),v])}
      else{if(/I\.R\.P\.F/.test(con))R.irpf+=v;else if(/MUFACE/.test(con))R.muface+=v;else if(/PASIVOS/.test(con))R.pasivos+=v;
        else R.ded.push([/^DEDUCCION POR REGIMEN/.test(con)?'Regul. S.S.':/^DEDUCCION MECANISMO/.test(con)?'Regul. MEI':nomNombre(con)+(tipo==='A'&&NOM_N[con]?' (reintegro)':''),v])}}}
  const r2=v=>Math.round(v*100)/100;
  R.totAb=r2(Object.values(R.ab).reduce((a,b)=>a+b,0)+R.otros.reduce((a,b)=>a+b[1],0));
  R.totDed=r2(R.irpf+R.muface+R.pasivos+R.ded.reduce((a,b)=>a+b[1],0));
  R.ok=Math.abs(R.totAb-R.sumAb)<0.02&&Math.abs(R.totDed-R.sumDed)<0.02&&(R.liq==null||Math.abs(R.totAb-R.totDed-R.liq)<0.02);
  return R}
function nomFila(R){const agr=L=>{const o={};L.forEach(([n,v])=>o[n]=Math.round(((o[n]||0)+v)*100)/100);return Object.entries(o)};
  const det=L=>agr(L).map(([n,v])=>n+' '+v.toFixed(2).replace('.',',')).join(', ')||null;
  const s=L=>{const t=Math.round(L.reduce((a,b)=>a+b[1],0)*100)/100;return t||null};
  return {persona:R.persona,anio:R.anio,mes:R.mes,sueldo:R.ab.sueldo||null,complemento_destino:R.ab.complemento_destino||null,complemento_especifico:R.ab.complemento_especifico||null,antiguedad:R.ab.antiguedad||null,formacion:R.ab.formacion||null,paga_extra:R.ab.paga_extra||null,paga_adicional:R.ab.paga_adicional||null,
    otros:s(R.otros),otros_detalle:det(R.otros),deduccion:s(R.ded),deduccion_detalle:det(R.ded),muface:Math.round(R.muface*100)/100||null,derechos_pasivos:Math.round(R.pasivos*100)/100||null,irpf_pct:R.pct,irpf:Math.round(R.irpf*100)/100||null,revisada:true}}
function nomSuma(a,b){const o={...a};['sueldo','complemento_destino','complemento_especifico','antiguedad','formacion','paga_extra','paga_adicional','otros','deduccion','muface','derechos_pasivos','irpf'].forEach(k=>{const v=(+a[k]||0)+(+b[k]||0);o[k]=v?Math.round(v*100)/100:null});
  o.otros_detalle=[a.otros_detalle,b.otros_detalle].filter(Boolean).join(', ')||null;o.deduccion_detalle=[a.deduccion_detalle,b.deduccion_detalle].filter(Boolean).join(', ')||null;o.irpf_pct=a.irpf_pct||b.irpf_pct;return o}
async function subirNominas(files){
  for(const f of files){let R;
    try{R=await leeNominaPdf(f)}catch(e){toast('⚠️ '+f.name+': '+(e.message||e));continue}
    if(!R.persona)R.persona=st.np||'Fer';
    const fila=nomFila(R);const liq=Math.round((R.totAb-R.totDed)*100)/100;
    const ex=(await q(sb.from('nominas').select('*').eq('persona',R.persona).eq('anio',R.anio).eq('mes',R.mes)))[0];
    const fx=v=>v==null?'—':eur(+v);
    const filas=[['Sueldo',fila.sueldo],['Compl. destino',fila.complemento_destino],['Compl. específico',fila.complemento_especifico],['Antigüedad',fila.antiguedad],['Formación',fila.formacion],['Paga extra',fila.paga_extra],['Paga adicional',fila.paga_adicional],['Otros abonos',fila.otros],['Deducción (S.S., MEI…)',fila.deduccion],['MUFACE',fila.muface],['Derechos pasivos',fila.derechos_pasivos],['IRPF'+(fila.irpf_pct?' ('+String(fila.irpf_pct).replace('.',',')+' %)':''),fila.irpf]].filter(x=>x[1]);
    const accion=await new Promise(ok=>{const fm=$('#dlgForm');
      fm.innerHTML=`<h2>Nómina de ${esc(R.persona)} · ${MES[R.mes-1]} ${R.anio}</h2>
       <p class="muted" style="margin:0">${esc(f.name)}</p>
       <div class="scroll"><table>${filas.map(([n,v])=>`<tr><td>${esc(n)}</td><td class="n">${fx(v)}</td></tr>`).join('')}
        <tr><td><b>Abonos</b></td><td class="n"><b>${eur(R.totAb)}</b></td></tr><tr><td><b>Deducciones</b></td><td class="n"><b>${eur(R.totDed)}</b></td></tr><tr><td><b>Líquido</b></td><td class="n"><b>${eur(liq)}</b></td></tr></table></div>
       ${fila.otros_detalle?`<p class="muted" style="margin:0"><b>Otros:</b> ${esc(fila.otros_detalle)}</p>`:''}${fila.deduccion_detalle?`<p class="muted" style="margin:0"><b>Deducción:</b> ${esc(fila.deduccion_detalle)}</p>`:''}
       <p style="margin:0">${R.ok?'✅ Cuadra con los totales del PDF (líquido '+eur(R.liq)+').':'⚠️ No cuadra con los totales del PDF (abonos '+eur(R.sumAb)+', deducciones '+eur(R.sumDed)+', líquido '+(R.liq==null?'—':eur(R.liq))+'). Revísala antes de guardar.'}</p>
       ${ex?`<p style="margin:0">Ya hay una nómina de ese mes (líquido ${eur(+ex.liquido)}). ¿Qué hago?</p>`:''}
       <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="btn" data-a="no">Cancelar</button>
       ${ex?'<button type="button" class="btn" data-a="sum">Sumar (complementaria)</button><button type="button" class="btn pri" data-a="rep">Reemplazar</button>':'<button type="button" class="btn pri" data-a="new">Guardar</button>'}</div>`;
      const d=$('#dlg');fm.onsubmit=e=>e.preventDefault();fm.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{d.close();ok(b.dataset.a)});d.onclose=()=>ok('no');d.showModal()});
    if(accion==='no')continue;
    const nota='Nómina PDF '+NOM_MESES[R.mes-1].toLowerCase()+' '+R.anio+' (leída en la app)';
    try{if(accion==='new')await q(sb.from('nominas').insert({...fila,notas:nota}));
      else if(accion==='rep')await q(sb.from('nominas').update({...fila,notas:nota}).eq('id',ex.id));
      else await q(sb.from('nominas').update({...nomSuma(ex,fila),revisada:true,notas:(ex.notas||'')+' + complementaria '+eur(liq)}).eq('id',ex.id));
      toast('Nómina guardada')}catch(e){toast('⚠️ '+(e.message||e))}}
  nominas()}
/* ---------- facturas de luz y aerotermia en PDF ---------- */
async function pdfLineas(file){const lib=await cargaPdfJs();const doc=await lib.getDocument({data:await file.arrayBuffer()}).promise;const out=[];
  for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();
    const its=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str.trim(),x:i.transform[4],y:Math.round(i.transform[5])}));
    const L=[];its.sort((a,b)=>b.y-a.y||a.x-b.x).forEach(i=>{const l=L.find(l=>Math.abs(l.y-i.y)<=2);if(l)l.it.push(i);else L.push({y:i.y,it:[i]})});
    L.forEach(l=>{l.it.sort((a,b)=>a.x-b.x);out.push(l.it.map(i=>i.s).join(' ').replace(/\s+/g,' '))})}
  return out}
const fNum=s=>s==null?null:parseFloat(String(s).replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));
const fFecha=s=>{const m=String(s).match(/(\d{2})[\/.-](\d{2})[\/.-](\d{2,4})/);if(!m)return null;const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2]}-${m[1]}`};
const IMP=/-?\d{1,3}(?:\.\d{3})*,\d{2}(?!\d)/g;
const ultImp=l=>{const m=l.match(IMP);return m?fNum(m[m.length-1]):null};
const EUR=/(-?\d{1,3}(?:\.\d{3})*,\d{2})(?!\d)\s*(?:€|Eur|EUR)(?!\s*\/)/g;
function eurTras(l,i=0){EUR.lastIndex=0;let m,r=null;while((m=EUR.exec(l))){if(m.index<i)continue;const pre=l.slice(Math.max(0,m.index-7),m.index);if(/s\/\s*$|sobre\s*$|\(\s*$|base\s*$/i.test(pre))continue;r=fNum(m[1]);break}
  if(r==null){const P=/(-?\d{1,3}(?:\.\d{3})*,\d{2})(?![\d%])/g;P.lastIndex=0;let q;const c=[];while((q=P.exec(l))){if(q.index<i)continue;const pre=l.slice(Math.max(0,q.index-7),q.index);if(/s\/\s*$|sobre\s*$|\(\s*$|x\s*$/i.test(pre))continue;if(/^\s*%/.test(l.slice(q.index+q[0].length)))continue;c.push(fNum(q[1]))}if(c.length)r=c[c.length-1]}
  return r}
function leeLuz(L,nombre){
  const T=L.join('\n'),U=T.toUpperCase();const R={};
  const comps=[['IMAGINA','Imagina Energia'],['HANWHA','Imagina Energia'],['VISALIA','Visalia'],['ENDESA','Endesa'],['IBERDROLA','Iberdrola'],['TOTALENERGIES','Total Energi'],['TOTAL ENERGIES','Total Energi'],['OCTOPUS','Octopus Flexi'],['NUFRI','Nufri'],['HOLALUZ','Holaluz'],['NATURGY','Naturgy'],['REPSOL','Repsol']];
  R.compania=(comps.find(([k])=>U.includes(k))||[])[1]||null;
  R.casa=/ECHANOVE|RIVAS/.test(U)?'Rivas':/QUINTANAR/.test(U)?'Quintanar':null;
  const T1=T.replace(/\n/g,' ');
  let per=T1.match(/(?:\bDel?|desde|per[ií]odo[^0-9]{0,40})\s*(\d{2}[\/.-]\d{2}[\/.-]\d{2,4})\s*(?:al|a|-|hasta)\s*(\d{2}[\/.-]\d{2}[\/.-]\d{2,4})/i)||T1.match(/(\d{2}\/\d{2}\/\d{4})\s*(?:al|a|-)\s*(\d{2}\/\d{2}\/\d{4})/);
  if(per){R.fecha_inicio=fFecha(per[1]);R.fecha_fin=fFecha(per[2])}
  if(R.fecha_inicio&&R.fecha_fin){R.dias=Math.round((new Date(R.fecha_fin)-new Date(R.fecha_inicio))/864e5);R.anio=+R.fecha_fin.slice(0,4);
    const dm=f=>f.slice(8,10)+'-'+f.slice(5,7);R.periodo=dm(R.fecha_inicio)+' al '+dm(R.fecha_fin)}
  let tp=0,te=0,kw={},pk={},npot=0,nen=0;const vis=R.compania==='Visalia';
  const ult=l=>{const a=[...l.matchAll(/(-?\d{1,3}(?:\.\d{3})*,\d{2})\s*€(?!\s*\/)/g)];return a.length?fNum(a[a.length-1][1]):null};
  if(vis){const dd=T1.match(/Periodo:\s*(\d+)\s*d[ií]as/i);if(dd)R.dias=+dd[1]}
  for(const l of L){
    if(vis){let m=l.match(/T[ée]rmino fijo P([12])\s+([\d,]+)\s*kW\s+([\d,]+)\s*€\/kW/i);
      if(m){R.potencia_kw=fNum(m[2]);R['precio_pot_p'+m[1]]=fNum(m[3]);tp+=ult(l)||0;continue}
      m=l.match(/T[ée]rmino de energ[ií]a P([1-3])\s+([\d.,]+)\s*kWh\s+([\d,]+)\s*€\/kWh/i);
      if(m){kw[m[1]]=(kw[m[1]]||0)+fNum(m[2]);pk[m[1]]=fNum(m[3]);te+=ult(l)||0;continue}
      let v;
      if(/bono social/i.test(l)&&R.bono_social==null&&(v=ult(l))!=null){R.bono_social=v;continue}
      if(/impuesto el[ée]ctrico/i.test(l)&&(v=ult(l))!=null){R.impuesto_electrico=v;continue}
      if(/^\s*Alquiler/i.test(l)&&(v=ult(l))!=null){R.alquiler=v;continue}
      if(/^\s*Descuento/i.test(l)&&(v=ult(l))!=null){R.descuento=Math.round(((R.descuento||0)+Math.abs(v))*100)/100;continue}
      if(/^\s*IVA\b/i.test(l)&&(v=ult(l))!=null){R.iva=v;continue}
      if(/^\s*Total:/i.test(l)&&(v=ult(l))!=null){R.total=v;continue}
      continue}
    let m=l.match(/([\d.]+,\d+)\s*kW\s*[x*×]\s*(\d+,\d{3,})\s*(?:€|Eur)\s*\/\s*kW(?!h)/i);
    if(m){const pi=l.match(/\bP\s?([12])\b/);const p=pi?+pi[1]:/valle/i.test(l)?2:(++npot>1?2:1);R.potencia_kw=fNum(m[1]);R['precio_pot_p'+p]=fNum(m[2]);const a=eurTras(l,m.index+m[0].length);if(a!=null)tp+=a;continue}
    m=l.match(/([\d.]+(?:,\d+)?)\s*kWh\s*[x*×]\s*(\d+,\d{3,})\s*(?:€|Eur)?\s*\/?\s*kWh/i);
    if(m){const pi=l.match(/\bP\s?([1-3])\b/)||l.match(/\b(punta|llano|valle)\b/i);let p=pi?(isNaN(+pi[1])?({punta:1,llano:2,valle:3})[pi[1].toLowerCase()]:+pi[1]):1;
      kw[p]=(kw[p]||0)+fNum(m[1]);pk[p]=fNum(m[2]);const a=eurTras(l,m.index+m[0].length);if(a!=null)te+=a;continue}
    const k=(re)=>{const mm=l.match(re);return mm?eurTras(l,mm.index+mm[0].length):null};
    let v;
    if(R.bono_social==null&&(v=k(/bono social/i))!=null){R.bono_social=v;continue}
    if((v=k(/impuesto (sobre la )?electric|impuesto el[ée]ctrico|IEE\b/i))!=null){R.impuesto_electrico=v;continue}
    if(R.alquiler==null&&(v=k(/alquiler/i))!=null){R.alquiler=v;continue}
    if((v=k(/descuento|bonificaci/i))!=null){R.descuento=Math.round(((R.descuento||0)+Math.abs(v))*100)/100;continue}
    if(/^\s*(I\.?V\.?A|\d+\s*%\s*(de\s*)?IVA)/i.test(l)&&(v=k(/I\.?V\.?A/i))!=null){R.iva=v;continue}
    if(/^\s*TOTAL\b/i.test(l)&&!/POTENCIA|ENERG|BASE|CONSUMO/i.test(l)&&(v=k(/TOTAL/i))!=null){if(R.total==null||v>R.total)R.total=v}
  }
  R.termino_potencia=Math.round(tp*100)/100||null;R.termino_energia=Math.round(te*100)/100||null;
  [1,2,3].forEach(p=>{if(kw[p]!=null){R['kwh_p'+p]=Math.round(kw[p]*1000)/1000;R['precio_p'+p]=pk[p]}});
  const base=(R.termino_potencia||0)+(R.termino_energia||0)+(R.bono_social||0)+(R.alquiler||0)+(R.impuesto_electrico||0)-(R.descuento||0);
  R.calc=Math.round((base+(R.iva||0))*100)/100;R.ok=R.total!=null&&Math.abs(R.calc-R.total)<0.06;
  const nf=T.match(/\b(FEN\d{10,}|DM\d{8,}|P\d{2}CON\d+)\b/)||T.match(/(?:N[ºo°]\s*(?:de\s*)?factura|N[úu]mero de factura)\s*:?\s*([A-Z]{0,4}\d[\w-]{5,})/i);
  R.num=nf?nf[1]:(nombre||'').replace(/\.pdf$/i,'');
  return R}
function leeRemica(L,nombre){
  const T=L.join('\n');const R={emisor:'Remica',tipo:'factura'};
  const nf=T.match(/N[ºo°] de Factura:?\s*(\d{6,})/i);R.num_factura=nf?nf[1]:null;
  const ff=T.match(/Factura:?\s*\d{6,}[^\n]*?(\d{2}\/\d{2}\/\d{4})/)||T.match(/Fecha Factura:?[^\n]*\n?[^\n]*?(\d{2}\/\d{2}\/\d{4})/);R.fecha_factura=ff?fFecha(ff[1]):null;
  if(!R.num_factura){const m=(nombre||'').match(/_(\d{8,10})\.pdf/i);if(m)R.num_factura=String(+m[1])}
  if(R.fecha_factura){R.anio=+R.fecha_factura.slice(0,4);R.mes=+R.fecha_factura.slice(5,7)}
  const fj=T.match(/T[ÉE]RMINO FIJO\s*([\d.,]+)/i)||T.match(/T[ée]rmino fijo[^\n]*?([\d.,]+)\s*€/i);R.termino_fijo=fj?fNum(fj[1]):null;
  const sec=(re)=>{const i=L.findIndex(l=>re.test(l));if(i<0)return null;let a=null,b=null;
    for(let k=i+1;k<Math.min(L.length,i+8);k++){const l=L[k];const d=l.match(/(\d{2}\/\d{2}\/\d{4})\s+([\d.]+(?:,\d+)?)/);if(!d)continue;
      if(!a){a={f:fFecha(d[1]),lec:fNum(d[2])}}else{const r=l.slice(d.index+d[0].length).match(/([\d.]+,\d+)\s+([\d.]+,\d+)\s*€?\s+([\d.]+,\d{2})/);b={f:fFecha(d[1]),lec:fNum(d[2]),cons:r?fNum(r[1]):null,precio:r?fNum(r[2]):null,imp:r?fNum(r[3]):null};break}}
    return a&&b?{a,b}:null};
  const acs=sec(/Agua Caliente/i),cal=sec(/^\s*Calefacci[oó]n\s*$/i),fr=sec(/^\s*Climatizaci[oó]n\s*$/i);
  if(acs){R.fecha_inicio=acs.a.f;R.fecha_fin=acs.b.f;R.acs_lectura_anterior=acs.a.lec;R.acs_lectura_actual=acs.b.lec;R.acs_m3=acs.b.cons;R.acs_importe=acs.b.imp;R._pm3=acs.b.precio}
  if(cal){R.calefaccion_kwh=cal.b.cons;R.calefaccion_lectura_actual=cal.b.lec;R.calefaccion_importe=cal.b.imp;R._pkwh=cal.b.precio;R.fecha_inicio=R.fecha_inicio||cal.a.f;R.fecha_fin=R.fecha_fin||cal.b.f}
  if(fr){R.frio_kwh=fr.b.cons;R.frio_lectura_actual=fr.b.lec;R.frio_importe=fr.b.imp;R._pkwh=R._pkwh||fr.b.precio}
  const iva=T.match(/(\d+)\s*%\s*de IVA\s*([\d.,]+)/i)||T.match(/IVA\s*\d+\s*%\s*([\d.,]+)/i);R.iva=iva?fNum(iva[iva.length-1]):null;
  const tot=T.match(/TOTAL FACTURA\s*([\d.,]+)/i)||T.match(/Total a pagar\s*([\d.,]+)/i);R.total=tot?fNum(tot[1]):null;
  R.calc=Math.round(((R.termino_fijo||0)+(R.acs_importe||0)+(R.calefaccion_importe||0)+(R.frio_importe||0)+(R.iva||0))*100)/100;
  R.ok=R.total!=null&&Math.abs(R.calc-R.total)<0.03;
  const p=[];if(R._pm3)p.push(String(R._pm3).replace('.',',')+' €/m³');if(R._pkwh)p.push(String(R._pkwh).replace('.',',')+' €/kWh');
  R.notas='Remica'+(p.length?'. Precios: '+p.join(' y ')+', sin IVA':'');delete R._pm3;delete R._pkwh;
  return R}

function esperaForm(cfg){return new Promise(res=>{let hecho=false;const fin=()=>{if(!hecho){hecho=true;res()}};
  openForm({...cfg,onSave:async o=>{await cfg.onSave(o);fin()}});$('#dlg').addEventListener('close',fin,{once:true})})}
const pdfBtn=(id,txt)=>`<label class="btn pri sm" style="cursor:pointer" title="${esc(txt)}">📄 PDF<input type="file" id="${id}" accept="application/pdf" multiple hidden></label>`;
async function subirLuz(files,F){
  for(const f of files){let L,R;try{L=await pdfLineas(f)}catch(e){toast('⚠️ '+f.name+': '+(e.message||e));continue}
    if(/REMICA|EFICASA/i.test(L.join(' '))){toast('⚠️ '+f.name+' es de aerotermia: súbela en A/C y Calefacción');continue}
    R=leeLuz(L,f.name);R.casa=R.casa||st.lc||'Rivas';
    const ex=R.fecha_fin?(await q(sb.from('facturas_luz').select('id').eq('casa',R.casa).eq('fecha_fin',R.fecha_fin)))[0]:null;
    const vals={...R,notas:'Factura '+R.num};
    await esperaForm({title:(R.ok?'✅ Cuadra':'⚠️ Revisa los datos (no cuadra con el total)')+' · Luz '+R.casa+(ex?' · reemplaza la existente':''),fields:F,values:vals,
      onSave:async o=>{const rec={...o,revisada:true,origen:'PDF '+R.num,es_simulacion:false};
        if(ex)await q(sb.from('facturas_luz').update(rec).eq('id',ex.id));else await q(sb.from('facturas_luz').insert(rec))}})}
  luz()}
async function subirClima(files,FA){
  for(const f of files){let L,R;try{L=await pdfLineas(f)}catch(e){toast('⚠️ '+f.name+': '+(e.message||e));continue}
    if(!/REMICA/i.test(L.join(' '))){toast('⚠️ '+f.name+': de momento solo sé leer las facturas de Remica');continue}
    R=leeRemica(L,f.name);R.casa='Rivas';
    const ex=R.num_factura?(await q(sb.from('agua_caliente').select('id').eq('num_factura',R.num_factura)))[0]:null;
    const extra={calefaccion_lectura_actual:R.calefaccion_lectura_actual,frio_lectura_actual:R.frio_lectura_actual};
    await esperaForm({title:(R.ok?'✅ Cuadra':'⚠️ Revisa los datos (no cuadra con el total)')+' · Remica '+(R.mes?MES[R.mes-1]+' '+R.anio:'')+(ex?' · reemplaza la existente':''),fields:FA,values:R,
      onSave:async o=>{const rec={...o,...extra,origen:'PDF '+f.name.replace(/\.pdf$/i,'')};
        if(ex)await q(sb.from('agua_caliente').update(rec).eq('id',ex.id));else await q(sb.from('agua_caliente').insert(rec))}})}
  clima()}
function leeAgua(L,nombre){
  const T=L.join('\n'),T1=L.join(' '),U=T.toUpperCase();const R={};
  const aq=/AQUALIA/.test(U),cy=/CANAL DE ISABEL/.test(U);
  R.compania=aq?'FCC Aqualia':cy?'Canal de Isabel II':null;R.casa=aq||/QUINTANAR/.test(U)?'Quintanar':'Rivas';
  const g=(re)=>{const m=T1.match(re);return m?m[1]:null};
  R.num_factura=g(/Factura\s*N[ºo°]?\s*:?\s*([A-Z0-9]{8,})/i)||g(/N[ºo°]\s*(?:de\s*)?factura\s*:?\s*([A-Z0-9]{8,})/i);
  const fe=g(/Fecha (?:de )?(?:emisi[oó]n|factura)\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i);
  const la=T1.match(/LECTURA ANTERIOR\s*:?\s*([\d.,]+)\s*(?:FECHA\s*:?\s*)?(\d{2}\/\d{2}\/\d{4})?/i),lc=T1.match(/LECTURA ACTUAL\s*:?\s*([\d.,]+)\s*(?:FECHA\s*:?\s*)?(\d{2}\/\d{2}\/\d{4})?/i);
  if(la){R.lectura_anterior=fNum(la[1]);if(la[2])R.fecha_inicio=fFecha(la[2])}
  if(lc){R.lectura_actual=fNum(lc[1]);if(lc[2])R.fecha_fin=fFecha(lc[2])}
  if(!R.fecha_fin){const p=T1.match(/(\d{2}\/\d{2}\/\d{4})\s*(?:-|al|a|hasta)\s*(\d{2}\/\d{2}\/\d{4})/);if(p){R.fecha_inicio=R.fecha_inicio||fFecha(p[1]);R.fecha_fin=fFecha(p[2])}}
  const c=g(/\bCONSUMO\s*:\s*([\d.,]+)/i)||g(/Consumo(?: facturado)?\s*:?\s*([\d.,]+)\s*m\s*[3³]/i);
  R.m3=c!=null?fNum(c):(R.lectura_actual!=null&&R.lectura_anterior!=null?Math.round((R.lectura_actual-R.lectura_anterior)*100)/100:null);R.m3_facturados=R.m3;
  const base=fe||null;if(base){R.anio=+base.slice(6,10);R.mes=+base.slice(3,5)}else if(R.fecha_fin){R.anio=+R.fecha_fin.slice(0,4);R.mes=+R.fecha_fin.slice(5,7)}
  const imp=(re)=>{const l=L.find(l=>re.test(l));if(!l)return null;const m=l.match(re);return eurTras(l,m.index+m[0].length)};
  if(aq){R.consumo_importe=imp(/CONSUMO DE AGUA/i);R.cuota_fija=imp(/CUOTA DE SERVICIO/i);
    const av=imp(/ALCANTARILLADO VARIABLE/i)||0,af=imp(/CUOTA FIJA ALCANTARILLADO/i)||0;R.alcantarillado=Math.round((av+af)*100)/100||null;
    R.otros=imp(/CUOTA FIJA INVERSIONES/i);R.iva=imp(/IMPORTE IVA/i)}
  else{R.consumo_importe=imp(/^\s*Aducci[oó]n|^\s*Distribuci[oó]n|Consumo de agua/i);R.cuota_fija=imp(/Cuota (fija|de servicio)/i);R.alcantarillado=imp(/Alcantarillado/i);R.depuracion=imp(/Depuraci[oó]n/i);
    R.iva=imp(/^\s*(I\.?V\.?A|\d+\s*%\s*IVA)/i)}
  if(cy){const MM={ENE:1,FEB:2,MAR:3,ABR:4,MAY:5,JUN:6,JUL:7,AGO:8,SEP:9,SEPT:9,OCT:10,NOV:11,DIC:12};
    const fm=(d,m,y)=>`${y}-${String(MM[m.toUpperCase()]||0).padStart(2,'0')}-${d}`;
    const pe=T1.match(/(\d{2})\/([A-Za-z]{3,4})\/(\d{4})\s*-\s*(\d{2})\/([A-Za-z]{3,4})\/(\d{4})\s+([\d.,]+)\s*m[³3]\s+([\d.,]+)\s*m[³3]\s+([\d.,]+)\s*m[³3]/);
    if(pe){R.fecha_inicio=fm(pe[1],pe[2],pe[3]);R.fecha_fin=fm(pe[4],pe[5],pe[6]);R.lectura_anterior=fNum(pe[7]);R.lectura_actual=fNum(pe[8]);R.m3=R.m3_facturados=fNum(pe[9])}
    const nf=T1.match(/N\.?º Factura[\s\S]{0,120}?\b(\d{9,10})\s+(\d{12})\b/);if(nf)R.num_factura=nf[2];
    const em=T1.match(/Madrid,\s*(\d{1,2}) de ([a-záéíóú]+) de (\d{4})/i);const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    const fc=T1.match(/cargar[áa] a partir del d[ií]a (\d{2}\/\d{2}\/\d{4})/i);if(fc)R.fecha_cargo=fFecha(fc[1]);
    if(R.fecha_fin){R.anio=+R.fecha_fin.slice(0,4);R.mes=+R.fecha_fin.slice(5,7)}
    const lin=re=>{const l=L.find(l=>re.test(l));return l?eurTras(l,l.search(re)):null};
    R.consumo_importe=lin(/^\s*Consumo\s+-?[\d.,]+\s*€/i);R.cuota_fija=lin(/^\s*Cuota de servicio fija/i);R.alcantarillado=null;R.depuracion=null;R.otros=null;
    const bs=lin(/Base sometida/i);R.iva=lin(/^\s*Importe IVA/i);R.total=lin(/Total factura/i);
    R.calc=Math.round(((R.consumo_importe||0)+(R.cuota_fija||0)+(R.iva||0))*100)/100;R.ok=R.total!=null&&Math.abs(R.calc-R.total)<0.03;
    const dias=R.fecha_inicio&&R.fecha_fin?Math.round((new Date(R.fecha_fin)-new Date(R.fecha_inicio))/864e5):null;
    R.notas=`Factura ${R.num_factura||''}${em?' del '+String(em[1]).padStart(2,'0')+'/'+String(MES.indexOf(em[2].toLowerCase())+1).padStart(2,'0')+'/'+em[3]:''}${dias?' ('+dias+' días)':''}.${bs!=null?' Base '+n2(bs,2)+' € + IVA 10 % '+n2(R.iva||0,2)+' €.':''}`;
    return R}
  const tl=L.filter(l=>/TOTAL (FACTURA|A PAGAR|IMPORTE)/i.test(l)).map(l=>eurTras(l,l.search(/TOTAL/i)+5)).filter(v=>v!=null);R.total=tl.length?Math.max(...tl):null;
  R.calc=Math.round(((R.consumo_importe||0)+(R.cuota_fija||0)+(R.alcantarillado||0)+(R.depuracion||0)+(R.otros||0)+(R.iva||0))*100)/100;
  R.ok=R.total!=null&&Math.abs(R.calc-R.total)<0.03;
  const dias=R.fecha_inicio&&R.fecha_fin?Math.round((new Date(R.fecha_fin)-new Date(R.fecha_inicio))/864e5):null;
  R.notas='Factura '+(R.compania==='FCC Aqualia'?'Aqualia ':'')+(R.num_factura||'')+(dias?' ('+dias+' días)':'');
  return R}

function leeCargador(L,nombre){
  const T1=L.join(' ');if(!/Charging Session Report|Wallbox/i.test(T1))return null;
  const d=x=>{const m=x.match(/(\d{2})\.(\d{2})\.(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:null};
  const sm=T1.match(/(\d{2}\.\d{2}\.\d{4})\s*-\s*(\d{2}\.\d{2}\.\d{4})\s+(\d+)\s+([\d.,]+)\s*kWh\s+(\d+)h\s*(\d+)min\s+([\d.,]+)\s*EUR/i);
  const ses=L.map(l=>l.match(/(\d{2}\.\d{2}\.\d{4})\s+(\d{2}:\d{2})\s+([\d.]+)\s*kWh\s+(\d+)h\s*(\d+)min\s+([\d.]+)\s*EUR/)).filter(Boolean).map(m=>({fecha:d(m[1]),hora:m[2],kwh:+m[3],eur:+m[6]}));
  const R={fecha_inicio:sm?d(sm[1]):ses[0]?.fecha,fecha_fin:sm?d(sm[2]):ses.at(-1)?.fecha,n:sm?+sm[3]:ses.length,
    kwh:sm?+sm[4].replace(',',''):Math.round(ses.reduce((a,x)=>a+x.kwh,0)*100)/100,coste:sm?+sm[7].replace(',',''):Math.round(ses.reduce((a,x)=>a+x.eur,0)*100)/100,ses};
  const sk=Math.round(ses.reduce((a,x)=>a+x.kwh,0)*100)/100;R.ok=!!sm&&ses.length===R.n&&Math.abs(sk-R.kwh)<0.05;
  R.origen='Wallbox: informe de sesiones (PDF)';R.notas=`Informe de sesiones: ${R.n} cargas`;
  return R}
async function subirCargador(files,F,EV,reload,precio){
  for(const f of files){let L,R;try{L=await pdfLineas(f)}catch(e){toast('⚠️ '+f.name+': '+(e.message||e));continue}
    R=leeCargador(L,f.name);if(!R||!R.fecha_inicio){toast('⚠️ '+f.name+': no parece un informe de sesiones de Wallbox');continue}
    const ex=(await q(sb.from('ev_cargas').select('id').eq('vehiculo_id',EV.id).eq('fecha_inicio',R.fecha_inicio)))[0];
    const pr=precio?precio((new Date(R.fecha_inicio+'T12:00:00').getTime()+new Date(R.fecha_fin+'T12:00:00').getTime())/2):null;
    await esperaForm({title:(R.ok?'✅ Cuadra':'⚠️ Revisa los datos')+` · Cargador ${MES[+R.fecha_inicio.slice(5,7)-1]} ${R.fecha_inicio.slice(0,4)}`+(pr?` · ${eur(R.kwh*pr.p)} con vuestra tarifa`:'')+(ex?' · reemplaza la existente':''),fields:F,
      values:{fecha_inicio:R.fecha_inicio,fecha_fin:R.fecha_fin,kwh:R.kwh,origen:R.origen,notas:R.notas},
      onSave:async o=>{const rec={...o,vehiculo_id:EV.id};if(ex)await q(sb.from('ev_cargas').update(rec).eq('id',ex.id));else await q(sb.from('ev_cargas').insert(rec))}})}
  reload()}
async function subirAgua(files,F){
  for(const f of files){let L,R;try{L=await pdfLineas(f)}catch(e){toast('⚠️ '+f.name+': '+(e.message||e));continue}
    R=leeAgua(L,f.name);if(!R.compania){toast('⚠️ '+f.name+': no parece una factura de Aqualia ni del Canal');continue}
    const ex=R.num_factura?(await q(sb.from('agua_facturas').select('id').eq('num_factura',R.num_factura)))[0]:null;
    await esperaForm({title:(R.ok?'✅ Cuadra':'⚠️ Revisa los datos (no cuadra con el total)')+' · Agua '+R.casa+(ex?' · reemplaza la existente':''),fields:F,values:R,
      onSave:async o=>{const rec={...o,revisada:true,origen:'PDF '+(R.num_factura||f.name),m3_facturados:o.m3_facturados??R.m3_facturados};
        if(ex)await q(sb.from('agua_facturas').update(rec).eq('id',ex.id));else await q(sb.from('agua_facturas').insert(rec))}})}
  agua()}
window.leeNominaPdf=leeNominaPdf;window.leeLuz=leeLuz;window.leeRemica=leeRemica;window.leeAgua=leeAgua;window.leeCargador=leeCargador;window.pdfLineas=pdfLineas;window.nomFila=nomFila;



function tablaTodo(key,titulo,rows,cols,f0){
  const on=!!st[key];const cs=cols.filter(([k])=>rows.some(r=>r[k]!=null&&r[k]!==''&&(typeof r[k]!=='number'&&isNaN(+r[k])||+r[k]!==0)));
  const fv=(v,d)=>v==null||v===''?'':(typeof v==='string'&&isNaN(+v))?(/^\d{4}-\d\d-\d\d$/.test(v)?fdate(v):esc(v)):(+v===0?'':n2(+v,d??2));
  return `<div class="card ${on?'ntodo':''}"><div class="tools" style="margin:0"><h3 style="margin:0">${titulo}</h3><button class="btn sm ${on?'on':''}" data-todo="${key}">${on?'◂ Ocultar conceptos':'Ver todos los conceptos ▸'}</button></div>
    ${on&&rows.length?`<div class="scroll" style="margin-top:8px"><table><thead><tr><th>${f0[0]}</th>${cs.map(c=>`<th class="n">${c[1]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td><b>${f0[1](r)}</b></td>${cs.map(([k,,d])=>`<td class="n">${fv(r[k],d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</div>`}
const bindTodo=fn=>document.querySelectorAll('[data-todo]').forEach(b=>b.onclick=()=>{st[b.dataset.todo]=!st[b.dataset.todo];save();fn()});
const mesDe=r=>{const f=r.fecha_fin||r.fecha_factura||r.fecha_inicio;return f?MES[+f.slice(5,7)-1]+' '+f.slice(0,4):(r.mes?MES[r.mes-1]+' '+r.anio:(r.periodo||''))};

function cmpCard(c,r,aj){
  const fh=r?new Date(r.fecha).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const ok=r&&!r.error&&r.mejor;const bajo=ok&&+r.ahorro>0;
  const fila=o=>`<div class="cmp-r"><div><b>${esc(o.oferta)}</b><small class="muted">${esc(o.comercializadora)}${o.validez?' · '+esc(o.validez):''}</small></div><div class="n"><b>${eur(o.primer)}</b>${o.segundo&&Math.abs(o.segundo-o.primer)>1?`<small class="muted">2º año ${eur(o.segundo)}</small>`:''}</div></div>`;
  return `<div class="card cmp"><div class="tools" style="margin:0"><h3 style="margin:0">🔎 Comparador de tarifas</h3><button class="btn sm pri" id="cmpGo">🔄 Comparar ahora</button></div>
   ${!r?'<p class="muted">Aún no se ha comparado. Pulsa «Comparar ahora».</p>':r.error?`<p class="muted">⚠️ ${esc(r.error)}</p>`:`
   <div class="cmp-k"><div><small>Tu tarifa (${esc(r.compania_actual||'actual')})</small><b>${eur(+r.coste_actual)}/año</b></div><div><small>Mejor del mercado libre</small><b class="${bajo?'pos':''}">${eur(r.mejor.primer)}/año</b></div><div><small>${bajo?'Ahorrarías':'Pagas menos que la mejor'}</small><b class="${bajo?'pos':''}">${eur(Math.abs(+r.ahorro))}</b></div></div>
   <p class="muted" style="margin:6px 0">${bajo?'💡 Hay una oferta más barata que la tuya.':'✅ Tu tarifa actual es más barata que todas las ofertas sin permanencia.'} Consumo del último año: punta ${n2(+r.kwh_p1,0)} · llano ${n2(+r.kwh_p2,0)} · valle ${n2(+r.kwh_p3,0)} kWh · ${n2(+r.potencia,2)} kW · CP ${esc(r.cp)}${r.pvpc?' · PVPC '+eur(+r.pvpc)+'/año':''}.</p>
   <details><summary>Las 5 ofertas más baratas</summary>${(r.top||[]).slice(0,5).map(fila).join('')}</details>
   <p class="muted" style="font-size:12px;margin:6px 0 0">Comparado el ${fh}${r.origen==='automatico'?' (revisión automática de los lunes)':''} con el comparador oficial de la CNMC. Sin permanencia ni servicios adicionales. <a href="https://comparador.cnmc.gob.es/" target="_blank" rel="noopener">Abrir la CNMC</a> · <a href="#" id="cmpAj">CP ${esc(aj?.cp||r.cp)} · aviso si ahorras ≥ ${eur(+(aj?.aviso_min??30))}</a></p>`}</div>`}
function bindCmp(c,re){
  const g=$('#cmpGo');if(g)g.onclick=async()=>{g.disabled=true;g.textContent='⏳ Comparando…';
    try{const {data,error}=await sb.functions.invoke('comparador-luz',{body:{casa:c}});if(error)throw error;if(data&&data[0]&&data[0].error)alert('No se pudo comparar: '+data[0].error)}catch(e){alert('No se pudo comparar: '+(e.message||e))}re()};
  const a=$('#cmpAj');if(a)a.onclick=e=>{e.preventDefault();q(sb.from('comparador_ajustes').select('*').eq('casa',c)).then(([aj])=>openForm({title:'Comparador · '+c,
    fields:[{k:'cp',label:'Código postal de la vivienda'},{k:'aviso_min',label:'Avisarme si ahorro al menos (€ al año)',type:'number'}],values:aj||{cp:'',aviso_min:30},
    onSave:async o=>{await q(sb.from('comparador_ajustes').upsert({casa:c,cp:o.cp,aviso_min:+o.aviso_min||30}));re()}}))}}
async function luz(){
  const c=st.lc||'Rivas';
  const [all,cmpL,cmpA]=await Promise.all([q(sb.from('facturas_luz').select('*').eq('casa',c).limit(1000)),['Rivas','Quintanar'].includes(c)?q(sb.from('comparador_luz').select('*').eq('casa',c).order('id',{ascending:false}).limit(1)):Promise.resolve([]),q(sb.from('comparador_ajustes').select('*').eq('casa',c))]);
  const key=r=>r.fecha_inicio||r.fecha_fin||(r.anio+'-00');
  all.sort((a,b)=>key(b).localeCompare(key(a))||b.id-a.id);
  const F=[{k:'casa',label:'Vivienda',type:'select',opts:['Rivas','Quintanar','Leganés'].map(v=>({v,t:v}))},{k:'anio',label:'Año',type:'number'},{k:'periodo',label:'Periodo (13-10 al 12-11)'},{k:'compania',label:'Compañía'},
   {k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},{k:'dias',label:'Días',type:'number'},{k:'potencia_kw',label:'Potencia kW',type:'number'},
   {k:'precio_pot_p1',label:'€/kW día punta',type:'number'},{k:'precio_pot_p2',label:'€/kW día valle',type:'number'},{k:'termino_potencia',label:'Total potencia €',type:'number'},
   {k:'kwh_p1',label:'kWh punta (P1)',type:'number'},{k:'precio_p1',label:'€/kWh punta',type:'number'},{k:'kwh_p2',label:'kWh llano (P2)',type:'number'},{k:'precio_p2',label:'€/kWh llano',type:'number'},{k:'kwh_p3',label:'kWh valle (P3)',type:'number'},{k:'precio_p3',label:'€/kWh valle',type:'number'},
   {k:'termino_energia',label:'Total energía €',type:'number'},{k:'bono_social',label:'Bono social €',type:'number'},{k:'alquiler',label:'Alquiler contador €',type:'number'},{k:'descuento',label:'Descuento €',type:'number'},{k:'otros',label:'Otros €',type:'number'},
   {k:'impuesto_electrico',label:'Impuesto eléctrico €',type:'number'},{k:'iva',label:'IVA €',type:'number'},{k:'total',label:'TOTAL factura €',type:'number'},
   {k:'ev_kwh',label:'kWh del coche eléctrico (solo Rivas)',type:'number'},{k:'ev_euros_aprox',label:'€ coche eléctrico aproximado',type:'number'},
   {k:'sin_datos',label:'Periodo sin datos (falta la factura)',type:'check'},{k:'notas',label:'Notas',type:'area'}];
  const kwh=r=>(+r.kwh_p1||0)+(+r.kwh_p2||0)+(+r.kwh_p3||0)+(r.tramo2?((+r.tramo2.kwh_p1||0)+(+r.tramo2.kwh_p2||0)+(+r.tramo2.kwh_p3||0)):0);
  const evCalc=r=>{if(!r.ev_kwh||!r.precio_p3)return null;const base=(+r.termino_potencia||0)+(+r.termino_energia||0)+(+r.bono_social||0);
    const ie=r.impuesto_electrico&&base?r.impuesto_electrico/base:0.0511;const ivr=r.iva&&r.total?r.iva/(r.total-r.iva):0.21;return r.ev_kwh*r.precio_p3*(1+ie)*(1+ivr)};
  const fac=all.filter(r=>!r.sin_datos);
  const years=[...new Set(all.map(r=>r.anio).filter(Boolean))].sort((a,b)=>b-a);
  let y=st['ly_'+c]; if(y!=='todos'&&!years.includes(+y)) y=years[0]; y=y==='todos'?'todos':+y;
  const sel=y==='todos'?all:all.filter(r=>r.anio===y); const sf=sel.filter(r=>!r.sin_datos);
  const S=(a,f)=>a.reduce((s,r)=>s+(+f(r)||0),0);
  const tot=S(sf,r=>r.total),kw=S(sf,kwh),dias=S(sf.filter(r=>r.dias>3),r=>r.dias);
  const evK=S(sf,r=>r.ev_kwh),evC=S(sf,evCalc),evA=S(sf,r=>r.ev_euros_aprox);
  const n2c=v=>v?n2(v,3):'';
  const chip=t=>t?`<span class="chipc">${esc(t)}</span>`:'';
  const row=(lbl,a,b,cc)=>`<tr><td>${lbl}</td><td class="n">${a??''}</td><td class="n">${b??''}</td><td class="n"><b>${cc??''}</b></td></tr>`;
  const detail=r=>{const t=r.tramo2||{};const tr=(lbl,o)=>`<h4>${lbl}</h4><table class="dt"><thead><tr><th></th><th class="n">Cantidad</th><th class="n">Precio</th><th class="n">€</th></tr></thead><tbody>
      ${o.dias!=null||o.termino_potencia!=null?row('Potencia punta'+(o.potencia_kw?` (${n2(o.potencia_kw)} kW)`:''),o.dias!=null?n2(o.dias)+(o.dias<3?' meses':' días'):'',n2c(o.precio_pot_p1)+(o.precio_pot_p1?' €/kW día':''),''):''}
      ${o.precio_pot_p2?row('Potencia valle','',n2c(o.precio_pot_p2)+' €/kW día',''):''}
      ${o.termino_potencia!=null?row('Total potencia','','',eur(o.termino_potencia)):''}
      ${o.kwh_p1!=null?row('Energía punta (P1)',n2(o.kwh_p1)+' kWh',n2c(o.precio_p1)+' €/kWh',eur((o.kwh_p1||0)*(o.precio_p1||0))):''}
      ${o.kwh_p2?row('Energía llano (P2)',n2(o.kwh_p2)+' kWh',n2c(o.precio_p2)+' €/kWh',eur(o.kwh_p2*(o.precio_p2||0))):''}
      ${o.kwh_p3?row('Energía valle (P3)',n2(o.kwh_p3)+' kWh',n2c(o.precio_p3)+' €/kWh',eur(o.kwh_p3*(o.precio_p3||0))):''}
      ${o.termino_energia!=null?row('Total energía','','',eur(o.termino_energia)):''}
      ${['bono_social','alquiler','descuento','otros','impuesto_electrico','iva'].filter(k=>o[k]).map(k=>row({bono_social:'Bono social',alquiler:'Alquiler contador',descuento:'Descuento',otros:'Otros',impuesto_electrico:'Impuesto eléctrico',iva:'IVA'}[k],'','',eur(k==='descuento'?-o[k]:o[k]))).join('')}
      ${o.total!=null&&o!==r?row('Total de este tramo','','',eur(o.total)):''}</tbody></table>`;
    return `<div class="det">${r.tramo2?tr('Primer precio',r)+tr('Segundo precio (misma factura)',t):tr('Desglose',r)}
      ${r.total!=null?`<p class="dtot">Total factura <b>${eur(r.total)}</b></p>`:''}
      ${r.ev_kwh?`<h4>Coche eléctrico</h4><p>${n2(r.ev_kwh,0)} kWh cargados en valle → <b>${eur(evCalc(r))}</b> calculado${r.ev_euros_aprox?` · tu aproximado: ${eur(r.ev_euros_aprox)}`:''}</p>`:''}
      ${r.notas?`<p class="muted">📝 ${esc(r.notas)}</p>`:''}<button class="btn sm" data-ed="${r.id}">Editar</button></div>`};
  const card=r=>r.sin_datos?`<div class="lz gap"><b>${esc(r.periodo||'')}</b><span>Sin datos</span><small>${esc(r.notas||'Falta la factura')}</small><button class="btn sm" data-ed="${r.id}">Añadir datos</button></div>`:
    `<div class="lz" data-o="${r.id}"><div class="lz1"><div><b>${esc(r.periodo||'')}</b>${y==='todos'?` <span class="muted">${r.anio}</span>`:''} ${chip(r.compania)}</div><div class="amt">${r.total!=null?eur(r.total):'—'}</div></div>
     <div class="lz2 muted">${r.dias?(r.dias<3?n2(r.dias)+' meses':n2(r.dias,0)+' días')+' · ':''}${n2(kwh(r),0)} kWh${r.kwh_p2||r.kwh_p3?` (punta ${n2(r.kwh_p1,0)} · llano ${n2(r.kwh_p2,0)} · valle ${n2(r.kwh_p3,0)})`:''}${kwh(r)&&r.total?' · '+n2(r.total/kwh(r),3)+' €/kWh':''}${r.tramo2?' · 2 precios':''}${r.notas&&!r.tramo2?' · ⚠️':''}</div>
     ${r.ev_kwh||r.ev_euros_aprox?`<div class="lz3">🚗 Coche: ${r.ev_kwh?n2(r.ev_kwh,0)+' kWh → '+eur(evCalc(r)):''}${r.ev_euros_aprox?` <span class="muted">(aprox. ${eur(r.ev_euros_aprox)})</span>`:''}</div>`:''}
     <div class="dwrap" hidden>${detail(r)}</div></div>`;
  const byY={};fac.forEach(r=>{const o=byY[r.anio]=byY[r.anio]||{t:0,k:0,n:0};o.t+=+r.total||0;o.k+=kwh(r);o.n++});
  $('#hSub').textContent='Luz · '+c;
  $('#view').innerHTML=`<div class="seg" style="margin-bottom:10px">${['Rivas','Quintanar','Leganés'].map(k=>`<button class="${k===c?'on i':''}" data-c="${k}">${k}</button>`).join('')}</div>
   <div class="tabs">${years.map(v=>`<button class="btn sm ${v===y?'on':''}" data-y="${v}">${v}</button>`).join('')}<button class="btn sm ${y==='todos'?'on':''}" data-y="todos">Todos</button></div>
   <div class="grid">
     <div class="card kpi lzk"><b>${y==='todos'?'Todos los años':'Año '+y}</b><div class="lzk-r"><div><small>Gastado</small><div class="fig-n">${eur(tot)}</div></div><div><small>Consumo</small><div class="fig-n">${n2(kw,0)} kWh</div></div></div></div>
     ${c==='Rivas'&&(evK||evA)?`<div class="card kpi"><small>🚗 Coche eléctrico (carga en valle)</small><div class="fig-n">${eur(evC||evA)}</div><small>${evK?n2(evK,0)+' kWh · calculado con el precio valle':''}${evA?' · tu aproximado: '+eur(evA):''}${tot&&evC?' · '+n2(evC/tot*100,0)+' % de la luz':''}</small></div>`:''}
   </div>
   ${['Rivas','Quintanar'].includes(c)?cmpCard(c,cmpL[0],cmpA[0]):''}
   <div class="card"><h3>${y==='todos'?'Gasto por año':'Facturas de '+y}</h3><div class="fig" id="figL"></div></div>
   ${tablaTodo('tdLuz','Facturas con todos los conceptos',sf,[['compania','Compañía'],['fecha_inicio','Desde'],['fecha_fin','Hasta'],['dias','Días',0],['potencia_kw','Potencia kW'],['precio_pot_p1','€/kW·día P1',6],['precio_pot_p2','€/kW·día P2',6],['kwh_p1','kWh punta',2],['precio_p1','€/kWh punta',6],['kwh_p2','kWh llano',2],['precio_p2','€/kWh llano',6],['kwh_p3','kWh valle',2],['precio_p3','€/kWh valle',6],['termino_potencia','Término potencia'],['termino_energia','Término energía'],['bono_social','Bono social'],['alquiler','Alquiler contador'],['descuento','Descuento'],['impuesto_electrico','Imp. eléctrico'],['otros','Otros'],['iva','IVA'],['total','Total']],['Factura',mesDe])}
   <div class="tools"><span></span><span style="display:flex;gap:8px;flex-wrap:wrap">${pdfBtn('lzPdf','Subir factura (PDF)')+addBtn('✍️ A mano','Nueva factura de luz · '+c,'facturas_luz',F,luz,{casa:c,anio:new Date().getFullYear(),potencia_kw:3.45})}</span></div>
   <div id="lzl">${sel.map(card).join('')||'<p class="muted">No hay facturas.</p>'}</div>`;
  {const ip=$('#lzPdf');if(ip)ip.onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)subirLuz(fs,F)}}
  if(y==='todos') bars($('#figL'),Object.keys(byY).sort().map(k=>({l:"'"+String(k).slice(2),y:String(k),v:byY[k].t})),{dentro:'abajo',suf:' €'});
  else bars($('#figL'),sf.slice().reverse().map(r=>{const f=r.fecha_fin||r.fecha_inicio;return {l:(r.periodo||'').slice(0,5),y:f?MES[+f.slice(5,7)-1]+' '+f.slice(2,4):'',v:+r.total||0}}),{dentro:'abajo',suf:' €'});
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.lc=b.dataset.c;save();luz()});
  bindTodo(luz);bindCmp(c,luz);
  document.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{st['ly_'+c]=b.dataset.y==='todos'?'todos':+b.dataset.y;save();luz()});
  $('#lzl').onclick=e=>{const ed=e.target.closest('[data-ed]');if(ed){const r=all.find(x=>x.id==ed.dataset.ed);
      openForm({title:'Factura de luz · '+c,fields:F,values:r,onSave:async o=>{await q(sb.from('facturas_luz').update(o).eq('id',r.id));luz()},onDelete:async()=>{await q(sb.from('facturas_luz').delete().eq('id',r.id));luz()}});return}
    const cd=e.target.closest('[data-o]');if(cd){const d=cd.querySelector('.dwrap');d.hidden=!d.hidden;cd.classList.toggle('open',!d.hidden)}};
}

/* ---------- agua ---------- */
async function agua(){
  const c=st.ac||'Rivas';
  const all=await q(sb.from('agua_facturas').select('*').eq('casa',c).limit(2000));
  const key=r=>r.fecha_inicio||r.fecha_cargo||`${r.anio}-${String(r.mes||1).padStart(2,'0')}-01`;
  all.sort((a,b)=>key(b).localeCompare(key(a))||b.id-a.id);
  const F=[{k:'casa',label:'Vivienda',type:'select',opts:['Rivas','Quintanar'].map(v=>({v,t:v}))},{k:'compania',label:'Compañía'},{k:'anio',label:'Año',type:'number'},{k:'mes',label:'Mes del cargo (1-12)',type:'number'},
   {k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},{k:'fecha_cargo',label:'Fecha de cargo',type:'date'},{k:'num_factura',label:'Nº factura'},
   {k:'lectura_anterior',label:'Lectura anterior',type:'number'},{k:'lectura_actual',label:'Lectura actual',type:'number'},{k:'m3',label:'Consumo m³',type:'number'},{k:'m3_facturados',label:'m³ facturados (si hay mínimo)',type:'number'},
   {k:'cuota_fija',label:'Cuota fija / servicio €',type:'number'},{k:'consumo_importe',label:'Consumo agua €',type:'number'},{k:'alcantarillado',label:'Alcantarillado €',type:'number'},{k:'depuracion',label:'Depuración €',type:'number'},
   {k:'otros',label:'Otros € (basura, canon…)',type:'number'},{k:'iva',label:'IVA €',type:'number'},{k:'total',label:'TOTAL €',type:'number'},{k:'revisada',label:'Revisada con la factura',type:'check'},{k:'notas',label:'Notas',type:'area'}];
  const years=[...new Set(all.map(r=>r.anio).filter(Boolean))].sort((a,b)=>b-a);
  let y=st['ay_'+c]; if(y!=='todos'&&!years.includes(+y)) y=years[0]; y=y==='todos'?'todos':+y;
  const sel=y==='todos'?all:all.filter(r=>r.anio===y);
  const S=(a,f)=>a.reduce((s,r)=>s+(+f(r)||0),0);
  const tot=S(sel,r=>r.total),m3=S(sel,r=>r.m3);const conM=sel.filter(r=>+r.m3>0),pm3=conM.length?S(conM,r=>r.total)/S(conM,r=>r.m3):null;
  const ppa=r=>{const f=+(r.m3_facturados||r.m3);return r.consumo_importe!=null&&f>0?r.consumo_importe/f:null};const pt=r=>+r.m3>0&&r.total!=null?r.total/r.m3:null;const vm=st.agv||'e';
  const byY={},byM={};all.forEach(r=>{byY[r.anio]=(byY[r.anio]||0)+(+r.total||0);byM[r.anio]=(byM[r.anio]||0)+(+r.m3||0)});
  const yrs=Object.keys(byY).filter(k=>k<new Date().getFullYear());const media=yrs.length?yrs.reduce((s,k)=>s+byY[k],0)/yrs.length:0;
  const per=r=>r.fecha_inicio?`${fdate(r.fecha_inicio)} – ${fdate(r.fecha_fin)}`:(r.mes?MESL[r.mes-1]+' '+r.anio:String(r.anio||''));
  const row=(l,v)=>v!=null&&v!==''?`<tr><td>${l}</td><td class="n">${v}</td></tr>`:'';
  const card=r=>`<div class="lz" data-o="${r.id}"><div class="lz1"><div><b>${esc(per(r))}</b> ${r.compania?`<span class="chipc">${esc(r.compania)}</span>`:''}</div><div class="amt">${r.total!=null?eur(r.total):'—'}</div></div>
    <div class="lz2 muted">${r.m3!=null?'💧 <b>'+n2(r.m3,0)+' m³</b>'+(pt(r)!=null?' · '+eur(pt(r))+'/m³':'')+' · ':''}${r.fecha_cargo?'cargado el '+fdate(r.fecha_cargo):'cargo del banco'}${r.revisada?' · ✅ factura':''}</div>
    ${r.consumo_importe!=null||r.cuota_fija!=null?`<div class="lz2 muted">Consumo <b>${r.consumo_importe!=null?eur(r.consumo_importe):'—'}</b> · Cuota fija <b>${r.cuota_fija!=null?eur(r.cuota_fija):'—'}</b>${r.iva!=null?' · IVA '+eur(r.iva):''}</div>`:''}
    <div class="dwrap" hidden><div class="det"><table class="dt"><tbody>${row('Precio del agua',ppa(r)!=null?n2(ppa(r),4)+' €/m³'+(r.m3_facturados&&+r.m3_facturados!==+r.m3?' ('+n2(r.m3_facturados,0)+' m³ facturados)':''):null)}${row('Coste total por m³',pt(r)!=null?eur(pt(r))+'/m³':null)}${row('Lecturas',r.lectura_anterior!=null?n2(r.lectura_anterior)+' → '+n2(r.lectura_actual):null)}${row('Consumo',r.m3!=null?n2(r.m3,1)+' m³':null)}
     ${['cuota_fija','consumo_importe','alcantarillado','depuracion','otros','iva'].map(k=>row({cuota_fija:'Cuota fija',consumo_importe:'Consumo agua',alcantarillado:'Alcantarillado',depuracion:'Depuración',otros:'Otros',iva:'IVA'}[k],r[k]!=null?eur(r[k]):null)).join('')}
     ${row('<b>Total</b>','<b>'+eur(r.total)+'</b>')}${row('Nº factura',esc(r.num_factura||''))}${row('Origen',esc(r.origen||''))}</tbody></table>
     ${r.notas?`<p class="muted">📝 ${esc(r.notas)}</p>`:''}<button class="btn sm" data-ed="${r.id}">Editar</button></div></div></div>`;
  $('#hSub').textContent='Agua · '+c;
  $('#view').innerHTML=`<div class="seg" style="margin-bottom:10px">${['Rivas','Quintanar'].map(k=>`<button class="${k===c?'on i':''}" data-c="${k}">${k}</button>`).join('')}</div>
   <div class="tabs">${years.map(v=>`<button class="btn sm ${v===y?'on':''}" data-y="${v}">${v}</button>`).join('')}<button class="btn sm ${y==='todos'?'on':''}" data-y="todos">Todos</button></div>
   <div class="grid"><div class="card kpi lzk"><b>${y==='todos'?'Todos los años':'Año '+y}</b><div class="lzk-r"><div><small>Gastado</small><div class="fig-n">${eur(tot)}</div></div><div><small>Consumo</small><div class="fig-n">${m3?n2(m3,0)+' m³':'—'}</div></div></div></div>
    </div>
   <div class="card"><div class="tools" style="margin:0 0 6px"><h3 style="margin:0">${y==='todos'?(vm==='m'?'m³ por año':'Gasto por año'):(vm==='m'?'m³ por recibo':'Recibos de '+y)}</h3><div class="seg sm">${[['e','€'],['m','m³']].map(([k,t])=>`<button class="${vm===k?'on i':''}" data-v="${k}">${t}</button>`).join('')}</div></div><div class="fig" id="figA"></div></div>
   ${tablaTodo('tdAgua','Recibos con todos los conceptos',sel,[['compania','Compañía'],['num_factura','Nº factura'],['fecha_inicio','Desde'],['fecha_fin','Hasta'],['fecha_cargo','Cargo'],['lectura_anterior','Lectura ant.',0],['lectura_actual','Lectura act.',0],['m3','m³',0],['cuota_fija','Cuota fija'],['consumo_importe','Consumo'],['alcantarillado','Alcantarillado'],['depuracion','Depuración'],['otros','Otros'],['iva','IVA'],['total','Total']],['Recibo',mesDe])}
   <div class="tools"><span></span><span style="display:flex;gap:8px;flex-wrap:wrap">${pdfBtn('agPdf','Subir factura (PDF)')+addBtn('✍️ A mano','Nueva factura de agua · '+c,'agua_facturas',F,agua,{casa:c,anio:new Date().getFullYear(),compania:c==='Rivas'?'Canal de Isabel II':null})}</span></div>
   <div id="agl">${sel.map(card).join('')||'<p class="muted">No hay recibos.</p>'}</div>`;
  {const ip=$('#agPdf');if(ip)ip.onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)subirAgua(fs,F)}}
  const vsrc=vm==='m'?byM:byY;
  if(y==='todos') bars($('#figA'),Object.keys(vsrc).sort().map(k=>({l:"'"+String(k).slice(2),y:String(k),v:vsrc[k]})),{color:vm==='m'?'#0f7fb3':'#22a2d6',fmt:vm==='m'?(v=>n2(v,0)+' m³'):eur,dentro:'abajo',suf:vm==='m'?' m³':' €'});
  else bars($('#figA'),sel.slice().reverse().map(r=>({l:r.mes?MES[r.mes-1]:'',y:r.mes?MES[r.mes-1]+' '+String(r.anio).slice(2):'',v:vm==='m'?(+r.m3||0):(+r.total||0)})),{color:vm==='m'?'#0f7fb3':'#22a2d6',fmt:vm==='m'?(v=>n2(v,0)+' m³'):eur,dentro:'abajo',suf:vm==='m'?' m³':' €'});
  bindTodo(agua);document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{st.agv=b.dataset.v;save();agua()});
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.ac=b.dataset.c;save();agua()});
  document.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{st['ay_'+c]=b.dataset.y==='todos'?'todos':+b.dataset.y;save();agua()});
  $('#agl').onclick=e=>{const ed=e.target.closest('[data-ed]');if(ed){const r=all.find(x=>x.id==ed.dataset.ed);
      openForm({title:'Agua · '+c,fields:F,values:r,onSave:async o=>{await q(sb.from('agua_facturas').update(o).eq('id',r.id));agua()},onDelete:async()=>{await q(sb.from('agua_facturas').delete().eq('id',r.id));agua()}});return}
    const cd=e.target.closest('[data-o]');if(cd){const d=cd.querySelector('.dwrap');d.hidden=!d.hidden;cd.classList.toggle('open',!d.hidden)}};
}

/* ---------- viviendas e hipotecas ---------- */
async function vivienda(){
  const c=st.vc||'Quintanar';
  const [gas,hips]=await Promise.all([q(sb.from('vivienda_gastos').select('*').eq('casa',c).order('id')),q(sb.from('hipotecas').select('*').eq('casa',c).order('id'))]);
  const h=hips[0]||null;
  const rec=h?await q(sb.from('hipoteca_recibos').select('*').eq('hipoteca_id',h.id).order('fecha',{ascending:false}).limit(1000)):[];
  const HC={Quintanar:{rh:['HIPOTECA','Hipoteca','Hipoteca Quintanar'],cat:1},Rivas:{rh:['Hipoteca RIVAS'],cat:10}}[c];
  const [rh,mv]=await Promise.all([q(sb.from('resumen_historico').select('anio,importe').in('concepto',HC.rh)),q(sb.from('movimientos').select('fecha,importe').eq('categoria_id',HC.cat))]);
  const IMP={Quintanar:{rh:{'IBI Quintanar':'IBI','IBI. Quintanar':'IBI','Basura Quintanar':'Basura','VADO Quinranar':'Vado'},cat:{4:'IBI',5:'Basura',6:'Vado'}},
    Rivas:{rh:{'IBI y Basura RIVAS':'IBI + basura','IBI + Basura RIVAS':'IBI + basura','IBI + Basura + Coche':'IBI + basura (+ coche)'},cat:{20:'IBI + basura (+ coche)'}}}[c];
  const [irh,imv]=await Promise.all([q(sb.from('resumen_historico').select('anio,concepto,importe').in('concepto',Object.keys(IMP.rh))),q(sb.from('movimientos').select('fecha,importe,categoria_id').in('categoria_id',Object.keys(IMP.cat).map(Number)))]);
  const impY={},impK=new Set(),seenY={};
  irh.forEach(r=>{const k=IMP.rh[r.concepto];if(!k)return;impK.add(k);const o=impY[r.anio]=impY[r.anio]||{};o[k]=(o[k]||0)+Math.abs(+r.importe||0);seenY[r.anio+'|'+k]=1});
  imv.forEach(r=>{const y=+r.fecha.slice(0,4),k=IMP.cat[r.categoria_id];if(!k||seenY[y+'|'+k])return;impK.add(k);const o=impY[y]=impY[y]||{};o[k]=(o[k]||0)+Math.abs(+r.importe||0)});
  const pagY={};rh.forEach(r=>pagY[r.anio]=(pagY[r.anio]||0)+Math.abs(+r.importe||0));
  const mvY={};mv.forEach(r=>{const y=+r.fecha.slice(0,4);mvY[y]=(mvY[y]||0)+Math.abs(+r.importe||0)});
  Object.keys(mvY).forEach(y=>{if(!pagY[y])pagY[y]=mvY[y]});
  const S=(a,f)=>a.reduce((s,r)=>s+(+f(r)||0),0);
  const GR=[['Compra','🏠','#f0a030','Precio de la vivienda'],['Gastos de compraventa','📜','#7b61ff','Notaría, registro, impuestos y gestoría de la compra'],['Gastos de hipoteca','🏦','#22a2d6','Tasación, notaría, registro e impuestos de la hipoteca'],['Reformas y mejoras','🔨','#2bb673','Obras y arreglos'],['Muebles y equipamiento','🛋️','#e0569b','Muebles, cocina, electrodomésticos…'],['Otros','📦','#8a8f98','Otros gastos de la casa'],['Impuestos y tasas','🏛️','#c08a2b','IBI, basura, vado… (recibos)']];
  const FG=[{k:'casa',label:'Vivienda',type:'select',opts:['Quintanar','Rivas'].map(v=>({v,t:v}))},{k:'grupo',label:'Apartado',type:'select',opts:GR.map(g=>({v:g[0],t:g[0]}))},{k:'concepto',label:'Concepto',wide:true},
    {k:'importe',label:'Importe €',type:'number'},{k:'fecha',label:'Fecha',type:'date'},{k:'anio',label:'Año',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  const FH=[{k:'nombre',label:'Nombre',wide:true},{k:'banco',label:'Banco'},{k:'capital',label:'Capital prestado €',type:'number'},{k:'fecha_firma',label:'Fecha de firma',type:'date'},{k:'primera_cuota',label:'Primera cuota',type:'date'},{k:'cuotas',label:'Nº de cuotas',type:'number'},{k:'condiciones',label:'Condiciones (tipo, diferencial, comisiones…)',type:'area'},{k:'notas',label:'Notas',type:'area'}];
  const FR=[{k:'n_cuota',label:'Nº cuota',type:'number'},{k:'fecha',label:'Fecha',type:'date'},{k:'tipo_interes',label:'Tipo de interés %',type:'number'},{k:'cuota',label:'Cuota total €',type:'number'},{k:'capital',label:'Capital amortizado €',type:'number'},{k:'intereses',label:'Intereses €',type:'number'},{k:'pendiente',label:'Capital pendiente €',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  const tg={};GR.forEach(g=>tg[g[0]]=gas.filter(r=>r.grupo===g[0]));
  const totG=S(gas,r=>r.importe);
  const T0=hoy(),recP=rec.filter(r=>!r.fecha||r.fecha<=T0),recF=rec.filter(r=>r.fecha&&r.fecha>T0);const recC=S(recP,r=>r.capital),recI=S(recP,r=>r.intereses),futI=S(recF,r=>r.intereses);
  const pagTot=Object.values(pagY).reduce((s,v)=>s+v,0);
  const ult=recP.find(r=>r.pendiente!=null);
  const hipCard=()=>{
    const recTab=h?crudTable({table:'hipoteca_recibos',title:'recibo',rows:st.hfut?rec:recP,fields:FR,reload:vivienda,cols:[{label:'Nº',k:'n_cuota'},{label:'Fecha',f:r=>fdate(r.fecha)+(r.fecha>T0?' <span class="muted">·</span>':'')},{label:'Tipo',n:1,f:r=>r.tipo_interes!=null?n2(r.tipo_interes,3)+' %':''},{label:'Cuota',n:1,f:r=>eur(r.cuota)},{label:'Capital',n:1,h:1,f:r=>eur(r.capital)},{label:'Intereses',n:1,f:r=>eur(r.intereses)},{label:'Pendiente',n:1,h:1,f:r=>eur(r.pendiente)}]}):'';
    const yrs=Object.keys(pagY).sort();
    return `<div class="lz vg" data-o="hip" style="--c:#f05a5a"><div class="lz1"><div><span class="vgi">💶</span><b>Hipoteca</b></div><div class="amt">${eur(pagTot||S(rec,r=>r.cuota))}</div></div>
     <div class="lz2 muted">${h&&h.nombre?esc(h.nombre)+' · ':''}${h&&h.capital?eur(h.capital)+' prestados · ':''}${h&&h.cuotas?h.cuotas+' cuotas · ':''}pagado según el banco${recI?' · '+eur(recI)+' de intereses pagados en '+recP.length+' recibos con desglose':''}</div>
     <div class="dwrap" hidden><div class="det">
      ${h?`<table class="dt"><tbody>${[['Banco',esc(h.banco||'—')],['Capital',eur(h.capital)||'—'],['Firma',fdate(h.fecha_firma)||'—'],['Primera cuota',fdate(h.primera_cuota)||'—'],['Cuotas',h.cuotas||'—'],['Capital pendiente (último dato)',ult?eur(ult.pendiente)+' <span class="muted">('+fdate(ult.fecha)+')</span>':'—']].map(([a,b])=>`<tr><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</tbody></table>
       ${h.condiciones?`<p class="muted">📋 ${esc(h.condiciones)}</p>`:''}${h.notas?`<p class="muted">📝 ${esc(h.notas)}</p>`:''}<button class="btn sm" data-eh="1">Editar datos del préstamo</button>`:''}
      <h4>Pagado cada año (cargos del banco)</h4><div class="fig" id="figH" style="height:150px"></div>
      <table class="dt"><tbody>${yrs.slice().reverse().map(y=>`<tr><td>${y}</td><td class="n">${eur(pagY[y])}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${eur(pagTot)}</b></td></tr></tbody></table>
      <h4>Recibos con desglose (capital e intereses)</h4>${rec.length?`<p class="muted">Pagados hasta hoy: ${recP.length} recibos · capital ${eur(recC)} · intereses ${eur(recI)}${recF.length?`<br>Quedan ${recF.length} recibos (hasta ${fdate(recF[0].fecha)}) · intereses por pagar ${eur(futI)} · total intereses del préstamo ${eur(recI+futI)}`:''}</p>`:''}
      <div class="tools"><span class="muted">Toca un recibo para editarlo</span>${recF.length?`<button class="btn sm" data-hf="1">${st.hfut?'Ocultar recibos futuros':'Ver también los '+recF.length+' recibos futuros'}</button>`:''}${h?addBtn('+ Recibo','Nuevo recibo de hipoteca · '+c,'hipoteca_recibos',FR,vivienda,{hipoteca_id:h.id,n_cuota:rec.length?(Math.max(...rec.map(r=>r.n_cuota||0))+1):1}):''}</div>${recTab}
     </div></div></div>`};
  const impCard=()=>{const g='Impuestos y tasas',rows=tg[g]||[];const ys=Object.keys(impY).sort();const ks=[...impK];const ty=y=>Object.values(impY[y]||{}).reduce((a,b)=>a+b,0);
    const cy=new Date().getFullYear();const lastFull=ys.filter(y=>+y<cy).pop();const totI=ys.reduce((a,y)=>a+ty(y),0);
    return `<div class="lz vg" data-o="imp" style="--c:#c08a2b"><div class="lz1"><div><span class="vgi">🏛️</span><b>Impuestos y tasas</b></div><div class="amt">${lastFull?eur(ty(lastFull)):'—'}</div></div>
     <div class="lz2 muted">${lastFull?'Pagado en '+lastFull+' · ':''}${ks.join(', ')||'IBI, basura, vado…'} · ${ys.length?eur(totI)+' desde '+ys[0]:'sin datos todavía'}</div>
     <div class="dwrap" hidden><div class="det">
      <h4>Pagado cada año (cargos del banco)</h4><div class="fig" id="figI" style="height:140px"></div>
      <div class="scroll"><table class="dt"><thead><tr><th>Año</th>${ks.map(k=>`<th class="n">${esc(k)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>
       ${ys.slice().reverse().map(y=>`<tr><td>${y}${+y===cy?' <span class="muted">(en curso)</span>':''}</td>${ks.map(k=>`<td class="n">${impY[y][k]?eur(impY[y][k]):''}</td>`).join('')}<td class="n"><b>${eur(ty(y))}</b></td></tr>`).join('')||'<tr><td class="muted">Sin cargos</td></tr>'}</tbody></table></div>
      ${c==='Rivas'?'<p class="muted">En Rivas el Ayuntamiento cobra junto IBI y basura; en 2024-2025 el apunte incluía también el impuesto del coche.</p>':''}
      <h4>Recibos con detalle</h4>${crudTable({table:'vivienda_gastos',title:'recibo',rows,fields:FG,reload:vivienda,cols:[{label:'Concepto',f:r=>esc(r.concepto)+(r.notas?` <span class="muted">· ${esc(r.notas)}</span>`:'')},{label:'Fecha',h:1,f:r=>r.fecha?fdate(r.fecha):(r.anio||'')},{label:'Importe',n:1,f:r=>r.importe!=null?eur(r.importe):'—'}]})}
      <div class="tools"><span class="muted">Añade aquí recibos con su desglose (IBI, basura, vado, plusvalía…)</span>${addBtn('+ Recibo','Impuesto o tasa · '+c,'vivienda_gastos',FG,vivienda,{casa:c,grupo:g,anio:cy})}</div></div></div></div>`};
  const gcard=([g,ic,col,desc])=>{const rows=tg[g];if(!rows.length&&g==='Otros')return '';const t=S(rows,r=>r.importe);
    return `<div class="lz vg" data-o="${esc(g)}" style="--c:${col}"><div class="lz1"><div><span class="vgi">${ic}</span><b>${esc(g)}</b></div><div class="amt">${rows.length?eur(t):'—'}</div></div>
     <div class="lz2 muted">${rows.length?rows.length+' apuntes':'Sin datos todavía'} · ${esc(desc)}</div>
     <div class="dwrap" hidden><div class="det">${crudTable({table:'vivienda_gastos',title:'gasto',rows,fields:FG,reload:vivienda,cols:[{label:'Concepto',f:r=>esc(r.concepto)+(r.notas?` <span class="muted">· ${esc(r.notas)}</span>`:'')},{label:'Fecha',h:1,f:r=>r.fecha?fdate(r.fecha):(r.anio||'')},{label:'Importe',n:1,f:r=>r.importe!=null?eur(r.importe):'—'}]})}
      <div class="tools"><span class="muted">Toca una fila para editarla</span>${addBtn('+ Añadir','Nuevo gasto · '+g+' · '+c,'vivienda_gastos',FG,vivienda,{casa:c,grupo:g})}</div></div></div></div>`};
  const compra=S(tg['Compra'],r=>r.importe),gcv=S(tg['Gastos de compraventa'],r=>r.importe)+S(tg['Gastos de hipoteca'],r=>r.importe),ref=S(tg['Reformas y mejoras'],r=>r.importe)+S(tg['Muebles y equipamiento'],r=>r.importe)+S(tg['Otros'],r=>r.importe);
  $('#hSub').textContent='Vivienda e hipoteca · '+c;
  $('#view').innerHTML=`<div class="seg" style="margin-bottom:10px">${['Quintanar','Rivas'].map(k=>`<button class="${k===c?'on i':''}" data-c="${k}">${k}</button>`).join('')}</div>
   <div class="grid"><div class="card kpi"><small>Precio de compra</small><div class="fig-n">${eur(compra)||'—'}</div><small>+ ${eur(gcv)} de gastos de compraventa e hipoteca</small></div>
    <div class="card kpi"><small>Reformas, muebles y mejoras</small><div class="fig-n">${eur(ref)}</div><small>${tg['Reformas y mejoras'].length+tg['Muebles y equipamiento'].length} apuntes</small></div>
    <div class="card kpi"><small>Hipoteca pagada</small><div class="fig-n">${eur(pagTot)}</div><small>${ult?'Pendiente '+eur(ult.pendiente)+' en '+ult.fecha.slice(0,4):'cargos del banco'}</small></div>
    <div class="card kpi"><small>Total invertido en la casa</small><div class="fig-n">${eur(compra+gcv+ref)}</div><small>compra + gastos + reformas (sin contar intereses)</small></div></div>
   <p class="muted">Toca cada apartado para ver y editar sus datos.</p>
   <div id="vvl">${GR.filter(g=>g[0]!=='Impuestos y tasas').map(gcard).join('')}${impCard()}${hipCard()}</div>`;
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.vc=b.dataset.c;save();vivienda()});
  $('#vvl').onclick=e=>{if(e.target.closest('[data-hf]')){st.hfut=!st.hfut;st.hfOpen=1;save();vivienda();return}if(e.target.closest('[data-eh]')){openForm({title:'Hipoteca · '+c,fields:FH,values:h,onSave:async o=>{await q(sb.from('hipotecas').update(o).eq('id',h.id));vivienda()}});return}
    if(e.target.closest('.det'))return;
    const cd=e.target.closest('[data-o]');if(cd){const d=cd.querySelector('.dwrap');d.hidden=!d.hidden;cd.classList.toggle('open',!d.hidden);
      if(cd.dataset.o==='imp'&&!d.hidden){const ys=Object.keys(impY).sort();bars($('#figI'),ys.map(k=>({l:"'"+String(k).slice(2),v:Object.values(impY[k]).reduce((a,b)=>a+b,0)})),{color:'#c08a2b'})}if(cd.dataset.o==='hip'&&!d.hidden){const ys=Object.keys(pagY).sort();bars($('#figH'),ys.map(k=>({l:"'"+String(k).slice(2),v:pagY[k]})),{color:'#f05a5a'})}}};
  if(st.hfOpen){st.hfOpen=0;const cd=document.querySelector('#vvl [data-o="hip"] .lz1');if(cd)cd.click()}
}

async function clima(){
  const c=st.cc||'Rivas';
  const fac=await q(sb.from('agua_caliente').select('*').eq('casa',c).order('fecha_factura',{ascending:false}).limit(500));
  const rows=await q(sb.from('climatizacion').select('*').order('anio',{ascending:false}).order('mes',{ascending:false}).limit(1000));
  const FA=[{k:'casa',label:'Vivienda',type:'select',opts:['Rivas','Quintanar'].map(v=>({v,t:v}))},{k:'tipo',label:'Tipo',type:'select',opts:[{v:'factura',t:'Factura'},{v:'recibo',t:'Recibo de comunidad'},{v:'pago_unico',t:'Pago único (no cuenta en medias)'}]},
   {k:'anio',label:'Año del consumo',type:'number'},{k:'mes',label:'Mes del consumo (1-12)',type:'number'},{k:'fecha_factura',label:'Fecha factura',type:'date'},{k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},
   {k:'num_factura',label:'Nº factura'},{k:'emisor',label:'Emisor'},{k:'acs_lectura_anterior',label:'Agua caliente: lectura anterior',type:'number'},{k:'acs_lectura_actual',label:'Agua caliente: lectura actual',type:'number'},{k:'acs_m3',label:'Agua caliente m³',type:'number'},{k:'acs_importe',label:'Agua caliente €',type:'number'},
   {k:'calefaccion_kwh',label:'Calefacción kWh',type:'number'},{k:'calefaccion_importe',label:'Calefacción €',type:'number'},{k:'frio_kwh',label:'Suelo refrescante (frío) kWh',type:'number'},{k:'frio_importe',label:'Suelo refrescante (frío) €',type:'number'},
   {k:'termino_fijo',label:'Término fijo €',type:'number'},{k:'iva',label:'IVA €',type:'number'},{k:'total',label:'TOTAL €',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  const F=[{k:'anio',label:'Año',type:'number'},{k:'mes',label:'Mes (1-12)',type:'number'},{k:'concepto',label:'Concepto',type:'select',opts:['Aerotermia','Agua caliente','Término fijo','AC','Mantenimiento','Otro'].map(v=>({v,t:v}))},
   {k:'importe',label:'Importe €',type:'number'},{k:'consumo',label:'Consumo',type:'number'},{k:'unidad',label:'Unidad (kWh, m³…)'},{k:'lectura_anterior',label:'Lectura anterior',type:'number'},{k:'lectura_actual',label:'Lectura actual',type:'number'},
   {k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},{k:'emisor',label:'Emisor de la factura'},{k:'notas',label:'Notas',type:'area'}];
  const seg=`<div class="tools"><div class="seg">${['Rivas','Quintanar'].map(k=>`<button class="${k===c?'on i':''}" data-cc="${k}">${k}</button>`).join('')}</div><span style="display:flex;gap:8px;flex-wrap:wrap">${pdfBtn('clPdf','Factura Remica (PDF)')}${addBtn('✍️ A mano','Nueva factura de agua caliente / climatización','agua_caliente',FA,clima,{casa:c,tipo:'factura',anio:new Date().getFullYear(),mes:new Date().getMonth()+1})}</span></div>`;
  const tablaFac=`${crudTable({table:'agua_caliente',title:'factura',rows:fac,fields:FA,reload:clima,cols:[{label:'Mes',f:r=>`${MES[(r.mes||1)-1]} ${r.anio}`+(r.tipo==='pago_unico'?' <span class="muted">(pago único)</span>':r.tipo==='recibo'?' <span class="muted">(recibo)</span>':'')},
     {label:'Agua cal.',n:1,f:r=>r.acs_importe!=null?eur(r.acs_importe)+(r.acs_m3!=null?` <span class="muted">${n2(r.acs_m3,1)} m³</span>`:''):''},{label:'Calef.',n:1,h:1,f:r=>r.calefaccion_importe?eur(r.calefaccion_importe):''},{label:'Frío',n:1,h:1,f:r=>r.frio_importe?eur(r.frio_importe):''},{label:'Fijo',n:1,h:1,f:r=>r.termino_fijo!=null?eur(r.termino_fijo):''},{label:'Total',n:1,f:r=>`<b>${eur(r.total)}</b>`}]})}`;
  const tablaPag=`${crudTable({table:'climatizacion',title:'registro',rows,fields:F,reload:clima,cols:[{label:'Mes de pago',f:r=>`${MES[(r.mes||1)-1]} ${r.anio}`},{label:'Concepto',k:'concepto'},{label:'Importe',n:1,f:r=>eur(r.importe)}]})}`;
  if(c!=='Rivas'){
    $('#hSub').textContent='Agua caliente y climatización · '+c;
    $('#view').innerHTML=`${seg}<div class="card"><h3>Facturas de ${esc(c)}</h3>${fac.length?tablaFac:'<p class="muted">Aún no hay facturas de esta vivienda.</p>'}</div>`;
    document.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{st.cc=b.dataset.cc;save();clima()});{const ip=$('#clPdf');if(ip)ip.onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)subirClima(fs,FA)}}return;
  }
  // ---- Rivas: un dato por mes de consumo ----
  const P={acs:['🚿','Agua caliente','#22a2d6'],cal:['🔥','Aerotermia: calefacción','#f05a5a'],frio:['❄️','Aerotermia: frío','#7b61ff'],fijo:['📌','Término fijo','#9aa5b1'],iva:['🧾','IVA','#f0a030']};
  const verano=m=>m>=5&&m<=9;const M={};const key=(y,m)=>y*100+m;
  fac.filter(r=>r.tipo!=='pago_unico'&&r.anio&&r.mes).forEach(r=>{const x={y:r.anio,m:r.mes,acs:+r.acs_importe||0,cal:+r.calefaccion_importe||0,frio:+r.frio_importe||0,fijo:+r.termino_fijo||0,iva:+r.iva||0,
      m3:r.acs_m3!=null?+r.acs_m3:null,kcal:r.calefaccion_kwh>0?+r.calefaccion_kwh:null,kfrio:r.frio_kwh>0?+r.frio_kwh:null,src:'✅ '+(r.tipo==='recibo'?'Recibo':'Factura')+(r.emisor?' '+r.emisor.split(' ')[0]:''),est:false};
    const d=(+r.total||0)-(x.acs+x.cal+x.frio+x.fijo+x.iva);if(+r.total&&Math.abs(d)>0.05){if(verano(r.mes))x.frio+=d;else x.cal+=d}
    M[key(r.anio,r.mes)]=x});
  const facs=Object.values(M);const avg=(a,f)=>{const v=a.map(f).filter(x=>x>0);return v.length?v.reduce((s,x)=>s+x,0)/v.length:0};
  const medY=(y,f,def)=>avg(facs.filter(x=>x.y===y),f)||avg(facs,f)||def;
  const pag={};rows.forEach(r=>{let y=r.anio,m=r.mes-1;if(m<1){m=12;y--}const k=key(y,m);pag[k]=pag[k]||{y,m,aer:0,acs:0,fijo:0,otro:0};const o=pag[k];const i=+r.importe||0;
    if(r.concepto==='Agua caliente')o.acs+=i;else if(r.concepto==='Término fijo')o.fijo+=i;else if(r.concepto==='Aerotermia'||r.concepto==='AC')o.aer+=i;else o.otro+=i});
  Object.entries(pag).forEach(([k,o])=>{if(M[k])return;let acs=o.acs,fijo=o.fijo,cl=o.aer+o.otro,iva=0,est=false;
    if(!o.acs&&!o.fijo){est=true;let t=cl;if(+k>=202601){iva=t-t/1.21;t=t/1.21}fijo=Math.min(medY(o.y,x=>x.fijo,14),t);acs=Math.min(medY(o.y,x=>x.acs,8),Math.max(0,t-fijo));cl=Math.max(0,t-fijo-acs)}
    M[k]={y:o.y,m:o.m,acs,fijo,iva,cal:verano(o.m)?0:cl,frio:verano(o.m)?cl:0,src:est?'⚠️ Sin factura · aprox.':'⚠️ Sin factura',est}});
  const ys=[...new Set(Object.values(M).map(x=>x.y))].sort((a,b)=>b-a);let y=st.cy&&ys.includes(st.cy)?st.cy:ys[0];
  const mesY=Array.from({length:12},(_,i)=>M[key(y,i+1)]||null);const tot=x=>x?x.acs+x.cal+x.frio+x.fijo+x.iva:0;
  const sum=(k)=>mesY.reduce((s,x)=>s+(x?x[k]:0),0);const T={acs:sum('acs'),cal:sum('cal'),frio:sum('frio'),fijo:sum('fijo'),iva:sum('iva')};const TT=T.acs+T.cal+T.frio+T.fijo+T.iva;const nm=mesY.filter(Boolean).length;
  const anios=ys.slice().sort().map(a=>{const v=Array.from({length:12},(_,i)=>tot(M[key(a,i+1)])).reduce((s,x)=>s+x,0);return {a,v}});
  // precios actuales: última factura con detalle
  const ult=fac.filter(r=>r.acs_m3&&r.acs_importe&&r.fecha_inicio).sort((a,b)=>b.fecha_inicio.localeCompare(a.fecha_inicio))[0];
  const ultK=fac.filter(r=>(r.calefaccion_kwh>0&&r.calefaccion_importe)||(r.frio_kwh>0&&r.frio_importe)).sort((a,b)=>(b.fecha_inicio||'').localeCompare(a.fecha_inicio||''))[0];
  const pM3=ult?ult.acs_importe/ult.acs_m3:null;const pK=ultK?(ultK.calefaccion_kwh>0?ultK.calefaccion_importe/ultK.calefaccion_kwh:ultK.frio_importe/ultK.frio_kwh):null;
  const dias=ult&&ult.fecha_fin?Math.round((new Date(ult.fecha_fin)-new Date(ult.fecha_inicio))/864e5):null;const pD=ult&&dias?ult.termino_fijo/dias:null;
  const mx=Math.max(1,...mesY.map(tot));const rem=!!ult&&/remica/i.test(ult.emisor||'');const iv=rem?' + IVA':'';
  $('#hSub').textContent='Aerotermia y agua caliente · Rivas';
  $('#view').innerHTML=`${seg}
   <div class="card clx"><h3>¿Cómo se calcula tu recibo?</h3><p class="muted" style="margin:2px 0 10px">La aerotermia del edificio da el agua caliente, la calefacción por suelo radiante en invierno y el suelo refrescante en verano. Cada recibo tiene estos conceptos:</p>
     <div class="clg">${[['acs',P.acs,pM3!=null?n2(pM3,2)+' € por m³'+iv:'','Los m³ de agua caliente de duchas y grifos. Se paga igual todo el año; soléis gastar 1 o 2 m³ al mes.'],
       ['aer',['🌡️','Aerotermia (suelo)','#f05a5a'],pK!=null?n2(pK,4)+' € por kWh'+iv:'','La energía para el suelo radiante: 🔥 calor en invierno y ❄️ frío en verano. Dos contadores, mismo precio.'],
       ['fijo',P.fijo,rem?eur(ult.termino_fijo)+' al mes'+iv:pD!=null?n2(pD,3)+' € por día':'','Cuota por tener el servicio aunque no gastéis nada: mantenimiento, contadores y gestión.'],
       ['iva',P.iva,rem?'21 %':'','Impuesto que se suma a todo lo anterior. Remica lo cobra (21 %); Gómez Group no lo cobraba.']].map(([k,pp,p,t])=>`<div class="clc" style="--c:${pp[2]}"><div class="clh"><span>${pp[0]}</span><b>${pp[1]}</b></div><div class="clp">${p}</div><small>${t}</small></div>`).join('')}</div>
     <p class="muted" style="margin:10px 0 0">Precios de la última factura (${esc(ult?ult.emisor:'')}). Quién os ha cobrado: Ríos Renovables hasta enero de 2023 (con IVA), Gómez Group en 2023-2025 (sin IVA) y Remica desde 2026 (sus precios llevan un 21 % de IVA encima: con IVA, el agua caliente sale algo más barata y la calefacción, el frío y el fijo, casi igual). El recibo se paga al mes siguiente del consumo: aquí se ve cada gasto en el mes en que lo gastasteis.</p></div>
   <div class="tabs">${ys.map(k=>`<button class="btn sm ${k===y?'on':''}" data-cy="${k}">${k}</button>`).join('')}</div>
   <div class="grid"><div class="card kpi lzk"><b>Año ${y}</b><div class="lzk-r"><div><small>Gastado</small><div class="fig-n">${eur(TT)}</div></div><div><small>Consumo</small><div class="fig-n">${(()=>{const m=mesY.reduce((a,x)=>a+(x&&x.m3||0),0),k=mesY.reduce((a,x)=>a+(x&&((x.kcal||0)+(x.kfrio||0))||0),0);return [m?'🚿 '+n2(m,1)+' m³':'',k?'🌡️ '+n2(k,0)+' kWh':''].filter(Boolean).join(' · ')||'—'})()}</div></div></div></div></div>
   <div class="card"><h3>Mes a mes en ${y}</h3>
     <div class="stk">${mesY.map((x,i)=>`<div title="${MES[i]}: ${eur(tot(x))}"><div class="stc ${x&&x.est?'est':''}" style="height:${tot(x)/mx*100}%">${tot(x)>0?`<em class="stv">${Math.round(tot(x))} €</em>`:''}${['iva','frio','cal','acs','fijo'].map(k=>x&&x[k]>0?`<i style="flex:${x[k]};background:${P[k][2]}"></i>`:'').join('')}</div><span>${MES[i].slice(0,1)}</span></div>`).join('')}</div>
     <p class="muted">${Object.values(P).map(p=>`<span class="dot" style="background:${p[2]}"></span>${p[1]}`).join(' &nbsp; ')}. Barras rayadas: solo se sabe el total pagado y el reparto es aproximado.<br>✅ contrastado con factura · ⚠️ sin factura: sale del cargo del banco (cuando el banco lo apunta todo junto, el reparto se estima con el término fijo y el agua caliente de las facturas de ese año).</p>
     <div class="scroll"><table><thead><tr><th>Mes</th><th class="n">🚿 Agua caliente</th><th class="n">🌡️ Aerotermia</th><th class="n">📌 Fijo</th><th class="n">🧾 IVA</th><th class="n">Total</th><th>Origen</th></tr></thead><tbody>
     ${mesY.map((x,i)=>x?`<tr${x.est?' class="muted"':''}><td>${MESL[i]}</td><td class="n">${x.acs?eur(x.acs):''}${x.m3?`<br><small class="muted">${n2(x.m3,2)} m³</small>`:''}</td><td class="n">${x.cal+x.frio?eur(x.cal+x.frio):''}${x.kcal?`<br><small class="muted">🔥 ${n2(x.kcal,0)} kWh</small>`:x.cal>0.5?'<br><small class="muted">🔥</small>':''}${x.kfrio?`<br><small class="muted">❄️ ${n2(x.kfrio,0)} kWh</small>`:x.frio>0.5?'<br><small class="muted">❄️</small>':''}</td><td class="n">${x.fijo?eur(x.fijo):''}</td><td class="n">${x.iva?eur(x.iva):''}</td><td class="n"><b>${eur(tot(x))}</b></td><td style="white-space:nowrap"><small>${x.src}</small></td></tr>`:`<tr><td>${MESL[i]}</td><td colspan="6" class="muted">sin datos</td></tr>`).join('')}
     <tr><td><b>Total</b></td><td class="n"><b>${eur(T.acs)}</b></td><td class="n"><b>${eur(T.cal+T.frio)}</b></td><td class="n"><b>${eur(T.fijo)}</b></td><td class="n"><b>${eur(T.iva)}</b></td><td class="n"><b>${eur(TT)}</b></td><td></td></tr></tbody></table></div></div>
   <div class="card"><h3>Por años</h3><div class="fig" id="figCY"></div><p class="muted">Total de cada año (los años incompletos salen más bajos).</p></div>
   ${tablaTodo('tdClima','Facturas de '+y+' con todos los conceptos',fac.filter(r=>+r.anio===y).sort((a,b)=>(a.anio*100+a.mes)-(b.anio*100+b.mes)),[['emisor','Empresa'],['tipo','Tipo'],['num_factura','Nº factura'],['fecha_factura','Fecha factura'],['fecha_inicio','Desde'],['fecha_fin','Hasta'],['acs_lectura_anterior','ACS lect. ant.',3],['acs_lectura_actual','ACS lect. act.',3],['acs_m3','ACS m³',3],['acs_importe','Agua caliente €'],['calefaccion_lectura_actual','Calef. lectura',0],['calefaccion_kwh','Calef. kWh',0],['calefaccion_importe','Calefacción €'],['frio_lectura_actual','Frío lectura',0],['frio_kwh','Frío kWh',0],['frio_importe','Frío €'],['termino_fijo','Término fijo'],['iva','IVA'],['total','Total']],['Mes',r=>r.mes?MES[r.mes-1]+' '+r.anio:mesDe(r)])}
   <details class="card"><summary><b>Facturas y recibos con detalle (${fac.length})</b></summary>${tablaFac}</details>
   <details class="card"><summary><b>Pagos apuntados en el banco (${rows.length})</b></summary><p class="muted">Del Excel y de Money Lover, por mes de pago. Desde mayo de 2026 el banco apunta todo el recibo como "Aerotermia".</p>${tablaPag}</details>`;
  bars($('#figCY'),anios.map(o=>({l:"'"+String(o.a).slice(2),y:String(o.a),v:o.v,c:o.a===y?'#7b61ff':'#7b61ff66'})),{dentro:'abajo',suf:' €'});
  document.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{st.cc=b.dataset.cc;save();clima()});{const ip=$('#clPdf');if(ip)ip.onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)subirClima(fs,FA)}}
  bindTodo(clima);document.querySelectorAll('[data-cy]').forEach(b=>b.onclick=()=>{st.cy=+b.dataset.cy;save();clima()});
}

async function coches(){
  const ACT=VEH.filter(x=>x.activo),ARC=VEH.filter(x=>!x.activo);
  const v=st.cv&&VEH.some(x=>x.id==st.cv)?+st.cv:(ACT[0]||VEH[0]).id;const veh=VEH.find(x=>x.id==v);const elec=veh.combustible==='eléctrico';
  const col=elec?'#2bb673':veh.activo?'#f05a5a':'#9aa5b1';const ico=elec?'⚡':'🚗';
  const [man,ene,eco,car,luz,res]=await Promise.all([q(sb.from('vehiculo_mantenimiento').select('*').eq('vehiculo_id',v).order('fecha',{ascending:false,nullsFirst:false}).limit(1000)),
    q(sb.from('vehiculo_energia').select('*').eq('vehiculo_id',v).order('fecha').limit(2000)),q(sb.from('vehiculo_economia').select('*').eq('vehiculo_id',v).order('fecha')),
    elec?q(sb.from('ev_cargas').select('*').eq('vehiculo_id',v).order('fecha_inicio')):[],elec?q(sb.from('facturas_luz').select('*').ilike('casa','rivas%').eq('sin_datos',false).order('fecha_inicio')):[],
    all('v_resumen_mensual',b=>b.eq('tipo','gasto'))]);
  const dd=s=>new Date(s+'T12:00:00').getTime();const T=hoy();
  // lecturas de km: repostajes + taller
  const LK=[...ene,...man].filter(r=>r.km&&r.fecha&&+r.km>0).map(r=>({t:dd(r.fecha),f:r.fecha,km:+r.km})).sort((a,b)=>a.t-b.t);
  const kmAct=LK.length?Math.max(...LK.map(x=>x.km)):null;const kmIni=veh.km_compra!=null?+veh.km_compra:LK.length?LK[0].km:null;const kmHechos=kmAct!=null&&kmIni!=null?kmAct-kmIni:0;
  // energía por mes
  const precio=t=>{const ok=b=>+b.precio_p3>0&&+b.total>0;const f=luz.find(b=>ok(b)&&dd(b.fecha_inicio)<=t&&t<=dd(b.fecha_fin))||[...luz].reverse().find(b=>ok(b)&&dd(b.fecha_inicio)<=t)||luz.find(ok);if(!f)return null;
    const base=(+f.termino_potencia||0)+(+f.termino_energia||0)+(+f.bono_social||0);const ie=base&&f.impuesto_electrico!=null?(+f.impuesto_electrico)/base:.0511127;const iva=f.iva!=null&&+f.total>+f.iva?(+f.iva)/(+f.total-+f.iva):.21;return +f.precio_p3*(1+ie)*(1+iva)};
  const mes={};const addM=(f,e)=>{if(!f||!e)return;const k=f.slice(0,7);mes[k]=(mes[k]||0)+e};
  let eTot=0,kwhT=0,eKwh=0,litT=0,eLit=0;
  const C=car.map(c=>{const p=precio((dd(c.fecha_inicio)+dd(c.fecha_fin))/2);return {...c,eur:p?+c.kwh*p:null,p}});
  C.forEach(c=>{if(c.eur!=null){addM(c.fecha_fin,c.eur);eTot+=c.eur;kwhT+= +c.kwh;eKwh+=c.eur}});
  const cubierto=f=>C.some(c=>c.fecha_inicio<=f&&f<=c.fecha_fin);
  ene.filter(e=>e.importe!=null&&e.fecha&&!(elec&&cubierto(e.fecha))).forEach(e=>{addM(e.fecha,+e.importe);eTot+= +e.importe;if(e.litros){litT+= +e.litros;eLit+= +e.importe}});
  // gastos fijos del resumen anual (seguro, impuesto, ITV)
  const pref=[veh.marca,veh.nombre.split(' ')[0]].filter(Boolean).map(x=>x.toUpperCase());const pat={test:c=>{const u=String(c).trim().toUpperCase();return pref.some(p=>u.startsWith(p)&&!/[A-Z0-9]/.test(u.charAt(p.length)))}};
  const fij={};res.filter(r=>pat.test(r.concepto)&&/seguro|impuesto|itv/i.test(r.concepto)&&!/taller|revis|gasolina/i.test(r.concepto)).forEach(r=>{fij[r.anio]=fij[r.anio]||{};fij[r.anio][r.concepto]=(fij[r.anio][r.concepto]||0)+ +r.importe});
  const fTot=Object.values(fij).reduce((s,o)=>s+Object.values(o).reduce((a,b)=>a+b,0),0);
  const ecoTot=eco.reduce((s,r)=>s+ +r.importe,0);const manTot=man.reduce((s,r)=>s+(+r.importe||0),0);
  const total=ecoTot+manTot+eTot+fTot;
  const f0=veh.fecha_compra;const meses_=f0?Math.max(1,(dd(T)-dd(f0))/864e5/30.4375):null;
  const FV=[{k:'nombre',label:'Nombre'},{k:'marca',label:'Marca'},{k:'modelo',label:'Modelo'},{k:'version',label:'Versión / motor'},{k:'anio',label:'Año de fabricación',type:'number'},{k:'matricula',label:'Matrícula'},
    {k:'combustible',label:'Combustible',type:'select',opts:['gasolina','diésel','eléctrico','híbrido'].map(x=>({v:x,t:x}))},{k:'fecha_compra',label:'Fecha de compra',type:'date'},{k:'km_compra',label:'Km al comprarlo',type:'number'},
    {k:'precio_compra',label:'Precio de compra €',type:'number'},{k:'fecha_baja',label:'Fecha de venta / baja',type:'date'},{k:'activo',label:'Coche en uso (si no, va al archivo)',type:'check'},
    {k:'caracteristicas',label:'Características (potencia, batería, autonomía, color…)',type:'area'},{k:'notas',label:'Notas',type:'area'},
    {k:'prox_rev_fecha',label:'Próxima revisión: fecha',type:'date'},{k:'prox_rev_km',label:'Próxima revisión: km',type:'number'},{k:'prox_rev_que',label:'Próxima revisión: qué hay que hacer',type:'area'}];
  const FE=[{k:'fecha',label:'Fecha',type:'date'},{k:'tipo',label:'Tipo',type:'select',opts:['Compra','Ayuda / subvención','Cargador','Ingreso','Venta','Otro'].map(x=>({v:x,t:x}))},{k:'concepto',label:'Concepto',wide:true},{k:'importe',label:'Importe € (ayudas e ingresos en negativo)',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  const FM=[{k:'fecha',label:'Fecha',type:'date'},{k:'km',label:'Km',type:'number'},{k:'importe',label:'Importe €',type:'number'},{k:'accion',label:'Qué se hizo',wide:true},{k:'taller',label:'Taller'},{k:'notas',label:'Notas',type:'area'}];
  const FR=[{k:'fecha',label:'Fecha',type:'date'},{k:'km',label:'Km del coche',type:'number'},{k:'lugar',label:'Gasolinera / cargador'},{k:'litros',label:'Litros',type:'number'},{k:'kwh',label:'kWh',type:'number'},{k:'importe',label:'Importe €',type:'number'},{k:'notas',label:'Notas'}];
  const dato=(k,v)=>`<span><small>${k}</small>${v!=null&&v!==''?esc(String(v)):'<i>¿?</i>'}</span>`;
  const mk=n=>{const d=new Date();d.setMonth(d.getMonth()-n);return d.toISOString().slice(0,7)};const allK=Object.keys(mes).sort();let ks=allK.filter(k=>k>mk(24));if(ks.length<3)ks=allK.slice(-12);const u12=allK.filter(k=>k>mk(12)).reduce((s,k)=>s+mes[k],0);const mmax=Math.max(1,...ks.map(k=>mes[k]));
  const anios=Object.keys(fij).sort();
  $('#hSub').textContent='Ficha del coche';
  $('#view').innerHTML=`<div class="pchips">${ACT.map(x=>`<button class="pch ${x.id==v?'on':''}" data-v="${x.id}" style="--c:${x.combustible==='eléctrico'?'#2bb673':'#f05a5a'}"><span class="pav">${x.combustible==='eléctrico'?'⚡':'🚗'}</span>${esc(x.nombre)}</button>`).join('')}
      <button class="pch ${!veh.activo?'on':''}" id="bArc" style="--c:#9aa5b1"><span class="pav">🗄️</span>Archivo (${ARC.length})</button></div>
    ${st.carc||!veh.activo?`<div class="card arcl"><small>Coches que ya no tenéis</small><div>${ARC.map(x=>`<button class="btn sm ${x.id==v?'on':''}" data-v="${x.id}">${esc(x.nombre)}</button>`).join('')}</div></div>`:''}
    <div class="card phd" style="--c:${col}"><div class="phr"><span class="pav big">${ico}</span><div style="flex:1"><h2>${esc(veh.nombre)}</h2><div>${[veh.marca,veh.modelo,veh.version].filter(Boolean).map(esc).join(' · ')||esc(veh.combustible||'')}</div></div></div>
      <div class="pdt">${dato('📅 Compra',veh.fecha_compra?fdate(veh.fecha_compra):null)}${dato('🏭 Año',veh.anio)}${dato('🔖 Matrícula',veh.matricula)}${dato(elec?'⚡ Energía':'⛽ Combustible',veh.combustible)}
        ${dato('🛣️ Km al comprarlo',kmIni!=null?n2(kmIni,0):null)}${dato('📍 Km actuales',kmAct!=null?n2(kmAct,0):null)}${veh.fecha_baja?dato('👋 Baja',fdate(veh.fecha_baja)):''}</div>
      ${veh.caracteristicas?`<p style="margin:10px 0 0;white-space:pre-line">${esc(veh.caracteristicas)}</p>`:''}${veh.notas?`<p style="margin:8px 0 0;opacity:.9">${esc(veh.notas)}</p>`:''}
      <div style="margin-top:10px"><button class="btn sm" id="bEdV">✏️ Editar ficha</button></div></div>
    ${veh.activo?revCard(veh,kmAct):''}
    <div class="grid">
      <div class="card kpi"><small>Lo que lleva costando en total</small><div class="fig-n">${eur(total)}</div><small>compra, taller, ${elec?'luz':'gasolina'}, seguros e impuestos</small></div>
      <div class="card kpi"><small>Coste total por km</small><div class="fig-n">${kmHechos>0?n2(total/kmHechos,2)+' €':'—'}</div><small>${kmHechos>0?n2(kmHechos,0)+' km hechos':''}</small></div>
      <div class="card kpi"><small>Coste al mes (de media)</small><div class="fig-n">${meses_?eur(total/meses_):'—'}</div><small>${meses_?n2(meses_/12,1)+' años con él':''}</small></div></div>
    <div class="card"><div class="tools"><h3>💶 Compra, ayudas y extras</h3>${addBtn('+ Añadir','Compra, ayuda o extra','vehiculo_economia',FE,coches,{vehiculo_id:v,fecha:T})}</div>
      ${eco.map(r=>`<div class="it ecr" data-eco="${r.id}"><span style="flex:1"><b>${esc(r.concepto)}</b><br><span class="muted">${esc(r.tipo||'')}${r.fecha?' · '+fdate(r.fecha):''}${r.notas?' · '+esc(r.notas):''}</span></span><b class="${+r.importe<0?'pos':''}">${+r.importe<0?'− '+eur(-r.importe):eur(r.importe)}</b></div>`).join('')||'<p class="muted">Sin datos de compra todavía.</p>'}
      ${eco.length?`<div class="it ecr"><span style="flex:1"><b>Coste neto</b></span><b>${eur(ecoTot)}</b></div>`:''}</div>
    <div class="grid two">
      <div class="card"><div class="tools"><h3>🔧 Mantenimiento y revisiones</h3>${addBtn('+ Añadir','Mantenimiento','vehiculo_mantenimiento',FM,coches,{vehiculo_id:v,fecha:T})}</div>
        <div class="muted" style="margin-bottom:6px">Total: <b>${eur(manTot)}</b>${kmHechos>0?` · ${n2(manTot/kmHechos*100,2)} € cada 100 km`:''}</div>
        ${crudTable({table:'vehiculo_mantenimiento',title:'mantenimiento',rows:man,fields:FM,reload:coches,cols:[{label:'Fecha',f:r=>fdate(r.fecha)},{label:'Qué',k:'accion'},{label:'Km',n:1,h:1,f:r=>r.km?n2(r.km,0):''},{label:'€',n:1,f:r=>+r.importe?eur(r.importe):''}]})}</div>
      <div class="card"><div class="tools"><h3>${elec?'⚡ Carga':'⛽ Gasolina'}</h3>${elec?'':addBtn('+ Repostaje','Repostaje','vehiculo_energia',FR,coches,{vehiculo_id:v,fecha:T})}</div>
        <div class="mts">${elec?`<div class="mt"><small>Precio medio</small><div class="fig-n">${kwhT?n2(eKwh/kwhT,3)+' €':'—'}</div><div class="muted">por kWh (valle, con impuestos)</div></div><div class="mt"><small>kWh apuntados</small><div class="fig-n">${n2(kwhT,0)}</div><div class="muted">${C.length} periodos</div></div>`
          :`<div class="mt"><small>Precio medio</small><div class="fig-n">${litT?n2(eLit/litT,3)+' €':'—'}</div><div class="muted">por litro</div></div><div class="mt"><small>Litros apuntados</small><div class="fig-n">${n2(litT,0)}</div></div>`}
          <div class="mt"><small>Gastado en ${elec?'luz':'gasolina'}</small><div class="fig-n">${eur(eTot)}</div><div class="muted">${u12?eur(u12/12)+' al mes en el último año':''}</div></div></div>
        ${ks.length?`<div class="mbars">${ks.map(k=>`<div title="${k}: ${eur(mes[k])}"><i style="height:${mes[k]/mmax*100}%;background:${col}"></i><span>${MES[+k.slice(5)-1].slice(0,1)}</span></div>`).join('')}</div><p class="muted" style="margin:4px 0 0">Gasto por mes, ${ks[0].slice(0,4)}–${ks[ks.length-1].slice(0,4)}. Consumo y comparativa en la pestaña ⛽ Consumo.</p>`:''}</div></div>
    ${anios.length?`<div class="card"><h3>📄 Seguros, impuestos e ITV</h3><div class="scroll"><table><thead><tr><th>Año</th><th>Concepto</th><th class="n">€</th></tr></thead><tbody>${anios.map(a=>Object.entries(fij[a]).map(([c,i])=>`<tr><td>${a}</td><td>${esc(c)}</td><td class="n">${eur(i)}</td></tr>`).join('')).join('')}<tr><td><b>Total</b></td><td></td><td class="n"><b>${eur(fTot)}</b></td></tr></tbody></table></div><p class="muted">Del resumen anual de gastos.</p></div>`:''}`;
  document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{st.cv=+b.dataset.v;save();coches()});
  $('#bArc').onclick=()=>{st.carc=!st.carc;save();coches()};
  $('#bEdV').onclick=()=>openForm({title:'Ficha: '+veh.nombre,fields:FV,values:veh,onSave:async o=>{await q(sb.from('vehiculos').update(o).eq('id',v));Object.assign(veh,o);coches()}});
  document.querySelectorAll('[data-eco]').forEach(e=>e.onclick=()=>{const r=eco.find(x=>x.id==e.dataset.eco);openForm({title:'Editar',fields:FE,values:r,onSave:async o=>{await q(sb.from('vehiculo_economia').update(o).eq('id',r.id));coches()},onDelete:async()=>{await q(sb.from('vehiculo_economia').delete().eq('id',r.id));coches()}})});
}

/* ---------- consumo y comparativa de coches ---------- */
async function consumo(){
  const EV=VEH.find(x=>x.combustible==='eléctrico'&&x.activo)||VEH.find(x=>x.id===8);
  const GS=VEH.find(x=>x.combustible==='gasolina'&&x.activo)||VEH.find(x=>x.id===7);
  const [ene,car,luz]=await Promise.all([q(sb.from('vehiculo_energia').select('*').in('vehiculo_id',[EV.id,GS.id]).order('fecha')),
    q(sb.from('ev_cargas').select('*').eq('vehiculo_id',EV.id).order('fecha_inicio')),
    q(sb.from('facturas_luz').select('*').ilike('casa','rivas%').eq('sin_datos',false).order('fecha_inicio'))]);
  const T=hoy();const dd=s=>new Date(s+'T12:00:00').getTime();
  // lecturas de km (fecha, km) por coche
  const lect=id=>ene.filter(e=>e.vehiculo_id===id&&e.km&&e.fecha).map(e=>({t:dd(e.fecha),f:e.fecha,km:+e.km})).sort((a,b)=>a.t-b.t);
  const LE=lect(EV.id),LG=lect(GS.id);
  const kmAt=(L,t)=>{if(!L.length)return null;if(t<=L[0].t)return t===L[0].t?L[0].km:null;for(let i=1;i<L.length;i++)if(t<=L[i].t){const a=L[i-1],b=L[i];return a.km+(b.km-a.km)*(t-a.t)/(b.t-a.t)}return null};
  const t0=LE.length?LE[0].t:dd(T);const f0=LE.length?LE[0].f:T;
  // precio del kWh en valle con impuestos, según la factura de Rivas de ese momento
  const precio=t=>{let f=luz.find(b=>dd(b.fecha_inicio)<=t&&t<=dd(b.fecha_fin)&&+b.precio_p3>0&&+b.total>0)||[...luz].reverse().find(b=>+b.precio_p3>0&&+b.total>0&&dd(b.fecha_inicio)<=t)||luz.find(b=>+b.precio_p3>0&&+b.total>0);if(!f)return null;
    const base=(+f.termino_potencia||0)+(+f.termino_energia||0)+(+f.bono_social||0);const ie=base&&f.impuesto_electrico!=null?(+f.impuesto_electrico)/base:.0511127;const iva=f.iva!=null&&+f.total>+f.iva?(+f.iva)/(+f.total-+f.iva):.21;
    return {p:+f.precio_p3*(1+ie)*(1+iva),f}};
  const C=car.map(c=>{const a=dd(c.fecha_inicio),b=dd(c.fecha_fin),m=(a+b)/2;const pr=precio(m);const k1=kmAt(LE,a),k2=kmAt(LE,b);const km=k1!=null&&k2!=null?k2-k1:null;
    return {...c,eur:pr?+c.kwh*pr.p:null,pkwh:pr?pr.p:null,km,k100:km>0?+c.kwh/km*100:null}});
  const cK=C.filter(c=>c.km>0&&c.eur!=null);
  const evKwh100=cK.length?cK.reduce((s,c)=>s+ +c.kwh,0)/cK.reduce((s,c)=>s+c.km,0)*100:null;
  const evEurKm=cK.length?cK.reduce((s,c)=>s+c.eur,0)/cK.reduce((s,c)=>s+c.km,0):null;
  // gasolina: cadenas de repostajes con km, desde que llegó el eléctrico
  const gRows=ene.filter(e=>e.vehiculo_id===GS.id&&e.fecha&&e.importe!=null).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const cadena=desde=>{let prev=null,eur=0,km=0,lit=0,kmL=0;for(const r of gRows){if(r.fecha<desde)continue;if(!r.km){prev=null;continue}const k=+r.km;
      if(prev!=null&&k>prev){eur+= +r.importe;km+=k-prev;if(r.litros){lit+= +r.litros;kmL+=k-prev}}prev=k}return {eur,km,lit,kmL}};
  const gN=cadena(f0),gH=cadena('1900-01-01');
  const gEurKm=gN.km>500?gN.eur/gN.km:gH.km?gH.eur/gH.km:null;const gL100=gH.kmL?gH.lit/gH.kmL*100:null;
  const evKm=LE.length?LE[LE.length-1].km-LE[0].km:0;
  const gk0=kmAt(LG,t0)??(LG.find(x=>x.t>=t0)||{}).km;const gLast=LG[LG.length-1];const gsKm=gLast&&gk0!=null?gLast.km-gk0:0;
  const evCoste=evEurKm!=null?evKm*evEurKm:null;const gasHip=gEurKm!=null?evKm*gEurKm:null;const ahorro=evCoste!=null&&gasHip!=null?gasHip-evCoste:null;
  const litEvit=gL100?evKm*gL100/100:null;
  const totKm=evKm+gsKm;const real=(evCoste??0)+(gEurKm?gsKm*gEurKm:0);const todoG=gEurKm?totKm*gEurKm:null;const todoE=evEurKm!=null?totKm*evEurKm:null;
  const mesesDatos=C.length;const ultLE=LE[LE.length-1],ultLG=gLast;
  const FL=[{k:'vehiculo_id',label:'Coche',type:'select',opts:[EV,GS].map(x=>({v:x.id,t:x.nombre}))},{k:'fecha',label:'Fecha',type:'date'},{k:'km',label:'Km que marca el coche',type:'number'},{k:'notas',label:'Notas'}];
  const FR=[{k:'fecha',label:'Fecha',type:'date'},{k:'km',label:'Km que marca el coche',type:'number'},{k:'litros',label:'Litros',type:'number'},{k:'importe',label:'Importe €',type:'number'},{k:'lugar',label:'Gasolinera'},{k:'notas',label:'Notas'}];
  const FC=[{k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},{k:'kwh',label:'kWh cargados',type:'number'},{k:'origen',label:'Origen (archivo del cargador…)'},{k:'notas',label:'Notas',type:'area'}];
  const e2=v=>v==null?'—':eur(v);
  $('#hSub').textContent='Eléctrico vs gasolina';
  $('#view').innerHTML=`<div class="card cohero"><div class="coh-l"><small>Lo que te ha ahorrado el ${esc(EV.nombre)}</small>
      <div class="coh-n">${ahorro!=null?eur(ahorro):'—'}</div>
      <div>en ${n2(evKm,0)} km desde ${fdate(f0)}${litEvit?` · <b>${n2(litEvit,0)} litros</b> de gasolina que no has echado`:''}</div></div><div class="coh-i">⚡</div></div>
    <div class="grid cog">
      <div class="card coc" style="--c:#2bb673"><div class="coct">⚡ ${esc(EV.nombre)}</div>
        <div class="cob"><b>${evEurKm!=null?n2(evEurKm*100,2):'—'} €</b><small>cada 100 km</small></div>
        <div class="cor"><span>Consumo</span><b>${evKwh100!=null?n2(evKwh100,1)+' kWh/100 km':'—'}</b></div>
        <div class="cor"><span>Coste por km</span><b>${evEurKm!=null?n2(evEurKm,3)+' €':'—'}</b></div>
        <div class="cor"><span>Km hechos</span><b>${n2(evKm,0)} km</b></div>
        <div class="cor"><span>Cuentakilómetros</span><b>${ultLE?n2(ultLE.km,0)+' km':'—'}</b></div>
        <p class="muted">Carga siempre en Rivas en horario valle: precio del valle de cada factura con impuestos. Media de ${cK.length} periodos con kWh del cargador.</p></div>
      <div class="card coc" style="--c:#f05a5a"><div class="coct">⛽ ${esc(GS.nombre)}</div>
        <div class="cob"><b>${gEurKm!=null?n2(gEurKm*100,2):'—'} €</b><small>cada 100 km</small></div>
        <div class="cor"><span>Consumo</span><b>${gL100?n2(gL100,1)+' L/100 km':'—'}</b></div>
        <div class="cor"><span>Coste por km</span><b>${gEurKm!=null?n2(gEurKm,3)+' €':'—'}</b></div>
        <div class="cor"><span>Km desde ${fdate(f0)}</span><b>${gsKm?n2(gsKm,0)+' km':'—'}</b></div>
        <div class="cor"><span>Cuentakilómetros</span><b>${ultLG?n2(ultLG.km,0)+' km':'—'}${ultLG&&/aprox/i.test((ene.find(e=>e.vehiculo_id===GS.id&&+e.km===ultLG.km)||{}).notas||'')?' (aprox.)':''}</b></div>
        <p class="muted">Coste por km con los repostajes que tienen km apuntados desde ${fdate(f0)}${gN.km>500?` (${n2(gN.km,0)} km)`:''}; litros/100 km con todo el histórico.</p></div></div>
    ${evEurKm!=null&&gEurKm!=null?`<div class="card"><h3>Si el ${esc(EV.nombre)} hubiera sido de gasolina</h3><div class="fig" id="figAc" style="height:240px"></div>
      <p class="muted"><span class="dot" style="background:#f05a5a"></span>Gasolina (como el ${esc(GS.nombre)}) <span class="dot" style="background:#2bb673;margin-left:10px"></span>Luz real del ${esc(EV.nombre)} · gasto acumulado según los km recorridos</p></div>
    <div class="card"><h3>¿Y con dos coches iguales?</h3><p class="muted" style="margin-top:2px">Los ${n2(totKm,0)} km que habéis hecho entre los dos coches desde ${fdate(f0)}:</p>
      ${[['⛽⛽ Dos de gasolina',todoG,'#f05a5a'],['⚡⛽ Lo que habéis hecho',real,'#f0a030'],['⚡⚡ Dos eléctricos',todoE,'#2bb673']].map(([t,v,c])=>`<div class="esc"><div class="esct"><span>${t}</span><b>${eur(v)}</b></div><div class="escb"><i style="width:${v/Math.max(todoG,real,todoE)*100}%;background:${c}"></i></div></div>`).join('')}
      <p class="muted">Con dos coches de gasolina habríais gastado <b>${eur(todoG-real)}</b> más en combustible. Con dos eléctricos, <b>${eur(real-todoE)}</b> menos que ahora. Da igual que fuera un solo coche de gasolina o dos: lo que cuenta son los km.</p></div>`:''}
    <div class="card"><div class="tools"><h3>⚡ Cargas del ${esc(EV.nombre)}</h3><span>${pdfBtn('evPdf','Subir informe Wallbox (PDF)')+addBtn('✍️ A mano','kWh cargados','ev_cargas',FC,consumo,{fecha_fin:T})}</span></div>
      ${crudTable({table:'ev_cargas',title:'carga',rows:[...C].reverse(),fields:FC,reload:consumo,cols:[{label:'Periodo',f:r=>`${fdate(r.fecha_inicio)} – ${fdate(r.fecha_fin)}`},{label:'kWh',n:1,f:r=>n2(r.kwh,0)},{label:'Km',n:1,f:r=>r.km?n2(r.km,0):''},{label:'kWh/100',n:1,f:r=>r.k100?n2(r.k100,1):''},{label:'€',n:1,f:r=>r.eur!=null?eur(r.eur):''}]})}
      <p class="muted">${mesesDatos} periodos con kWh. Mándame cada mes el archivo del cargador y lo añado; los km de cada periodo salen de tus lecturas.</p></div>
    <div class="card"><div class="tools"><h3>📍 Lecturas de km</h3>${addBtn('+ Km','Lectura de km','vehiculo_energia',FL,consumo,{vehiculo_id:EV.id,fecha:T})}</div>
      <div class="mts">${[[EV,LE,'#2bb673'],[GS,LG,'#f05a5a']].map(([v,L,c])=>`<div class="mt" style="border-left:4px solid ${c}"><small>${esc(v.nombre)}</small><div class="fig-n">${L.length?n2(L[L.length-1].km,0):'—'}</div><div class="muted">${L.length?'el '+fdate(L[L.length-1].f):''}</div></div>`).join('')}</div></div>
    <div class="card"><div class="tools"><h3>⛽ Repostajes del ${esc(GS.nombre)}</h3>${addBtn('+ Repostaje','Repostaje','vehiculo_energia',FR,consumo,{vehiculo_id:GS.id,fecha:T})}</div>
      ${crudTable({table:'vehiculo_energia',title:'repostaje',rows:ene.filter(e=>e.vehiculo_id===GS.id&&e.importe!=null).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).slice(0,25),fields:FR,reload:consumo,cols:[{label:'Fecha',f:r=>fdate(r.fecha)},{label:'Km',n:1,f:r=>r.km?n2(r.km,0):''},{label:'Litros',n:1,h:1,f:r=>r.litros?n2(r.litros):''},{label:'€',n:1,f:r=>eur(r.importe)}]})}
      <p class="muted">Para calcular bien el gasto por km, apunta los km en cada repostaje y llena el depósito.</p></div>`;
  {const ip=$('#evPdf');if(ip)ip.onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)subirCargador(fs,FC,EV,consumo,precio)}}
  const el=$('#figAc');if(el){const pts=LE.map(x=>({t:x.t,k:x.km-LE[0].km}));
    const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||pts.length<2)return;const l=46,r=10,tp=10,b=22;const tA=pts[0].t,tB=pts[pts.length-1].t;const ymax=pts[pts.length-1].k*gEurKm*1.05;
      const X=t=>l+(t-tA)/(tB-tA||1)*(W-l-r),Y=v=>tp+(1-v/ymax)*(H-tp-b);
      const line=f=>pts.map((p,i)=>(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.k*f).toFixed(1)).join('');
      const area=f=>line(f)+`L${X(tB)} ${Y(0)}L${X(tA)} ${Y(0)}Z`;
      let g='';const st=Math.pow(10,Math.floor(Math.log10(ymax/4)));const step=[1,2,5,10].map(m=>m*st).find(s=>ymax/s<=5);for(let v=0;v<=ymax;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".08"/><text x="${l-5}" y="${Y(v)+4}" font-size="10" text-anchor="end" fill="currentColor" opacity=".6">${n2(v,0)} €</text>`;
      const yrs=[];for(let y=new Date(tA).getFullYear()+1;y<=new Date(tB).getFullYear();y++)yrs.push(y);
      yrs.forEach(y=>{const t=new Date(y,0,1).getTime();g+=`<line x1="${X(t)}" x2="${X(t)}" y1="${tp}" y2="${H-b}" stroke="currentColor" opacity=".1"/><text x="${X(t)+3}" y="${H-6}" font-size="10" fill="currentColor" opacity=".6">${y}</text>`});
      const fin=pts[pts.length-1].k;
      el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${g}<path d="${area(gEurKm)}" fill="#f05a5a" opacity=".12"/><path d="${area(evEurKm)}" fill="#2bb673" opacity=".25"/>
        <path d="${line(gEurKm)}" fill="none" stroke="#f05a5a" stroke-width="2.5"/><path d="${line(evEurKm)}" fill="none" stroke="#2bb673" stroke-width="2.5"/>
        <text x="${X(tB)-4}" y="${Y(fin*gEurKm)+14}" font-size="12" font-weight="700" text-anchor="end" fill="#f05a5a">${eur(fin*gEurKm)}</text>
        <text x="${X(tB)-4}" y="${Y(fin*evEurKm)-6}" font-size="12" font-weight="700" text-anchor="end" fill="#1c8a4a">${eur(fin*evEurKm)}</text></svg>`};
    new ResizeObserver(draw).observe(el);draw()}
}

/* ---------- súper ---------- */
const STCOL={Mercadona:'#2bb673',Dia:'#f05a5a',Alcampo:'#22a2d6',Lidl:'#f0a030',Carrefour:'#3b6fd8',Aldi:'#7b61ff',Costco:'#e0457b',Makro:'#14b8a6',Amazon:'#ff9900',Consum:'#e8710a'};
const CATCOL={'Fruta y verdura':'#2bb673','Lácteos y huevos':'#22a2d6','Carne y pescado':'#f05a5a','Despensa':'#f0a030','Bebidas':'#7b61ff','Alcohol':'#a0522d','Limpieza y hogar':'#14b8a6','Higiene y salud':'#ff6b9a','Bebé':'#ffc83d'};
const SPS={q:'',cat:'',orden:'az',sel:null,borrar:null};
function tiendaNom(s){const t=String(s||'').toUpperCase();
  if(t.startsWith('MERCA'))return 'Mercadona';if(t.startsWith('CARR'))return 'Carrefour';if(t.startsWith('LIDL'))return 'Lidl';if(t.startsWith('DIA'))return 'Dia';
  if(t.startsWith('ALDI'))return 'Aldi';if(t.startsWith('ALCAMPO'))return 'Alcampo';if(t.startsWith('COSTCO'))return 'Costco';if(t.startsWith('MAKRO'))return 'Makro';if(t.startsWith('AMAZON'))return 'Amazon';if(t.startsWith('CONSUM'))return 'Consum';
  return s?String(s).charAt(0)+String(s).slice(1).toLowerCase():'—'}
const tchip=t=>`<span class="chip" style="--c:${STCOL[t]||'#888'}">${esc(t)}</span>`;
const mediana=a=>{const v=a.filter(x=>x!=null&&!isNaN(x)).map(Number).sort((x,y)=>x-y);if(!v.length)return null;const m=Math.floor(v.length/2);return v.length%2?v[m]:(v[m-1]+v[m])/2};
const uLab=p=>p.unidad==='ud'?'€/ud':'€/kg·l';
const pu=(v,p)=>v==null?'—':n2(v,v<1?3:2)+' '+uLab(p);
const diasAtras=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};

function resumenProd(p,man,on){
  const tu=man.filter(r=>r.precio_kg!=null);
  const normalTu=mediana(tu.filter(r=>!r.oferta).map(r=>+r.precio_kg))??mediana(tu.map(r=>+r.precio_kg));
  const porT={};on.forEach(r=>{if(!porT[r.tienda]||r.fecha>porT[r.tienda].fecha)porT[r.tienda]=r});
  const lim=diasAtras(4);const actual=Object.values(porT).filter(r=>r.fecha>=lim).sort((a,b)=>a.precio_unidad-b.precio_unidad);
  const normalWeb=mediana(actual.map(r=>+r.precio_normal));
  const ahora=actual[0]||null;
  const ofs=[...tu.filter(r=>r.oferta).map(r=>({v:+r.precio_kg,donde:tiendaNom(r.supermercado),fecha:r.fecha,tuyo:true})),
    ...on.filter(r=>r.oferta).map(r=>({v:+r.precio_unidad,donde:r.tienda,fecha:r.fecha}))].sort((a,b)=>a.v-b.v);
  const ref=normalTu??normalWeb;
  let ahorro=ahora&&ref?1-ahora.precio_unidad/ref:null,raro=false;
  if(ahorro!=null&&(ahora.precio_unidad/ref>3||ahora.precio_unidad/ref<1/3)){ahorro=null;raro=true}
  return {normalTu,normalWeb,ahora,actual,mejorOferta:ofs[0]||null,ref,ahorro,raro}
}

function prodFields(cats){
  const CS=[...new Set([...(cats||[]),...Object.keys(CATCOL)])].sort();
  return [{k:'nombre',label:'Nombre (ej. Leche semidesnatada)',wide:true},
    {k:'marca',label:'Marca concreta (vacío = cualquier marca)',wide:true},
    {k:'categoria',label:'Categoría',type:'select',opts:CS.map(c=>({v:c,t:c}))},
    {k:'unidad',label:'Comparar precio por',type:'select',opts:[{v:'kg',t:'kilo o litro'},{v:'ud',t:'unidad (huevos, pañales…)'}]},
    {k:'busqueda',label:'Palabras a buscar en las webs (vacío = el nombre)',wide:true},
    {k:'excluir',label:'Descartar productos que lleven (separado por comas)',wide:true},
    {k:'seguir',label:'Buscar su precio cada día',type:'check',def:true}]}
function prepProd(o){if(!o.busqueda)o.busqueda=o.nombre.toLowerCase();if(o.marca){const m=o.marca.toLowerCase().split(' ');o.busqueda=o.busqueda.split(' ').filter(w=>!m.includes(w)).join(' ')||o.busqueda}return o}
function buscarYa(id){sb.rpc('buscar_precios_ahora',{ids:[id]}).then(({error})=>{if(error)toast('No se pudo buscar: '+error.message);else toast('Buscando precios… en unos segundos aparecen')})}
function editarProd(p,cats,reload){
  openForm({title:'Editar producto',fields:prodFields(cats||[p.categoria]),values:p,onSave:async o=>{
      const cambia=o.busqueda!==p.busqueda||o.marca!==p.marca||o.excluir!==p.excluir||o.unidad!==p.unidad;
      prepProd(o);await q(sb.from('super_productos').update(o).eq('id',p.id));if(cambia&&o.seguir)buscarYa(p.id);reload()},
    onDelete:async()=>{await q(sb.from('super_productos').delete().eq('id',p.id));SPS.sel=null;toast('Producto quitado');reload()}})}
async function super_(){
  const [prods,man,on]=await Promise.all([all('super_productos',b=>b.order('nombre')),all('precios_super',b=>b.order('id')),
    all('precios_online',b=>b.gte('fecha',diasAtras(6)).order('fecha'))]);
  const manBy={},onBy={};man.forEach(r=>{(manBy[r.producto_id]=manBy[r.producto_id]||[]).push(r)});on.forEach(r=>{(onBy[r.producto_id]=onBy[r.producto_id]||[]).push(r)});
  const R={};prods.forEach(p=>R[p.id]=resumenProd(p,manBy[p.id]||[],onBy[p.id]||[]));
  if(SPS.sel&&prods.some(p=>p.id===SPS.sel))return superFicha(prods.find(p=>p.id===SPS.sel),manBy[SPS.sel]||[]);
  SPS.sel=null;
  const conOf=prods.filter(p=>R[p.id].ahorro!=null&&R[p.id].ahorro>=.05).length;
  const ult=on.reduce((m,r)=>r.creado>m?r.creado:m,'');
  $('#hSub').textContent=prods.length+' productos · '+conOf+' más baratos que de costumbre';
  const cats=[...new Set(prods.map(p=>p.categoria||'Otros'))].sort();
  const PF=prodFields(cats);
  $('#view').innerHTML=`<div class="sup-top"><input id="sBus" placeholder="🔎 Buscar producto (aceite, pañales, atún…)" value="${esc(SPS.q)}">
     <select id="sOrd"><option value="az">A → Z</option><option value="oferta">Mejores ofertas primero</option></select>
     <button class="btn pri" id="sNew">+ Producto</button></div>
    <div class="sup-cats"><button class="scat ${SPS.cat?'':'on'}" data-c="">Todos</button>${cats.map(c=>`<button class="scat ${SPS.cat===c?'on':''}" data-c="${esc(c)}" style="--c:${CATCOL[c]||'#888'}">${esc(c)}</button>`).join('')}</div>
    <div id="sLst" class="sup-list"></div>
    <p class="muted" style="font-size:13px">Precios de Mercadona, Dia, Alcampo, Consum y Lidl. Se actualizan solos cada madrugada${ult?' · última búsqueda '+new Date(ult).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}. Carrefour, Aldi y Amazon no dejan consultar sus precios: apúntalos tú desde la ficha del producto.</p>`;
  $('#sOrd').value=SPS.orden;
  const draw=()=>{if(!$('#sLst'))return;const t=SPS.q.toLowerCase();
    let L=prods.filter(p=>(!t||p.nombre.toLowerCase().includes(t))&&(!SPS.cat||(p.categoria||'Otros')===SPS.cat));
    if(SPS.orden==='oferta')L.sort((a,b)=>(R[b.id].ahorro??-9)-(R[a.id].ahorro??-9));else L.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
    $('#sLst').innerHTML=L.map(p=>{const r=R[p.id],a=r.ahora,ah=r.ahorro;
      const badge=r.raro?'<span class="sbadge eq" title="Tus precios están en otra medida">?</span>':ah==null?'':ah>=.05?`<span class="sbadge ok">−${Math.round(ah*100)}%</span>`:ah<=-.05?`<span class="sbadge mal">+${Math.round(-ah*100)}%</span>`:'<span class="sbadge eq">=</span>';
      return `<div class="sitem" data-id="${p.id}" style="--c:${CATCOL[p.categoria]||'#888'}"><div class="sdot"></div>
        <div class="sname"><b>${esc(p.nombre)}${p.marca?' <span class="smarca">'+esc(p.marca)+'</span>':''}</b><small>${r.normalTu!=null?'Sueles pagar '+pu(r.normalTu,p):'Sin precio tuyo'}${p.seguir?'':' · no se busca online'}</small></div>
        <div class="snow">${a?`<b>${pu(a.precio_unidad,p)}</b><small>${tchip(a.tienda)}${a.oferta?' 🏷️':''}</small>`:'<small class="muted">—</small>'}</div>${badge}<div class="sacts"><button data-ed="${p.id}" title="Editar">✎</button><button data-del="${p.id}" class="${SPS.borrar===p.id?'conf':''}" title="Quitar">${SPS.borrar===p.id?'¿Quitar?':'🗑'}</button></div></div>`}).join('')||'<p class="muted">Nada con ese nombre.</p>'};
  $('#sBus').oninput=e=>{SPS.q=e.target.value;draw()};
  $('#sOrd').onchange=e=>{SPS.orden=e.target.value;draw()};
  $('.sup-cats').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;SPS.cat=b.dataset.c;document.querySelectorAll('.scat').forEach(x=>x.classList.toggle('on',x===b));draw()};
  $('#sLst').onclick=async e=>{
    const ed=e.target.closest('[data-ed]'),de=e.target.closest('[data-del]');
    if(ed){const p=prods.find(x=>x.id==ed.dataset.ed);return editarProd(p,cats,super_)}
    if(de){const id=+de.dataset.del;if(SPS.borrar!==id){SPS.borrar=id;draw();setTimeout(()=>{if(SPS.borrar===id){SPS.borrar=null;draw()}},4000);return}
      SPS.borrar=null;await q(sb.from('super_productos').delete().eq('id',id));toast('Producto quitado');return super_()}
    const it=e.target.closest('[data-id]');if(!it)return;SPS.sel=+it.dataset.id;window.scrollTo(0,0);super_()};
  $('#sNew').onclick=()=>openForm({title:'Nuevo producto',fields:PF,values:{unidad:'kg',seguir:true,categoria:SPS.cat||'Despensa'},onSave:async o=>{
    prepProd(o);const [n]=await q(sb.from('super_productos').insert(o).select());
    if(n.seguir)buscarYa(n.id);SPS.sel=n.id;window.scrollTo(0,0);super_()}});
  draw();
}

async function superFicha(p,man){
  const on=await all('precios_online',b=>b.eq('producto_id',p.id).order('fecha'));
  const R=resumenProd(p,man,on);
  $('#hSub').textContent=p.categoria||'';
  const F=[{k:'supermercado',label:'Supermercado'},{k:'medida',label:p.unidad==='ud'?'Unidades del envase':'Cantidad (kg o l)',type:'number'},{k:'precio',label:'Precio €',type:'number'},
    {k:'oferta',label:'Es una oferta',type:'check'},{k:'fecha',label:'Fecha',type:'date',def:hoy()},{k:'observacion',label:'Observación',type:'area'}];
  const a=R.ahora,ah=R.ahorro,mo=R.mejorOferta;
  const verd=!a?{c:'eq',t:p.seguir?'Todavía no hay precios de las webs para este producto. Se buscan cada madrugada.':'Este producto no se busca en las webs. Actívalo con ✎ si quieres seguir su precio.'}
    :R.raro?{c:'eq',t:`Lo más barato ahora: ${a.tienda}, ${pu(a.precio_unidad,p)}. No lo comparo con tus precios porque parecen apuntados en otra medida (por paquete, por lavado…). Revisa la cantidad en «Tus precios apuntados».`}
    :ah==null?{c:'eq',t:`Lo más barato ahora: ${a.tienda}, ${pu(a.precio_unidad,p)}. Apunta lo que pagas tú para saber si compensa.`}
    :ah>=.05?{c:'ok',t:`✅ Compensa: en ${a.tienda} está un ${Math.round(ah*100)}% más barato que lo que sueles pagar.`}
    :ah<=-.05?{c:'mal',t:`Ahora mismo ninguna web lo tiene más barato que lo que sueles pagar (el mejor, ${a.tienda}, está un ${Math.round(-ah*100)}% más caro).`}
    :{c:'eq',t:`Precio parecido a lo que sueles pagar. Lo más barato: ${a.tienda}.`};
  const manS=[...man].sort((x,y)=>(+x.precio_kg||1e9)-(+y.precio_kg||1e9));
  $('#view').innerHTML=`<div class="sf-head"><button class="btn sm" id="sBack">← Productos</button><span style="display:flex;gap:6px">${p.seguir?'<button class="btn sm" id="sYa">🔄 Buscar ahora</button>':''}<button class="btn sm" id="sEdit">✎ Editar</button></span></div>
    <div class="sf-title" style="--c:${CATCOL[p.categoria]||'#888'}"><h2>${esc(p.nombre)}${p.marca?' <span class="smarca">'+esc(p.marca)+'</span>':''}</h2><span class="chip" style="--c:${CATCOL[p.categoria]||'#888'}">${esc(p.categoria||'')}</span> <span class="muted">· se compara en ${uLab(p)}</span></div>
    <div class="sf-kpis">
      <div class="sk n"><small>Precio normal</small><b>${pu(R.normalWeb??R.normalTu,p)}</b><span>${R.normalWeb!=null?'Mediana sin ofertas en las webs hoy':'Lo que sueles pagar tú'}${R.normalTu!=null&&R.normalWeb!=null?'<br>Tú sueles pagar '+pu(R.normalTu,p):''}</span></div>
      <div class="sk o"><small>Precio en oferta</small><b>${mo?pu(mo.v,p):'—'}</b><span>${mo?'La mejor oferta vista: '+esc(mo.donde)+(mo.fecha?' · '+new Date(mo.fecha).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'2-digit'}):'')+(mo.tuyo?' (apuntada por ti)':''):'Aún no se ha visto ninguna oferta'}</span></div>
      <div class="sk a"><small>Mejor precio ahora</small><b>${a?pu(a.precio_unidad,p):'—'}</b><span>${a?tchip(a.tienda)+' '+eur(a.precio)+' el envase'+(a.oferta_txt?'<br>🏷️ '+esc(a.oferta_txt):''):'Sin datos de hoy'}</span></div>
    </div>
    <div class="sverd ${verd.c}">${verd.t}</div>
    <div class="card"><h3 style="margin-top:0">Hoy en cada súper</h3>${R.actual.length?R.actual.map((r,i)=>`<div class="srow">
       <div>${tchip(r.tienda)}${i===0?' <b class="pos">★ el más barato</b>':''}<div class="muted" style="font-size:13px;margin-top:3px">${esc(r.nombre_web||'')}${r.formato?' · '+esc(r.formato):''}</div>
       ${r.oferta?`<div style="font-size:13px">🏷️ ${esc(r.oferta_txt||'Oferta')}${r.precio_normal>r.precio_unidad*1.001?' · normal '+pu(r.precio_normal,p):''}</div>`:''}</div>
       <div class="n"><b>${pu(r.precio_unidad,p)}</b><div class="muted" style="font-size:13px">${eur(r.precio)}</div>${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener" style="font-size:13px">Ver en la web ↗</a>`:''}</div></div>`).join(''):'<p class="muted">Sin precios recientes de las webs.</p>'}</div>
    <div class="card"><h3 style="margin-top:0">Cómo ha ido el precio</h3><div id="sChart"></div></div>
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">Tus precios apuntados</h3><button class="btn sm pri" id="sAdd">+ Añadir precio</button></div>
      ${manS.length?manS.map((r,i)=>`<div class="srow it" data-m="${r.id}" style="cursor:pointer"><div>${i===0?'<span class="pos">★ </span>':''}${tchip(tiendaNom(r.supermercado))}${r.oferta?' <span class="muted">(oferta)</span>':''}
        <div class="muted" style="font-size:13px">${esc(r.producto||'')}${r.fecha?' · '+new Date(r.fecha).toLocaleDateString('es-ES'):''}${r.observacion?' · '+esc(r.observacion):''}</div></div>
        <div class="n"><b>${r.precio_kg!=null?pu(+r.precio_kg,p):'—'}</b><div class="muted" style="font-size:13px">${r.medida?n2(r.medida,3)+' · ':''}${eur(r.precio)}</div></div></div>`).join(''):'<p class="muted">Aún no has apuntado precios de este producto.</p>'}</div>`;
  $('#sBack').onclick=()=>{SPS.sel=null;super_()};
  $('#sEdit').onclick=()=>editarProd(p,null,super_);
  if($('#sYa'))$('#sYa').onclick=()=>{buscarYa(p.id);const b=$('#sYa');b.disabled=true;b.textContent='Buscando…';setTimeout(()=>{if(SPS.sel===p.id)super_()},35000)};
  const calc=o=>{if(o.precio&&o.medida)o.precio_kg=+(o.precio/o.medida).toFixed(4);o.producto=o.producto||p.nombre.toUpperCase();o.producto_id=p.id;return o};
  $('#sAdd').onclick=()=>openForm({title:'Nuevo precio · '+p.nombre,fields:F,values:{fecha:hoy()},onSave:async o=>{await q(sb.from('precios_super').insert(calc(o)));super_()}});
  $('#view').querySelectorAll('[data-m]').forEach(el=>el.onclick=()=>{const r=man.find(x=>x.id==el.dataset.m);
    openForm({title:'Editar precio',fields:F,values:r,onSave:async o=>{o.producto=r.producto;await q(sb.from('precios_super').update(calc(o)).eq('id',r.id));super_()},onDelete:async()=>{await q(sb.from('precios_super').delete().eq('id',r.id));super_()}})});
  // gráfica: mejor precio online de cada día + lo que sueles pagar
  const el=$('#sChart');const dias={};on.forEach(r=>{const v=+r.precio_unidad;if(!(v>0))return;if(!dias[r.fecha]||v<dias[r.fecha].v)dias[r.fecha]={v,ti:r.tienda}});
  const pts=Object.entries(dias).sort((x,y)=>x[0]<y[0]?-1:1).map(([f,o])=>({t:new Date(f).getTime(),...o}));
  if(pts.length<2){el.innerHTML=`<p class="muted">La gráfica se irá llenando día a día${pts.length?' (de momento hay 1 día: '+pu(pts[0].v,p)+' en '+pts[0].ti+')':''}.</p>`;return}
  const drawC=()=>{const W=el.clientWidth||600,H=200,l=44,b=24,tp=10;const nt=R.raro?null:R.normalTu;const vs=pts.map(x=>x.v).concat(nt!=null?[nt]:[]);
    let mn=Math.min(...vs),mx=Math.max(...vs);if(mx===mn){mx*=1.1;mn*=.9}const pad=(mx-mn)*.15;mn=Math.max(0,mn-pad);mx+=pad;
    const t0=pts[0].t,t1=pts[pts.length-1].t,X=t=>l+(W-l-8)*(t-t0)/(t1-t0||1),Y=v=>tp+(H-b-tp)*(1-(v-mn)/(mx-mn));
    let g='';for(let i=0;i<=3;i++){const v=mn+(mx-mn)*i/3;g+=`<line x1="${l}" x2="${W-8}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".08"/><text x="${l-6}" y="${Y(v)+4}" font-size="10" text-anchor="end" fill="currentColor" opacity=".6">${n2(v,v<1?3:2)}</text>`}
    g+=`<text x="${l}" y="${H-6}" font-size="10" fill="currentColor" opacity=".6">${new Date(t0).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</text><text x="${W-8}" y="${H-6}" font-size="10" text-anchor="end" fill="currentColor" opacity=".6">${new Date(t1).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</text>`;
    if(nt!=null)g+=`<line x1="${l}" x2="${W-8}" y1="${Y(nt)}" y2="${Y(nt)}" stroke="#f05a5a" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W-10}" y="${Y(nt)-5}" font-size="11" text-anchor="end" fill="#f05a5a">lo que sueles pagar</text>`;
    const d=pts.map((x,i)=>(i?'L':'M')+X(x.t).toFixed(1)+' '+Y(x.v).toFixed(1)).join(' ');
    g+=`<path d="${d}" fill="none" stroke="#2bb673" stroke-width="2.5"/>`+pts.map(x=>`<circle cx="${X(x.t)}" cy="${Y(x.v)}" r="3.5" fill="${STCOL[x.ti]||'#2bb673'}"><title>${esc(x.ti)} · ${pu(x.v,p)}</title></circle>`).join('');
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${g}</svg><p class="muted" style="font-size:12px;margin:4px 0 0">Línea verde: el precio más barato de las webs cada día (el color del punto es el súper).</p>`};
  new ResizeObserver(drawC).observe(el);drawC();
}

/* ---------- cumpleaños ---------- */
const DSEM=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const PAL=['#ff6b9a','#7b61ff','#22a2d6','#2bb673','#f0a030','#f05a5a','#ffc83d','#14b8a6'];
async function cumples(){
  const cu=await q(sb.from('cumpleanos').select('*'));
  const t0=new Date();t0.setHours(0,0,0,0);
  const L=cu.map(c=>{let y=t0.getFullYear(),d=new Date(y,c.mes-1,c.dia);if(d<t0){y++;d=new Date(y,c.mes-1,c.dia)}
    return {...c,d,y,dias:Math.round((d-t0)/864e5),edad:c.anio_nacimiento?y-c.anio_nacimiento:null}}).sort((a,b)=>a.dias-b.dias||a.nombre.localeCompare(b.nombre));
  const FC=[{k:'nombre',label:'Nombre',wide:true},{k:'dia',label:'Día',type:'number'},{k:'mes',label:'Mes (1-12)',type:'number'},{k:'anio_nacimiento',label:'Año de nacimiento (si lo sabes)',type:'number'},{k:'notas',label:'Notas (regalo, teléfono…)',type:'area'}];
  const cuando=x=>x.dias===0?'¡Hoy!':x.dias===1?'Mañana':`en ${x.dias} días`;
  const col=x=>PAL[(x.mes-1)%PAL.length];
  const top=L.length?L.filter(x=>x.dias===L[0].dias):[];
  const sig=L.filter(x=>!top.includes(x)).slice(0,3);
  let mesAnt='';
  $('#hSub').textContent='Ordenados desde hoy';
  $('#view').innerHTML=`${top.length?`<div class="card cuh" style="--c:${col(top[0])}"><div class="cue">${top[0].dias===0?'🎉':'🎂'}</div>
      <div><small>${top[0].dias===0?'Hoy es el cumpleaños de':'Siguiente cumpleaños'}</small>
      <h2>${top.map(x=>esc(x.nombre)).join(' y ')}</h2>
      <div class="cud">${top[0].dias===0?'':`<b>${cuando(top[0])}</b> · `}${DSEM[top[0].d.getDay()]} ${top[0].dia} de ${MESL[top[0].mes-1]}${top.length===1&&top[0].edad?` · cumple <b>${top[0].edad}</b>`:''}</div>
      ${top.filter(x=>x.notas).map(x=>`<div class="cud" style="opacity:.85">📝 ${esc(x.notas)}</div>`).join('')}</div></div>`:''}
    ${sig.length?`<div class="grid cus">${sig.map(x=>`<div class="card cuc" data-cu="${x.id}" style="--c:${col(x)}"><span class="cub">${x.dia}<small>${MES[x.mes-1]}</small></span><div><b>${esc(x.nombre)}</b><div class="muted">${cuando(x)}${x.edad?` · cumple ${x.edad}`:''}</div></div></div>`).join('')}</div>`:''}
    <div class="card"><div class="tools"><h3>Todos (${L.length})</h3>${addBtn('+ Añadir cumpleaños','Nuevo cumpleaños','cumpleanos',FC,cumples)}</div>
    ${L.map(x=>{const m=x.y+'-'+x.mes;const h=m!==mesAnt?`<div class="cum">${MESL[x.mes-1]} ${x.y!==t0.getFullYear()?x.y:''}</div>`:'';mesAnt=m;
      return h+`<div class="it cur" data-cu="${x.id}"><span class="cub" style="--c:${col(x)}">${x.dia}<small>${MES[x.mes-1]}</small></span><span style="flex:1"><b>${esc(x.nombre)}</b><br><span class="muted">${DSEM[x.d.getDay()]}${x.edad?` · cumple ${x.edad}`:''}${x.notas?' · 📝':''}</span></span><span class="muted" style="text-align:right;white-space:nowrap">${cuando(x)}</span></div>`}).join('')||'<p class="muted">Aún no hay cumpleaños.</p>'}</div>`;
  document.querySelectorAll('[data-cu]').forEach(el=>el.onclick=()=>{const r=cu.find(c=>c.id==el.dataset.cu);
    openForm({title:'Editar cumpleaños',fields:FC,values:r,onSave:async o=>{await q(sb.from('cumpleanos').update(o).eq('id',r.id));cumples()},onDelete:async()=>{await q(sb.from('cumpleanos').delete().eq('id',r.id));cumples()}})});
}

/* ---------- familia: libro de salud ---------- */
const PERS={Alan:['👦','#22a2d6'],Logan:['🧒','#2bb673'],Tercero:['👶','#f0a030'],Marina:['👩','#ff6b9a'],Fer:['👨','#7b61ff']};
const pe=p=>PERS[p.nombre]||['🙂','#9aa5b1'];
let OMS=null;
const erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))};
const PHI=z=>.5*(1+erf(z/Math.SQRT2));
function lmsAt(ind,sx,mo){const a=OMS&&OMS[ind+sx];if(!a||mo<0||mo>60)return null;const i=Math.min(59,Math.floor(mo)),f=mo-i;return a[i].map((v,k)=>v+(a[i+1][k]-v)*f)}
function zOf(x,[L,M,S]){return Math.abs(L)<1e-9?Math.log(x/M)/S:(Math.pow(x/M,L)-1)/(L*S)}
function xOf(z,[L,M,S]){return Math.abs(L)<1e-9?M*Math.exp(S*z):M*Math.pow(1+L*S*z,1/L)}
function pctl(ind,sx,mo,x){if(!x||!sx)return null;const r=lmsAt(ind,sx,mo);if(!r)return null;return PHI(zOf(x,r))*100}
const pTxt=p=>p==null?'':p<1?'&lt;P1':p>99?'&gt;P99':'P'+Math.round(p);
const pCls=p=>p==null?'':p<3||p>97?'pw':p<15||p>85?'pm':'pk';
const meses=(a,b)=>(new Date(b)-new Date(a))/864e5/30.4375;
function edadTxt(nac,ref=hoy()){if(!nac)return '';const d=(new Date(ref)-new Date(nac))/864e5;if(d<0)return '';if(d<31)return Math.floor(d)+' días';
  const m=Math.floor(d/30.4375);if(m<24)return m+' meses';const y=Math.floor(m/12),r=m%12;return y+' años'+(r&&y<14?' y '+r+(r===1?' mes':' meses'):'')}
const VACAL=[['2 meses',2,['Hexavalente (difteria, tétanos, tos ferina, Hib, polio, hepatitis B)','Meningococo B','Neumococo','Rotavirus']],
  ['4 meses',4,['Hexavalente (difteria, tétanos, tos ferina, Hib, polio, hepatitis B)','Meningococo B','Meningococo C','Neumococo','Rotavirus']],
  ['11 meses',11,['Hexavalente (difteria, tétanos, tos ferina, Hib, polio, hepatitis B)','Neumococo']],
  ['12 meses',12,['Triple vírica (sarampión, rubéola, paperas)','Meningococo B','Meningococo ACWY']],
  ['15 meses',15,['Varicela']],['3 años',36,['Triple vírica + varicela']],['6 años',72,['Difteria, tétanos, tos ferina y polio']],
  ['12 años',144,['Meningococo ACWY','Virus del papiloma humano (VPH)']],['14 años',168,['Tétanos, difteria y tos ferina']]];
const HITOS={'Desarrollo':['Sonríe cuando le hablan','Sigue objetos con la mirada','Sostiene la cabeza','Coge el sonajero y otros objetos','Se sienta sin ayuda','Gatea','Se mantiene de pie sin ayuda','Camina sin ayuda','Primeras palabras con sentido','Frases de tres o más palabras','Sube escaleras','Duerme solo','Control de orina de día','Control de la caca','Control de orina de noche','Empezó la guardería','Empezó el colegio'],
  'Alimentación':['Lactancia materna exclusiva hasta','Lactancia materna hasta','Empezó leche de fórmula','Fruta','Verdura','Cereales','Carne','Pescado','Huevo','Legumbres','Leche de vaca','Alimentos troceados','Come solo'],
  'Dientes':['Primer diente','Primera revisión del dentista','Empieza la dentición definitiva']};
const haceTxt=(a,b,bare)=>{const d=Math.round((new Date(b)-new Date(a))/864e5);const t=d<1?'el mismo día':d<14?d+' día'+(d>1?'s':''):d<60?Math.round(d/7)+' semanas':d<730?Math.round(d/30.44)+' meses':(d/365.25).toFixed(1).replace('.',',').replace(/,0$/,'')+' años';return bare||d<1?t:'hace '+t};
const TIPOS_V=['Pediatra','Médico de familia','Enfermería','Revisión niño sano','Urgencias','Especialista','Dentista','Ginecología / embarazo','Análisis / pruebas','Hospital','Otro'];
const TCOL={'Urgencias':'#f05a5a','Hospital':'#f05a5a','Especialista':'#7b61ff','Dentista':'#22a2d6','Revisión niño sano':'#2bb673','Ginecología / embarazo':'#ff6b9a','Análisis / pruebas':'#f0a030'};

function formAdd(title,table,fields,values,reload,pre=o=>o){openForm({title,fields,values,onSave:async o=>{await q(sb.from(table).insert(pre(o)));reload()}})}
function formEdit(title,table,fields,r,reload,pre=o=>o,load=r=>r){openForm({title,fields,values:load(r),onSave:async o=>{await q(sb.from(table).update(pre(o)).eq('id',r.id));reload()},onDelete:async()=>{await q(sb.from(table).delete().eq('id',r.id));reload()}})}

async function familia(){
  const P=[...HIJOS].sort((a,b)=>(a.orden??99)-(b.orden??99)||a.id-b.id);
  let p=P.find(x=>x.id===st.fp)||P[0];if(!p){$('#view').innerHTML='<p class="muted">No hay nadie en la familia todavía.</p>';return}
  const nino=p.rol==='hijo';const sec=st.fsec&&(nino||!['vac','hit','col'].includes(st.fsec))?st.fsec:'cre';
  if(!OMS){const rows=await q(sb.from('oms_lms').select('*').order('mes'));OMS={};rows.forEach(r=>{(OMS[r.indicador+r.sexo]=OMS[r.indicador+r.sexo]||[])[r.mes]=[+r.l,+r.m,+r.s]})}
  const [me,vi,md,va,hi]=await Promise.all(['hijos_medidas','hijos_medico','salud_medicacion','salud_vacunas','salud_hitos'].map(t=>q(sb.from(t).select('*').eq('hijo_id',p.id))));
  const byF=(a,b)=>(b.fecha||'').localeCompare(a.fecha||'');me.sort(byF);vi.sort(byF);va.sort(byF);
  const [emo,col]=pe(p);const nac=p.fecha_nacimiento;const T=hoy();
  const medAct=md.filter(m=>m.habitual||!m.fecha_fin||m.fecha_fin>=T);
  const prox=vi.filter(v=>v.proxima_cita&&v.proxima_cita>=T).sort((a,b)=>a.proxima_cita.localeCompare(b.proxima_cita));
  const reload=()=>familia();
  const FP=[{k:'nombre',label:'Nombre'},{k:'sexo',label:'Sexo',type:'select',opts:[{v:'',t:'—'},{v:'H',t:'Niño / hombre'},{v:'M',t:'Niña / mujer'}]},
    {k:'fecha_nacimiento',label:'Fecha de nacimiento',type:'date'},{k:'fecha_prevista',label:'Fecha prevista de parto',type:'date'},
    {k:'grupo_sanguineo',label:'Grupo sanguíneo y Rh',type:'select',opts:['','0+','0-','A+','A-','B+','B-','AB+','AB-'].map(v=>({v,t:v||'—'}))},{k:'tarjeta_sanitaria',label:'Nº tarjeta sanitaria'},
    {k:'centro_salud',label:'Centro de salud'},{k:'medico',label:nino?'Pediatra':'Médico de familia'},
    {k:'alergias',label:'Alergias (escribe "Ninguna conocida" si no tiene)',type:'area'},{k:'enfermedades',label:'Enfermedades o problemas de salud importantes',type:'area'},
    {k:'antecedentes',label:nino?'Embarazo, parto y recién nacido (semanas, peso al nacer, Apgar, pruebas del talón y oído…)':'Antecedentes (operaciones, ingresos, familiares…)',type:'area'},{k:'notas',label:'Notas',type:'area'}];
  const tile=(lbl,val,p2,sub)=>`<div class="mt"><small>${lbl}</small><div class="fig-n">${val||'—'}</div>${p2!=null?`<span class="pp ${pCls(p2)}">${pTxt(p2)}</span>`:''}${sub?`<div class="muted">${sub}</div>`:''}</div>`;
  const mo=r=>nac?meses(nac,r.fecha):null;
  const pc=(r,ind)=>{const v=ind==='peso'?r.peso_g/1000:ind==='talla'?+r.altura_cm:ind==='pc'?+r.perimetro_cefalico_cm:(r.peso_g&&r.altura_cm?r.peso_g/1000/Math.pow(r.altura_cm/100,2):null);return nino&&nac&&v?pctl(ind,p.sexo,mo(r),v):null};
  const ult=k=>me.find(r=>r[k]!=null);
  const lp=ult('peso_g'),lt=ult('altura_cm'),lc=ult('perimetro_cefalico_cm');
  const imcR=me.find(r=>r.peso_g&&r.altura_cm);const imc=imcR?imcR.peso_g/1000/Math.pow(imcR.altura_cm/100,2):null;
  const FM=[{k:'fecha',label:'Fecha',type:'date'},{k:'peso_kg',label:'Peso (kg, ej. 13,2)',type:'number'},{k:'altura_cm',label:'Altura (cm)',type:'number'},{k:'perimetro_cefalico_cm',label:'Perímetro de la cabeza (cm)',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  const preM=o=>{const r={...o,hijo_id:p.id,peso_g:o.peso_kg==null?null:Math.round(o.peso_kg*1000)};delete r.peso_kg;return r};
  const loadM=r=>({...r,peso_kg:r.peso_g==null?null:+(r.peso_g/1000).toFixed(3)});
  const FV=[{k:'fecha',label:'Fecha',type:'date'},{k:'tipo',label:'Tipo',type:'select',opts:TIPOS_V.map(v=>({v,t:v}))},{k:'profesional',label:'Médico / centro'},{k:'proxima_cita',label:'Próxima cita (si hay)',type:'date'},
    {k:'motivo',label:'Motivo de la consulta',wide:true},{k:'diagnostico',label:'Diagnóstico / qué dijeron',type:'area'},{k:'tratamiento',label:'Tratamiento y recomendaciones',type:'area'},{k:'notas',label:'Notas (peso en la consulta, derivaciones…)',type:'area'}];
  const FMd=[{k:'nombre',label:'Medicamento',wide:true},{k:'dosis',label:'Dosis y cada cuánto (ej. 5 ml cada 8 h)'},{k:'motivo',label:'Para qué'},{k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta (vacío si sigue)',type:'date'},{k:'habitual',label:'Lo toma de forma habitual',type:'check'},{k:'notas',label:'Notas (reacciones, quién lo mandó…)',type:'area'}];
  const slots=VACAL.flatMap(([e,m,vs])=>vs.map(v=>({e,m,v,key:e+' · '+v})));
  const FVa=[{k:'fecha',label:'Fecha',type:'date'},{k:'vacuna',label:'Vacuna',wide:true},{k:'calendario',label:'Dosis del calendario',type:'select',opts:[{v:'',t:'Otra / fuera de calendario'},...slots.map(s=>({v:s.key,t:s.key}))],wide:true},
    {k:'nombre_comercial',label:'Nombre comercial'},{k:'lote',label:'Lote'},{k:'centro',label:'Centro'},{k:'notas',label:'Notas (reacción, fiebre…)',type:'area'}];
  const FH=[{k:'hito',label:'Hito',wide:true},{k:'fecha',label:'Fecha',type:'date'},{k:'notas',label:'Notas',type:'area'}];
  const pid=o=>({...o,hijo_id:p.id});
  let dosisH='';
  if(nino&&lp&&nac){const kg=lp.peso_g/1000,edadM=meses(nac,T),kgT=n2(kg,1).replace(/,0$/,'');
    const PAR=[[4,0.6],[8,1.2],[10.5,1.6],[13,2.0],[18.5,2.8],[24,3.6],[32,4.8]];
    const IBU=[[5,0.8,1.2,3.6],[6,1,1.4,4.2],[7,1.2,1.6,4.8],[8,1.4,2,6],[9,1.6,2.2,6.6],[10,1.8,2.4,7.2],[12,2,3,9],[14,2.4,3.4,10.2],[16,2.8,4,12],[18,3,4.4,13.2],[20,3.4,5,15],[22,3.8,5.4,16.2],[24,4,6,18],[26,4.4,6.4,19.2],[28,4.8,7,21],[30,5,7.4,22.2]];
    const ml=v=>String(v).replace('.',',')+' ml';
    const pr=kg>=3?PAR.find(r=>kg<=r[0]):null;const ib=kg>=5?[...IBU].reverse().find(r=>r[0]<=kg):null;
    const pk=+p.dosis_peso_kg||null,vale=!pk||Math.abs(pk-kg)<0.05;
    const fila=(nom,conc,ped,lab)=>`<div class="dos-r"><span>${nom} <small>solución oral ${conc}</small></span><b>${ped&&vale?esc(ped):lab||'—'} por toma</b></div>`;
    dosisH=`<div class="dos" id="bDos" role="button"><div class="dos-h">💊 Dosis de medicamentos</div>
      ${fila('Paracetamol','100 mg/ml',p.dosis_paracetamol,pr?ml(pr[1]):'')}${fila('Ibuprofeno','40 mg/ml',p.dosis_ibuprofeno,ib?ml(ib[1]):'')}</div>`}
  $('#hSub').textContent='Libro de salud';
  const SECS=[['cre','📏','Crecimiento'],['med','🩺','Médico'],['mdc','💊','Medicación'],...(nino?[['vac','💉','Vacunas'],['hit','⭐','Hitos'],['col','🎒','Colegio']]:[])];
  const tiposV=[...new Set(vi.map(v=>v.tipo||'Otro'))];const vt=tiposV.includes(st.vtipo)?st.vtipo:'';
  let body='';
  if(sec==='cre'){
    const cur=st.find||'peso';
    body=`<div class="card alr"><div class="al ${p.alergias&&!/^ningun|^no\b/i.test(p.alergias)?'bad':''}"><small>⚠️ Alergias</small><div>${p.alergias?esc(p.alergias):'<i>sin anotar</i>'}</div></div>
      <div class="al"><small>🩺 Problemas de salud</small><div>${p.enfermedades?esc(p.enfermedades):'<i>sin anotar</i>'}</div></div>
      <div class="al"><small>💊 Toma ahora</small><div>${medAct.length?medAct.map(m=>esc(m.nombre)+(m.dosis?` (${esc(m.dosis)})`:'')).join(', '):'Nada'}</div></div></div>
    <div class="card"><div class="tools"><h3>Últimas medidas</h3><button class="btn pri sm" id="bMe">+ Añadir medida</button></div>
      <div class="mts">${tile('Peso',lp?n2(lp.peso_g/1000,2)+' kg':'',lp&&pc(lp,'peso'),lp&&fdate(lp.fecha))}${tile(nino&&nac&&mo(lt||{fecha:T})<24?'Longitud':'Altura',lt?n2(lt.altura_cm,1)+' cm':'',lt&&pc(lt,'talla'),lt&&fdate(lt.fecha))}
      ${nino?tile('Perímetro cabeza',lc?n2(lc.perimetro_cefalico_cm,1)+' cm':'',lc&&pc(lc,'pc'),lc&&fdate(lc.fecha)):''}${tile('IMC',imc?n2(imc,1):'',imcR&&pc(imcR,'imc'),imcR?(nino?'peso/altura²':imc<18.5?'bajo peso':imc<25?'normal':imc<30?'sobrepeso':'obesidad'):'')}</div>
      ${nino?`<p class="muted" style="margin:8px 0 0"><span class="pp pk">verde</span> entre P15 y P85 · <span class="pp pm">amarillo</span> P3–P15 o P85–P97 · <span class="pp pw">rojo</span> por debajo de P3 o encima de P97 (coméntalo con el pediatra). Tablas oficiales de la OMS (0 a 5 años).</p>`:''}</div>
    ${nino&&nac?`<div class="card"><div class="tabs">${[['peso','Peso'],['talla','Altura'],['pc','Cabeza'],['imc','IMC']].map(([k,t])=>`<button class="btn sm ${k===cur?'on':''}" data-fi="${k}">${t}</button>`).join('')}</div>
      <div class="fig" id="figC" style="height:280px"></div><p class="muted" style="margin:6px 0 0">Bandas: P3–P97 (claro) y P15–P85 (oscuro); línea: P50. Puntos: ${esc(p.nombre)}.</p></div>`:''}
    <div class="card"><h3>Todas las medidas (${me.length})</h3>${crudTableX(me,[{label:'Fecha',f:r=>fdate(r.fecha)},...(nino&&nac?[{label:'Edad',f:r=>edadTxt(nac,r.fecha)}]:[]),
      {label:'Peso',n:1,f:r=>r.peso_g?`${n2(r.peso_g/1000,2)} kg ${pB(pc(r,'peso'))}`:''},{label:'Altura',n:1,f:r=>r.altura_cm?`${n2(r.altura_cm,1)} cm ${pB(pc(r,'talla'))}`:''},
      ...(nino?[{label:'Cabeza',n:1,f:r=>r.perimetro_cefalico_cm?`${n2(r.perimetro_cefalico_cm,1)} cm ${pB(pc(r,'pc'))}`:''}]:[])],r=>formEdit('Editar medida','hijos_medidas',FM,r,reload,preM,loadM))}</div>`;
  }
  if(sec==='med'){
    body=`${prox.length?`<div class="card" style="border-left:5px solid var(--acc)"><h3>📅 Próximas citas</h3>${prox.map(v=>`<div class="it" style="display:flex;justify-content:space-between;padding:6px 0"><span>${esc(v.tipo||'')} ${v.profesional?'· '+esc(v.profesional):''}</span><b>${fdate(v.proxima_cita)}</b></div>`).join('')}</div>`:''}
    <div class="card"><div class="tools"><h3>Consultas y visitas (${vi.length})</h3><button class="btn pri sm" id="bVi">+ Añadir visita</button></div>
      ${vi.length?`<div class="tabs vtf">${['',...tiposV].map(t=>`<button class="btn sm ${t===vt?'on':''}" data-vt="${esc(t)}">${t?esc(t)+' '+vi.filter(v=>(v.tipo||'Otro')===t).length:'Todas '+vi.length}</button>`).join('')}</div>`:''}
    ${vi.length?'':'<p class="muted">Aún no hay visitas. Apunta aquí cada vez que vayáis al médico: motivo, qué os dijeron y qué mandaron. Luego puedes adjuntar el informe.</p>'}</div>
    ${tiposV.filter(t=>!vt||vt===t).map(t=>{const L=vi.filter(v=>(v.tipo||'Otro')===t),c=TCOL[t]||col;
      return `<div class="card vgr" style="--c:${c}"><div class="vgr-h"><b>${esc(t)}</b><span class="muted">${L.length} visita${L.length>1?'s':''} · última ${fdate(L[0].fecha)}${L[0].fecha?' ('+haceTxt(L[0].fecha,T)+')':''}</span></div>
        <div class="tl">${L.map((v,j)=>{const ant=L[j+1];const inf=Array.isArray(v.informes)?v.informes:[];
          return `<div class="tl-i"><span class="tl-d"></span><div class="vis" data-vi="${vi.indexOf(v)}" style="--c:${c}"><div class="vh"><b>${fdate(v.fecha)}</b>${nino&&nac&&v.fecha?`<span class="muted">${edadTxt(nac,v.fecha)}</span>`:''}${j===0?'<span class="chip">Última</span>':''}</div>
            ${v.motivo?`<div><b>${esc(v.motivo)}</b>${v.profesional?` <span class="muted">· ${esc(v.profesional)}</span>`:''}</div>`:v.profesional?`<div class="muted">${esc(v.profesional)}</div>`:''}
            ${v.diagnostico?`<div><span class="muted">Diagnóstico:</span> ${esc(v.diagnostico)}</div>`:''}${v.tratamiento?`<div><span class="muted">Tratamiento:</span> ${esc(v.tratamiento)}</div>`:''}${v.notas?`<div class="muted">${esc(v.notas)}</div>`:''}
            ${v.proxima_cita?`<div class="muted">📅 Próxima cita: ${fdate(v.proxima_cita)}</div>`:''}
            <div class="vinf">${inf.map((f,k)=>`<button class="btn sm" data-inf="${v.id}|${k}">📎 ${esc(f.nombre||'Informe')}</button>`).join('')}<button class="btn sm" data-sub="${v.id}">📤 Subir informe</button></div></div>
            ${ant&&v.fecha&&ant.fecha?`<div class="tl-gap">↓ ${ant.fecha===v.fecha?'el mismo día':haceTxt(ant.fecha,v.fecha,1)+' antes'}</div>`:''}</div>`}).join('')}</div></div>`}).join('')}
    <input type="file" id="infFile" accept="application/pdf,image/*" hidden>`;
  }
  if(sec==='mdc'){
    const fila=m=>`<div class="it mdi" data-md="${m.id}"><span style="flex:1"><b>💊 ${esc(m.nombre)}</b>${m.dosis?` · ${esc(m.dosis)}`:''}<br><span class="muted">${esc(m.motivo||'')}${m.fecha_inicio?` · desde ${fdate(m.fecha_inicio)}`:''}${m.fecha_fin?` hasta ${fdate(m.fecha_fin)}`:''}${m.habitual?' · habitual':''}</span></span></div>`;
    const pas=md.filter(m=>!medAct.includes(m)).sort((a,b)=>(b.fecha_inicio||'').localeCompare(a.fecha_inicio||''));
    body=`<div class="card"><div class="tools"><h3>Medicación actual</h3><button class="btn pri sm" id="bMd">+ Añadir medicación</button></div>${medAct.map(fila).join('')||'<p class="muted">No toma nada ahora mismo.</p>'}</div>
      <div class="card"><h3>Medicación anterior (${pas.length})</h3>${pas.map(fila).join('')||'<p class="muted">Aquí quedarán los tratamientos ya terminados (antibióticos, jarabes…), útil si el médico pregunta qué ha tomado.</p>'}</div>`;
  }
  if(sec==='vac'){
    const hechas=new Map(va.filter(v=>v.calendario).map(v=>[v.calendario,v]));
    const edadM=nac?meses(nac,T):-1;
    body=`<div class="card"><h3>Calendario de vacunas (Comunidad de Madrid 2026)</h3><p class="muted" style="margin-top:4px">Toca una vacuna para apuntar la fecha, el lote y el centro, como en el libro de salud. El calendario cambia algo según el año; si alguna no corresponde, déjala sin marcar.</p>
      ${VACAL.map(([e,m,vs])=>{const fe=nac?new Date(new Date(nac).getTime()+m*30.4375*864e5).toISOString().slice(0,10):null;
        return `<div class="vg"><div class="vge"><b>${e}</b>${fe?`<span class="muted">${fdate(fe)}</span>`:''}</div>${vs.map(v=>{const k=e+' · '+v,h=hechas.get(k);const est=h?'ok':edadM>=m?'pen':'fut';
          return `<div class="vi ${est}" data-vk="${esc(k)}"><span class="vic">${h?'✓':est==='pen'?'?':'·'}</span><span style="flex:1">${esc(v)}${h?`<br><span class="muted">${fdate(h.fecha)}${h.nombre_comercial?' · '+esc(h.nombre_comercial):''}${h.lote?' · lote '+esc(h.lote):''}</span>`:est==='pen'?'<br><span class="muted">¿Ya puesta? Apunta la fecha</span>':''}</span></div>`}).join('')}</div>`}).join('')}</div>
      <div class="card"><div class="tools"><h3>Otras vacunas (gripe, VRS, viajes…)</h3><button class="btn pri sm" id="bVa">+ Añadir</button></div>
      ${crudTableX(va.filter(v=>!v.calendario),[{label:'Fecha',f:r=>fdate(r.fecha)},{label:'Vacuna',k:'vacuna'},{label:'Lote',k:'lote'},{label:'Centro',k:'centro'}],r=>formEdit('Editar vacuna','salud_vacunas',FVa,r,reload))}</div>`;
  }
  let ES=[],CG=[],BK=[];const csOf=f=>{const y=+f.slice(0,4),m=+f.slice(5,7);return m>=9?`${y}-${String((y+1)%100).padStart(2,'0')}`:`${y-1}-${String(y%100).padStart(2,'0')}`};
  const FE=[{k:'curso_escolar',label:'Curso escolar (ej. 2026-27)'},{k:'centro',label:'Colegio / escuela infantil',wide:true},{k:'tipo_centro',label:'Tipo',type:'select',opts:['Escuela infantil 0-3','Colegio','Instituto','Otro'].map(v=>({v,t:v}))},{k:'curso',label:'Curso / aula (ej. 1º Infantil 3 años)'},{k:'grupo',label:'Grupo / clase (ej. 1ºA, Aula Pollitos)'},
    {k:'tutor',label:'Tutor/a'},{k:'otros_profes',label:'Otros profes (inglés, EF, apoyo…)',type:'area'},{k:'comedor',label:'Usa comedor',type:'check'},{k:'primeros_cole',label:'Primeros del cole / acogida',type:'check'},{k:'ampliacion',label:'Ampliación de horario',type:'check'},{k:'horario',label:'Horario'},
    {k:'fecha_inicio',label:'Desde',type:'date'},{k:'fecha_fin',label:'Hasta',type:'date'},{k:'notas',label:'Notas',type:'area'}];
  const FG2=[{k:'fecha',label:'Fecha',type:'date'},{k:'curso_escolar',label:'Curso escolar'},{k:'concepto',label:'Concepto',type:'select',opts:['Comedor','Primeros del cole / acogida','Ampliación de horario','Cuota mensual','Matrícula / reserva','Material escolar','Libros','Uniforme / ropa','Excursión / actividad','AMPA','Cooperativa','Extraescolares','Otros'].map(v=>({v,t:v}))},{k:'importe',label:'Importe €',type:'number'},{k:'notas',label:'Notas',type:'area'}];
  if(sec==='col'){
    [ES,CG]=await Promise.all([q(sb.from('escolarizacion').select('*').eq('hijo_id',p.id).order('curso_escolar',{ascending:false})),q(sb.from('colegio_gastos').select('*').eq('hijo_id',p.id).order('fecha',{ascending:false}))]);
    const cats=[...new Set(ES.map(e=>e.categoria_id).filter(Boolean))];
    const [mv,rh]=await Promise.all([cats.length?q(sb.from('movimientos').select('fecha,importe,categoria_id,nota').in('categoria_id',cats)):[],q(sb.from('resumen_historico').select('anio,mes,concepto,importe').ilike('concepto','%colegio%'))]);
    BK=[...mv.map(r=>({fecha:r.fecha,imp:Math.abs(+r.importe),c:CATS.find(c=>c.id===r.categoria_id)?.nombre||''})),...rh.map(r=>({fecha:`${r.anio}-${String(r.mes).padStart(2,'0')}-15`,imp:Math.abs(+r.importe),c:r.concepto}))];
    const misCs=new Set(ES.map(e=>e.curso_escolar));
    const porCs={};BK.forEach(b=>{const k=csOf(b.fecha);if(!misCs.has(k))return;(porCs[k]=porCs[k]||{t:0,n:0,c:new Set()});porCs[k].t+=b.imp;porCs[k].n++;porCs[k].c.add(b.c)});
    const otros=P.filter(x=>x.id!==p.id&&x.rol==='hijo'&&x.fecha_nacimiento).map(x=>x.nombre);
    const gCs={};CG.forEach(g=>{const k=g.curso_escolar||(g.fecha?csOf(g.fecha):'?');(gCs[k]=gCs[k]||[]).push(g)});
    const chip=(b,t)=>b?`<span class="chipc">${t}</span>`:'';
    body=`<div class="card"><div class="tools"><h3>🎒 Escolarización</h3><button class="btn pri sm" id="bEs">+ Curso</button></div>
      ${ES.map(e=>{const pc=porCs[e.curso_escolar];const gs=gCs[e.curso_escolar]||[];const tg=gs.reduce((a,g)=>a+(+g.importe||0),0);
        return `<div class="lz vg" data-es="${e.id}" style="--c:${e.tipo_centro==='Colegio'?'#2bb673':'#f0a030'};margin-top:10px"><div class="lz1"><div><b>${esc(e.curso_escolar)}</b> · ${esc(e.curso||'')}</div><div class="amt">${tg?eur(tg):''}</div></div>
         <div class="lz2"><b>${esc(e.centro||'—')}</b>${e.grupo?' · '+esc(e.grupo):''}${e.tutor?' · tutor/a: '+esc(e.tutor):''}</div>
         <div class="lz2 muted">${chip(e.comedor,'🍽️ comedor')}${chip(e.primeros_cole,'🌅 desayunos / primeros del cole')}${chip(e.ampliacion,'⏰ ampliación')}${tg?` ${gs.length} ${gs.length===1?"recibo":"recibos"} de ${esc(p.nombre)}`:''}</div>
         ${e.notas?`<div class="lz2 muted">📝 ${esc(e.notas)}</div>`:''}</div>`}).join('')||'<p class="muted">Todavía no hay cursos apuntados.</p>'}
      <p class="muted" style="margin-top:8px">Los recibos del banco del cole están repartidos por niño (los que pagáis juntos, a medias). Toca un curso para editarlo.</p></div>
     <div class="card"><div class="tools"><h3>💶 Gastos del colegio con detalle</h3><button class="btn pri sm" id="bCg">+ Gasto</button></div>
      ${CG.length?crudTableX(CG,[{label:'Fecha',f:r=>fdate(r.fecha)},{label:'Curso',f:r=>esc(r.curso_escolar||'')},{label:'Concepto',f:r=>esc(r.concepto)+(r.notas?` <span class="muted">· ${esc(r.notas)}</span>`:'')},{label:'Importe',n:1,f:r=>eur(r.importe)}],r=>formEdit('Editar gasto','colegio_gastos',FG2,r,reload)):'<p class="muted">Aquí puedes apuntar el comedor, primeros del cole, matrícula, libros, material, excursiones… de '+esc(p.nombre)+'.</p>'}</div>
     <div class="card"><h3>📊 Por curso escolar</h3><table class="dt"><tbody>${Object.keys(gCs).sort().reverse().map(k=>{const L=gCs[k];const sm=c=>L.filter(g=>c.test(g.concepto)).reduce((a,g)=>a+(+g.importe||0),0);const tt=L.reduce((a,g)=>a+(+g.importe||0),0);return `<tr><td>${k}</td><td class="muted">🍽️ ${eur(sm(/comedor/i))} · 🌅 ${eur(sm(/primeros|acogida|desayun/i))}</td><td class="n"><b>${eur(tt)}</b></td></tr>`}).join('')||'<tr><td class="muted">Sin gastos</td></tr>'}</tbody></table></div>`;
  }
  if(sec==='hit'){
    const H=new Map(hi.map(h=>[h.hito,h]));
    body=Object.entries(HITOS).map(([c,L])=>`<div class="card"><h3>${c==='Desarrollo'?'🧸':c==='Alimentación'?'🥕':'🦷'} ${c}</h3>${[...L,...hi.filter(h=>h.categoria===c&&!L.includes(h.hito)).map(h=>h.hito)].map(t=>{const h=H.get(t);
      return `<div class="vi ${h&&h.fecha?'ok':'fut'}" data-hk="${esc(c)}|${esc(t)}"><span class="vic">${h&&h.fecha?'✓':'·'}</span><span style="flex:1">${esc(t)}</span><span class="muted" style="text-align:right">${h&&h.fecha?fdate(h.fecha)+(nac?'<br>'+edadTxt(nac,h.fecha):''):''}</span></div>`}).join('')}
      <button class="btn sm" data-hn="${esc(c)}" style="margin-top:8px">+ Otro</button></div>`).join('');
  }
  const cab=sec==='cre'?`<div class="card phd" style="--c:${col}"><div class="phr"><span class="pav big">${emo}</span><div style="flex:1"><h2>${esc(p.nombre)}</h2>
      <div>${nac?`${edadTxt(nac)} · nació el ${fdate(nac)}`:p.fecha_prevista?`En camino 💛 · llegada prevista el ${fdate(p.fecha_prevista)} (faltan ${Math.max(0,Math.round((new Date(p.fecha_prevista)-new Date(T))/864e5))} días)`:'Añade la fecha de nacimiento'}</div></div></div>
      <div class="pdt">${[['🩸 Grupo',p.grupo_sanguineo],['💳 Tarjeta',p.tarjeta_sanitaria],['🏥 Centro',p.centro_salud],[nino?'👩‍⚕️ Pediatra':'👩‍⚕️ Médico',p.medico],['⚖️ Peso',lp?n2(lp.peso_g/1000,2).replace(/,?0+$/,'')+' kg · '+fdate(lp.fecha):null],['📏 Altura',lt?n2(lt.altura_cm,1).replace(/,0$/,'')+' cm · '+fdate(lt.fecha):null]].map(([k,v])=>`<span><small>${k}</small>${v?esc(v):'<i>sin anotar</i>'}</span>`).join('')}</div>${dosisH}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="bEdP">✏️ Editar datos</button><button class="btn sm" id="bFi">🖨️ Ficha para el médico</button></div></div>`:`<div class="card phd phc" style="--c:${col}"><div class="phr"><span class="pav">${emo}</span><div style="flex:1"><h2>${esc(p.nombre)}</h2>
      <div>${nac?edadTxt(nac):p.fecha_prevista?'En camino 💛 · '+fdate(p.fecha_prevista):''}${lp?` · ${n2(lp.peso_g/1000,2).replace(/,?0+$/,'')} kg`:''}${p.grupo_sanguineo?' · 🩸 '+esc(p.grupo_sanguineo):''}</div>
      ${p.alergias&&!/^ningun|^no\b/i.test(p.alergias)?`<div class="phc-al">⚠️ Alergias: ${esc(p.alergias)}</div>`:''}</div></div></div>`;
  $('#view').innerHTML=`<div class="pchips">${P.map(x=>{const [e,c]=pe(x);return `<button class="pch ${x.id===p.id?'on':''}" data-fp="${x.id}" style="--c:${c}"><span class="pav">${e}</span>${esc(x.nombre)}</button>`}).join('')}</div>
    <div class="tabs stabs">${SECS.map(([k,i,t])=>`<button class="btn sm ${k===sec?'on':''}" data-fs="${k}">${i} ${t}</button>`).join('')}</div>
    ${cab}${body}`;
  document.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>{st.fp=+b.dataset.fp;save();familia()});
  document.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{st.fsec=b.dataset.fs;save();familia()});
  const bE=$('#bEdP');if(bE)bE.onclick=()=>openForm({title:'Datos de '+p.nombre,fields:FP,values:p,onSave:async o=>{await q(sb.from('hijos').update(o).eq('id',p.id));Object.assign(p,o);familia()}});
  const bD=$('#bDos');if(bD)bD.onclick=()=>openForm({title:'Dosis de la pediatra · '+p.nombre,
    fields:[{k:'dosis_paracetamol',label:'Paracetamol 100 mg/ml: ml por toma (ej. 2,2 ml)'},{k:'dosis_ibuprofeno',label:'Ibuprofeno 40 mg/ml: ml por toma (ej. 2,5 ml)'},{k:'dosis_peso_kg',label:'Peso con el que la indicó (kg)',type:'number'}],
    values:{dosis_paracetamol:p.dosis_paracetamol,dosis_ibuprofeno:p.dosis_ibuprofeno,dosis_peso_kg:p.dosis_peso_kg??(lp?lp.peso_g/1000:null)},
    onSave:async o=>{o.dosis_paracetamol=o.dosis_paracetamol||null;o.dosis_ibuprofeno=o.dosis_ibuprofeno||null;await q(sb.from('hijos').update(o).eq('id',p.id));Object.assign(p,o);familia()}});
  const bF=$('#bFi');if(bF)bF.onclick=()=>ficha(p,{me,vi,md,va,medAct,nino,pc});
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  on('#bMe',()=>formAdd('Nueva medida de '+p.nombre,'hijos_medidas',FM,{fecha:T},reload,preM));
  on('#bVi',()=>formAdd('Nueva visita de '+p.nombre,'hijos_medico',FV,{fecha:T,tipo:nino?'Pediatra':'Médico de familia'},reload,pid));
  on('#bMd',()=>formAdd('Nueva medicación de '+p.nombre,'salud_medicacion',FMd,{fecha_inicio:T},reload,pid));
  on('#bVa',()=>formAdd('Otra vacuna de '+p.nombre,'salud_vacunas',FVa,{fecha:T},reload,pid));
  document.querySelectorAll('[data-vi]').forEach(e=>e.onclick=ev=>{if(ev.target.closest('[data-inf],[data-sub]'))return;formEdit('Editar visita','hijos_medico',FV,vi[+e.dataset.vi],reload)});
  document.querySelectorAll('[data-vt]').forEach(b=>b.onclick=()=>{st.vtipo=b.dataset.vt;save();familia()});
  document.querySelectorAll('[data-inf]').forEach(b=>b.onclick=async()=>{const [id,k]=b.dataset.inf.split('|');const v=vi.find(x=>x.id==id);const f=v.informes[+k];
    const w=window.open('','_blank');const {data,error}=await sb.storage.from('informes').createSignedUrl(f.path,600);if(error){w&&w.close();return alert('No se pudo abrir: '+error.message)}if(w)w.location=data.signedUrl;else location.href=data.signedUrl});
  const fIn=$('#infFile');let subV=null;
  document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{subV=vi.find(x=>x.id==b.dataset.sub);fIn.value='';fIn.click()});
  if(fIn)fIn.onchange=async()=>{const f=fIn.files[0];if(!f||!subV)return;if(f.size>20*1048576)return alert('El archivo pasa de 20 MB.');
    const safe=f.name.normalize('NFD').replace(/[^\w.\-]+/g,'_').slice(-80);const path=`${p.id}/${subV.id}/${Date.now()}_${safe}`;
    $('#view').insertAdjacentHTML('afterbegin','<p class="muted" id="infUp">Subiendo informe…</p>');
    const {error}=await sb.storage.from('informes').upload(path,f,{contentType:f.type||'application/octet-stream'});
    if(error){$('#infUp')?.remove();return alert('No se pudo subir: '+error.message)}
    const inf=[...(Array.isArray(subV.informes)?subV.informes:[]),{path,nombre:f.name.replace(/\.[^.]+$/,'').slice(0,40),fecha:hoy()}];
    await q(sb.from('hijos_medico').update({informes:inf}).eq('id',subV.id));familia()};
  document.querySelectorAll('[data-md]').forEach(e=>e.onclick=()=>formEdit('Editar medicación','salud_medicacion',FMd,md.find(m=>m.id==e.dataset.md),reload));
  document.querySelectorAll('[data-vk]').forEach(e=>e.onclick=()=>{const k=e.dataset.vk;const h=va.find(v=>v.calendario===k);
    if(h)formEdit('Editar vacuna','salud_vacunas',FVa,h,reload);else{const s=slots.find(s=>s.key===k);formAdd('Vacuna de '+p.nombre,'salud_vacunas',FVa,{vacuna:s.v,calendario:k,fecha:nac?new Date(new Date(nac).getTime()+s.m*30.4375*864e5).toISOString().slice(0,10):T},reload,pid)}});
  document.querySelectorAll('[data-hk]').forEach(e=>e.onclick=()=>{const [c,t]=e.dataset.hk.split('|');const h=hi.find(x=>x.hito===t);
    if(h)formEdit('Editar hito','salud_hitos',FH,h,reload);else formAdd(t,'salud_hitos',FH,{hito:t,fecha:T},reload,o=>({...o,hijo_id:p.id,categoria:c}))});
  document.querySelectorAll('[data-hn]').forEach(e=>e.onclick=()=>formAdd('Nuevo hito','salud_hitos',FH,{fecha:T},reload,o=>({...o,hijo_id:p.id,categoria:e.dataset.hn})));
  document.querySelectorAll('[data-fi]').forEach(b=>b.onclick=()=>{st.find=b.dataset.fi;save();familia()});
  on('#bEs',()=>formAdd('Nuevo curso de '+p.nombre,'escolarizacion',FE,{curso_escolar:csOf(T)},reload,pid));
  on('#bCg',()=>formAdd('Gasto del colegio de '+p.nombre,'colegio_gastos',FG2,{fecha:T,curso_escolar:csOf(T),concepto:'Comedor'},reload,pid));
  document.querySelectorAll('[data-es]').forEach(e=>e.onclick=()=>formEdit('Editar curso','escolarizacion',FE,ES.find(x=>x.id==e.dataset.es),reload));
  if(sec==='cre'&&nino&&nac)curva($('#figC'),st.find||'peso',p,me,col);
}
const pB=p=>p==null?'':`<span class="pp ${pCls(p)}">${pTxt(p)}</span>`;
function crudTableX(rows,cols,onRow){const id='x'+Math.random().toString(36).slice(2,7);
  setTimeout(()=>{const t=document.getElementById(id);if(t)t.onclick=e=>{const tr=e.target.closest('tr[data-i]');if(tr)onRow(rows[+tr.dataset.i])}},0);
  return `<div class="scroll"><table id="${id}"><thead><tr>${cols.map(c=>`<th class="${c.n?'n':''}">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr data-i="${i}" style="cursor:pointer">${cols.map(c=>`<td class="${c.n?'n':''}">${c.f?c.f(r):esc(r[c.k])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}" class="muted">Nada apuntado todavía.</td></tr>`}</tbody></table></div>`}
function curva(el,ind,p,me,col){
  const nac=p.fecha_nacimiento,sx=p.sexo||'H';
  const val=r=>ind==='peso'?(r.peso_g?r.peso_g/1000:null):ind==='talla'?(r.altura_cm?+r.altura_cm:null):ind==='pc'?(r.perimetro_cefalico_cm?+r.perimetro_cefalico_cm:null):(r.peso_g&&r.altura_cm?r.peso_g/1000/Math.pow(r.altura_cm/100,2):null);
  const pts=me.map(r=>({m:meses(nac,r.fecha),v:val(r)})).filter(x=>x.v&&x.m>=0&&x.m<=60).sort((a,b)=>a.m-b.m);
  const xmax=Math.min(60,Math.max(12,Math.ceil(Math.max(meses(nac,hoy()),...pts.map(x=>x.m))/6)*6+6));
  const Z=[-1.881,-1.036,0,1.036,1.881];
  const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const l=34,r=30,t=8,b=24;
    const curves=Z.map(z=>{const a=[];for(let m=0;m<=xmax;m+=.5){const s=lmsAt(ind,sx,m);if(s)a.push([m,xOf(z,s)])}return a});
    const ys=[...curves.flat().map(x=>x[1]),...pts.map(x=>x.v)];const y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));
    const X=m=>l+(m/xmax)*(W-l-r),Y=v=>t+(1-(v-y0)/(y1-y0||1))*(H-t-b);
    const path=a=>a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
    const band=(a,c)=>path(a)+c.slice().reverse().map(p=>'L'+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')+'Z';
    const step=xmax<=24?3:6;const ty=Math.max(1,Math.round((y1-y0)/6));
    let g='';for(let v=y0;v<=y1;v+=ty)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".08"/><text x="${l-4}" y="${Y(v)+4}" font-size="10" text-anchor="end" fill="currentColor" opacity=".6">${v}</text>`;
    for(let m=0;m<=xmax;m+=step)g+=`<text x="${X(m)}" y="${H-6}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".6">${m<24?m+'m':(m/12)+'a'}</text>`;
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${g}<path d="${band(curves[0],curves[4])}" fill="${col}" opacity=".12"/><path d="${band(curves[1],curves[3])}" fill="${col}" opacity=".18"/>
      <path d="${path(curves[2])}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="4 3" opacity=".8"/>
      ${[[0,'P3'],[2,'P50'],[4,'P97']].map(([i,s])=>{const q2=curves[i][curves[i].length-1];return `<text x="${X(q2[0])+3}" y="${Y(q2[1])+3}" font-size="10" fill="currentColor" opacity=".6">${s}</text>`}).join('')}
      ${pts.length>1?`<path d="${path(pts.map(x=>[x.m,x.v]))}" fill="none" stroke="${col}" stroke-width="2.5"/>`:''}
      ${pts.map(x=>`<circle cx="${X(x.m)}" cy="${Y(x.v)}" r="4.5" fill="${col}" stroke="#fff" stroke-width="1.5"><title>${edadTxt(nac,new Date(new Date(nac).getTime()+x.m*30.4375*864e5).toISOString().slice(0,10))}: ${n2(x.v,2)} · ${pTxt(pctl(ind,sx,x.m,x.v)).replace('&lt;','<').replace('&gt;','>')}</title></circle>`).join('')}</svg>`};
  new ResizeObserver(draw).observe(el);draw();
}
function ficha(p,{me,vi,md,va,medAct,nino,pc}){
  const nac=p.fecha_nacimiento;const ult=me.slice(0,3);
  const f=$('#dlgForm');
  f.innerHTML=`<div class="ficha"><h2>${esc(p.nombre)} — ficha de salud</h2><p class="muted">Actualizada el ${fdate(hoy())}</p>
    <table><tbody>${[['Fecha de nacimiento',nac?fdate(nac)+' ('+edadTxt(nac)+')':''],['Grupo sanguíneo',p.grupo_sanguineo],['Tarjeta sanitaria',p.tarjeta_sanitaria],['Centro de salud',p.centro_salud],[nino?'Pediatra':'Médico',p.medico],
      ['Alergias',p.alergias],['Problemas de salud',p.enfermedades],['Antecedentes',p.antecedentes],['Medicación actual',medAct.map(m=>m.nombre+(m.dosis?' ('+m.dosis+')':'')).join('; ')]].map(([k,v])=>`<tr><th>${k}</th><td>${esc(v||'—')}</td></tr>`).join('')}</tbody></table>
    ${ult.length?`<h3>Últimas medidas</h3><table><tbody>${ult.map(r=>`<tr><td>${fdate(r.fecha)}</td><td>${r.peso_g?n2(r.peso_g/1000,2)+' kg '+pTxt(pc(r,'peso')):''}</td><td>${r.altura_cm?n2(r.altura_cm,1)+' cm '+pTxt(pc(r,'talla')):''}</td><td>${r.perimetro_cefalico_cm?'PC '+n2(r.perimetro_cefalico_cm,1)+' '+pTxt(pc(r,'pc')):''}</td></tr>`).join('')}</tbody></table>`:''}
    ${vi.length?`<h3>Últimas consultas</h3><table><tbody>${vi.slice(0,6).map(v=>`<tr><td>${fdate(v.fecha)}</td><td>${esc(v.tipo||'')}</td><td>${esc(v.motivo||'')}${v.diagnostico?' — '+esc(v.diagnostico):''}${v.tratamiento?' · '+esc(v.tratamiento):''}</td></tr>`).join('')}</tbody></table>`:''}
    ${va.length?`<h3>Vacunas apuntadas</h3><p>${va.map(v=>`${fdate(v.fecha)} ${esc(v.vacuna)}`).join(' · ')}</p>`:''}
    ${md.length>medAct.length?`<h3>Medicación anterior</h3><p>${md.filter(m=>!medAct.includes(m)).map(m=>`${esc(m.nombre)}${m.fecha_inicio?' ('+fdate(m.fecha_inicio)+')':''}`).join(' · ')}</p>`:''}</div>
    <div class="noprint" style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" class="btn" id="fCancel">Cerrar</button><button type="button" class="btn pri" id="fPr">🖨️ Imprimir / PDF</button></div>`;
  const d=$('#dlg');d.showModal();$('#fCancel').onclick=()=>d.close();$('#fPr').onclick=()=>{document.body.classList.add('printing');window.print();setTimeout(()=>document.body.classList.remove('printing'),500)};
}

/* ---------- arranque ---------- */
async function boot(){
  [CATS,CTAS,VEH,HIJOS]=await Promise.all([q(sb.from('categorias').select('*').order('orden')),q(sb.from('cuentas').select('*').order('id')),q(sb.from('vehiculos').select('*').order('activo',{ascending:false}).order('id')),q(sb.from('hijos').select('*').order('id'))]);
  if(!CATS.length){$('#view').innerHTML='<div class="card"><h3>Sin acceso a los datos</h3><p class="muted">Tu correo no está en la lista de miembros, o aún no se han cargado los datos.</p></div>';return}
  route();
}
async function check(){const {data}=await sb.auth.getSession();const ok=!!data.session;$('#login').hidden=ok;$('#app').hidden=!ok;if(ok)boot()}
$('#fLogin').onsubmit=async e=>{e.preventDefault();$('#lErr').textContent='';const {error}=await sb.auth.signInWithPassword({email:$('#lEmail').value.trim(),password:$('#lPass').value});if(error)$('#lErr').textContent='No se pudo entrar: '+error.message;else check()};
$('#bOut').onclick=async()=>{await sb.auth.signOut();check()};
check();
}

/* ---------- instalar como app (manifest dinámico) ---------- */
(function(){try{const SVG="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#16345a\"/><stop offset=\"1\" stop-color=\"#0b1726\"/></linearGradient><linearGradient id=\"co\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffa24d\"/><stop offset=\"1\" stop-color=\"#ff7a1a\"/></linearGradient></defs><rect width=\"512\" height=\"512\" fill=\"url(#bg)\"/><!-- casa --><path d=\"M96 238 L256 104 L416 238\" fill=\"none\" stroke=\"#4fb3e8\" stroke-width=\"26\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M128 222 V392 a20 20 0 0 0 20 20 H364 a20 20 0 0 0 20 -20 V222\" fill=\"#4fb3e8\" fill-opacity=\".14\" stroke=\"#4fb3e8\" stroke-width=\"18\" stroke-linejoin=\"round\"/><!-- familia: papá, mamá, Alan, Logan --><g fill=\"#ffffff\"><circle cx=\"186\" cy=\"262\" r=\"24\"/><path d=\"M152 412 v-82 a34 34 0 0 1 68 0 v82z\"/><circle cx=\"326\" cy=\"262\" r=\"24\" fill=\"#ff9cbf\"/><path d=\"M292 412 l12 -82 a22 34 0 0 1 44 0 l12 82z\" fill=\"#ff9cbf\"/><circle cx=\"240\" cy=\"320\" r=\"17\" fill=\"#7fd0ff\"/><path d=\"M218 412 v-46 a22 22 0 0 1 44 0 v46z\" fill=\"#7fd0ff\"/><circle cx=\"276\" cy=\"340\" r=\"14\" fill=\"#7be0a6\"/><path d=\"M258 412 v-34 a18 18 0 0 1 36 0 v34z\" fill=\"#7be0a6\"/></g><!-- corazón: el que viene en camino --><path d=\"M256 196 c-14 -22 -46 -12 -40 12 c4 16 40 36 40 36 s36 -20 40 -36 c6 -24 -26 -34 -40 -12z\" fill=\"#ffc83d\"/><!-- moneda de euro --><circle cx=\"392\" cy=\"128\" r=\"62\" fill=\"url(#co)\" stroke=\"#0b1726\" stroke-width=\"10\"/><path d=\"M414 100 a34 34 0 1 0 0 56\" fill=\"none\" stroke=\"#fff\" stroke-width=\"12\" stroke-linecap=\"round\"/><path d=\"M352 120 h46 M352 138 h40\" stroke=\"#fff\" stroke-width=\"10\" stroke-linecap=\"round\"/></svg>",PNG="iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAMAAAAKE/YAAAABIFBMVEX///////6a1/l736r7x0xxy8dxs9xPs+hPs+f/nL//oE//lDv/himAm7RaXmUcP18ZOloZOVgYOFcZN1QXNlIXNE8WM1cVMlYVMVQVMFMUMFMUL1IUL1EUL1AULlAULk8ULU4TLU4TLU0TLE0TLEwTLEsTK0sTK0oTK0kSK0oVKEISKkkSKkgSKkcSKUcSKUYSKUUSKEQRKUYRKEURKEQRKEMRJ0MRJ0IRJkERJkARJT8QJkEQJT8PJUAQJT4QJD4QJD0PJD4QJDwQIzwPIzwQIjoPIjoPIjkPITkPITgPITcPIDYOITgOIDYOIDUOHzUOHzQNHzUOHzMOHjMOHjINHjMNHTENHTAMHTENHC8NHC4NGy0MGy0MGiwMGSkLFyYyyc/mAAAQUklEQVR42tWci1vbNhfGlcBoErCU6zp6o6XQFgp0bB20g6/QkUFpSaGDhHEL//9/8R1Jtqyb7WMIH5+Ptz1P0tu7X1+9PpZkkZ+tehhdUL9EF9Sj6Jp+NP0YriePnkw/gXrGr6czT2eezcy84NfzF89n4XoJ19zs3PP5ufm5hblX8wv8er3w+i2/3rx9swTXytLy0sryyvJvy++Wf38XXqvvf32/+n51jV9/rK2ur62vfVj/sL7Brw8bHzY/bH4kP3tUP5SaH4Z6ZT36ZRr0PnrE/wXVj5885pqfPH329BnUjKgXM89B84sXoHr25ezLOVANmud5vVp49Ro0vwbFCwugeonX8tIyaF5ZebfyTtTvv66ugur3oPr92vs1UaAaNH8QtfHh48fNj5skgfPPDzXKHs7TCZxnIs5znLPQrHMWpAVlrnmFX0D53cpvEWdBOZ2zSzpibHOelpwF68ePHkvKXLXB+YXkLGouLIF5/rXgDNebt8B5Kea8onP+3eW87nD+0ySN9vM0zs9zqX5ekX5e4X7+LeLs+HnD4WyTTuJ8Iz/PST+/gn9ez0s/Lwg/L93Gz5s66Ycj9PNLr5/f5vHzapKfuT/I3fh5NtHPb5M4Cz+vZvr5T2BNipTPm6FuUqR83hScFeli5LPkvKVIFyKfJefNLVKkfBacNyPSBclnyfnTFilSPnM/w/WJFCmfJectjXQB8pn7GVQD6QLl8yaohtomRcpnznn70zZEXoHy+ZPgvB2SLkg+cz9vbwHp/4t83vi02zv+cdDdSs/nEHRE+h7zeb3bH16ruvzxOd3P21vdbXLP+bwxuLZr2EvzM9QOudd83uhf+2rYS/ZzdzsifU/53A1FUjo5OVmrwX/oovzm6rMvnyVnQfre8lliXqSgN65JKhw+PEjwc0T6fvJ540pInqrZFcrue/0MpHe65L7y+T9CGa35alKY5NLj5x1O+i9yT/m8zjVfTNX8NUm56n/tfOZ+3unu7JB7yudLbo3JWuIlVP/w+Ln7VxcG4l3lM2Mp+czH4Pmkqlq1VCKkVCpVa9FXQvWumc/AmVeX3FE+s8qDBxWWlM/bPB90yUSVks1VD7tGPkvOQPpu8pk+EEUT+g0eHFORZl0yVKkafs9H4w+Tc5dz5qTvIJ9nKg/Cqsz4+o1dnhtKM7ErUg1jdfh52+G8q0iPMp+bSjOobrr98xpPDkszuLk2Lpwdi+YG6ev5LDmHpEebz0zTzI3t9M9dDXRNSq5p9lYfJi8AtZ7PknNEepT5bGoWqq3+uR87umagFd+MK80C9Z7lZ66ajDqfqaUZVFPreRDccaKbQ9ds1BSIHlh+jkiPMJ9nHclC9ht9fmMjdocAXZpMLPDHlZbPknR3l4w0n9tezaB6WpvfOIjcMS7CrlRVVbNFc384nDnpEeYzS9DMjR0/d/fC7Cg5WUfGPaJ3DT93d6HICPPZig0rRNT8Rj+8G3pEVz2iv9icd/8mo8tncwhWZmbMzzSa3zgLx+G4o7pU84zEXpzP3M8x6RHk83xg+IFC/7xEja+CZTm/ccn7OxXSKcNQij60OQPpEeVz2zKDvA9ahnkq5pFyiu7H+RzWHhlNPrt3QdlvWN/XOet/effPqyZuh+Oq859yi9vD5Lz395ddMpJ8Zl7OvOrWjwBpcUOEqjqOdjTzgXhg+nl3bw9IjyCfLc0dvX9+aqleX/sRinbGYdUretf085ddIH37fF6wxtuC2T8vWyP0j4N8pLV8Fpy/7H0ht87naSvZ3P7ZysJf+W1celrexpM9DV3KleXnL3v7e+S2+Vx37OzOP1v2gY7iPFRV9dtCG4cDy89Aep/cMp/tIeiffzZ/Fgv9ASVvi7pqmG6yxqHp531O+nb5bGn+JWk9paP/vErkD24RaefIGvyBUX2Y4g8Bej4D5T3QzEnfIp/NIViZT15PMYZjK0YdDkc+eVCrRY9bGuhj08/c0Qec9I3z2Uozmr4+qA3HipjEM1j7oo/PIezafv6yv79Pbp7PTXsIZqwPalZimkGmavYUQvj9oriH234+4KJvnM/OXTBzfTD+FZWhZpApfeYDZj00cwzNfOZ+3hekb5jPluYmZn0w7qqEIi0zxCQTPMOYyXG9b+Yz9/PBfg9E3yyf7eYZtz74pqIb5GQqpcQEpMfPUF/JjfL5uflcRfHrg1Q1KNdRs+crwXng83MvIp03n1v2HSXHendkq8rXa93XZolJ9Ssnn0UdCNK589kegvn2byjVb6715NPrgv/I2YGTzweCc0/YI2c+W5obefdvRMOxwuTSli35RHx9kuBnqB7Jnc/2ELTmn1sUKvYz/9Sy9hWo4ShVX1/EuuliuHr7PcnPva9AOmc+z1rd8ZLJmY7LooLzovpornfHw7HlXfy8vjzw5vP+VyDdk6Rz5LPz/Gr6ORI5Pl5rra611CdQba53K4tV2j7JO/58lpwF6Rz57DSi5vpgrBlqcVH/RK31bu3uSA3cl/2D7k6Cnznnb3CRPPnsuXMb+ayrhBku45O9r0CPzUqFdv4dDPr9o+/O86DtZ66a5Mhnp3m2cqM1nlKL9v6NNxaBrju/YedzqLlH0Pk8bz2/zjvrgzRNdMvZv7FhjWl3fsPO55g0Mp/t51fP+mCqaOrZv2H91a3ueJ4H9Xz+Jq4ekMblc929Czr9c6o9Or79G/aESbafvx5+O/xGcPns3Lm964Npov37NxrW77uTms+Sc+87QeWzPQQT9iOl+IMm7Eeat1Wn5TNXHZHOzGf7+TVpf10nJTwS9iNtr1vDMS2fJefvhyQ7n53n1+T9dTR5GPr3I/H1QbOZCT4m5/NheJHMfLaHYOp+UZqo2be/LlwftMw3m5jPvd434KxIJ+dz3CWEnZmoOr985VVNG01+qWrJK6w2M/4AmMVOymfJ+QgGYno+az2CLjpJs1e1rbmp9MqyRMPfZkI+9wTnwyOSns9M+2uLRdeTNXtUM1ezztkhzf8Qfz4LzodH30hqPutu00mnaK7XWc3olBjXm8K53XJFV9refJacBemUfNazTomup2uuN3TYtNloGqRbNmcf6Qc00c+g+Yik9s/6/zxTpA3NjLJk1TXWdLwBv8DgrEgbf63efJacQXTq/IY2Z9hgGmnl37KYyi9TXbG4qDYCNc0skKvgNOasSDe0+eDAm8/cz0dcdOr8M4uXAJci0bFmFkRzcKXAUM2LUcqkXk0zVWv3QSNWHYneW48noLz5LDkL0mnrg5Xo+XVpJSatMGtznQHTOQvdtpsVZlmsbZFuQb8RDqIg2c/HcJGM/XVUNnWwV02RjiowJmipwbmhqfZwlg4JNUeim/xOKIxNE/JZcj46Jln7n58zJvc/26KpNa3MMjg361WzmENa9Bsd9mdSPnPFfUEau//ZFh1Y8/eBy9nMZ2qJDiTnmHRi/2xy/ueYoPc/26LLtmgvZy2fA1u0TTq134j83D/q/0PQ+58t0cxeJS6n+hlU26KrLcE5Jp3YP5ucj4E0dv+zTdoRneZnH+lqOA5j0kn9s+7n/j9AGr3/OdMeaX7mDYcjut22SCf1zyZnSRq3/zlzICZzlv0G9Xm6bZLO9jNcxwT9fkpm5KX5WbTNlmhqkW4l9s8G55PjPkG/n5J+cyE01c+ir7NuLiFnTXRWPkvOnDT2/RRHtJEf5RQ/q5YuMIehSzojnwXo/gknjXw/xRFdZ2oslgKWnM9x/9yIVQfMIxrj58Hx4ISg309xRXNfh61plp+jorafddGZ+cz9DKQHBP1+ik80fwYIKGtk+1n1zw1YhGm02i2P6Mx85n4enABp9PspftEZ/YYFOurrzFKks/L5RHAG0uj3U7yi0/s6z/OgT7cSjfFzRBr3/qCfdEa/geAci0b5+WQwAE9j3x/0iG7QAB4SS+WA4vwMV4OK6EggnZHPkjOQRr8/6IoO4qAu07R81mYL0tIjM58lZ0ka9/6gLZqVrX4pIi0Cxe9n5t7D2+2OTjrTz4OTUxiI2PcHLdHUaU2Z4MyCMq/A62fjudZHOtvPUKcE/X63KZq5+8zLdf5MNVGWNcHc3KCedqkTk/6G8fPpAEij3+82RLOyuzeeBCA60lwuUzc3qr7eoxOTzspnyVmQRr7fbYimHs3QnTaZ0lyeaNr5TN3OtOMhne7n08HZKUGfv2GIDnyiATWNRZeZnc/UehgXqqFi0gg/D05Pzwj6/A1NdMPjaOHqZqCJpvZ9MLCftgRnJbqN8vPZKSeNPX9DJ+0HDf7wkI7vg+4jYscgjfIzaBakcedvKNFw504QTajm6bLwNN9Z0/CNQx56UrNOOtvPgjT6/I2YdKOeKFpLj4A/FgZjvGQmN+xnxFCzEo3y8+nZGZDGnr+BIR002YQWHo2xsBruOOTx0TFFo/wsSKPPR4pE874uWbS6IwpvRKJFvDlTCB1LNMrPvAj6fCQUad5v8N6jLkZgEIkeQ4lG+ZnrJujzkRTpRjJpavYbY4ZoZ4bJFo3ysyKNOh8JS1q7o5ikq860mONphJ+laOz5SEjS9WBiojwRiHl+09OOaGaTxvgZ6pygz0eKSacMxFacHrCm0ozTo91mjmhqi8b4+fzsUpDGnY+EIR1ot/EJmPeqC4PIpyuaLRrj57Pz8wuCPh9JE91MFD2h3REnxLMKrMzJFtQVHdiiMX6+FKSx531hSOuaoWMyHl9d0VWHNMLP5xeKNGL/sxLdTCZtaC5PhKRlux9ki8b4GS4YiNjz62LSzQZWNBuLew9Xc7Vlikb5+fzi4pKgz6/LT7psRJ5HNLNJI/x8eQ6k0fv5I9H8mRspOr4jMk/iqfhQpDF+vri8AE9jz6/LT3pMqxbNFo3yM1wgGnt+nUa6kV8084kObNIIP/OLoM+vux1p6gmPKD5i0gg/c9UEfR5jPa+nf8orGuVnQRr/fooifSPRPs1h5oW/cwfl58uLK04a+X6KIj1C0dQgjfIzV03Q54uyuxbdQfn5ipNGny9656Q7KD9fXsWks88XXa3cRrR3HIaZJ0VXDlF+jkgjzxeVoukoRcv4kLutKjg/X15dhaRR54sG4abCUYsO9zpTnJ8lafR5uTTa9c3YyETD7xXt+WY4P1+FpJHnP2vHFZVzi/Zrrk7EWywXcX7mukmO85/ZHYquMKSfJekc5z+rTb7lkreg79dr7KdMeyjRFOtnITrP+c//oYkHLd2uKqyP9bMQne/85/qdqK508H6WpPOd//wZ9vKOVDiEUbufw8+KdN7zn+3z67LeH8SuD2L8fHU1BNE5zue3zxfFvj+IXR/E+JmrJnnO5/edx4h5fxC7Pojx85CTznue+bbn/Lqs9wex64MYP18Nh0OS53z+ZM7p7w+Ozs+CNNgjx/n8Hj+j3h8cpZ+HIek/RuPn/f+Jn4XonH42zhfNer/7LvwsSRconxXpIuXzUJEuUD7HoguUz0p0kfI5Jl2gfNZIFyefY9EFymclukj5HJMuUD4r0UXKZ410cfJZ83Rx8jm2R4HyWSddmHyWdS1IFyafQ83XpEj5HGoG0gXKZyEaihQpnyVnEF2kfBaKOeki5fN1qJoUKZ+jk95IkfI5dAcnXZx8juq/0yZYWelWIt4AAAAASUVORK5CYII=";
 const sv='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SVG),pn='data:image/png;base64,'+PNG;const base=location.href.split('#')[0].replace(/[^/]*$/,'');
 const m={name:'Economía Familia',short_name:'Familia',description:'Cuentas, nóminas, luz, cumpleaños y salud de la familia',lang:'es',start_url:base,scope:base,id:base,display:'standalone',background_color:'#0b1726',theme_color:'#10223a',
  icons:[{src:sv,sizes:'any',type:'image/svg+xml',purpose:'any'},{src:pn,sizes:'180x180',type:'image/png',purpose:'any'}]};
 const add=(rel,href,type)=>{if(document.querySelector('link[rel="'+rel+'"]'))return;const l=document.createElement('link');l.rel=rel;l.href=href;if(type)l.type=type;document.head.appendChild(l)};
 add('manifest',URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'})));
 add('apple-touch-icon',pn);add('icon',sv,'image/svg+xml');
 [['apple-mobile-web-app-capable','yes'],['mobile-web-app-capable','yes'],['apple-mobile-web-app-title','Familia'],['theme-color','#10223a']].forEach(([n,c])=>{if(!document.querySelector('meta[name="'+n+'"]')){const e=document.createElement('meta');e.name=n;e.content=c;document.head.appendChild(e)}});
}catch(e){}})();
