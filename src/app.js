import { GUIA, guiaSVG, guiaRodape } from "./guia.js";
import { supabase } from "./supabase.js";

{
const PLANO=[
 {id:"seg",nome:"Pernas + Metcon Hyrox",c:"Seg",cor:"#d23a2a",b:[
  ["Mobilidade",[["cossaco","Agachamento cossaco","mob","2×8/lado"],["wgs","World's Greatest Stretch","mob","2×6/lado"],["pranchatoque","Prancha com toque no ombro","mob","2×20"]]],
  ["Força",[["agach","Agachamento livre (ou goblet)","carga","4×6–10"],["pranchadin","Prancha dinâmica","mob","4×45 s"],["rdl","RDL / Stiff com halteres","carga","3×10–12"],["pelvuni","Elevação pélvica unilateral","carga","3×12/lado"],["pantpe","Panturrilha em pé (máquina ou degrau)","carga","4×10–15 · pausa 2 s"]]],
  ["Metcon Hyrox",[["metconseg","300 m + 15 thrusters + 12 lunges + 10 burpees","metcon","3–4 rodadas por tempo"]]]]},
 {id:"ter",nome:"Superiores — hipertrofia",c:"Ter",cor:"#2456c4",b:[
  ["Mobilidade",[["mobter","Mobilidade de ombros e torácica","mob","8 min"]]],
  ["Força",[["barra","Barra fixa / puxada alta","carga","4×6–10 · 0 kg = peso corporal"],["supino","Supino reto com halteres","carga","4×8–12"],["desenv","Desenvolvimento com halteres","carga","3×10–12"],["serrote","Remada serrote","carga","3×10–12/lado"]]],
  ["Isolados",[["elevlat","Elevação lateral","carga","3×12–15"],["rosca","Rosca direta","carga","3×10–12"],["triceps","Tríceps na polia","carga","3×10–12"],["flexao","Flexão até perto da falha","reps","1–2 séries"]]]]},
 {id:"qua",nome:"Tiros + core",c:"Qua",cor:"#e0a321",b:[
  ["Aquecimento",[["aquecqua","Educativos + corrida leve","mob","10 min"]]],
  ["Tiros",[["tiros","Tiros de corrida","tiros","6–8 × 400–600 m · 1:30 de recuperação"]]],
  ["Core",[["elevpernas","Elevação de pernas","reps","3×12–15"],["situp","Sit-up com anilha","carga","3×15"],["prancalat","Prancha lateral","mob","3×30 s/lado"]]]]},
 {id:"qui",nome:"Posterior, estabilidade e Z2",c:"Qui",cor:"#2f8f4e",b:[
  ["Mobilidade",[["mobqui","Quadril 90/90 + tornozelos","mob","8 min"]]],
  ["Força",[["terra","Levantamento terra","carga","4×5–8"],["dips","Paralelas / dips","carga","4×8–12 · kg extra"],["bulgaro","Agachamento búlgaro","carga","3×10/perna"],["remadaap","Remada com peito apoiado","carga","3×10–12"]]],
  ["Z2 + core",[["z2qui","Cardio Z2 (remo, transport ou esteira)","cardio","12–15 min"],["pallof","Pallof press no cabo","carga","3×10–12/lado"],["pantsent","Panturrilha sentado","carga","3×15–20"]]]]},
 {id:"sex",nome:"Simulador Hyrox",c:"Sex",cor:"#26282b",b:[
  ["Mobilidade",[["mobsex","Mobilidade dinâmica global","mob","8 min"]]],
  ["Circuito",[["hyroxsex","400 m + 15 flexões + 15 goblet + 20 m farmer + 12 sit-ups + 10 burpees","metcon","4–5 rodadas"],["gobletsex","Goblet squat","carga","15 por rodada"],["farmersex","Farmer's walk (kg por mão)","carga","20 m por rodada"]]]]},
 {id:"dom",nome:"Longão Z2",c:"Dom",cor:"#7d8590",b:[
  ["Corrida",[["longao","Longão","corrida","8–10 km em Z2"]]]]},
 {id:"extra",nome:"Extra: pilates / mobilidade",c:"Extra",cor:"#b4b8bf",b:[
  ["Sessão",[["extra","Pilates, mobilidade ou outra atividade","mob","20–40 min"]]]]}
];
const TMAP=Object.fromEntries(PLANO.map(t=>[t.id,t]));
const EX={};PLANO.forEach(t=>t.b.forEach(([,l])=>l.forEach(([id,n,tp,m])=>EX[id]={id,n,tp,m,t:t.id})));
const CANS=["","Muito leve","Leve","Moderado","Pesado","Exausto"];
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const br=s=>{const d=pd(s);return pad(d.getDate())+"/"+pad(d.getMonth()+1)};
const monday=d=>{const x=new Date(d);const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);x.setHours(0,0,0,0);return x};
const nf=(v,dg=1)=>Number(v).toLocaleString("pt-BR",{maximumFractionDigits:dg});
const toSec=s=>{s=String(s||"").trim();if(!s)return null;const p=s.split(":").map(Number);if(p.some(isNaN))return null;return p.reduce((a,b)=>a*60+b,0)};
const fmtT=sec=>{if(sec==null||!isFinite(sec))return"";sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return(h?h+":"+pad(m):m)+":"+pad(s)};
const num=v=>{if(v===""||v==null)return null;const n=Number(String(v).replace(",","."));return isFinite(n)?n:null};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

let sessions=[];let col=null;let curUser=null;
let cur=null;let selDate=iso(new Date());
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

function newSession(date,treino){return{id:null,date,treino:treino||guessTreino(date),itens:{},duracao:null,cansaco:null,notas:"",inicio:null}}
function guessTreino(date){const w=pd(date).getDay();return["dom","seg","ter","qua","qui","sex","extra"][w]}
function banner(t){const b=$("#banner");b.textContent=t||"";b.style.display=t?"block":"none"}

/* ---------- derived: speed/pace ---------- */
function runCalc(id,it){if(!it)return"";const e=EX[id];const v=num(it.kmh);
 if(v&&v>0){const pace="pace "+fmtT(3600/v)+"/km";if(e.tp==="tiros"&&num(it.dist))return pace+" · "+fmtT(num(it.dist)/1000/v*3600)+" por tiro";if(e.tp==="corrida"&&num(it.km))return pace+" · tempo estimado "+fmtT(num(it.km)/v*3600);return pace}
 if(e.tp==="tiros"){const s=toSec(it.tempo),d=num(it.dist);if(s&&d){const kmh=d/1000/(s/3600);return nf(kmh)+" km/h · pace "+fmtT(s/(d/1000))+"/km"}}
 if(e.tp==="corrida"){const s=toSec(it.tempo),k=num(it.km);if(s&&k)return"pace "+fmtT(s/k)+"/km · "+nf(k/(s/3600))+" km/h"}
 return""}
