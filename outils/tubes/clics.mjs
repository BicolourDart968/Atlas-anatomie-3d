import { navigateur, atlas } from "../ajouts-geo.mjs";
const { browser, base, fin } = await navigateur();
try {
    const page = await atlas(browser, base, "", "detaille", ["skeletal", "nervous", "arteries", "veins"], { width: 900, height: 900 });
    const R = await page.evaluate(async () => {
      const A = window.atlas, out = [], cam = A.camera, cv = document.querySelector("#view").getBoundingClientRect(); const V = cam.position.constructor;
      A.controls.minDistance = 0;
      const L = A.S.filter((s) => s.chunk && A.SYS[s.sys].key === "nervous" && /nerve|plexus|cord of/i.test(s.id));
      for (const s of L) {
        const g = s.meshes[0].geometry, P = g.attributes.position.array, I = g.index.array, n = I.length / 3; let ok = 0, tot = 0; const autres = {};
        for (let j = 0; j < 10; j++) {
          const t = Math.floor(((j + .5) / 10) * n) * 3, p = [0,1,2].map((k) => (P[I[t]*3+k]+P[I[t+1]*3+k]+P[I[t+2]*3+k])/3);
          const a=new V(...[0,1,2].map((k)=>P[I[t]*3+k])), b=new V(...[0,1,2].map((k)=>P[I[t+1]*3+k])), c=new V(...[0,1,2].map((k)=>P[I[t+2]*3+k]));
          const nn=b.clone().sub(a).cross(c.clone().sub(a)); if (nn.length()<1e-12) continue; nn.normalize();
          // caméra à 6 mm en face de la facette : rien ne doit être entre les deux
          cam.position.set(p[0]+nn.x*.02,p[1]+nn.y*.02,p[2]+nn.z*.02); cam.near=.001; cam.updateProjectionMatrix(); cam.lookAt(...p); cam.updateMatrixWorld(true);
          const q = A.pick(cv.left+cv.width/2, cv.top+cv.height/2); tot++; if (q === s) ok++; else { const k=q?.id||"rien"; autres[k]=(autres[k]||0)+1; }
        }
        out.push([s.id, ok, tot, autres, !!g.boundsTree]);
      }
      return out;
    });
    R.sort((a,b)=>a[1]/a[2]-b[1]/b[2]); const m=R.filter((r)=>r[3].rien); console.log("nerfs", R.length, "dont clic sans réponse", m.length);
    for (const r of R.slice(0,22)) console.log(JSON.stringify(r)); console.log("--"); for (const r of R.filter((r)=>/^(Median|Radial|Ulnar) nerve/.test(r[0]))) console.log(JSON.stringify(r));
} finally { await fin(); }
