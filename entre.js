// ---- Images in between (atlas.fx.entre, off by default, touch screens only). app.js loads this module when the switch is turned on.
// A phone that needs 30 ms for the geometry shows 30 images per second at best, and answers the finger as rarely. Here, during a movement, the
// geometry is drawn over n displayed frames (a slice of the chunks in each) into a picture of its own, larger than the screen by MARGIN, and
// every displayed frame shows the last whole picture seen from where the camera is now: each pixel of the screen looks for its
// surface in the depth of that picture (warp). One WebGL context, one queue: a warp cannot overtake a slice, so the slices must be short.
// - The picture is drawn from where the camera should be in the middle of the time it will be shown (its last speed, prolonged).
// - warp: the ray of a pixel is a segment in the source picture; it is walked from its near end to the first surface it goes through.
//   The two ends come from tiles of 8 x 8 pixels (nearest and farthest depth, neighbours included; those at both ends of the segment
//   too), so most pixels need one or two steps.
//   A ray that only passes behind something meets what the source has not seen: it takes the farthest surface met, or the background.
// - Anything but the camera that changes (hiding, selection, transparency, cut, exploded view) is drawn at once, the usual way (sign).
//   The movements of the Mouvement mode too. A still image never comes here.
// - Transparent layers write no depth: they move with what is behind them. The landmark is drawn over the result, from the true camera.
// - The view stops: after REST frames it is drawn the usual way, so what stays on the screen has not been deformed.
// - n: 1 (the usual way) as long as the frames follow the screen, more when they do not (pace). fx.entre = 2, 3 or 4 fixes it.
import {
  $n as ShaderMaterial,
  mi as WebGLRenderTarget,
  pt as Vector2,
  wa as DepthTexture,
  yt as Matrix4,
} from "./vendor/three.bundle.js";

const MARGIN = 0.08, // of the width and of the height, both sides together
  TILE = 8,
  MOST = 4, // slices
  REST = 4,
  SLOW = 18.5, // ms between two frames, as rsStep
  FAST = 17.5;