function lastOf(id,excludeId){const l=sessions.filter(s=>s.id!==excludeId&&s.itens&&s.itens[id]&&(s.itens[id].ok||s.itens[id].kg!=null||s.itens[id].tempo||s.itens[id].kmh)).sort((a,b)=>b.date.localeCompare(a.date))[0];
 if(!l)return"";const it=l.itens[id],e=EX[id];let t="";
 if(e.tp==="carga")t=(it.kg!=null?nf(it.kg)+" kg":"")+(it.reps?" · "+it.reps:"");
 else if(e.tp==="reps")t=it.reps||"";
 else if(e.tp==="metcon")t=(it.tempo||"")+(it.rodadas?" · "+it.rodadas+" rodadas":"")+(it.kmh?" · "+nf(it.kmh)+" km/h":"");
 else if(e.tp==="tiros")t=(it.qtd?it.qtd+"× ":"")+(it.dist?it.dist+" m ":"")+(it.kmh?"a "+nf(it.kmh)+" km/h":it.tempo?"em "+it.tempo:"");
 else if(e.tp==="corrida")t=(it.km?nf(it.km)+" km ":"")+(it.kmh?"a "+nf(it.kmh)+" km/h":it.tempo?"em "+it.tempo:"");
 else if(e.tp==="cardio")t=(it.min?it.min+" min":"")+(it.kmh?" · "+nf(it.kmh)+" km/h":"");
 return t?"última: "+t+" · "+br(l.date):""}

/* ---------- week strip ---------- */
function renderWeek(){const m=monday(new Date());const today=iso(new Date());let h="";let cnt=0;
 for(let i=0;i<7;i++){const d=new Date(m);d.setDate(m.getDate()+i);const s=iso(d);const ss=sessions.filter(x=>x.date===s);if(ss.length)cnt++;
  const cols=ss.map(x=>(TMAP[x.treino]||{}).cor);const bg=cols.length?(cols.length>1?"conic-gradient("+cols.map((c,j)=>c+" "+(j*100/cols.length)+"% "+((j+1)*100/cols.length)+"%").join(",")+")":cols[0]):"";
  h+=`<button class="wd${s===today?" today":""}${s===selDate&&location.hash!=="#painel"&&location.hash!=="#historico"?" sel":""}" data-d="${s}" aria-label="${["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"][i]} ${br(s)}"><b>${["SEG","TER","QUA","QUI","SEX","SÁB","DOM"][i]}</b><span>${pad(d.getDate())}</span><i class="${bg?"on":""}" style="${bg?"background:"+bg:""}"></i></button>`}
 $("#week").innerHTML=h;$("#wkInfo").textContent=cnt+(cnt===1?" dia":" dias")+" nesta semana"}
$("#week").addEventListener("click",e=>{const b=e.target.closest(".wd");if(!b)return;openDate(b.dataset.d);location.hash="registrar"});

function openDate(d){selDate=d;const ex=sessions.filter(s=>s.date===d).sort((a,b)=>(b.atualizadoEm||0)-(a.atualizadoEm||0))[0];
 const dr=store.get("checkin-draft");
 if(dr&&dr.date===d&&(!ex||dr.id===ex.id||!dr.id))cur=dr;else if(ex)cur=JSON.parse(JSON.stringify(ex));else cur=newSession(d);
 renderForm();renderWeek()}

/* ---------- registrar ---------- */
function renderChips(){$("#chips").innerHTML=PLANO.map(t=>`<button class="chip${cur.treino===t.id?" on":""}" role="tab" aria-selected="${cur.treino===t.id}" data-t="${t.id}"><span class="dot" style="background:${t.cor}"></span>${t.c}</button>`).join("")}
$("#chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b||b.dataset.t===cur.treino)return;
 const other=sessions.find(s=>s.date===cur.date&&s.treino===b.dataset.t);
 if(other)cur=JSON.parse(JSON.stringify(other));else{const keep=cur.id&&Object.keys(cur.itens).length?newSession(cur.date,b.dataset.t):Object.assign(cur,{treino:b.dataset.t});cur=keep}
 saveDraft();renderForm()});

const CK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function fieldsFor(e,it){const v=k=>esc(it[k]??"");const inp=(k,ph,lab,cls="",mode="decimal")=>`<label class="f">${lab}<input class="${cls}" data-k="${k}" inputmode="${mode}" placeholder="${ph}" value="${v(k)}"></label>`;
 switch(e.tp){
  case"carga":return inp("kg","kg","Carga")+inp("reps","10,10,9","Reps","w","text");
  case"reps":return inp("reps","15,12,10","Reps","w","text");
  case"metcon":return inp("tempo","mm:ss","Tempo","","text")+inp("rodadas","4","Rodadas","","numeric")+inp("kmh","12","Corrida (km/h)");
  case"tiros":return inp("qtd","6","Tiros","","numeric")+inp("dist","400","Distância (m)","","numeric")+inp("kmh","14","Velocidade (km/h)")+inp("tempo","1:40","Tempo médio (opcional)","w","text");
  case"corrida":return inp("km","8","Km")+inp("kmh","10","Velocidade (km/h)")+inp("tempo","h:mm:ss","Tempo (opcional)","w","text");
  case"cardio":return inp("min","15","Minutos","","numeric")+inp("kmh","—","Km/h (opcional)")+inp("km","—","Km (opcional)");
  default:return""}}
