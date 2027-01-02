import { Ve as DoubleSide, Fa as MeshPhongMaterial, vn as MeshPhysicalMaterial } from "../../vendor/three.bundle.js";
import { isLite, one } from "../coeur/scene.js";
import { RS, dm, wS } from "./vue-loin.js";

// ---- Matériau des os. Ivoire chaud non uniforme, grain fin et pores, petit brillant (vernis faible), lu par sommet dans
// l'attribut bo (outils/reliefs/cuire.py) : x = creux (occlusion et teinte plus jaune), y = rugosité des insertions, z = cartilage.
// Le grain est un bruit 3D sur la position monde (pas d'UV), effacé quand un pixel couvre plus d'un millimètre et demi.
// Une lumière rasante propre aux os (venue d'en haut à gauche de la vue) fait lire les reliefs ; les muscles n'en reçoivent pas.
// À la souris, l'image passe par une cible hors écran : les os y marquent leur alpha (0,99) et l'ombre de contact (aoDraw) n'y
// garde qu'un tiers de sa force, car elle tache de brun les petits reliefs ; l'occlusion des os vient alors de l'attribut bo.
// Les deux sont rangés dans les sommets compacts (packVertices) : décodés dans BONE_V.
// Os longs : ba (boneAxis) porte l'axe et la part de diaphyse. Le grain s'y étire en stries le long du corps de l'os ; les
// extrémités, spongieuses, sont plus poreuses et plus jaunes. La lumière est plafonnée à un ton d'ivoire : pas d'arête brûlée en blanc.
var BONE_V = [
    "#include <common>",
    `#include <common>
varying vec3 vBo;
varying vec4 vBa;
varying vec3 vWp;`,
    "#include <begin_vertex>",
    `#include <begin_vertex>
uint bow = uint(place.w);
vBo = vec3(float(bow & 255u) / 255.0, float(bow >> 8) / 255.0, vxBytes(vx.y).w); vBa = vxSigned(vx.z); vWp = transformed;`,
  ],
  BONE_F = `varying vec3 vBo;
varying vec4 vBa;
varying highp vec3 vWp;
highp float bHash(highp vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
highp vec4 bNoise(highp vec3 x){highp vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  highp float a=bHash(i),b=bHash(i+vec3(1,0,0)),c=bHash(i+vec3(0,1,0)),d=bHash(i+vec3(1,1,0)),e=bHash(i+vec3(0,0,1)),f1=bHash(i+vec3(1,0,1)),g=bHash(i+vec3(0,1,1)),h=bHash(i+vec3(1,1,1));
  highp float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f1,k7=-a+b+c-d+e-f1-g+h;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
    du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}`,
  BONE_N = `
  float bCav=vBo.x*.8,bRug=vBo.y,bCart=vBo.z;
  float bFade=(1.-bCart)*(1.-smoothstep(5e-4,1.5e-3,length(fwidth(vWp))));
  highp vec3 bD=vBa.xyz,bQ=vWp-bD*dot(vWp,bD)*.88;
  float bLong=dot(bD,bD),bSh=vBa.w*bLong,bEp=bLong-bSh;
  // From afar bFade is zero: the fine grain and the pores have no weight, and are not computed.
  vec4 bG=vec4(0.);
  if(bFade>0.){
    bG=bNoise(bQ*650.);
    #ifndef BONE_LITE
    bG+=.5*bNoise(bQ*1700.+7.);
    #endif
  }
  vec4 bM=bNoise(vWp*48.+3.);
  vec3 bGr=(bG.yzw-bD*dot(bG.yzw,bD)*.88)*(mix(.05,.24,bRug)+.06*bSh)*bFade+bM.yzw*.06*(1.-bCart);
  vec3 bGv=(viewMatrix*vec4(bGr,0.)).xyz;
  normal=normalize(normal-(bGv-dot(bGv,normal)*normal));
  float bL=bNoise(vWp*13.).x*.6+bM.x*.4;
  vec3 bTint=mix(vec3(1.),vec3(.95,.87,.72),smoothstep(.4,.8,bL)*.7)*(1.+.05*(bL-.5));
  bTint*=mix(vec3(1.),vec3(.95,.9,.8),.6*bEp)*(1.-.07*bSh*bFade*smoothstep(.6,1.2,bG.x));
  bTint=mix(bTint,bTint*vec3(.9,.82,.66),bCav*.7);
  float bPo=0.;
  highp vec3 bPc=vWp*700.,bPi=floor(bPc);
  if(bFade>0.&&bHash(bPi+11.)>=.975-.05*bEp){
    vec3 bPj=vec3(bHash(bPi+3.),bHash(bPi+5.),bHash(bPi+9.))-.5;
    float bPr=.08+.14*bHash(bPi+13.);
    bPo=smoothstep(bPr,bPr*.4,length(fract(bPc)-.5-bPj*.5))*bFade;
  }
  bTint*=1.-.3*bPo;
  diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.7,.77,.79),.55)*(1.-.2*bCav),diffuseColor.rgb*bTint,1.-bCart);
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+.12*bRug-.12*bCart+.08*bPo,.05,1.);
  #endif
  diffuseColor.rgb*=mix(.6,1.,smoothstep(0.,.65,abs(dot(normal,normalize(vViewPosition)))));`,
  BONE_AO = `
  { float bAo=1.-.5*bCav; reflectedLight.indirectDiffuse*=bAo; reflectedLight.indirectSpecular*=bAo; reflectedLight.directDiffuse*=1.-.12*bCav; }`,
  BONE_RAKE = `
  { vec3 bLd=normalize(vec3(-.55,.75,.35)); outgoingLight+=diffuseColor.rgb*max(dot(normal,bLd),0.)*.32*(1.-.5*bCav);
    vec3 bB=max(diffuseColor.rgb,vec3(.02)),bX=outgoingLight/bB;
    outgoingLight=mix(outgoingLight,bB*(min(bX,1.)+.3*(1.-exp(-max(bX-1.,0.)/.3))),1.-.5*bCart); }
#include <opaque_fragment>
  #ifdef BONE_MASK
  gl_FragColor.a=.99;
  #endif`;
