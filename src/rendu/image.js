import {
  wa as DepthTexture,
  Ve as DoubleSide,
  yt as Matrix4,
  ge as Mesh,
  ur as OrthographicCamera,
  Aa as PlaneGeometry,
  $n as ShaderMaterial,
  pt as Vector2,
  mi as WebGLRenderTarget,
} from "../../vendor/three.bundle.js";
import { FX, FXU } from "./reglages.js";
import { chunks } from "../coeur/etat.js";
import { motion } from "../coeur/modes.js";
import { camera, controls, landmarkMarker, msaa, one, renderer, rsc, scene, setNeedsRender } from "../coeur/scene.js";
import { entre, motionSides } from "./allegements.js";
import { fT, materials, withPlace } from "./materiaux.js";
import { coupeJob, setCoupeJob } from "./image-fixe.js";
import { noAo } from "./resolution.js";
import { vus } from "./vue-loin.js";
import { addMotionShader } from "./deformations.js";

// ---- Contact shadows (screen-space ambient occlusion). Two neighbouring muscles are lit alike up to their common edge, so the relief
// reads flat; the grooves between structures and the hollows of a surface are darkened. Computed from the depth of what is drawn, not
// baked on the meshes: hiding a muscle (dissection) must not leave the one under it in the dark.
// 1. Depth of the opaque structures (ghosted layers, the fascia veil and the marker do not write depth).
// 2. Occlusion per pixel at half resolution: 14 samples on a spiral disc of world radius 1.4 cm (wider from far away, so the whole body
//    keeps its volume), each occluding by how far it rises above the tangent plane, fading to nothing at the radius. Normals from depth
//    differences. From near, the disc is held at a tenth of the image: the shadow must then fade at the edge of that disc (R), not at
//    1.4 cm. Otherwise far samples keep their full weight, and dark grainy veils with a hard edge surround whatever stands in front.
// 3. The image is multiplied by the occlusion, blurred 4 x 4 (the size of the sample rotation pattern) between pixels of like depth.
//    Shadows are warm, not grey. The canvas alpha is kept.
// In motion: 8 samples, and 4 filtered reads for the blur, placed so that they weigh the same 4 x 4.
// ---- Frame pipeline. Measured on an integrated GPU with the detailed models (3 to 4 million triangles, several per pixel): a pass
// over the geometry costs about 10 ms whatever its resolution or shader, 4x multisampling 8 ms more (mostly its resolve), and reading
// the depth of a multisampled target back (a blit) as much as a pass. Drawing depth, then the multisampled scene, left no time: the
// app used to drop to 60 % resolution without shadows as soon as the camera moved. The scene now goes (one) to an
// offscreen target, flagged isXRRenderTarget so that three.js tone-maps and encodes it exactly as on screen, and one full-screen quad
// copies it to the canvas times the occlusion (the canvas needs neither antialiasing nor depth). Two targets:
// - R, a still frame: multisampled as the canvas was, its depth resolved for step 2. Slow, and the same image as before.
// - M, a frame in motion (mot: the camera moved, or frames follow each other): no multisampling, so its depth texture is the one
//   the scene was drawn with and the geometry is drawn once. Full resolution, shadows on; edges are smoothed in the quad (FXAA).
//   The adaptive resolution (rsc, see Pm) shrinks this target only, the quad upscales.
// Touch devices had kept the older way until it was measured on a phone (Mali-G68, bones and muscles, the whole body turning: 41 images
// per second at 85 % resolution without shadows, against 46 at full resolution with them). ?deux-passes in the URL brings it back on a
// touch screen, to compare on another phone: depth in a pass of its own at half resolution (R), the scene straight to the antialiased
// canvas, the quad blended over it, and the shadows dropped in motion, before any resolution, if the phone cannot follow (noAo, see RSL).
// For the bench: FX.draw() draws one frame, FX.mot forces the motion (true) or still (false) variant, FX.aa = false leaves the
// motion frame unsmoothed, FX.st is [adaptive resolution level (index in RSL), last frame drawn as motion, shadows dropped, scale], FX.pin
// holds that level (a number), or gives it back to the adaptive resolution, from the start (null).
var aoS = null,
  mot = false;