function renderForm(){renderChips();const t=TMAP[cur.treino];$("#fDate").value=cur.date;
 let h=`<div class="plan"><h2>${esc(t.nome)}</h2>`;
 t.b.forEach(([bn,list])=>{h+=`<div class="blk">${esc(bn.toUpperCase())}</div>`;
  list.forEach(([id])=>{const e=EX[id];const it=cur.itens[id]||{};const last=lastOf(id,cur.id);const calc=runCalc(id,it);
   h+=`<div class="ex${it.ok?" done":""}" data-id="${id}"><button class="ck" aria-label="Marcar ${esc(e.n)}" aria-pressed="${!!it.ok}">${CK}</button><div><div class="nm">${esc(e.n)}</div><div class="meta">${esc(e.m)}</div></div>`+
   (e.tp!=="mob"?`<div class="fields">${fieldsFor(e,it)}</div>`:"")+(calc?`<div class="calc">${esc(calc)}</div>`:"")+(last?`<div class="last">${esc(last)}</div>`:"")+`</div>`})});
 const done=Object.entries(cur.itens).filter(([k,x])=>EX[k]&&EX[k].t===cur.treino&&x.ok).length,total=t.b.reduce((a,[,l])=>a+l.length,0);
 h+=`</div><div class="end"><h3>Fim do treino</h3>
 <div class="row"><label class="f">Duração (min)<input id="fDur" inputmode="numeric" value="${esc(cur.duracao??"")}" placeholder="60"></label><span class="msg">${done} de ${total} exercícios feitos</span></div>
 <div class="row"><span class="f">Cansaço</span><div class="scale" id="scale">${[1,2,3,4,5].map(n=>`<button data-n="${n}" class="${cur.cansaco===n?"on":""}" aria-label="${n}: ${CANS[n]}" title="${CANS[n]}">${n}</button>`).join("")}</div><span class="msg" id="cansTxt">${cur.cansaco?CANS[cur.cansaco]:"1 muito leve · 5 exausto"}</span></div>
 <textarea id="fNotas" placeholder="Como foi? Dor, sono, algo que ficou pesado ou leve demais…">${esc(cur.notas||"")}</textarea>
 <div class="save"><button class="btn pri" id="bSave">${cur.id?"Atualizar treino":"Salvar treino"}</button>${cur.id?'<button class="btn" id="bNew">Novo</button>':""}<span class="msg" id="sMsg"></span></div></div>`;
 $("#form").innerHTML=h;updTimer()}

function saveDraft(){store.set("checkin-draft",cur)}
$("#form").addEventListener("click",e=>{
 const ck=e.target.closest(".ck");if(ck){const id=ck.closest(".ex").dataset.id;const it=cur.itens[id]||(cur.itens[id]={});it.ok=!it.ok;const row=ck.closest(".ex");row.classList.toggle("done",it.ok);ck.setAttribute("aria-pressed",it.ok);saveDraft();updCount();return}
 const sc=e.target.closest("#scale button");if(sc){cur.cansaco=Number(sc.dataset.n);document.querySelectorAll("#scale button").forEach(b=>b.classList.toggle("on",b===sc));$("#cansTxt").textContent=CANS[cur.cansaco];saveDraft();return}
 if(e.target.id==="bSave")save();
 if(e.target.id==="bNew"){cur=newSession(cur.date);saveDraft();renderForm()}});
$("#form").addEventListener("input",e=>{const el=e.target;
 if(el.id==="fDur"){cur.duracao=num(el.value);saveDraft();return}
 if(el.id==="fNotas"){cur.notas=el.value;saveDraft();return}
 const k=el.dataset.k;if(!k)return;const row=el.closest(".ex");const id=row.dataset.id;const it=cur.itens[id]||(cur.itens[id]={});
 it[k]=["kg","dist","km","qtd","rodadas","min","kmh"].includes(k)?num(el.value):el.value;
 if(el.value&&!it.ok){it.ok=true;row.classList.add("done");row.querySelector(".ck").setAttribute("aria-pressed",true);updCount()}
 const c=runCalc(id,it);let cd=row.querySelector(".calc");if(c){if(!cd){cd=document.createElement("div");cd.className="calc";row.querySelector(".fields").after(cd)}cd.textContent=c}else if(cd)cd.remove();
 saveDraft()});
function updCount(){const t=TMAP[cur.treino];const done=Object.entries(cur.itens).filter(([k,x])=>EX[k]&&EX[k].t===cur.treino&&x.ok).length,total=t.b.reduce((a,[,l])=>a+l.length,0);const m=document.querySelector(".end .row .msg");if(m)m.textContent=done+" de "+total+" exercícios feitos"}
$("#fDate").addEventListener("change",e=>{if(e.target.value)openDate(e.target.value)});

async function save(){const msg=$("#sMsg");
 const mine=k=>EX[k]&&EX[k].t===cur.treino;const hasAny=Object.entries(cur.itens).some(([k,x])=>mine(k)&&x.ok);if(!hasAny&&!cur.duracao){msg.textContent="Marque pelo menos um exercício.";return}
 if(cur.inicio&&!cur.duracao){cur.duracao=Math.max(1,Math.round((Date.now()-cur.inicio)/60000))}
 const isNew=!cur.id;if(isNew)cur.id=uid();
 const itens={};Object.entries(cur.itens).filter(([k])=>mine(k)).forEach(([k,v])=>{const o={};Object.entries(v).forEach(([a,b])=>{if(b!==null&&b!==""&&b!==undefined)o[a]=b});if(Object.keys(o).length)itens[k]=o});
 const doc={date:cur.date,treino:cur.treino,itens,duracao:cur.duracao??null,cansaco:cur.cansaco??null,notas:cur.notas||"",criadoEm:cur.criadoEm||Date.now(),atualizadoEm:Date.now()};
 if(!col){if(isNew)cur.id=null;msg.textContent="Entre na sua conta para salvar.";return}
 $("#bSave").disabled=true;msg.textContent="Salvando…";
 try{const{error}=await col.upsert({id:cur.id,data:doc.date,treino:doc.treino,itens:doc.itens,duracao:doc.duracao,cansaco:doc.cansaco,notas:doc.notas});if(error)throw error;cur.criadoEm=doc.criadoEm;cur.inicio=null;saveDraft();msg.textContent="Salvo ✓";
  const i=sessions.findIndex(s=>s.id===cur.id);const s=Object.assign({id:cur.id},doc);if(i>=0)sessions[i]=s;else sessions.push(s);
  renderForm();$("#sMsg").textContent="Salvo ✓";renderWeek()}
 catch(err){if(isNew)cur.id=null;$("#bSave").disabled=false;msg.textContent=navigator.onLine===false?"Sem internet. O treino continua aqui; salve quando voltar a conexão.":"Não salvou. Tente de novo."}}

/* ---------- timer ---------- */
function updTimer(){const b=$("#tmBtn"),t=$("#tm");if(!cur)return;if(cur.inicio){const s=(Date.now()-cur.inicio)/1000;t.textContent=[Math.floor(s/3600),Math.floor(s%3600/60),Math.floor(s%60)].map(pad).join(":");b.textContent="Encerrar"}else{t.textContent=cur.duracao?cur.duracao+" min":"00:00:00";b.textContent="Iniciar"}}
$("#tmBtn").addEventListener("click",()=>{if(cur.inicio){cur.duracao=Math.max(1,Math.round((Date.now()-cur.inicio)/60000));cur.inicio=null;const d=$("#fDur");if(d)d.value=cur.duracao}else{cur.inicio=Date.now();cur.duracao=null;const d=$("#fDur");if(d)d.value=""}saveDraft();updTimer()});
const tick=setInterval(()=>{if(cur&&cur.inicio)updTimer()},1000);

