/* color-mix() bilmeyen telefonlar (iOS 16.2 öncesi, Chrome 111 öncesi) için yedek renk dosyası üretir: public/eski-renk.css
   index.html yalnız desteklenmiyorsa yükler. Yayında yeniden üretilir: node tools/eski-renk.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const kok = new URL("../public/", import.meta.url), h = readFileSync(new URL("index.html", kok), "utf8");
const css = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
/* color-mix(in srgb, A %p, B) → ağır basan renk; saydamla karışım ve düşük oranlı zeminlerde B */
export function sade(v){ let i; while((i = v.indexOf("color-mix(")) >= 0){ let d = 0, j = i + 9; for(; j < v.length; j++){ if(v[j]==="(") d++; else if(v[j]===")" && --d===0) break; }
    const ic = v.slice(i + 10, j), P = []; let s = "", k = 0; for(const c of ic){ if(c==="(") k++; if(c===")") k--; if(c==="," && !k){ P.push(s.trim()); s = ""; } else s += c; } P.push(s.trim());
    const oran = x => { const m = x.match(/\s([\d.]+)%$/); return m ? +m[1] : null; }, ad = x => x.replace(/\s[\d.]+%$/, ""); const a = oran(P[1]), b = oran(P[2]), pa = a ?? (b != null ? 100 - b : 50);
    v = v.slice(0, i) + (pa >= 50 ? ad(P[1]) : ad(P[2])) + v.slice(j + 1); } return v; }
export function uret(css){ let out = "", i = 0; const oku = (bas, son) => { let r = ""; i = bas; while(i < son){ const a = css.indexOf("{", i); if(a < 0 || a >= son) break; let d = 1, j = a + 1; for(; j < son && d; j++){ if(css[j]==="{") d++; else if(css[j]==="}") d--; }
      const sec = css.slice(i, a).trim(), ic = css.slice(a + 1, j - 1); if(/^@(media|supports)/.test(sec)){ const alt = oku(a + 1, j - 1); if(alt) r += `${sec}{${alt}}\n`; }
      else if(!sec.startsWith("@") && ic.includes("color-mix(")){ const D = ic.split(";").map(x => x.trim()).filter(x => x.includes("color-mix(")).map(sade); r += `${sec}{${D.join(";")}}\n`; } i = j; } return r; };
  return oku(0, css.length); }
if(process.argv[1] && process.argv[1].endsWith("eski-renk.mjs")){ const c = uret(css); writeFileSync(new URL("eski-renk.css", kok), "/* tools/eski-renk.mjs üretir; elle değiştirme */\n" + c); console.log("eski-renk.css", c.split("\n").length, "kural"); }