export function create({ renderer, scene, camera, controls, chunks, live, passes, usual, key, again, heavy, posed }) {
  let target = () =>
      Object.assign(
        new WebGLRenderTarget(1, 1, { depthTexture: new DepthTexture(1, 1), internalFormat: "RGBA8", colorSpace: renderer.outputColorSpace }),
        { isXRRenderTarget: true }, // tone-mapped and encoded as on screen, like the targets of app.js
      ),
    flat = (filter) => new WebGLRenderTarget(1, 1, { depthBuffer: false, ...(filter ? { minFilter: filter, magFilter: filter } : {}) }),
    front = { t: target(), to: new Matrix4(), ok: false, veil: false },
    back = { t: target(), to: new Matrix4(), ok: false, veil: false },
    baked = flat(), // colour of front, with its shadows and smoothed edges
    near = flat(1003),
    tiles = flat(1003),
    quad = (fragmentShader, uniforms) =>
      new ShaderMaterial({
        vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    // 1 - depth, as a square root on 16 bits: rg the nearest (0: background only), ba the farthest that is not the background.
    code = `vec2 en(float d,float up){float v=clamp(floor(sqrt(d)*65535.)+up,0.,65535.),h=floor(v/256.);return vec2(h,v-h*256.)/255.;}
float de(vec2 c){float v=(c.x*256.+c.y)*255./65535.;return v*v;}`,
    mNear = quad(
      `uniform sampler2D tD;${code}
void main(){ivec2 o=ivec2(gl_FragCoord.xy)*${TILE},m=textureSize(tD,0)-1;float n=0.,f=1.;
for(int j=0;j<${TILE};j++)for(int i=0;i<${TILE};i++){float d=1.-texelFetch(tD,min(o+ivec2(i,j),m),0).x;n=max(n,d);if(d>0.)f=min(f,d);}
gl_FragColor=vec4(n>0.?en(n,1.):vec2(0.),en(f,0.));}`,
      { tD: { value: null } },
    ),
    mTiles = quad(
      `uniform sampler2D tT;${code}
void main(){ivec2 o=ivec2(gl_FragCoord.xy),m=textureSize(tT,0)-1;vec4 r=vec4(0.,0.,1.,1.);float n=0.,f=1.;
for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec4 t=texelFetch(tT,clamp(o+ivec2(i,j),ivec2(0),m),0);float a=de(t.rg),b=de(t.ba);if(a>n){n=a;r.rg=t.rg;}if(b<f){f=b;r.ba=t.ba;}}
gl_FragColor=r;}`,
      { tT: { value: near.texture } },
    ),
    // G: from the screen to the source picture, F: the way back. zT: depth on screen of the point the camera turns about.
    mWarp = quad(
      `uniform sampler2D tC,tD,tT;uniform mat4 F,G;uniform vec2 px,tk;uniform float zT,veil;varying vec2 vUv;${code}
vec4 A;
vec3 at(float z){vec4 p=A+G[2]*z;return p.xyz/p.w*.5+.5;}
float cur(vec2 s,float d){vec4 p=F*vec4(s*2.-1.,1.-2.*d,1.);return p.z/p.w;}
// The colour at s, of depth v. The smoothing of the edges has mixed that of a nearer thing into the pixels beside it: they are read a little further from it.
vec4 col(vec2 s,float v){vec2 e=1./px,g=vec2(0.);float n=v-max(.01*(1.-v),1e-5);
if(textureLod(tD,s+vec2(e.x,0.),0.).x<n)g.x-=e.x;if(textureLod(tD,s-vec2(e.x,0.),0.).x<n)g.x+=e.x;
if(textureLod(tD,s+vec2(0.,e.y),0.).x<n)g.y-=e.y;if(textureLod(tD,s-vec2(0.,e.y),0.).x<n)g.y+=e.y;
return textureLod(tC,s+g,0.);}
// Nothing solid at s in the source: the transparent layers seen there, if any (without them, only the smoothed edge of something else).
vec4 none(vec2 s){return veil>.5&&textureLod(tD,s,0.).x>=1.?col(s,1.):vec4(0.);}
void main(){
A=G*vec4(vUv*2.-1.,0.,1.);
vec2 s=at(zT).xy;vec4 t=textureLod(tT,s*tk,0.);
if(de(t.rg)>0.){s=at(cur(s,.5*(de(t.rg)+de(t.ba)))).xy;t=textureLod(tT,s*tk,0.);}
float dn=de(t.rg),df=dn>0.?de(t.ba):1.,z0,z1;
for(int k=0;k<2;k++){
z0=dn>0.?cur(s,min(1.,dn*1.004)):zT;z1=dn>0.?cur(s,df*.996):zT;
vec4 a=textureLod(tT,at(z0).xy*tk,0.),b=textureLod(tT,at(z1).xy*tk,0.);
dn=max(dn,max(de(a.rg),de(b.rg)));df=min(df,min(de(a.ba),de(b.ba)));
}
if(dn<=0.){gl_FragColor=none(at(zT).xy);return;}
z0=cur(s,min(1.,dn*1.004));z1=cur(s,df*.996);
float z=z0,zp=z0,far=-1.,n=clamp(ceil(length((at(z1)-at(z0)).xy*px)/1.5),1.,24.),st=(z1-z0)/n;
vec2 fill=at(z1).xy,air;bool front=true,sky=false;
for(int i=0;i<=24;i++){
if(float(i)>n)break;
z=z0+st*float(i);
vec3 p=at(z);float w=textureLod(tD,p.xy,0.).x;
if(w>=1.){sky=true;air=p.xy;front=true;zp=z;continue;}
if(p.z<w){front=true;zp=z;continue;}
if(front){
float a=zp,b=z;vec3 q=p;float v=w;
for(int k=0;k<4;k++){float m=.5*(a+b);vec3 r=at(m);float u=textureLod(tD,r.xy,0.).x;if(r.z>=u){b=m;q=r;v=u;}else a=m;}
if(q.z-v<.004*(1.-v)){gl_FragColor=col(q.xy,v);return;}
front=false;
}
if(w>far){far=w;fill=p.xy;}
}
gl_FragColor=sky?none(air):col(fill,far);}`,
      {
        tC: { value: baked.texture },
        tD: { value: null },
        tT: { value: tiles.texture },
        F: { value: new Matrix4() },
        G: { value: new Matrix4() },
        px: { value: new Vector2() },
        tk: { value: new Vector2() },
        zT: { value: 0 },
        veil: { value: 0 },
      },
    ),
    state = { n: 1, pictures: 0, shown: 0, usual: 0 },
    fixed = 0,
    job = null, // the picture being drawn: {slices, at, pose, proj}
    last = 0, // sign of the last frame
    was = null, // camera of the last frame, for its speed
    rested = 0, // frames since the view stopped
    size = new Vector2(),
    m = new Matrix4(),
    v3 = camera.position.clone(),
    lost = () => {
      front.ok = false;
      job = null;
    };
  renderer.domElement.addEventListener("webglcontextrestored", lost);

  // What the picture depends on, the camera and the far views apart.
  function sign() {
    let h = 0,
      add = (x) => (h = (Math.imul(h, 31) + (x * 1000 || 0)) | 0);
    for (let c of chunks) {
      let g = c.mesh;
      add(c.sig);
      add(g.visible && g.parent?.visible ? 1 : 2);
      add(g.material.id);
      add(g.material.opacity);
      for (let k in c.geo.attributes) add(c.geo.attributes[k].version + 1);
    }
    scene.traverseVisible((o) => o.isMesh && o !== live && add(o.id));
    for (let p of renderer.clippingPlanes) for (let x of [p.constant, p.normal.x, p.normal.y, p.normal.z]) add(x);
    for (let x of key()) add(x);
    return h;
  }

  // ---- Pace. Windows of 12 frames in a row, their mean interval without the longest. Slices are added while the frames are late, and one is
  // taken back after a while that they are not, more and more rarely. If they do not help, the usual way comes back for a long time.
  let gaps = [],
    before = 0,
    direct = 0,
    calm = 0,
    hold = 10,
    rest = 0;
  function pace(now) {
    let d = now - before;
    before = now;
    if (d > 250) return void (gaps = []);
    gaps.push(d);
    if (gaps.length < 12) return;
    let mean = (gaps.reduce((a, b) => a + b) - Math.max(...gaps)) / (gaps.length - 1);
    gaps = [];
    if (mean > SLOW) {
      calm = 0;
      if (rest > 0) rest--;
      else if (state.n === 1) {
        direct = mean;
        state.n = mean > 27 ? 3 : 2;
      } else if (state.n < MOST) state.n++;
      else if (mean > direct * 0.9) {
        state.n = 1;
        rest = 60;
      }
    } else if (mean < FAST && state.n > 1 && ++calm >= hold) {
      state.n--;
      calm = 0;
      hold = Math.min(hold * 2, 160);
    }
  }

  // ---- One picture
  function begin(n) {
    let ahead = n > 1 && was ? 1.5 * (n - 1) : 0,
      pos = camera.position.clone(),
      turn = camera.quaternion.clone();
    if (ahead) {
      // No further than 8 degrees and 12 % of the distance: a finger changes its mind.
      let angle = was.q.angleTo(turn),
        step = v3.subVectors(pos, was.p),
        reach = 0.12 * pos.distanceTo(controls.target);
      if (angle > 1e-6) turn.copy(was.q).slerp(camera.quaternion, 1 + Math.min(ahead, 0.14 / angle));
      if (step.length() > 0) pos.addScaledVector(step, Math.min(ahead, reach / step.length()));
    }
    let proj = camera.projectionMatrix.clone();
    proj.premultiply(m.makeScale(1 / (1 + MARGIN), 1 / (1 + MARGIN), 1));
    job = { at: 0, pos, turn, proj, veil: false };
    job.slices = slices(n, proj);
  }
  // The meshes in n lots of about the same cost, in triangles inside the view (those of heavy materials count twice: their pixels cost).
  // The transparent ones, twice too (two sides), fill the last lots, the farthest first as three.js draws them; what is solid must
  // come before them, and the highlight after what it covers.
  function slices(n, proj) {
    let lots = Array.from({ length: n }, () => ({ cost: 0, list: [] })),
      solid = [],
      over = [],
      clear = [],
      all = 0,
      e = m.multiplyMatrices(proj, camera.matrixWorldInverse).elements;
    scene.traverseVisible((o) => {
      if (!o.isMesh || o === live) return;
      let g = o.geometry,
        s = g.boundingSphere,
        cost = Math.min(g.drawRange.count, (g.index || g.attributes.position)?.count || 0) / 3,
        w = 0;
      if (s) {
        let c = s.center,
          out = (k) => Math.abs(e[k] * c.x + e[k + 4] * c.y + e[k + 8] * c.z + e[k + 12]) - w > s.radius * (1.2 + proj.elements[k * 5]);
        w = e[3] * c.x + e[7] * c.y + e[11] * c.z + e[15];
        if (o.frustumCulled && (out(0) || out(1))) cost = 0; // the turn to come may bring it in: it is in a lot all the same
      }
      let see = o.material.transparent;
      cost = cost * (see || heavy(o.material) ? 2 : 1) + 2000;
      all += cost;
      (see ? clear : o.renderOrder > 0 ? over : solid).push([o, cost, w]);
    });
    job.veil = clear.length > 0;
    lots[n - 1].cost = 0.08 * all; // the shadows, the smoothing and the tiles of the picture
    let k = n - 1,
      put = (l, [o, cost]) => {
        l.list.push(o);
        l.cost += cost;
      };
    for (let x of clear.sort((a, b) => b[0].renderOrder - a[0].renderOrder || a[2] - b[2])) {
      if (k > 0 && lots[k].cost > (1.08 * all) / n) k--;
      put(lots[k], x);
    }
    for (let x of over) put(lots[k], x);
    for (let x of solid.sort((a, b) => b[1] - a[1]))
      put(
        lots.slice(0, k + 1).reduce((a, b) => (b.cost < a.cost ? b : a)),
        x,
      );
    state.costs = lots.map((l) => Math.round(l.cost));
    return lots.map((l) => new Set(l.list));
  }
  function slice(w, h, ao) {
    let part = job.slices[job.at],
      first = job.at === 0,
      end = ++job.at === job.slices.length,
      hid = [],
      clear = renderer.autoClear,
      p = camera.position.clone(),
      q = camera.quaternion.clone(),
      proj = camera.projectionMatrix.clone(),
      T = back.t;
    if (first && (T.width !== w || T.height !== h)) T.setSize(w, h);
    scene.traverseVisible((o) => o.isMesh && !part.has(o) && hid.push(o));
    for (let o of hid) o.visible = false;
    // The lamps hang from the camera: it goes there itself.
    let pose = (p, q, proj) => {
      camera.position.copy(p);
      camera.quaternion.copy(q);
      camera.projectionMatrix.copy(proj);
      camera.projectionMatrixInverse.copy(proj).invert();
      camera.updateMatrixWorld();
    };
    pose(job.pos, job.turn, job.proj);
    posed();
    try {
      renderer.setRenderTarget(T);
      renderer.autoClear = first;
      renderer.render(scene, camera);
      renderer.autoClear = clear;
      if (end) {
        back.to.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        bake(T, ao);
        [front, back] = [back, front];
        front.ok = true;
        front.veil = job.veil;
        job = null;
        state.pictures++;
      }
    } finally {
      renderer.autoClear = clear;
      for (let o of hid) o.visible = true;
      pose(p, q, proj);
    }
  }
  function draw(material, to) {
    let { q, cam } = passes();
    q.material = material;
    renderer.setRenderTarget(to);
    renderer.render(q, cam);
  }
  function bake(T, ao) {
    let w = T.width,
      h = T.height,
      tw = Math.ceil(w / TILE),
      th = Math.ceil(h / TILE);
    if (baked.width !== w || baked.height !== h) baked.setSize(w, h);
    if (near.width !== tw || near.height !== th) near.setSize(tw, th), tiles.setSize(tw, th);
    usual(T, baked, ao);
    mNear.uniforms.tD.value = T.depthTexture;
    draw(mNear, near);
    draw(mTiles, tiles);
  }
  function warp() {
    let u = mWarp.uniforms,
      T = front.t;
    m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    u.zT.value = v3.copy(controls.target).applyMatrix4(m).z;
    u.G.value.copy(m).invert().premultiply(front.to);
    u.F.value.copy(u.G.value).invert();
    u.tD.value = T.depthTexture;
    u.veil.value = +front.veil;
    u.px.value.set(T.width, T.height);
    u.tk.value.set(T.width / TILE / tiles.width, T.height / TILE / tiles.height);
    draw(mWarp, null);
    if (live.visible) {
      let clear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.render(live, camera);
      renderer.autoClear = clear;
    }
  }

  return {
    state,
    set: (n) => {
      fixed = n > 1 ? Math.min(MOST, n) : 0;
      state.n = fixed || 1;
      lost();
    },
    // One frame in motion, at the scale k of the adaptive resolution. false: app.js draws it the usual way.
    draw(k, ao, moving) {
      let s = sign(),
        same = s === last,
        now = performance.now();
      last = s;
      if (!fixed) pace(now);
      // Not to the last digit: OrbitControls may never settle on it (viewMoved in app.js).
      rested = was && was.p.distanceTo(camera.position) < 1e-9 && was.q.toArray().every((x, i) => Math.abs(x - camera.quaternion.toArray()[i]) < 1e-9) ? rested + 1 : 0;
      let n = moving && same && rested < REST ? state.n : 1;
      if (n === 1) {
        lost();
        was = null;
        state.usual++;
        return false;
      }
      renderer.getDrawingBufferSize(size);
      let w = Math.max(1, Math.round(size.x * k * (1 + MARGIN))),
        h = Math.max(1, Math.round(size.y * k * (1 + MARGIN)));
      if (was && now - was.t > 250) lost(), (was = null); // another gesture: the picture is of the end of the last one
      if (job && job.slices.length !== n) job = null;
      if (!front.ok) job = null;
      if (!job) begin(front.ok ? n : 1);
      slice(w, h, ao);
      warp();
      was = { p: camera.position.clone(), q: camera.quaternion.clone(), t: now };
      state.shown++;
      again();
      return true;
    },
    dispose() {
      renderer.domElement.removeEventListener("webglcontextrestored", lost);
      for (let t of [front.t, back.t]) t.depthTexture.dispose(), t.dispose();
      for (let t of [baked, near, tiles, mNear, mTiles, mWarp]) t.dispose();
    },
  };
}