/* ---------- histórico ---------- */
$("#hFilter").innerHTML='<option value="">Todos os treinos</option>'+PLANO.map(t=>`<option value="${t.id}">${t.c} · ${esc(t.nome)}</option>`).join("");
function renderHist(){const f=$("#hFilter").value;const l=sessions.filter(s=>!f||s.treino===f).sort((a,b)=>b.date.localeCompare(a.date)||(b.atualizadoEm||0)-(a.atualizadoEm||0));
 if(!l.length){$("#hist").innerHTML='<li class="empty" style="display:block">Nenhum treino registrado ainda. Registre o primeiro na aba Registrar.</li>';return}
 $("#hist").innerHTML=l.map(s=>{const t=TMAP[s.treino]||{nome:s.treino,cor:"#999"};const n=Object.values(s.itens||{}).filter(x=>x.ok).length;const d=pd(s.date);
  const bits=[["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][d.getDay()]+" "+br(s.date)+"/"+d.getFullYear(),n+" exercícios"];if(s.duracao)bits.push(s.duracao+" min");if(s.cansaco)bits.push("cansaço "+s.cansaco+" ("+CANS[s.cansaco].toLowerCase()+")");
  return`<li><span class="tag" style="background:${t.cor}"></span><div><div class="t">${esc(t.nome)}</div><div class="d">${esc(bits.join(" · "))}</div>${s.notas?`<div class="d">“${esc(s.notas)}”</div>`:""}</div><div class="acts"><button class="btn sm" data-ed="${esc(s.id)}">Editar</button><button class="btn sm" data-del="${esc(s.id)}" aria-label="Excluir">✕</button></div></li>`}).join("")}
$("#hFilter").addEventListener("change",renderHist);
let pendingDel=null;
$("#hist").addEventListener("click",e=>{const ed=e.target.closest("[data-ed]"),dl=e.target.closest("[data-del]");
 if(ed){const s=sessions.find(x=>x.id===ed.dataset.ed);if(s){cur=JSON.parse(JSON.stringify(s));selDate=s.date;saveDraft();location.hash="registrar";renderForm();renderWeek()}}
 if(dl){pendingDel=dl.dataset.del;const s=sessions.find(x=>x.id===pendingDel);$("#mText").textContent="Excluir o treino "+(TMAP[s.treino]||{}).c+" de "+br(s.date)+"? Não dá para desfazer.";$("#modal").classList.add("on")}});
$("#mNo").addEventListener("click",()=>{pendingDel=null;$("#modal").classList.remove("on")});
$("#mYes").addEventListener("click",async()=>{const id=pendingDel;$("#modal").classList.remove("on");if(!id)return;
 if(id.startsWith("aval:")){const{error}=await avCol().delete().eq("id",id.slice(5));if(error){banner("Não foi possível excluir agora.");return}await loadCorpo();renderCorpo();return}
 try{if(col){const{error}=await col.delete().eq("id",id);if(error)throw error}sessions=sessions.filter(s=>s.id!==id);if(cur&&cur.id===id){cur=newSession(cur.date);saveDraft()}renderAll()}catch(err){banner("Não foi possível excluir agora. Tente de novo.")}});

/* ---------- painel ---------- */
const figs={};
function chart(id,pts,fmt,inv,ax){const fig=$("#"+id);fig._d={pts,fmt,inv,ax:ax||fmt};
 if(!figs[id]){figs[id]=new ResizeObserver(()=>draw(fig));figs[id].observe(fig)}draw(fig)}
function draw(fig){const svg=fig.querySelector("svg");const{pts,fmt,inv,ax}=fig._d||{pts:[]};const W=fig.clientWidth,H=fig.clientHeight;
 if(!pts||pts.length<1){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".55" font-size="14">Sem registros ainda</text>`;return}
 const L=W<520?44:56,R=16,T=18,B=30;const ys=pts.map(p=>p.y);let mn=Math.min(...ys),mx=Math.max(...ys);if(mn===mx){mn-=1;mx+=1}const pd2=(mx-mn)*.12;mn-=pd2;mx+=pd2;
 const x=i=>pts.length===1?(L+W-R)/2:L+i*(W-L-R)/(pts.length-1);const y=v=>inv?T+(v-mn)/(mx-mn)*(H-T-B):H-B-(v-mn)/(mx-mn)*(H-T-B);
 let g="";for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3;const yy=y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="currentColor" opacity=".1"/><text x="${L-6}" y="${yy+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(ax(v))}</text>`}
 const step=Math.max(1,Math.ceil(pts.length/(W<520?4:7)));
 pts.forEach((p,i)=>{if(i%step===0||i===pts.length-1)g+=`<text x="${x(i)}" y="${H-10}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${esc(p.l)}</text>`});
 const path=pts.map((p,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(p.y).toFixed(1)).join(" ");
 g+=`<path d="${path}" fill="none" stroke="#d23a2a" stroke-width="2.5" stroke-linejoin="round"/>`;
 pts.forEach((p,i)=>g+=`<circle cx="${x(i)}" cy="${y(p.y)}" r="4" fill="#d23a2a"><title>${esc(p.l+": "+fmt(p.y))}</title></circle>`);
 const lp=pts[pts.length-1];g+=`<text x="${Math.min(x(pts.length-1),W-R-4)}" y="${y(lp.y)-10}" text-anchor="end" font-size="13" font-weight="700" fill="currentColor">${esc(fmt(lp.y))}</text>`;
 svg.style.color=getComputedStyle(document.body).color;svg.innerHTML=g}

function renderPanel(){const mv=$("#pMonth").value||iso(new Date()).slice(0,7);const[yy,mm]=mv.split("-").map(Number);
 const inMonth=sessions.filter(s=>s.date.slice(0,7)===mv);const days=new Set(inMonth.map(s=>s.date));
 const nm=new Date(yy,mm-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"});$("#pTitle").textContent=nm.charAt(0).toUpperCase()+nm.slice(1);
 const m0=monday(new Date());const since=new Date(m0);since.setDate(since.getDate()-7*7);const last8=new Set(sessions.filter(s=>pd(s.date)>=since).map(s=>s.date));
 const durs=inMonth.map(s=>s.duracao).filter(Boolean);const cs=inMonth.map(s=>s.cansaco).filter(Boolean);
 $("#kpis").innerHTML=[[days.size,"dias treinados no mês"],[nf(last8.size/8),"dias por semana (8 sem.)"],[durs.length?Math.round(durs.reduce((a,b)=>a+b,0)/durs.length)+"<small style='font-size:.5em'> min</small>":"—","tempo médio de treino"],[cs.length?nf(cs.reduce((a,b)=>a+b,0)/cs.length):"—","cansaço médio (1–5)"]].map(([v,l])=>`<div class="kpi"><div class="num">${v}</div><div class="l">${l}</div></div>`).join("");
 const first=new Date(yy,mm-1,1);const off=(first.getDay()+6)%7;const nd=new Date(yy,mm,0).getDate();const today=iso(new Date());
 let c=["S","T","Q","Q","S","S","D"].map(d=>`<div class="h">${d}</div>`).join("");for(let i=0;i<off;i++)c+='<div class="c x"></div>';
 for(let d=1;d<=nd;d++){const s=mv+"-"+pad(d);const ss=inMonth.filter(x=>x.date===s);c+=`<div class="c"${s===today?' style="outline:2px solid var(--ink)"':""}><span>${d}</span><span class="ds">${ss.map(x=>`<i style="background:${(TMAP[x.treino]||{}).cor||"#999"}"></i>`).join("")}</span></div>`}
 $("#cal").innerHTML=c;$("#legend").innerHTML=PLANO.map(t=>`<span><i style="background:${t.cor}"></i>${t.c}</span>`).join("");
 let wb=[];for(let k=11;k>=0;k--){const a=new Date(m0);a.setDate(a.getDate()-7*k);const b=new Date(a);b.setDate(b.getDate()+7);const n=new Set(sessions.filter(s=>{const d=pd(s.date);return d>=a&&d<b}).map(s=>s.date)).size;wb.push([pad(a.getDate())+"/"+pad(a.getMonth()+1),n])}
 $("#wkBars").innerHTML=wb.map(([l,n])=>`<div class="r"><span>${l}</span><div class="tr"><div class="fl" style="width:${n/7*100}%"></div></div><span class="v">${n}</span></div>`).join("");
 const byT=PLANO.map(t=>[t,inMonth.filter(s=>s.treino===t.id).length]);const mx=Math.max(1,...byT.map(x=>x[1]));
 $("#byT").innerHTML=byT.map(([t,n])=>`<div class="r"><span>${t.c}</span><div class="tr"><div class="fl" style="width:${n/mx*100}%;background:${t.cor}"></div></div><span class="v">${n}</span></div>`).join("");
 const withData=Object.values(EX).filter(e=>e.tp==="carga"&&sessions.some(s=>s.itens&&s.itens[e.id]&&s.itens[e.id].kg!=null));
 const sel=$("#exSel");const prev=sel.value;sel.innerHTML=withData.length?withData.map(e=>`<option value="${e.id}">${esc(e.n)}</option>`).join(""):'<option value="">Sem cargas registradas</option>';
 if(withData.some(e=>e.id===prev))sel.value=prev;drawCarga();drawRun();drawMet()}
const series=(id,f)=>sessions.filter(s=>s.itens&&s.itens[id]).map(s=>({d:s.date,y:f(s.itens[id])})).filter(p=>p.y!=null&&isFinite(p.y)).sort((a,b)=>a.d.localeCompare(b.d)).map(p=>({l:br(p.d),y:p.y,d:p.d}));
function drawCarga(){const id=$("#exSel").value;const pts=id?series(id,it=>it.kg):[];chart("figCarga",pts,v=>nf(v)+" kg",false,v=>nf(v,1));
 $("#noteCarga").textContent=pts.length>1?"Recorde: "+nf(Math.max(...pts.map(p=>p.y)))+" kg · variação desde o primeiro registro: "+(pts[pts.length-1].y-pts[0].y>=0?"+":"")+nf(pts[pts.length-1].y-pts[0].y)+" kg":pts.length?"Registre mais sessões para ver a evolução.":"Preencha a carga nos exercícios para acompanhar aqui."}
function drawRun(){const m=$("#runSel").value;let pts,fmt,ax,inv=false,note="";
 if(m==="tiros"){pts=series("tiros",it=>{if(num(it.kmh))return num(it.kmh);const s=toSec(it.tempo),d=num(it.dist);return s&&d?d/1000/(s/3600):null});fmt=v=>nf(v)+" km/h";ax=v=>nf(v,1);note="Velocidade dos tiros em km/h (a que você anotou ou, sem ela, a calculada por distância e tempo)."}
 else{pts=series("longao",it=>{if(num(it.kmh))return 3600/num(it.kmh);const s=toSec(it.tempo),k=num(it.km);return s&&k?s/k:null});fmt=v=>fmtT(v);inv=true;note="Pace do longão em min/km (quanto mais alto no gráfico, mais rápido)."}
 chart("figRun",pts,fmt,inv,ax);$("#noteRun").textContent=pts.length?note:"Preencha a velocidade (km/h) na quarta (tiros) ou no domingo (longão)."}
function drawMet(){const id=$("#metSel").value;const pts=series(id,it=>toSec(it.tempo));chart("figMet",pts,v=>fmtT(v),true);
 $("#noteMet").textContent=pts.length?"Tempo total do circuito (quanto mais alto no gráfico, mais rápido). Compare sessões com o mesmo número de rodadas.":"Registre o tempo total do circuito para acompanhar aqui."}
$("#pMonth").addEventListener("change",renderPanel);$("#exSel").addEventListener("change",drawCarga);$("#runSel").addEventListener("change",drawRun);$("#metSel").addEventListener("change",drawMet);

/* ---------- routing ---------- */
function route(){const v=(location.hash||"#registrar").slice(1);const ok=["registrar","historico","painel","corpo"].includes(v)?v:"registrar";
 document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+ok));document.querySelectorAll(".tabs a").forEach(a=>a.classList.toggle("on",a.dataset.v===ok));
 if(ok==="painel")renderPanel();if(ok==="historico")renderHist();if(ok==="corpo")renderCorpo();renderWeek()}
window.addEventListener("hashchange",route);
function renderAll(){renderWeek();renderHist();if(location.hash==="#painel")renderPanel();if(cur&&!document.activeElement.closest?.("#form"))renderForm()}


/* ---------- corpo: avaliação física ---------- */
let avals=[];let cEdit=null;let cMetodo="informado";
const CAMPOS=["peso","altura","idade","cintura","quadril","abdomen","pescoco","braco","peitoral","coxa","panturrilha"];
const avCol=()=>supabase.schema("checkin").from("avaliacoes");
const fx=(v,d=1)=>v==null||!isFinite(v)?"—":Number(v).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});
function jp3(s,idade){if(!s||!idade)return null;const D=1.10938-0.0008267*s+0.0000016*s*s-0.0002574*idade;return 495/D-450}
function jp7(s,idade){if(!s||!idade)return null;const D=1.112-0.00043499*s+0.00000055*s*s-0.00028826*idade;return 495/D-450}
const D7=["peitoral","abdominal","coxa","tricipital","subescapular","axilar","suprailiaca"];
function soma7(d){d=d||{};const v=D7.map(k=>num(d[k]));return v.some(x=>x==null)?null:v.reduce((a,b)=>a+b,0)}
function marinha(alt,cint,pesc){if(!alt||!cint||!pesc||cint<=pesc)return null;return 495/(1.0324-0.19077*Math.log10(cint-pesc)+0.15456*Math.log10(alt))-450}
function gordura(a){if(a.metodo==="informado")return num(a.gordura_pct);
 if(a.metodo==="dobras3"){const d=a.dobras||{};const s=[d.peitoral,d.abdominal,d.coxa].map(num);if(s.some(x=>x==null))return null;return jp3(s[0]+s[1]+s[2],num(a.idade))}
 if(a.metodo==="dobras7"){const s=soma7(a.dobras);const c=s!=null?jp7(s,num(a.idade)):null;return c!=null?c:num(a.gordura_pct)}
 if(a.metodo==="marinha")return marinha(num(a.altura),num(a.abdomen)||num(a.cintura),num(a.pescoco));return null}
function deriv(a){const p=num(a.peso),h=num(a.altura),c=num(a.cintura),q=num(a.quadril);const g=gordura(a);
 return{imc:p&&h?p/((h/100)**2):null,rcq:c&&q?c/q:null,rce:c&&h?c/h:null,gord:g!=null&&isFinite(g)?g:null,
  mg:g!=null&&p?p*g/100:null,mm:g!=null&&p?p*(1-g/100):null,res:p?p*0.241:null,
  soma:a.metodo==="dobras7"?soma7(a.dobras):a.metodo==="dobras3"?(()=>{const d=a.dobras||{};const v=["peitoral","abdominal","coxa"].map(k=>num(d[k]));return v.some(x=>x==null)?null:v[0]+v[1]+v[2]})():null,
  cmb:num(a.braco)&&num((a.dobras||{}).tricipital)?num(a.braco)-Math.PI*num(a.dobras.tricipital)/10:null}}
const clsIMC=v=>v==null?null:v<18.5?["Baixo peso","at"]:v<25?["Adequado","ok"]:v<30?["Sobrepeso","at"]:v<35?["Obesidade I","al"]:v<40?["Obesidade II","al"]:["Obesidade III","al"];
const clsCint=v=>v==null?null:v<94?["Adequada","ok"]:v<102?["Risco aumentado","at"]:["Risco muito aumentado","al"];
const clsRCQ=v=>v==null?null:v<0.90?["Adequada","ok"]:["Risco aumentado","al"];
const clsRCE=v=>v==null?null:v<0.50?["Adequada","ok"]:v<0.60?["Atenção","at"]:["Risco elevado","al"];
const clsG=v=>v==null?null:v<6?["Abaixo do essencial","at"]:v<14?["Atleta","ok"]:v<18?["Boa forma","ok"]:v<25?["Média","at"]:["Acima da média","al"];
const tag=c=>c?`<span class="tag2 t-${c[1]}">${esc(c[0])}</span>`:"";
async function loadCorpo(){if(!col)return;const{data,error}=await avCol().select("*").order("data",{ascending:true});if(error)return;
 avals=data.map(r=>Object.assign({},r,{_d:deriv(r)}));if(location.hash==="#corpo")renderCorpo();prefill()}
function prefill(){if(cEdit)return;const l=avals[avals.length-1];$("#c_data").value=iso(new Date());
 if(l){if(!$("#c_altura").value&&l.altura)$("#c_altura").value=String(l.altura).replace(".",",");if(!$("#c_idade").value&&l.idade)$("#c_idade").value=l.idade}}
const bry=s=>br(s)+"/"+s.slice(2,4);
function delta(k,f=x=>x){if(avals.length<2)return"";const a=f(avals[0]),b=f(avals[avals.length-1]);if(a==null||b==null)return"";const d=b-a;
 return`<div class="d">${d>0?"+":""}${fx(d)} desde ${bry(avals[0].data)}</div>`}
function renderCorpo(){const l=avals[avals.length-1];
 $("#cUlt").textContent=l?"última: "+br(l.data)+"/"+l.data.slice(0,4):"";
 if(!l){$("#cKpis").innerHTML='<div class="kpi" style="grid-column:1/-1"><div class="l">Nenhuma avaliação ainda. Preencha a primeira abaixo: peso, altura e cintura já liberam IMC e risco.</div></div>';$("#cInd").innerHTML='<p class="note">IMC, cintura, relações e % de gordura aparecem aqui depois da primeira avaliação.</p>';$("#cTab").innerHTML='<tbody><tr><td class="note">Nenhuma avaliação ainda.</td></tr></tbody>';chart("figCorpo",[],v=>fx(v));$("#noteCorpo").textContent="";return}
 const d=l._d;
 $("#cKpis").innerHTML=[[fx(l.peso),"kg · peso",delta("peso",a=>num(a.peso))],[fx(d.gord),"% de gordura",delta("g",a=>a._d.gord)],[fx(d.mm),"kg · massa livre de gordura",delta("mm",a=>a._d.mm)],[fx(l.cintura),"cm · cintura",delta("c",a=>num(a.cintura))]]
  .map(([v,lb,dl])=>`<div class="kpi"><div class="num">${v}</div><div class="l">${lb}</div>${dl}</div>`).join("");
 const rows=[["IMC",fx(d.imc),clsIMC(d.imc)],["Cintura",l.cintura?fx(l.cintura)+" cm":"—",clsCint(num(l.cintura))],["Relação cintura/quadril",fx(d.rcq,2),clsRCQ(d.rcq)],["Relação cintura/altura",fx(d.rce,2),clsRCE(d.rce)],["% de gordura",d.gord!=null?fx(d.gord)+"%":"—",clsG(d.gord)],["Massa gorda",d.mg!=null?fx(d.mg)+" kg":"—",null],["Massa livre de gordura",d.mm!=null?fx(d.mm)+" kg":"—",null],["Massa residual",d.res!=null?fx(d.res)+" kg":"—",null],["Soma de dobras",d.soma!=null?fx(d.soma,0)+" mm":"—",null],["CMB (braço muscular)",d.cmb!=null?fx(d.cmb)+" cm":"—",null]];
 $("#cInd").innerHTML=rows.map(([n,v,c])=>`<div class="r"><span>${n}</span><span><b>${v}</b>${tag(c)}</span></div>`).join("")+
  '<p class="note">IMC não separa músculo de gordura: quem treina força pode ter IMC de sobrepeso com pouca gordura. Use junto com cintura e % de gordura.</p>';
 drawCorpo();
 const cols=[["Data",a=>br(a.data)+"/"+a.data.slice(2,4)],["Peso",a=>fx(a.peso)],["IMC",a=>fx(a._d.imc)],["% G",a=>fx(a._d.gord)],["MLG",a=>fx(a._d.mm)],["Σ dobras",a=>fx(a._d.soma,0)],["Cintura",a=>fx(a.cintura)],["Quadril",a=>fx(a.quadril)],["RCQ",a=>fx(a._d.rcq,2)],["Braço",a=>fx(a.braco)],["Coxa",a=>fx(a.coxa)]];
 $("#cTab").innerHTML="<thead><tr>"+cols.map(c=>`<th>${c[0]}</th>`).join("")+"<th></th></tr></thead><tbody>"+avals.slice().reverse().map(a=>"<tr>"+cols.map(c=>`<td>${esc(c[1](a))}</td>`).join("")+`<td><button class="btn sm" data-ced="${esc(a.id)}">Editar</button><button class="btn sm" data-cdel="${esc(a.id)}" aria-label="Excluir">✕</button></td></tr>`).join("")+"</tbody>"}
function drawCorpo(){const m=$("#cMet").value;const get={peso:a=>num(a.peso),gordura:a=>a._d.gord,magra:a=>a._d.mm,soma:a=>a._d.soma,cmb:a=>a._d.cmb,cintura:a=>num(a.cintura),imc:a=>a._d.imc,rcq:a=>a._d.rcq,quadril:a=>num(a.quadril),braco:a=>num(a.braco),coxa:a=>num(a.coxa)}[m];
 const pts=avals.map(a=>({l:bry(a.data),y:get(a)})).filter(p=>p.y!=null&&isFinite(p.y));const dg=m==="rcq"?2:1;
 chart("figCorpo",pts,v=>fx(v,dg),false,v=>fx(v,dg));$("#noteCorpo").textContent=pts.length<2?"Registre pelo menos duas avaliações para ver a linha de evolução.":""}
$("#cMet").addEventListener("change",drawCorpo);
function setMetodo(m){cMetodo=m;document.querySelectorAll("#cMetodo .chip").forEach(b=>{b.classList.toggle("on",b.dataset.m===m);b.setAttribute("aria-checked",b.dataset.m===m)});
 $("#m_informado").hidden=m!=="informado";$("#m_marinha").hidden=m!=="marinha";$("#m_dobras").hidden=!(m==="dobras3"||m==="dobras7");
 document.querySelectorAll("#m_dobras .s7").forEach(l=>l.hidden=m!=="dobras7");calcPrev()}
$("#cMetodo").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)setMetodo(b.dataset.m)});
function formObj(){const o={data:$("#c_data").value,metodo:cMetodo,notas:$("#c_notas").value.trim()};CAMPOS.forEach(k=>o[k]=num($("#c_"+k).value));
 o.gordura_pct=num($("#c_gord").value);o.dobras={};D7.forEach(k=>o.dobras[k]=num($("#d_"+k).value));return o}
