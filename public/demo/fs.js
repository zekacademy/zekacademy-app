import { sayacIsle } from "/sayac-isle.js";
import { kronoIsle, kronoAcikMi, tavanGecerli } from "/krono.js";
const load = () => { try{ return JSON.parse(localStorage.getItem("mockDb")||"{}"); }catch(e){ return {}; } };
const store = () => window.__db || (window.__db = load());
const persist = () => localStorage.setItem("mockDb", JSON.stringify(store()));
const L = window.__fsl || (window.__fsl = []);
export function getFirestore(){ return {}; }
export function doc(db, ...p){ return {type:"doc", path:p.join("/")}; }
export function collection(db, ...p){ return {type:"coll", path:p.join("/")}; }
const DEL = {__del:true};
export function deleteField(){ return DEL; }
export function increment(n){ return {__inc:n}; }
export class FieldPath{ constructor(...s){ this.segs = s; } }
/* Sunucudaki sayacKaydet fonksiyonunun demo karşılığı: öğrenci kaydı yazılınca kronometre kayıtlarını işle */
function sunucuIsle(path, once){ if(!/^(students|kamp)\/[^/]+$/.test(path) || window.__sunucuYok) return; const d = store()[path]; if(!d) return;
  /* Kronometre v2 (20 Aralık 2026): ayar açıksa defter işlenir (functions/index.js kronoTx karşılığı) */
  const ayar = store()["settings/main"] || {}, H = { inc: n=>({__inc:n}), sil: ()=>DEL, simdi: Date.now() };
  const u = kronoAcikMi(ayar, path.split("/")[1]) ? kronoIsle(d, once, H, { cevir: true, tavanDk: tavanGecerli(ayar.kronTavanDk) }) : sayacIsle(d, once, H); if(!u) return;
  Object.entries(u).forEach(([k, v])=>{ const segs = k.split("."); let o = d; for(let j=0;j<segs.length-1;j++){ if(!o[segs[j]] || typeof o[segs[j]]!=="object") o[segs[j]] = {}; o = o[segs[j]]; } const son = segs[segs.length-1];
    if(v===DEL) delete o[son]; else if(v && v.__inc!==undefined) o[son] = (+o[son]||0) + v.__inc; else o[son] = clone(v); });
  persist(); }
window.__sunucuIsle = p => { sunucuIsle(p, null); fire(); };
function fire(){ setTimeout(()=>L.forEach(l=>l()), 0); }
const clone = x => JSON.parse(JSON.stringify(x));
function uidOf(){ try{ return JSON.parse(localStorage.getItem("mockUser")||"null"); }catch(e){ return null; } }
function allowed(path, write){ const u = uidOf(); if(!u) return false; if(u.email==="zekacademy@app.zekacademy.com") return true; const [c,id] = path.split("/"); if(c==="sohbetler") return id===u.uid; if(c==="settings") return !write; if(c==="students" || c==="kamp") return id===u.uid; if(c==="destek" || c==="destekMesaj") return id===u.uid && (!write || c==="destek"); if(c==="destekSes") return !write; if(c==="kampProgram") return !write; if(c==="notifs") return write; if(c==="sorular"||c==="soruFoto") return true; if(c==="koc") return !write; if(c==="karneSonuc") return !write && id===u.uid; if(c==="aiCozumler"||c==="aiSorular") return !write; if(c==="gruplar" || c==="kampOdalar"){ const q = path.split("/"); return !write || (q[2]==="canli" && q[3]===u.uid); } return false; }
function deny(){ const e = new Error("denied"); e.code="permission-denied"; return e; }
export async function setDoc(ref, data, opt){ if(!allowed(ref.path,true)) throw deny(); window.__db = load(); const onceS = store()[ref.path] ? clone(store()[ref.path]) : null; const eski = store()[ref.path]||{}, yeni = clone(data); Object.keys(yeni).forEach(k=>{ if(yeni[k] && yeni[k].__inc!==undefined) yeni[k] = (opt&&opt.merge ? (+eski[k]||0) : 0) + yeni[k].__inc; }); store()[ref.path] = opt&&opt.merge ? {...eski, ...yeni} : yeni; persist(); sunucuIsle(ref.path, onceS); fire(); }
export async function updateDoc(ref, ...args){ if(!allowed(ref.path,true)) throw deny(); window.__db = load(); /* yazma sunucunun güncel hâline yapılır (başka sekmenin yazdıkları korunur) */ const d = store()[ref.path]; if(!d) throw new Error("no doc"); const onceD = clone(d);
  for(let i=0;i<args.length;i+=2){ const segs = args[i].segs, v = args[i+1]; let o = d; for(let j=0;j<segs.length-1;j++){ if(!o[segs[j]] || typeof o[segs[j]]!=="object") o[segs[j]] = {}; o = o[segs[j]]; } const son = segs[segs.length-1]; if(v===DEL) delete o[son]; else if(v && v.__inc!==undefined) o[son] = (+o[son]||0) + v.__inc; else o[son] = clone(v); }
  window.__updates = (window.__updates||0)+1; persist(); sunucuIsle(ref.path, onceD); fire(); }
export async function deleteDoc(ref){ delete store()[ref.path]; persist(); fire(); }
export function query(ref, ...w){ return {...ref, where:w}; }
export function where(f, op, v){ return {f, op, v}; }
export async function getDocFromServer(ref){ return getDoc(ref); }
export async function getDocs(ref){ return new Promise((ok, no) => { let u = null; u = onSnapshot(ref, q => { setTimeout(()=>u && u(), 0); ok(q); }, no); }); }
export async function getDoc(ref){ const d = store()[ref.path]; return {exists:()=>!!d, data:()=>clone(d)}; }
export function onSnapshot(ref, next, err, err2){
  if(next && typeof next === "object" && typeof next !== "function"){ next = err; err = err2; } /* gerçek API: onSnapshot(ref, {includeMetadataChanges}, next, err) */
  const run = () => {
    if(ref.type==="doc"){ if(!allowed(ref.path,false)){ err && err(deny()); return; } const d = store()[ref.path]; next({exists:()=>!!d, data:()=>clone(d), metadata:{fromCache:false}}); }
    else { const pre = ref.path+"/"; if(ref.path==="students" && !(uidOf()?.email==="zekacademy@app.zekacademy.com")){ err && err(deny()); return; } const dep = ref.path.split("/").length+1, uy = (w, d) => w.op==="array-contains" ? (d[w.f]||[]).includes(w.v) : d[w.f]===w.v;
      const docs = Object.keys(store()).filter(k=>k.startsWith(pre) && k.split("/").length===dep).filter(k=>(ref.where||[]).every(w=>uy(w, store()[k]))).map(k=>({id:k.slice(pre.length), data:()=>clone(store()[k])})); next({docs, metadata:{fromCache:false}}); }
  };
  L.push(run); setTimeout(run, 0); return ()=>{ const i = L.indexOf(run); if(i>=0) L.splice(i,1); };
}
export function initializeFirestore(){ return {}; }
export function persistentLocalCache(){ return {}; }
export function persistentMultipleTabManager(){ return {}; }
export async function runTransaction(db, fn){ if(window.__txAsili) return new Promise(()=>{}); /* test: uygulama işlem sürerken kapandı */ const tx = { get: ref=>getDoc(ref), update: (ref, ...a)=>updateDoc(ref, ...a) }; return fn(tx); }
