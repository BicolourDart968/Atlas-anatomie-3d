// Extrait la géométrie chargée dans la page (positions corrigées) pour les outils Python : meta.json, v.bin (float32), i.bin (uint32).
// node outils/hors-os/extraire.mjs DOSSIER ["?avant-os"] [detaille|fluide] [couches,séparées,par,des,virgules]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const [,, out, query="", q="detaille", keys="skeletal,muscular,nervous,arteries,veins,joints,visceral"] = process.argv;
fs.mkdirSync(out,{recursive:true});
const ROOT=path.resolve("."); const T={".html":"text/html; charset=utf-8",".js":"text/javascript",".json":"application/json",".css":"text/css"};
// outils/snc/generer.py coupe en deux le globe pâle du modèle : il lui faut le bloc entier, que l'atlas ne montre plus.
// ORIGINE=1 : la géométrie du modèle, sans les formes que data/snc.json refait (snc.replaced) ; c'est elle que lisent generer.py et recaler.py.
const modele=(b)=>{const s=String(b).replace(/"External segment of (globus pallidus\.[lr]")/g,(m,x)=>'"G'+x.slice(1)); if(!process.env.ORIGINE)return s;
 const d=JSON.parse(s); for(const p of Object.values(d.snc.replaced||{}))p[0]=p[1]; return JSON.stringify(d)};
const srv=http.createServer((a,r)=>{let p=decodeURIComponent(new URL(a.url,"http://x").pathname); if(p.endsWith("/"))p+="index.html"; fs.readFile(path.join(ROOT,p),(e,b)=>e?r.writeHead(404).end():(p==="/data/index.json"&&(b=modele(b)),r.writeHead(200,{"Content-Type":T[path.extname(p)]||"application/octet-stream"}).end(b)))});
await new Promise(ok=>srv.listen(0,"127.0.0.1",ok));
const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const pg=await b.newPage({viewport:{width:300,height:300}}); pg.setDefaultTimeout(600000);
pg.on("pageerror",e=>console.log("ERR",e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/${query}#${q}`);
await pg.waitForFunction(()=>window.atlas&&atlas.SYS[0]&&atlas.SYS[0].state==="on");
await pg.evaluate(async(keys)=>{for(const k of keys)await atlas.setSystem(atlas.SYS.find(s=>s.key===k),true);
 for(let n=-1,t=0;t<6;){await new Promise(r=>setTimeout(r,500));!atlas.p1Busy&&atlas.p1.length===n?t++:(t=0,n=atlas.p1.length)}},keys.split(","));
const meta=await pg.evaluate(()=>atlas.S.filter(s=>s.chunk).map(s=>({i:s.i,id:s.id,sys:atlas.SYS[s.sys].key,side:s.side,nv:s.v1-s.v0,ni:s.i1-s.i0})));
fs.writeFileSync(path.join(out,"meta.json"),JSON.stringify(meta));
const fv=fs.openSync(path.join(out,"v.bin"),"w"),fi=fs.openSync(path.join(out,"i.bin"),"w");
for(let k=0;k<meta.length;k+=60){const r=await pg.evaluate(ids=>{const b64=u=>{let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  const S=ids.map(i=>atlas.S[i]);let nv=0,ni=0;for(const s of S){nv+=s.v1-s.v0;ni+=s.i1-s.i0}const P=new Float32Array(nv*3),I=new Uint32Array(ni);let a=0,c=0;
  for(const s of S){P.set(s.chunk.pos.subarray(s.v0*3,s.v1*3),a);a+=(s.v1-s.v0)*3;for(let t=s.i0;t<s.i1;t++)I[c++]=s.chunk.all[t]-s.v0}
  return[b64(new Uint8Array(P.buffer)),b64(new Uint8Array(I.buffer))]},meta.slice(k,k+60).map(m=>m.i));
  fs.writeSync(fv,Buffer.from(r[0],"base64"));fs.writeSync(fi,Buffer.from(r[1],"base64"))}
console.log(meta.length,"structures");await b.close();srv.close();