function calcPrev(){const o=formObj();const d=deriv(o);const p=[];if(d.imc)p.push("IMC "+fx(d.imc));if(d.rcq)p.push("RCQ "+fx(d.rcq,2));if(d.rce)p.push("RCE "+fx(d.rce,2));
 if(d.gord!=null)p.push(fx(d.gord)+"% de gordura · massa magra "+fx(d.mm)+" kg");else if(cMetodo==="dobras3")p.push("Preencha as 3 dobras e a idade");else if(cMetodo==="dobras7")p.push("Preencha as 7 dobras e a idade");else if(cMetodo==="marinha")p.push("Preencha altura, pescoço e abdômen/cintura");
 $("#cCalc").textContent=p.join(" · ")}
$("#cForm").addEventListener("input",calcPrev);
function fillForm(a){cEdit=a?a.id:null;$("#cFormT").textContent=a?"Editar avaliação de "+br(a.data):"Nova avaliação";$("#cNova").hidden=!a;$("#cSalvar").textContent=a?"Atualizar avaliação":"Salvar avaliação";
 $("#c_data").value=a?a.data:iso(new Date());CAMPOS.forEach(k=>$("#c_"+k).value=a&&a[k]!=null?String(a[k]).replace(".",","):"");
 $("#c_gord").value=a&&a.gordura_pct!=null?String(a.gordura_pct).replace(".",","):"";const d=(a&&a.dobras)||{};D7.forEach(k=>$("#d_"+k).value=d[k]!=null?String(d[k]).replace(".",","):"");
 $("#c_notas").value=a?a.notas||"":"";setMetodo(a?a.metodo:"informado");if(!a)prefill();$("#cMsg").textContent=""}