// Passe de profondeur du chemin tactile : écrit alpha .99 sur les os pour que l'AO d'écran y reste léger (comme BONE_MASK).
function boneDepth() {
  let m = new ShaderMaterial({
    clipping: true,
    side: DoubleSide,
    uniforms: {
      bm: {
        value: 1,
      },
    },
    vertexShader:
      "#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}",
    fragmentShader:
      "#include <clipping_planes_pars_fragment>\nuniform float bm;void main(){\n#include <clipping_planes_fragment>\ngl_FragColor=vec4(0.,0.,0.,bm);}",
  });
  m.onBeforeRender = (r, s, c, g, o) => {
    let b = o.material === materials.bone ? 0.99 : 1;
    if (b !== m.uniforms.bm.value) {
      m.uniforms.bm.value = b;
      m.uniformsNeedUpdate = true;
    }
  };
  addMotionShader(m);
  withPlace(m);
  return m;
}
function aoInit() {
  let T = (s) =>
      Object.assign(
        new WebGLRenderTarget(1, 1, {
          depthTexture: new DepthTexture(1, 1),
          samples: s,
          internalFormat: "RGBA8",
          colorSpace: renderer.outputColorSpace,
        }),
        {
          isXRRenderTarget: true,
        },
      ),
    R = one
      ? T(msaa ? 4 : 0)
      : new WebGLRenderTarget(1, 1, {
          depthTexture: new DepthTexture(1, 1),
        }),
    M = one ? T(0) : null,
    A = new WebGLRenderTarget(1, 1, {
      depthBuffer: false,
    }),
    vs = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
    mk = (fs, u, x) =>
      new ShaderMaterial(
        Object.assign(
          {
            vertexShader: vs,
            fragmentShader: fs,
            uniforms: u,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          },
          x,
        ),
      ),
    // Depth is read a quarter of a pixel off centre: when the depth texture is twice the size of this pass, the centre falls on the corner of four texels.
    mA = mk(
      `uniform sampler2D tD;uniform mat4 pI;uniform vec2 px;uniform float rad,prj,asp,mo;varying vec2 vUv;
vec3 P3(vec2 u){vec4 p=pI*vec4(u*2.-1.,textureLod(tD,u+px*.25,0.).x*2.-1.,1.);return p.xyz/p.w;}
void main(){
if(textureLod(tD,vUv+px*.25,0.).x>=1.){gl_FragColor=vec4(1.);return;}
vec3 P=P3(vUv),r=P3(vUv+vec2(px.x,0.))-P,l=P-P3(vUv-vec2(px.x,0.)),u=P3(vUv+vec2(0.,px.y))-P,d=P-P3(vUv-vec2(0.,px.y));
vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
float rs=min(rad*prj/-P.z,.1),R=rs*-P.z/prj,n=fract((mod(gl_FragCoord.x,4.)*5.+mod(gl_FragCoord.y,4.)*7.)/16.),o=0.;
int nS=mo>.5?8:14;float nF=float(nS);for(int i=0;i<nS;i++){float f=(float(i)+.5)/nF,a=6.2831853*n+float(i)*2.3999632;vec3 v=P3(vUv+vec2(cos(a)/asp,sin(a))*sqrt(f)*rs)-P;float l2=dot(v,v);
o+=max(0.,dot(N,v)*inversesqrt(l2+1e-9)-.12)*max(0.,1.-l2/(R*R));}
gl_FragColor=vec4(vec3(1.-clamp(o/nF*5.,0.,1.)*smoothstep(1.,3.,rs/px.y)),1.);}`,
      {
        mo: FXU.m,
        tD: {
          value: null,
        },
        pI: {
          value: new Matrix4(),
        },
        px: {
          value: new Vector2(),
        },
        rad: {
          value: 0.014,
        },
        prj: {
          value: 1,
        },
        asp: {
          value: 1,
        },
      },
    ),
    // In motion (mo), four reads each between four texels of the occlusion, instead of sixteen. They must fall right on the corners of those texels
    // (c0): only then is it the plain mean of 4 x 4, which wipes out the rotation pattern of the samples. Off the corners a fine grid was left, that
    // crawled over the pale tendons as soon as the body turned. The depth is read a quarter of a texel aside, off the corner.
    bl =
      "float s=0.,w=0.;int n=mo>.5?2:4;vec2 c0=mo>.5?floor(vUv/px+.5)*px:vUv,dq=mo>.5?px*.25:vec2(0.);for(int j=0;j<n;j++)for(int i=0;i<n;i++){vec2 u=c0+(mo>.5?vec2(float(i),float(j))*2.-1.:vec2(float(i),float(j))-1.5)*px;float k=max(.02,1.-abs((1.-textureLod(tD,u+dq,0.).x)/d0-1.)*25.);s+=textureLod(tA,u,0.).x*k;w+=k;}vec3 o=mix(vec3(.30,.17,.16),vec3(1.),s/w);",
    // FXAA 3.11 (T. Lottes), quality variant with a short search, on the encoded colour (cp: its texel). The sub-pixel term is kept low:
    // it is the one that softens texture detail, and the fibres must stay as sharp in motion as at rest.
    fx = `float lm(vec2 u){return dot(textureLod(tC,u,0.).rgb,vec3(.299,.587,.114));}
vec4 fxaa(){vec4 c=textureLod(tC,vUv,0.);
float m=dot(c.rgb,vec3(.299,.587,.114)),n=lm(vUv+vec2(0.,cp.y)),s=lm(vUv-vec2(0.,cp.y)),e=lm(vUv+vec2(cp.x,0.)),w=lm(vUv-vec2(cp.x,0.));
float hi=max(m,max(max(n,s),max(e,w))),rg=hi-min(m,min(min(n,s),min(e,w)));
if(rg<max(.04,hi*.15))return c;
float ne=lm(vUv+cp),nw=lm(vUv+vec2(-cp.x,cp.y)),se=lm(vUv+vec2(cp.x,-cp.y)),sw=lm(vUv-cp);
bool hz=abs(nw+sw-2.*w)+abs(n+s-2.*m)*2.+abs(ne+se-2.*e)>=abs(nw+ne-2.*n)+abs(w+e-2.*m)*2.+abs(sw+se-2.*s);
float l1=hz?s:w,l2=hz?n:e,g=.25*max(abs(l1-m),abs(l2-m)),st=hz?cp.y:cp.x,la;
if(abs(l1-m)>=abs(l2-m)){st=-st;la=.5*(l1+m);}else la=.5*(l2+m);
vec2 uv=vUv+(hz?vec2(0.,st*.5):vec2(st*.5,0.)),o=hz?vec2(cp.x,0.):vec2(0.,cp.y),a=uv-o,b=uv+o;
float ea=lm(a)-la,eb=lm(b)-la;bool da=abs(ea)>=g,db=abs(eb)>=g;
for(int i=0;i<5;i++){if(da&&db)break;float q=i<2?1.5:i<4?2.:4.;
if(!da){a-=o*q;ea=lm(a)-la;da=abs(ea)>=g;}
if(!db){b+=o*q;eb=lm(b)-la;db=abs(eb)>=g;}}
float d1=hz?vUv.x-a.x:vUv.y-a.y,d2=hz?b.x-vUv.x:b.y-vUv.y,f=((d1<d2?ea:eb)<0.)!=(m<la)?.5-min(d1,d2)/(d1+d2):0.;
float sp=smoothstep(0.,1.,clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m)/rg,0.,1.));f=max(f,sp*sp*.35);
return textureLod(tC,vUv+(hz?vec2(0.,f*st):vec2(f*st,0.)),0.);}`,
    mC = mk(
      "uniform sampler2D tA,tD,tC;uniform vec2 px,cp;uniform float on,aa,mo;varying vec2 vUv;" +
        (one
          ? fx +
            "void main(){float d0=1.-textureLod(tD,vUv,0.).x;vec4 c=aa>.5?fxaa():textureLod(tC,vUv,0.);if(on<.5||d0<=0.){gl_FragColor=c;return;}" +
            bl +
            "float bm=step(.95,c.a)*step(c.a,.995);gl_FragColor=vec4(c.rgb*mix(o,vec3(1.),bm*.65),max(c.a,bm));}"
          : "void main(){float d0=1.-textureLod(tD,vUv,0.).x;if(d0<=0.)discard;" +
            bl +
            "float a=textureLod(tC,vUv,0.).a,bm=step(.95,a)*step(a,.995);gl_FragColor=vec4(mix(o,vec3(1.),bm*.65),1.);}"),
      {
        mo: FXU.m,
        tA: {
          value: A.texture,
        },
        tD: {
          value: null,
        },
        tC: {
          value: null,
        },
        px: {
          value: new Vector2(),
        },
        cp: {
          value: new Vector2(),
        },
        on: {
          value: 1,
        },
        aa: {
          value: 0,
        },
      },
      one
        ? {}
        : {
            blending: 5,
            blendSrc: 200,
            blendDst: 202,
            blendSrcAlpha: 200,
            blendDstAlpha: 201,
          },
    ),
    q = new Mesh(new PlaneGeometry(2, 2), mA);
  q.frustumCulled = false;
  return {
    R,
    M,
    A,
    mA,
    mC,
    q,
    cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    dm: boneDepth(),
    sz: new Vector2(),
  };
}
// The fibre textures are read with the anisotropy of the graphics chip (16 on most: up to 16 reads in one on a surface seen at an angle), but
// with 2 in a frame in motion: the fibres soften a little on the edge of the muscles. It is a setting of the texture, not a shader.
var fibAni = 0; // the setting in force, 0 until the textures are sent
function fibSharp(still) {
  let x = renderer.extensions.get("EXT_texture_filter_anisotropic"),
    most = renderer.capabilities.getMaxAnisotropy(),
    n = still ? most : Math.min(2, most);
  if (!x || n === fibAni) return;
  let gl = renderer.getContext(),
    sent = Object.values(fT).map((t) => t.image && renderer.properties.get(t).__webglTexture);
  if (!sent.every(Boolean)) return;
  for (let t of sent) {
    renderer.state.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, n);
  }
  fibAni = n;
}
// part: draws the scene in place of three.js, for a slice of the still image (see FX.coupe); false when more slices are to come.
function aoDraw(part) {
  if (!part) setCoupeJob(null);
  FXU.w.value = +FX.wet;
  FXU.b.value = +FX.fas;
  let ao = FX.ao && !noAo;
  if (!one && !ao) {
    renderer.render(scene, camera);
    return;
  }
  if (!aoS) aoS = aoInit();
  let { R, M, A, mA, mC, q, cam, dm, sz } = aoS,
    mo = one && (FX.mot == null ? mot : FX.mot),
    D = mo ? M : R,
    k = mo ? rsc : 1,
    lisse = mo && msaa && FX.lisse;
  if (mo && D.samples !== (lisse ? 4 : 0)) {
    D.samples = lisse ? 4 : 0;
    D.dispose();
  }
  FXU.m.value = mo ? (FX.fine ? 1 : 2) : 0;
  if (vus) vus.frame(mo);
  fibSharp(!mo);
  FXU.l.value = mo && FX.lect ? 0.5 : 0;
  if (mo) {
    motionSides(true);
    if (entre && entre.draw(k, ao, !motion.on)) return void motionSides(false); // see Images in between
  }
  renderer.getDrawingBufferSize(sz);
  let dw = Math.max(1, one ? Math.round(sz.x * k) : sz.x >> 1),
    dh = Math.max(1, one ? Math.round(sz.y * k) : sz.y >> 1),
    w = one ? Math.max(1, dw >> 1) : dw,
    h = one ? Math.max(1, dh >> 1) : dh,
    u = mA.uniforms,
    v = mC.uniforms;
  if (D.width !== dw || D.height !== dh) D.setSize(dw, dh);
  if (A.width !== w || A.height !== h) A.setSize(w, h);
  renderer.setRenderTarget(D);
  if (part) {
    if (!part(D)) return;
  } else if (one) {
    renderer.render(scene, camera);
    if (mo) motionSides(false);
  } else {
    let hid = [];
    for (let c of chunks) {
      if (c.mesh.visible && c.mesh.material.transparent) {
        c.mesh.visible = false;
        hid.push(c.mesh);
      }
    }
    if (landmarkMarker.visible) {
      landmarkMarker.visible = false;
      hid.push(landmarkMarker);
    }
    scene.overrideMaterial = dm;
    renderer.clear();
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    for (let m of hid) m.visible = true;
  }
  if (ao) {
    u.tD.value = D.depthTexture;
    u.pI.value.copy(camera.projectionMatrixInverse);
    u.px.value.set(1 / w, 1 / h);
    u.asp.value = w / h;
    u.prj.value = camera.projectionMatrix.elements[5] * 0.5;
    u.rad.value = 0.014 * Math.min(3, Math.max(1, camera.position.distanceTo(controls.target) / 0.5));
    q.material = mA;
    renderer.setRenderTarget(A);
    renderer.render(q, cam);
  }
  renderer.setRenderTarget(null);
  v.tD.value = D.depthTexture;
  v.tC.value = D.texture;
  v.px.value.set(1 / w, 1 / h);
  v.cp.value.set(1 / dw, 1 / dh);
  v.on.value = +ao;
  v.aa.value = +(mo && msaa && FX.aa && !lisse);
  q.material = mC;
  if (one) renderer.render(q, cam);
  else {
    renderer.render(scene, camera);
    let ac = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(q, cam);
    renderer.autoClear = ac;
  }
}
FX.draw = () => {
  if (coupeJob) setNeedsRender(true); // it drops the still image being built
  aoDraw();
};

// What other files change here (an import is read-only).
function setAoS(v) {
  return (aoS = v);
}
function setMot(v) {
  return (mot = v);
}
function setFibAni(v) {
  return (fibAni = v);
}

export { aoDraw, aoInit, aoS, mot, setAoS, setFibAni, setMot };
