/* Program (weeks) üç yönlü birleştirme — 30 Kasım 2026.
   b: bu cihazın son gördüğü sunucu hâli, l: bu cihazdaki yeni hâl, s: sunucudaki güncel hâl.
   Yalnız bu cihazın değiştirdiği görevler (kimliğiyle) ve alanlar işlenir; başka cihazın eklediği/değiştirdiği görevler korunur. */
export const yolAl = (o, segs) => segs.reduce((x, k) => (x && typeof x === "object") ? x[k] : undefined, o);
export const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function gorevBirlestir(b, l, s){ b = Array.isArray(b) ? b : []; l = Array.isArray(l) ? l : []; s = Array.isArray(s) ? s : [];
  if([...b, ...l, ...s].some(t => !t || typeof t !== "object" || !t.id)) return l; /* kimliksiz görev varsa eski davranış */
  const B = new Map(b.map(t=>[t.id,t])), L = new Map(l.map(t=>[t.id,t])), Sv = new Map(s.map(t=>[t.id,t]));
  const sonuc = [];
  l.forEach(t => { const bt = B.get(t.id), st = Sv.get(t.id);
    if(!bt){ sonuc.push(st ? {...st, ...t} : t); return; } /* bu cihazda eklenmiş */
    if(!st) return; /* başka cihaz silmiş */
    const m = {...st}; new Set([...Object.keys(bt), ...Object.keys(t)]).forEach(f => { if(!esit(bt[f], t[f])){ if(t[f] === undefined) delete m[f]; else m[f] = t[f]; } });
    sonuc.push(m); });
  s.forEach((t, i) => { if(B.has(t.id) || L.has(t.id)) return; /* başka cihazın eklediği görev: yerinde koru */
    const onceki = s.slice(0, i).reverse().find(x => sonuc.some(y => y.id === x.id)), j = onceki ? sonuc.findIndex(y => y.id === onceki.id) + 1 : 0;
    sonuc.splice(j, 0, t); });
  return sonuc; }
export function haftaBirlestir(b, l, s){
  if(Array.isArray(l) || Array.isArray(s)) return gorevBirlestir(b, l, s);
  if(!l || typeof l !== "object") return l;
  const o = {}; b = (b && typeof b === "object") ? b : {}; s = (s && typeof s === "object") ? s : {};
  new Set([...Object.keys(l), ...Object.keys(s)]).forEach(k => {
    if(!(k in l)){ if(!(k in b)) o[k] = s[k]; return; } /* bu cihaz sildiyse silinir; başka cihaz eklediyse korunur */
    o[k] = haftaBirlestir(b[k], l[k], s[k]); });
  return o; }