$("#cNova").addEventListener("click",()=>fillForm(null));
$("#cForm").addEventListener("submit",async e=>{e.preventDefault();const o=formObj();const msg=$("#cMsg");
 if(!o.data){msg.textContent="Escolha a data.";return}if(!CAMPOS.some(k=>o[k]!=null)&&o.gordura_pct==null){msg.textContent="Preencha pelo menos uma medida.";return}
 if(!col){msg.textContent="Entre na sua conta para salvar.";return}
 const g=gordura(o);const row={data:o.data,metodo:o.metodo,notas:o.notas,dobras:o.metodo==="dobras3"?{peitoral:o.dobras.peitoral,abdominal:o.dobras.abdominal,coxa:o.dobras.coxa}:o.metodo==="dobras7"?o.dobras:{},gordura_pct:g!=null&&isFinite(g)?Math.round(g*10)/10:null};CAMPOS.forEach(k=>row[k]=o[k]);
 $("#cSalvar").disabled=true;msg.textContent="Salvando…";
 const r=cEdit?await avCol().update(row).eq("id",cEdit):await avCol().insert(row);$("#cSalvar").disabled=false;
 if(r.error){msg.textContent=navigator.onLine===false?"Sem internet. Tente quando voltar a conexão.":"Não salvou. Confira os números e tente de novo.";return}
 await loadCorpo();fillForm(null);$("#cMsg").textContent="Salvo ✓";renderCorpo()});