function boneMat() {
  let m = isLite
    ? new MeshPhongMaterial({
        vertexColors: true,
        side: DoubleSide,
        shininess: 30,
        specular: 2500640,
      })
    : new MeshPhysicalMaterial({
        vertexColors: true,
        side: DoubleSide,
        roughness: 0.5,
        metalness: 0,
        clearcoat: 0.12,
        clearcoatRoughness: 0.4,
      });
  m.onBeforeCompile = (t) => {
    if (isLite) t.fragmentShader = "#define BONE_LITE\n" + t.fragmentShader;
    if (one) t.fragmentShader = "#define BONE_MASK\n" + t.fragmentShader;
    t.vertexShader = t.vertexShader.replace(BONE_V[0], BONE_V[1]).replace(BONE_V[2], BONE_V[3]);
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", "#include <common>\n" + BONE_F)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>" + BONE_N)
      .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\n  clearcoatNormal=normal;")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>" + BONE_AO)
      .replace("#include <opaque_fragment>", BONE_RAKE);
  };
  m.customProgramCacheKey = () => "bone5";
  return m;
}
function CS(i, t) {
  let e = dm.get(i);
  if (!e) {
    let n = i.color.clone(),
      s = 0,
      fb = 0;
    if (t) {
      if (/tendon/i.test(i.name)) {
        n.copy(RS);
        s = 0.2;
        fb = 1;
      } else if (!/ligament|bursa|cartilage|capsule/i.test(i.name)) {
        n.copy(wS).multiplyScalar(0.94 + ([...i.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 13) / 100);
        s = 0.2;
      }
    }
    e = {
      r: Math.round(n.r * 255),
      g: Math.round(n.g * 255),
      b: Math.round(n.b * 255),
      amp: s,
      fb,
    };
    dm.set(i, e);
  }
  return e;
}

export { CS, boneMat };