$("#cTab").addEventListener("click",async e=>{const ed=e.target.closest("[data-ced]"),dl=e.target.closest("[data-cdel]");
 if(ed){fillForm(avals.find(a=>a.id===ed.dataset.ced));$("#cForm").scrollIntoView({behavior:"smooth"})}
 if(dl){const a=avals.find(x=>x.id===dl.dataset.cdel);if(!a)return;pendingDel="aval:"+a.id;$("#mText").textContent="Excluir a avaliação de "+br(a.data)+"? Não dá para desfazer.";$("#modal").classList.add("on")}});

/* ---------- guia de medidas ---------- */
const gp=$("#gpop");let gPinned=false,gBtn=null;
const canHover=matchMedia("(hover:hover) and (pointer:fine)").matches;
function gOpen(btn,pin){const k=btn.dataset.g;const g=GUIA[k];if(!g)return;
 if(gBtn&&gBtn!==btn)gBtn.setAttribute("aria-expanded","false");gBtn=btn;btn.setAttribute("aria-expanded","true");
 $("#gFig").innerHTML=guiaSVG(k);$("#gT").textContent=g.t;$("#gV").textContent=g.v==="b"?"Vista de costas":"Vista de frente";$("#gTx").textContent=g.x;$("#gPe").textContent=guiaRodape(k);
 gPinned=pin;gp.hidden=false;
 if(!pin&&canHover){gp.classList.add("float");const r=btn.getBoundingClientRect();const c=gp.querySelector(".gcard");const w=440,h=c.offsetHeight||260;
  let x=Math.min(r.left,innerWidth-w-12),y=r.bottom+8;if(y+h>innerHeight-12)y=Math.max(12,r.top-h-8);gp.style.left=Math.max(12,x)+"px";gp.style.top=y+"px"}
 else{gp.classList.remove("float");gp.style.left=gp.style.top="";$("#gX").focus()}}
function gClose(){gp.hidden=true;gPinned=false;if(gBtn){gBtn.setAttribute("aria-expanded","false");gBtn=null}}
$("#cForm").addEventListener("click",e=>{const b=e.target.closest(".gbtn");if(!b)return;e.preventDefault();if(gPinned&&gBtn===b){gClose();return}gOpen(b,true)});
if(canHover){$("#cForm").addEventListener("mouseover",e=>{const b=e.target.closest(".gbtn");if(b&&!gPinned)gOpen(b,false)});
 $("#cForm").addEventListener("mouseout",e=>{const b=e.target.closest(".gbtn");if(b&&!gPinned&&!b.contains(e.relatedTarget))gClose()})}
$("#gX").addEventListener("click",gClose);
gp.addEventListener("click",e=>{if(e.target===gp)gClose()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!gp.hidden)gClose()});
/* ---------- init ---------- */
$("#pMonth").value=iso(new Date()).slice(0,7);
const dr=store.get("checkin-draft");cur=dr&&dr.date?dr:newSession(selDate);selDate=cur.date;
renderForm();fillForm(null);route();
const fromRow=r=>({id:r.id,date:r.data,treino:r.treino,itens:r.itens||{},duracao:r.duracao,cansaco:r.cansaco,notas:r.notas||"",criadoEm:Date.parse(r.criado_em),atualizadoEm:Date.parse(r.atualizado_em)});
async function load(){if(!col)return;const{data,error}=await col.select("*").order("data",{ascending:false}).limit(3000);
 if(error){banner(navigator.onLine===false?"Sem internet: mostrando o que já estava na tela.":"Não foi possível carregar seus treinos agora.");return}
 banner("");sessions=data.map(fromRow);
 if(cur&&!cur.id){const ex=sessions.find(s=>s.date===cur.date&&s.treino===cur.treino);if(ex&&!Object.keys(cur.itens).length)cur=JSON.parse(JSON.stringify(ex))}
 renderAll()}
function showAuth(msgTxt){$("#auth").classList.add("on");$("#aMsg").textContent=msgTxt||""}
async function start(session){
 if(!session){curUser=null;col=null;sessions=[];renderAll();showAuth();return}
 if(curUser===session.user.id&&col)return;
 const{data:ac,error}=await supabase.schema("checkin").from("acesso").select("user_id").maybeSingle();
 if(error||!ac){await supabase.auth.signOut();showAuth(error?"Não foi possível verificar o acesso. Tente de novo.":"Esta conta não tem acesso ao Check-in.");return}
 curUser=session.user.id;col=supabase.schema("checkin").from("sessoes");
 $("#auth").classList.remove("on");load();loadCorpo()}
supabase.auth.getSession().then(({data})=>start(data.session));
supabase.auth.onAuthStateChange((ev,session)=>{
 if(ev==="PASSWORD_RECOVERY"){$("#auth").classList.add("on");$("#aForm").hidden=true;$("#nForm").hidden=false;return}
 if(ev==="SIGNED_IN"||ev==="SIGNED_OUT")setTimeout(()=>start(session),0)});
$("#aForm").addEventListener("submit",async e=>{e.preventDefault();const b=$("#aBtn");b.disabled=true;$("#aMsg").textContent="Entrando…";
 const{error}=await supabase.auth.signInWithPassword({email:$("#aEmail").value.trim(),password:$("#aPass").value});b.disabled=false;
 $("#aMsg").textContent=error?(error.message==="Invalid login credentials"?"E-mail ou senha incorretos.":"Não foi possível entrar. Tente de novo."):""});
$("#aReset").addEventListener("click",async()=>{const em=$("#aEmail").value.trim();if(!em){$("#aMsg").textContent="Digite seu e-mail acima.";return}
 const{error}=await supabase.auth.resetPasswordForEmail(em,{redirectTo:location.origin});$("#aMsg").textContent=error?"Não foi possível enviar agora.":"Enviamos um link para redefinir a senha no seu e-mail."});
$("#nForm").addEventListener("submit",async e=>{e.preventDefault();const p=$("#nPass").value;if(p.length<6){$("#aMsg").textContent="Use pelo menos 6 caracteres.";return}
 const{data,error}=await supabase.auth.updateUser({password:p});if(error){$("#aMsg").textContent="Não foi possível trocar a senha.";return}
 $("#nForm").hidden=true;$("#aForm").hidden=false;curUser=null;start((await supabase.auth.getSession()).data.session)});
$("#sair").addEventListener("click",()=>supabase.auth.signOut());
document.addEventListener("visibilitychange",()=>{if(!document.hidden){load();loadCorpo()}});
window.addEventListener("online",load);
}
