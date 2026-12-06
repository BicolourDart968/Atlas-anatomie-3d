var _s={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},xs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},qm=0,Sf=1,Ym=2;var Xd=1,Zm=2,li=3,yn=0,Ke=1,Ve=2,Fi=0,$s=1,bf=2,Tf=3,Af=4,Km=5,ls=100,$m=101,Jm=102,jm=103,Qm=104,tg=200,eg=201,ng=202,ig=203,yl=204,vl=205,sg=206,rg=207,og=208,ag=209,cg=210,lg=211,ug=212,hg=213,fg=214,Ml=0,Sl=1,bl=2,tr=3,Tl=4,Al=5,El=6,wl=7,Du=0,dg=1,pg=2,Bi=0,mg=1,gg=2,_g=3,xg=4,yg=5,vg=6,Mg=7,Ef="attached",Sg="detached",qd=300,er=301,nr=302,Rl=303,Cl=304,qa=306,fs=1e3,ui=1001,Qr=1002,$e=1003,Nu=1004;var Zs=1005;var an=1006,Kr=1007;var Kn=1008;var di=1009,Yd=1010,Zd=1011,to=1012,Uu=1013,zi=1014,_n=1015,fo=1016,Ou=1017,Fu=1018,ir=1020,Kd=35902,$d=1021,Jd=1022,cn=1023,jd=1024,Qd=1025,Js=1026,sr=1027,Bu=1028,Ya=1029,tp=1030,zu=1031;var ku=1033,da=33776,pa=33777,ma=33778,ga=33779,Pl=35840,Il=35841,Ll=35842,Dl=35843,Nl=36196,Ul=37492,Ol=37496,Fl=37808,Bl=37809,zl=37810,kl=37811,Vl=37812,Hl=37813,Gl=37814,Wl=37815,Xl=37816,ql=37817,Yl=37818,Zl=37819,Kl=37820,$l=37821,_a=36492,Jl=36494,jl=36495,ep=36283,Ql=36284,tu=36285,eu=36286;var rr=2300,or=2301,Bc=2302,wf=2400,Rf=2401,Cf=2402,bg=2500;var np=0,Za=1,po=2,Tg=3200,Ag=3201;var Vu=0,Eg=1,Ui="",Ae="srgb",ke="srgb-linear",Ka="linear",ce="srgb";var Ds=7680;var Pf=519,wg=512,Rg=513,Cg=514,ip=515,Pg=516,Ig=517,Lg=518,Dg=519,nu=35044;var If="300 es",hi=2e3,xa=2001,pi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Lf=1234567,$r=Math.PI/180,ar=180/Math.PI;function Bn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(qe[i&255]+qe[i>>8&255]+qe[i>>16&255]+qe[i>>24&255]+"-"+qe[t&255]+qe[t>>8&255]+"-"+qe[t>>16&15|64]+qe[t>>24&255]+"-"+qe[e&63|128]+qe[e>>8&255]+"-"+qe[e>>16&255]+qe[e>>24&255]+qe[n&255]+qe[n>>8&255]+qe[n>>16&255]+qe[n>>24&255]).toLowerCase()}function ze(i,t,e){return Math.max(t,Math.min(e,i))}function Hu(i,t){return(i%t+t)%t}function Ng(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Ug(i,t,e){return i!==t?(e-i)/(t-i):0}function Jr(i,t,e){return(1-e)*i+e*t}function Og(i,t,e,n){return Jr(i,t,1-Math.exp(-e*n))}function Fg(i,t=1){return t-Math.abs(Hu(i,t*2)-t)}function Bg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function zg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function kg(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Vg(i,t){return i+Math.random()*(t-i)}function Hg(i){return i*(.5-Math.random())}function Gg(i){i!==void 0&&(Lf=i);let t=Lf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Wg(i){return i*$r}function Xg(i){return i*ar}function qg(i){return(i&i-1)===0&&i!==0}function Yg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Zg(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Kg(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),u=o((t+n)/2),h=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*u,c*h,c*f,a*l);break;case"YZY":i.set(c*f,a*u,c*h,a*l);break;case"ZXZ":i.set(c*h,c*f,a*u,a*l);break;case"XZX":i.set(a*u,c*g,c*d,a*l);break;case"YXY":i.set(c*d,a*u,c*g,a*l);break;case"ZYZ":i.set(c*g,c*d,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Fn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ae(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ys={DEG2RAD:$r,RAD2DEG:ar,generateUUID:Bn,clamp:ze,euclideanModulo:Hu,mapLinear:Ng,inverseLerp:Ug,lerp:Jr,damp:Og,pingpong:Fg,smoothstep:Bg,smootherstep:zg,randInt:kg,randFloat:Vg,randFloatSpread:Hg,seededRandom:Gg,degToRad:Wg,radToDeg:Xg,isPowerOfTwo:qg,ceilPowerOfTwo:Yg,floorPowerOfTwo:Zg,setQuaternionFromProperEuler:Kg,normalize:ae,denormalize:Fn},pt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ze(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Dt=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],g=n[8],_=s[0],m=s[3],p=s[6],y=s[1],v=s[4],x=s[7],T=s[2],w=s[5],E=s[8];return r[0]=o*_+a*y+c*T,r[3]=o*m+a*v+c*w,r[6]=o*p+a*x+c*E,r[1]=l*_+u*y+h*T,r[4]=l*m+u*v+h*w,r[7]=l*p+u*x+h*E,r[2]=f*_+d*y+g*T,r[5]=f*m+d*v+g*w,r[8]=f*p+d*x+g*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,f=a*c-u*r,d=l*r-o*c,g=e*h+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/g;return t[0]=h*_,t[1]=(s*l-u*n)*_,t[2]=(a*n-s*o)*_,t[3]=f*_,t[4]=(u*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=d*_,t[7]=(n*c-l*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(zc.makeScale(t,e)),this}rotate(t){return this.premultiply(zc.makeRotation(-t)),this}translate(t,e){return this.premultiply(zc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zc=new Dt;function sp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function eo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function $g(){let i=eo("canvas");return i.style.display="block",i}var Df={};function Yr(i){i in Df||(Df[i]=!0,console.warn(i))}function Jg(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function jg(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Qg(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var kt={enabled:!0,workingColorSpace:ke,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ce&&(i.r=fi(i.r),i.g=fi(i.g),i.b=fi(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ce&&(i.r=js(i.r),i.g=js(i.g),i.b=js(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ui?Ka:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function fi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function js(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Nf=[.64,.33,.3,.6,.15,.06],Uf=[.2126,.7152,.0722],Of=[.3127,.329],Ff=new Dt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Bf=new Dt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);kt.define({[ke]:{primaries:Nf,whitePoint:Of,transfer:Ka,toXYZ:Ff,fromXYZ:Bf,luminanceCoefficients:Uf,workingColorSpaceConfig:{unpackColorSpace:Ae},outputColorSpaceConfig:{drawingBufferColorSpace:Ae}},[Ae]:{primaries:Nf,whitePoint:Of,transfer:ce,toXYZ:Ff,fromXYZ:Bf,luminanceCoefficients:Uf,outputColorSpaceConfig:{drawingBufferColorSpace:Ae}}});var Ns,iu=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ns===void 0&&(Ns=eo("canvas")),Ns.width=t.width,Ns.height=t.height;let n=Ns.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ns}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=eo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=fi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(fi(e[n]/255)*255):e[n]=fi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},t_=0,ya=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:t_++}),this.uuid=Bn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(kc(s[o].image)):r.push(kc(s[o]))}else r=kc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function kc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?iu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var e_=0,He=class i extends pi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ui,s=ui,r=an,o=Kn,a=cn,c=di,l=i.DEFAULT_ANISOTROPY,u=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:e_++}),this.uuid=Bn(),this.name="",this.source=new ya(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Dt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==qd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case fs:t.x=t.x-Math.floor(t.x);break;case ui:t.x=t.x<0?0:1;break;case Qr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case fs:t.y=t.y-Math.floor(t.y);break;case ui:t.y=t.y<0?0:1;break;case Qr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};He.DEFAULT_IMAGE=null;He.DEFAULT_MAPPING=qd;He.DEFAULT_ANISOTROPY=1;var Qt=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,x=(d+1)/2,T=(p+1)/2,w=(u+f)/4,E=(h+_)/4,P=(g+m)/4;return v>x&&v>T?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=w/n,r=E/n):x>T?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=w/s,r=P/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=E/r,s=P/r),this.set(n,s,r,e),this}let y=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(f-u)*(f-u));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(h-_)/y,this.z=(f-u)/y,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},su=class extends pi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Qt(0,0,t,e),this.scissorTest=!1,this.viewport=new Qt(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:an,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new He(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new ya(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},mi=class extends su{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},va=class extends He{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ru=class extends He{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ln=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[o+0],d=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=_;return}if(h!==_||c!==f||l!==d||u!==g){let m=1-a,p=c*f+l*d+u*g+h*_,y=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){let T=Math.sqrt(v),w=Math.atan2(T,p*y);m=Math.sin(m*w)/T,a=Math.sin(a*w)/T}let x=a*y;if(c=c*m+f*x,l=l*m+d*x,u=u*m+g*x,h=h*m+_*x,m===1-a){let T=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=T,l*=T,u*=T,h*=T}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+u*h+c*d-l*f,t[e+1]=c*g+u*f+l*h-a*d,t[e+2]=l*g+u*d+a*f-c*h,t[e+3]=u*g-a*h-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),h=a(r/2),f=c(n/2),d=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*u*h+l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h+f*d*g;break;case"YZX":this._x=f*u*h+l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h-f*d*g;break;case"XZY":this._x=f*u*h-l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ze(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-e)*u)/l,f=Math.sin(e*u)/l;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Vc.copy(this).projectOnVector(t),this.sub(Vc)}reflect(t){return this.sub(Vc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ze(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Vc=new C,zf=new ln,Vt=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Nn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Nn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Nn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Nn):Nn.fromBufferAttribute(r,o),Nn.applyMatrix4(t.matrixWorld),this.expandByPoint(Nn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Fo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Fo.copy(n.boundingBox)),Fo.applyMatrix4(t.matrixWorld),this.union(Fo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Nn),Nn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Br),Bo.subVectors(this.max,Br),Us.subVectors(t.a,Br),Os.subVectors(t.b,Br),Fs.subVectors(t.c,Br),Ci.subVectors(Os,Us),Pi.subVectors(Fs,Os),ts.subVectors(Us,Fs);let e=[0,-Ci.z,Ci.y,0,-Pi.z,Pi.y,0,-ts.z,ts.y,Ci.z,0,-Ci.x,Pi.z,0,-Pi.x,ts.z,0,-ts.x,-Ci.y,Ci.x,0,-Pi.y,Pi.x,0,-ts.y,ts.x,0];return!Hc(e,Us,Os,Fs,Bo)||(e=[1,0,0,0,1,0,0,0,1],!Hc(e,Us,Os,Fs,Bo))?!1:(zo.crossVectors(Ci,Pi),e=[zo.x,zo.y,zo.z],Hc(e,Us,Os,Fs,Bo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Nn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Nn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ii),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},ii=[new C,new C,new C,new C,new C,new C,new C,new C],Nn=new C,Fo=new Vt,Us=new C,Os=new C,Fs=new C,Ci=new C,Pi=new C,ts=new C,Br=new C,Bo=new C,zo=new C,es=new C;function Hc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){es.fromArray(i,r);let a=s.x*Math.abs(es.x)+s.y*Math.abs(es.y)+s.z*Math.abs(es.z),c=t.dot(es),l=e.dot(es),u=n.dot(es);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var n_=new Vt,zr=new C,Gc=new C,Se=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):n_.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zr.subVectors(t,this.center);let e=zr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(zr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Gc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zr.copy(t.center).add(Gc)),this.expandByPoint(zr.copy(t.center).sub(Gc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},si=new C,Wc=new C,ko=new C,Ii=new C,Xc=new C,Vo=new C,qc=new C,zn=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,si)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=si.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(si.copy(this.origin).addScaledVector(this.direction,e),si.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Wc.copy(t).add(e).multiplyScalar(.5),ko.copy(e).sub(t).normalize(),Ii.copy(this.origin).sub(Wc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ko),a=Ii.dot(this.direction),c=-Ii.dot(ko),l=Ii.lengthSq(),u=Math.abs(1-o*o),h,f,d,g;if(u>0)if(h=o*c-a,f=o*a-c,g=r*u,h>=0)if(f>=-g)if(f<=g){let _=1/u;h*=_,f*=_,d=h*(h+o*f+2*a)+f*(o*h+f+2*c)+l}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f<=-g?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=g?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Wc).addScaledVector(ko,f),d}intersectSphere(t,e){si.subVectors(t.center,this.origin);let n=si.dot(this.direction),s=si.dot(si)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,si)!==null}intersectTriangle(t,e,n,s,r){Xc.subVectors(e,t),Vo.subVectors(n,t),qc.crossVectors(Xc,Vo);let o=this.direction.dot(qc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ii.subVectors(this.origin,t);let c=a*this.direction.dot(Vo.crossVectors(Ii,Vo));if(c<0)return null;let l=a*this.direction.dot(Xc.cross(Ii));if(l<0||c+l>o)return null;let u=-a*Ii.dot(qc);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yt=class i{constructor(t,e,n,s,r,o,a,c,l,u,h,f,d,g,_,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,u,h,f,d,g,_,m)}set(t,e,n,s,r,o,a,c,l,u,h,f,d,g,_,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Bs.setFromMatrixColumn(t,0).length(),r=1/Bs.setFromMatrixColumn(t,1).length(),o=1/Bs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,d=o*h,g=a*u,_=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=d+g*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=g+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,d=c*h,g=l*u,_=l*h;e[0]=f+_*a,e[4]=g*a-d,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-g,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,d=c*h,g=l*u,_=l*h;e[0]=f-_*a,e[4]=-o*h,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*u,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,d=o*h,g=a*u,_=a*h;e[0]=c*u,e[4]=g*l-d,e[8]=f*l+_,e[1]=c*h,e[5]=_*l+f,e[9]=d*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,g=a*c,_=a*l;e[0]=c*u,e[4]=_-f*h,e[8]=g*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=d*h+g,e[10]=f-_*h}else if(t.order==="XZY"){let f=o*c,d=o*l,g=a*c,_=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=f*h+_,e[5]=o*u,e[9]=d*h-g,e[2]=g*h-d,e[6]=a*u,e[10]=_*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(i_,t,s_)}lookAt(t,e,n){let s=this.elements;return mn.subVectors(t,e),mn.lengthSq()===0&&(mn.z=1),mn.normalize(),Li.crossVectors(n,mn),Li.lengthSq()===0&&(Math.abs(n.z)===1?mn.x+=1e-4:mn.z+=1e-4,mn.normalize(),Li.crossVectors(n,mn)),Li.normalize(),Ho.crossVectors(mn,Li),s[0]=Li.x,s[4]=Ho.x,s[8]=mn.x,s[1]=Li.y,s[5]=Ho.y,s[9]=mn.y,s[2]=Li.z,s[6]=Ho.z,s[10]=mn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],g=n[2],_=n[6],m=n[10],p=n[14],y=n[3],v=n[7],x=n[11],T=n[15],w=s[0],E=s[4],P=s[8],S=s[12],M=s[1],R=s[5],L=s[9],D=s[13],N=s[2],G=s[6],k=s[10],j=s[14],W=s[3],nt=s[7],ut=s[11],vt=s[15];return r[0]=o*w+a*M+c*N+l*W,r[4]=o*E+a*R+c*G+l*nt,r[8]=o*P+a*L+c*k+l*ut,r[12]=o*S+a*D+c*j+l*vt,r[1]=u*w+h*M+f*N+d*W,r[5]=u*E+h*R+f*G+d*nt,r[9]=u*P+h*L+f*k+d*ut,r[13]=u*S+h*D+f*j+d*vt,r[2]=g*w+_*M+m*N+p*W,r[6]=g*E+_*R+m*G+p*nt,r[10]=g*P+_*L+m*k+p*ut,r[14]=g*S+_*D+m*j+p*vt,r[3]=y*w+v*M+x*N+T*W,r[7]=y*E+v*R+x*G+T*nt,r[11]=y*P+v*L+x*k+T*ut,r[15]=y*S+v*D+x*j+T*vt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],f=t[10],d=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*c*h-s*l*h-r*a*f+n*l*f+s*a*d-n*c*d)+_*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*u-r*c*u)+m*(+e*l*h-e*a*d-r*o*h+n*o*d+r*a*u-n*l*u)+p*(-s*a*u-e*c*h+e*a*f+s*o*h-n*o*f+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],f=t[10],d=t[11],g=t[12],_=t[13],m=t[14],p=t[15],y=h*m*l-_*f*l+_*c*d-a*m*d-h*c*p+a*f*p,v=g*f*l-u*m*l-g*c*d+o*m*d+u*c*p-o*f*p,x=u*_*l-g*h*l+g*a*d-o*_*d-u*a*p+o*h*p,T=g*h*c-u*_*c-g*a*f+o*_*f+u*a*m-o*h*m,w=e*y+n*v+s*x+r*T;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/w;return t[0]=y*E,t[1]=(_*f*r-h*m*r-_*s*d+n*m*d+h*s*p-n*f*p)*E,t[2]=(a*m*r-_*c*r+_*s*l-n*m*l-a*s*p+n*c*p)*E,t[3]=(h*c*r-a*f*r-h*s*l+n*f*l+a*s*d-n*c*d)*E,t[4]=v*E,t[5]=(u*m*r-g*f*r+g*s*d-e*m*d-u*s*p+e*f*p)*E,t[6]=(g*c*r-o*m*r-g*s*l+e*m*l+o*s*p-e*c*p)*E,t[7]=(o*f*r-u*c*r+u*s*l-e*f*l-o*s*d+e*c*d)*E,t[8]=x*E,t[9]=(g*h*r-u*_*r-g*n*d+e*_*d+u*n*p-e*h*p)*E,t[10]=(o*_*r-g*a*r+g*n*l-e*_*l-o*n*p+e*a*p)*E,t[11]=(u*a*r-o*h*r-u*n*l+e*h*l+o*n*d-e*a*d)*E,t[12]=T*E,t[13]=(u*_*s-g*h*s+g*n*f-e*_*f-u*n*m+e*h*m)*E,t[14]=(g*a*s-o*_*s-g*n*c+e*_*c+o*n*m-e*a*m)*E,t[15]=(o*h*s-u*a*s+u*n*c-e*h*c-o*n*f+e*a*f)*E,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,f=r*l,d=r*u,g=r*h,_=o*u,m=o*h,p=a*h,y=c*l,v=c*u,x=c*h,T=n.x,w=n.y,E=n.z;return s[0]=(1-(_+p))*T,s[1]=(d+x)*T,s[2]=(g-v)*T,s[3]=0,s[4]=(d-x)*w,s[5]=(1-(f+p))*w,s[6]=(m+y)*w,s[7]=0,s[8]=(g+v)*E,s[9]=(m-y)*E,s[10]=(1-(f+_))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Bs.set(s[0],s[1],s[2]).length(),o=Bs.set(s[4],s[5],s[6]).length(),a=Bs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Un.copy(this);let l=1/r,u=1/o,h=1/a;return Un.elements[0]*=l,Un.elements[1]*=l,Un.elements[2]*=l,Un.elements[4]*=u,Un.elements[5]*=u,Un.elements[6]*=u,Un.elements[8]*=h,Un.elements[9]*=h,Un.elements[10]*=h,e.setFromRotationMatrix(Un),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=hi){let c=this.elements,l=2*r/(e-t),u=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),d,g;if(a===hi)d=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===xa)d=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=hi){let c=this.elements,l=1/(e-t),u=1/(n-s),h=1/(o-r),f=(e+t)*l,d=(n+s)*u,g,_;if(a===hi)g=(o+r)*h,_=-2*h;else if(a===xa)g=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Bs=new C,Un=new yt,i_=new C(0,0,0),s_=new C(1,1,1),Li=new C,Ho=new C,mn=new C,kf=new yt,Vf=new ln,kn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ze(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ze(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return kf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(kf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vf.setFromEuler(this),this.setFromQuaternion(Vf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var no=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},r_=0,Hf=new C,zs=new ln,ri=new yt,Go=new C,kr=new C,o_=new C,a_=new ln,Gf=new C(1,0,0),Wf=new C(0,1,0),Xf=new C(0,0,1),qf={type:"added"},c_={type:"removed"},ks={type:"childadded",child:null},Yc={type:"childremoved",child:null},be=class i extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:r_++}),this.uuid=Bn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new kn,n=new ln,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new yt},normalMatrix:{value:new Dt}}),this.matrix=new yt,this.matrixWorld=new yt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new no,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return zs.setFromAxisAngle(t,e),this.quaternion.multiply(zs),this}rotateOnWorldAxis(t,e){return zs.setFromAxisAngle(t,e),this.quaternion.premultiply(zs),this}rotateX(t){return this.rotateOnAxis(Gf,t)}rotateY(t){return this.rotateOnAxis(Wf,t)}rotateZ(t){return this.rotateOnAxis(Xf,t)}translateOnAxis(t,e){return Hf.copy(t).applyQuaternion(this.quaternion),this.position.add(Hf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gf,t)}translateY(t){return this.translateOnAxis(Wf,t)}translateZ(t){return this.translateOnAxis(Xf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ri.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Go.copy(t):Go.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ri.lookAt(kr,Go,this.up):ri.lookAt(Go,kr,this.up),this.quaternion.setFromRotationMatrix(ri),s&&(ri.extractRotation(s.matrixWorld),zs.setFromRotationMatrix(ri),this.quaternion.premultiply(zs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(qf),ks.child=t,this.dispatchEvent(ks),ks.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(c_),Yc.child=t,this.dispatchEvent(Yc),Yc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ri.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ri.multiply(t.parent.matrixWorld)),t.applyMatrix4(ri),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(qf),ks.child=t,this.dispatchEvent(ks),ks.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,t,o_),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,a_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};be.DEFAULT_UP=new C(0,1,0);be.DEFAULT_MATRIX_AUTO_UPDATE=!0;be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var On=new C,oi=new C,Zc=new C,ai=new C,Vs=new C,Hs=new C,Yf=new C,Kc=new C,$c=new C,Jc=new C,jc=new Qt,Qc=new Qt,tl=new Qt,tn=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),On.subVectors(t,e),s.cross(On);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){On.subVectors(s,e),oi.subVectors(n,e),Zc.subVectors(t,e);let o=On.dot(On),a=On.dot(oi),c=On.dot(Zc),l=oi.dot(oi),u=oi.dot(Zc),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-a*u)*f,g=(o*u-a*c)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ai)===null?!1:ai.x>=0&&ai.y>=0&&ai.x+ai.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,ai)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ai.x),c.addScaledVector(o,ai.y),c.addScaledVector(a,ai.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return jc.setScalar(0),Qc.setScalar(0),tl.setScalar(0),jc.fromBufferAttribute(t,e),Qc.fromBufferAttribute(t,n),tl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(jc,r.x),o.addScaledVector(Qc,r.y),o.addScaledVector(tl,r.z),o}static isFrontFacing(t,e,n,s){return On.subVectors(n,e),oi.subVectors(t,e),On.cross(oi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return On.subVectors(this.c,this.b),oi.subVectors(this.a,this.b),On.cross(oi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Vs.subVectors(s,n),Hs.subVectors(r,n),Kc.subVectors(t,n);let c=Vs.dot(Kc),l=Hs.dot(Kc);if(c<=0&&l<=0)return e.copy(n);$c.subVectors(t,s);let u=Vs.dot($c),h=Hs.dot($c);if(u>=0&&h<=u)return e.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(Vs,o);Jc.subVectors(t,r);let d=Vs.dot(Jc),g=Hs.dot(Jc);if(g>=0&&d<=g)return e.copy(r);let _=d*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(Hs,a);let m=u*g-d*h;if(m<=0&&h-u>=0&&d-g>=0)return Yf.subVectors(r,s),a=(h-u)/(h-u+(d-g)),e.copy(s).addScaledVector(Yf,a);let p=1/(m+_+f);return o=_*p,a=f*p,e.copy(n).addScaledVector(Vs,o).addScaledVector(Hs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},rp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Di={h:0,s:0,l:0},Wo={h:0,s:0,l:0};function el(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Mt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,kt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=kt.workingColorSpace){return this.r=t,this.g=e,this.b=n,kt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=kt.workingColorSpace){if(t=Hu(t,1),e=ze(e,0,1),n=ze(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=el(o,r,t+1/3),this.g=el(o,r,t),this.b=el(o,r,t-1/3)}return kt.toWorkingColorSpace(this,s),this}setStyle(t,e=Ae){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ae){let n=rp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=fi(t.r),this.g=fi(t.g),this.b=fi(t.b),this}copyLinearToSRGB(t){return this.r=js(t.r),this.g=js(t.g),this.b=js(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return kt.fromWorkingColorSpace(Ye.copy(this),t),Math.round(ze(Ye.r*255,0,255))*65536+Math.round(ze(Ye.g*255,0,255))*256+Math.round(ze(Ye.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=kt.workingColorSpace){kt.fromWorkingColorSpace(Ye.copy(this),e);let n=Ye.r,s=Ye.g,r=Ye.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=kt.workingColorSpace){return kt.fromWorkingColorSpace(Ye.copy(this),e),t.r=Ye.r,t.g=Ye.g,t.b=Ye.b,t}getStyle(t=Ae){kt.fromWorkingColorSpace(Ye.copy(this),t);let e=Ye.r,n=Ye.g,s=Ye.b;return t!==Ae?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Di),this.setHSL(Di.h+t,Di.s+e,Di.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Di),t.getHSL(Wo);let n=Jr(Di.h,Wo.h,e),s=Jr(Di.s,Wo.s,e),r=Jr(Di.l,Wo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ye=new Mt;Mt.NAMES=rp;var l_=0,un=class extends pi{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:l_++}),this.uuid=Bn(),this.name="",this.blending=$s,this.side=yn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yl,this.blendDst=vl,this.blendEquation=ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mt(0,0,0),this.blendAlpha=0,this.depthFunc=tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ds,this.stencilZFail=Ds,this.stencilZPass=Ds,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==$s&&(n.blending=this.blending),this.side!==yn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==yl&&(n.blendSrc=this.blendSrc),this.blendDst!==vl&&(n.blendDst=this.blendDst),this.blendEquation!==ls&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==tr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Pf&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ds&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ds&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ds&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},wn=class extends un{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Du,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Le=new C,Xo=new pt,Xt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=nu,this.updateRanges=[],this.gpuType=_n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Xo.fromBufferAttribute(this,e),Xo.applyMatrix3(t),this.setXY(e,Xo.x,Xo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Fn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ae(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Fn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Fn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Fn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Fn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array),s=ae(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array),s=ae(s,this.array),r=ae(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==nu&&(t.usage=this.usage),t}};var Ma=class extends Xt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Sa=class extends Xt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var en=class extends Xt{constructor(t,e,n){super(new Float32Array(t),e,n)}},u_=0,En=new yt,nl=new be,Gs=new C,gn=new Vt,Vr=new Vt,Be=new C,De=class i extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:u_++}),this.uuid=Bn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(sp(t)?Sa:Ma)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Dt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return En.makeRotationFromQuaternion(t),this.applyMatrix4(En),this}rotateX(t){return En.makeRotationX(t),this.applyMatrix4(En),this}rotateY(t){return En.makeRotationY(t),this.applyMatrix4(En),this}rotateZ(t){return En.makeRotationZ(t),this.applyMatrix4(En),this}translate(t,e,n){return En.makeTranslation(t,e,n),this.applyMatrix4(En),this}scale(t,e,n){return En.makeScale(t,e,n),this.applyMatrix4(En),this}lookAt(t){return nl.lookAt(t),nl.updateMatrix(),this.applyMatrix4(nl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gs).negate(),this.translate(Gs.x,Gs.y,Gs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new en(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vt);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];gn.setFromBufferAttribute(r),this.morphTargetsRelative?(Be.addVectors(this.boundingBox.min,gn.min),this.boundingBox.expandByPoint(Be),Be.addVectors(this.boundingBox.max,gn.max),this.boundingBox.expandByPoint(Be)):(this.boundingBox.expandByPoint(gn.min),this.boundingBox.expandByPoint(gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Se);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(gn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Vr.setFromBufferAttribute(a),this.morphTargetsRelative?(Be.addVectors(gn.min,Vr.min),gn.expandByPoint(Be),Be.addVectors(gn.max,Vr.max),gn.expandByPoint(Be)):(gn.expandByPoint(Vr.min),gn.expandByPoint(Vr.max))}gn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Be.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Be));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Be.fromBufferAttribute(a,l),c&&(Gs.fromBufferAttribute(t,l),Be.add(Gs)),s=Math.max(s,n.distanceToSquared(Be))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Xt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let P=0;P<n.count;P++)a[P]=new C,c[P]=new C;let l=new C,u=new C,h=new C,f=new pt,d=new pt,g=new pt,_=new C,m=new C;function p(P,S,M){l.fromBufferAttribute(n,P),u.fromBufferAttribute(n,S),h.fromBufferAttribute(n,M),f.fromBufferAttribute(r,P),d.fromBufferAttribute(r,S),g.fromBufferAttribute(r,M),u.sub(l),h.sub(l),d.sub(f),g.sub(f);let R=1/(d.x*g.y-g.x*d.y);isFinite(R)&&(_.copy(u).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(R),m.copy(h).multiplyScalar(d.x).addScaledVector(u,-g.x).multiplyScalar(R),a[P].add(_),a[S].add(_),a[M].add(_),c[P].add(m),c[S].add(m),c[M].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let P=0,S=y.length;P<S;++P){let M=y[P],R=M.start,L=M.count;for(let D=R,N=R+L;D<N;D+=3)p(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let v=new C,x=new C,T=new C,w=new C;function E(P){T.fromBufferAttribute(s,P),w.copy(T);let S=a[P];v.copy(S),v.sub(T.multiplyScalar(T.dot(S))).normalize(),x.crossVectors(w,S);let R=x.dot(c[P])<0?-1:1;o.setXYZW(P,v.x,v.y,v.z,R)}for(let P=0,S=y.length;P<S;++P){let M=y[P],R=M.start,L=M.count;for(let D=R,N=R+L;D<N;D+=3)E(t.getX(D+0)),E(t.getX(D+1)),E(t.getX(D+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Xt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new C,r=new C,o=new C,a=new C,c=new C,l=new C,u=new C,h=new C;if(t)for(let f=0,d=t.count;f<d;f+=3){let g=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),a.add(u),c.add(u),l.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Be.fromBufferAttribute(t,e),Be.normalize(),t.setXYZ(e,Be.x,Be.y,Be.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,f=new l.constructor(c.length*u),d=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?d=c[_]*a.data.stride+a.offset:d=c[_]*u;for(let p=0;p<u;p++)f[g++]=l[d++]}return new Xt(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zf=new yt,ns=new zn,qo=new Se,Kf=new C,Yo=new C,Zo=new C,Ko=new C,il=new C,$o=new C,$f=new C,Jo=new C,ge=class extends be{constructor(t=new De,e=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){$o.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(il.fromBufferAttribute(h,t),o?$o.addScaledVector(il,u):$o.addScaledVector(il.sub(e),u))}e.add($o)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qo.copy(n.boundingSphere),qo.applyMatrix4(r),ns.copy(t.ray).recast(t.near),!(qo.containsPoint(ns.origin)===!1&&(ns.intersectSphere(qo,Kf)===null||ns.origin.distanceToSquared(Kf)>(t.far-t.near)**2))&&(Zf.copy(r).invert(),ns.copy(t.ray).applyMatrix4(Zf),!(n.boundingBox!==null&&ns.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ns)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),v=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,T=v;x<T;x+=3){let w=a.getX(x),E=a.getX(x+1),P=a.getX(x+2);s=jo(this,p,t,n,l,u,h,w,E,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){let y=a.getX(m),v=a.getX(m+1),x=a.getX(m+2);s=jo(this,o,t,n,l,u,h,y,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),v=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,T=v;x<T;x+=3){let w=x,E=x+1,P=x+2;s=jo(this,p,t,n,l,u,h,w,E,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),_=Math.min(c.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){let y=m,v=m+1,x=m+2;s=jo(this,o,t,n,l,u,h,y,v,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function h_(i,t,e,n,s,r,o,a){let c;if(t.side===Ke?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===yn,a),c===null)return null;Jo.copy(a),Jo.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Jo);return l<e.near||l>e.far?null:{distance:l,point:Jo.clone(),object:i}}function jo(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Yo),i.getVertexPosition(c,Zo),i.getVertexPosition(l,Ko);let u=h_(i,t,e,n,Yo,Zo,Ko,$f);if(u){let h=new C;tn.getBarycoord($f,Yo,Zo,Ko,h),s&&(u.uv=tn.getInterpolatedAttribute(s,a,c,l,h,new pt)),r&&(u.uv1=tn.getInterpolatedAttribute(r,a,c,l,h,new pt)),o&&(u.normal=tn.getInterpolatedAttribute(o,a,c,l,h,new C),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new C,materialIndex:0};tn.getNormal(Yo,Zo,Ko,f.normal),u.face=f,u.barycoord=h}return u}var io=class i extends De{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],f=0,d=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new en(l,3)),this.setAttribute("normal",new en(u,3)),this.setAttribute("uv",new en(h,2));function g(_,m,p,y,v,x,T,w,E,P,S){let M=x/E,R=T/P,L=x/2,D=T/2,N=w/2,G=E+1,k=P+1,j=0,W=0,nt=new C;for(let ut=0;ut<k;ut++){let vt=ut*R-D;for(let Nt=0;Nt<G;Nt++){let ne=Nt*M-L;nt[_]=ne*y,nt[m]=vt*v,nt[p]=N,l.push(nt.x,nt.y,nt.z),nt[_]=0,nt[m]=0,nt[p]=w>0?1:-1,u.push(nt.x,nt.y,nt.z),h.push(Nt/E),h.push(1-ut/P),j+=1}}for(let ut=0;ut<P;ut++)for(let vt=0;vt<E;vt++){let Nt=f+vt+G*ut,ne=f+vt+G*(ut+1),q=f+(vt+1)+G*(ut+1),Q=f+(vt+1)+G*ut;c.push(Nt,ne,Q),c.push(ne,q,Q),W+=6}a.addGroup(d,W,S),d+=W,f+=j}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function cr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Qe(i){let t={};for(let e=0;e<i.length;e++){let n=cr(i[e]);for(let s in n)t[s]=n[s]}return t}function f_(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function op(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:kt.workingColorSpace}var d_={clone:cr,merge:Qe},p_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,m_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$n=class extends un{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=p_,this.fragmentShader=m_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cr(t.uniforms),this.uniformsGroups=f_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ba=class extends be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new yt,this.projectionMatrix=new yt,this.projectionMatrixInverse=new yt,this.coordinateSystem=hi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ni=new C,Jf=new pt,jf=new pt,Ne=class extends ba{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ar*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ar*2*Math.atan(Math.tan($r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ni.x,Ni.y).multiplyScalar(-t/Ni.z),Ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ni.x,Ni.y).multiplyScalar(-t/Ni.z)}getViewSize(t,e){return this.getViewBounds(t,Jf,jf),e.subVectors(jf,Jf)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($r*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ws=-90,Xs=1,ou=class extends be{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ne(Ws,Xs,t,e);s.layers=this.layers,this.add(s);let r=new Ne(Ws,Xs,t,e);r.layers=this.layers,this.add(r);let o=new Ne(Ws,Xs,t,e);o.layers=this.layers,this.add(o);let a=new Ne(Ws,Xs,t,e);a.layers=this.layers,this.add(a);let c=new Ne(Ws,Xs,t,e);c.layers=this.layers,this.add(c);let l=new Ne(Ws,Xs,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===hi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===xa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Ta=class extends He{constructor(t,e,n,s,r,o,a,c,l,u){t=t!==void 0?t:[],e=e!==void 0?e:er,super(t,e,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},au=class extends mi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ta(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:an}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new io(5,5,5),r=new $n({name:"CubemapFromEquirect",uniforms:cr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ke,blending:Fi});r.uniforms.tEquirect.value=e;let o=new ge(s,r),a=e.minFilter;return e.minFilter===Kn&&(e.minFilter=an),new ou(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},sl=new C,g_=new C,__=new Dt,Ee=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=sl.subVectors(n,e).cross(g_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(sl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||__.getNormalMatrix(t),s=this.coplanarPoint(sl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},is=new Se,Qo=new C,lr=class{constructor(t=new Ee,e=new Ee,n=new Ee,s=new Ee,r=new Ee,o=new Ee){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=hi){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],u=s[5],h=s[6],f=s[7],d=s[8],g=s[9],_=s[10],m=s[11],p=s[12],y=s[13],v=s[14],x=s[15];if(n[0].setComponents(c-r,f-l,m-d,x-p).normalize(),n[1].setComponents(c+r,f+l,m+d,x+p).normalize(),n[2].setComponents(c+o,f+u,m+g,x+y).normalize(),n[3].setComponents(c-o,f-u,m-g,x-y).normalize(),n[4].setComponents(c-a,f-h,m-_,x-v).normalize(),e===hi)n[5].setComponents(c+a,f+h,m+_,x+v).normalize();else if(e===xa)n[5].setComponents(a,h,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),is.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),is.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(is)}intersectsSprite(t){return is.center.set(0,0,0),is.radius=.7071067811865476,is.applyMatrix4(t.matrixWorld),this.intersectsSphere(is)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Qo.x=s.normal.x>0?t.max.x:t.min.x,Qo.y=s.normal.y>0?t.max.y:t.min.y,Qo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Qo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function ap(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function x_(i){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,u),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,u);else{h.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<h.length;d++){let g=h[f],_=h[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++f,h[f]=_)}h.length=f+1;for(let d=0,g=h.length;d<g;d++){let _=h[d];i.bufferSubData(l,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Aa=class i extends De{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,h=t/a,f=e/c,d=[],g=[],_=[],m=[];for(let p=0;p<u;p++){let y=p*f-o;for(let v=0;v<l;v++){let x=v*h-r;g.push(x,-y,0),_.push(0,0,1),m.push(v/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){let v=y+l*p,x=y+l*(p+1),T=y+1+l*(p+1),w=y+1+l*p;d.push(v,x,w),d.push(x,T,w)}this.setIndex(d),this.setAttribute("position",new en(g,3)),this.setAttribute("normal",new en(_,3)),this.setAttribute("uv",new en(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},y_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,v_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,M_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,S_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,b_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,T_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,A_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,E_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,w_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,R_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,C_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,P_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,I_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,L_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,D_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,N_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,U_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,O_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,F_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,B_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,z_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,k_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,V_=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,H_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,G_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,W_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,X_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,q_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Y_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Z_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,K_="gl_FragColor = linearToOutputTexel( gl_FragColor );",$_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,J_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,j_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Q_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,t0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,n0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,i0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,s0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,r0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,o0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,a0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,c0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,l0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,u0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,h0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,f0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,d0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,p0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,m0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,g0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,x0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,y0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,v0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,M0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,S0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,b0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,A0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,E0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,w0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,R0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,C0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,P0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,I0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,L0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,D0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,U0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,F0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,B0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,k0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,V0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,H0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,G0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,W0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,X0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Y0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Z0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,K0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,$0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,J0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,j0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Q0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,tx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ex=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,nx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ix=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,sx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,rx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ox=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ax=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,cx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,lx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ux=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,fx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,dx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,px=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,gx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_x=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,xx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,yx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mx=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ax=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ex=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,wx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Rx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Cx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Px=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ix=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Dx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ux=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ox=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Fx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,zx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,kx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Gx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Yx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Zx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$x=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Bt={alphahash_fragment:y_,alphahash_pars_fragment:v_,alphamap_fragment:M_,alphamap_pars_fragment:S_,alphatest_fragment:b_,alphatest_pars_fragment:T_,aomap_fragment:A_,aomap_pars_fragment:E_,batching_pars_vertex:w_,batching_vertex:R_,begin_vertex:C_,beginnormal_vertex:P_,bsdfs:I_,iridescence_fragment:L_,bumpmap_pars_fragment:D_,clipping_planes_fragment:N_,clipping_planes_pars_fragment:U_,clipping_planes_pars_vertex:O_,clipping_planes_vertex:F_,color_fragment:B_,color_pars_fragment:z_,color_pars_vertex:k_,color_vertex:V_,common:H_,cube_uv_reflection_fragment:G_,defaultnormal_vertex:W_,displacementmap_pars_vertex:X_,displacementmap_vertex:q_,emissivemap_fragment:Y_,emissivemap_pars_fragment:Z_,colorspace_fragment:K_,colorspace_pars_fragment:$_,envmap_fragment:J_,envmap_common_pars_fragment:j_,envmap_pars_fragment:Q_,envmap_pars_vertex:t0,envmap_physical_pars_fragment:h0,envmap_vertex:e0,fog_vertex:n0,fog_pars_vertex:i0,fog_fragment:s0,fog_pars_fragment:r0,gradientmap_pars_fragment:o0,lightmap_pars_fragment:a0,lights_lambert_fragment:c0,lights_lambert_pars_fragment:l0,lights_pars_begin:u0,lights_toon_fragment:f0,lights_toon_pars_fragment:d0,lights_phong_fragment:p0,lights_phong_pars_fragment:m0,lights_physical_fragment:g0,lights_physical_pars_fragment:_0,lights_fragment_begin:x0,lights_fragment_maps:y0,lights_fragment_end:v0,logdepthbuf_fragment:M0,logdepthbuf_pars_fragment:S0,logdepthbuf_pars_vertex:b0,logdepthbuf_vertex:T0,map_fragment:A0,map_pars_fragment:E0,map_particle_fragment:w0,map_particle_pars_fragment:R0,metalnessmap_fragment:C0,metalnessmap_pars_fragment:P0,morphinstance_vertex:I0,morphcolor_vertex:L0,morphnormal_vertex:D0,morphtarget_pars_vertex:N0,morphtarget_vertex:U0,normal_fragment_begin:O0,normal_fragment_maps:F0,normal_pars_fragment:B0,normal_pars_vertex:z0,normal_vertex:k0,normalmap_pars_fragment:V0,clearcoat_normal_fragment_begin:H0,clearcoat_normal_fragment_maps:G0,clearcoat_pars_fragment:W0,iridescence_pars_fragment:X0,opaque_fragment:q0,packing:Y0,premultiplied_alpha_fragment:Z0,project_vertex:K0,dithering_fragment:$0,dithering_pars_fragment:J0,roughnessmap_fragment:j0,roughnessmap_pars_fragment:Q0,shadowmap_pars_fragment:tx,shadowmap_pars_vertex:ex,shadowmap_vertex:nx,shadowmask_pars_fragment:ix,skinbase_vertex:sx,skinning_pars_vertex:rx,skinning_vertex:ox,skinnormal_vertex:ax,specularmap_fragment:cx,specularmap_pars_fragment:lx,tonemapping_fragment:ux,tonemapping_pars_fragment:hx,transmission_fragment:fx,transmission_pars_fragment:dx,uv_pars_fragment:px,uv_pars_vertex:mx,uv_vertex:gx,worldpos_vertex:_x,background_vert:xx,background_frag:yx,backgroundCube_vert:vx,backgroundCube_frag:Mx,cube_vert:Sx,cube_frag:bx,depth_vert:Tx,depth_frag:Ax,distanceRGBA_vert:Ex,distanceRGBA_frag:wx,equirect_vert:Rx,equirect_frag:Cx,linedashed_vert:Px,linedashed_frag:Ix,meshbasic_vert:Lx,meshbasic_frag:Dx,meshlambert_vert:Nx,meshlambert_frag:Ux,meshmatcap_vert:Ox,meshmatcap_frag:Fx,meshnormal_vert:Bx,meshnormal_frag:zx,meshphong_vert:kx,meshphong_frag:Vx,meshphysical_vert:Hx,meshphysical_frag:Gx,meshtoon_vert:Wx,meshtoon_frag:Xx,points_vert:qx,points_frag:Yx,shadow_vert:Zx,shadow_frag:Kx,sprite_vert:$x,sprite_frag:Jx},it={common:{diffuse:{value:new Mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Dt}},envmap:{envMap:{value:null},envMapRotation:{value:new Dt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Dt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Dt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Dt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Dt},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Dt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Dt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Dt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Dt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0},uvTransform:{value:new Dt}},sprite:{diffuse:{value:new Mt(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}}},Zn={basic:{uniforms:Qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.fog]),vertexShader:Bt.meshbasic_vert,fragmentShader:Bt.meshbasic_frag},lambert:{uniforms:Qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Mt(0)}}]),vertexShader:Bt.meshlambert_vert,fragmentShader:Bt.meshlambert_frag},phong:{uniforms:Qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Mt(0)},specular:{value:new Mt(1118481)},shininess:{value:30}}]),vertexShader:Bt.meshphong_vert,fragmentShader:Bt.meshphong_frag},standard:{uniforms:Qe([it.common,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.roughnessmap,it.metalnessmap,it.fog,it.lights,{emissive:{value:new Mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag},toon:{uniforms:Qe([it.common,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.gradientmap,it.fog,it.lights,{emissive:{value:new Mt(0)}}]),vertexShader:Bt.meshtoon_vert,fragmentShader:Bt.meshtoon_frag},matcap:{uniforms:Qe([it.common,it.bumpmap,it.normalmap,it.displacementmap,it.fog,{matcap:{value:null}}]),vertexShader:Bt.meshmatcap_vert,fragmentShader:Bt.meshmatcap_frag},points:{uniforms:Qe([it.points,it.fog]),vertexShader:Bt.points_vert,fragmentShader:Bt.points_frag},dashed:{uniforms:Qe([it.common,it.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Bt.linedashed_vert,fragmentShader:Bt.linedashed_frag},depth:{uniforms:Qe([it.common,it.displacementmap]),vertexShader:Bt.depth_vert,fragmentShader:Bt.depth_frag},normal:{uniforms:Qe([it.common,it.bumpmap,it.normalmap,it.displacementmap,{opacity:{value:1}}]),vertexShader:Bt.meshnormal_vert,fragmentShader:Bt.meshnormal_frag},sprite:{uniforms:Qe([it.sprite,it.fog]),vertexShader:Bt.sprite_vert,fragmentShader:Bt.sprite_frag},background:{uniforms:{uvTransform:{value:new Dt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Bt.background_vert,fragmentShader:Bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Dt}},vertexShader:Bt.backgroundCube_vert,fragmentShader:Bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Bt.cube_vert,fragmentShader:Bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Bt.equirect_vert,fragmentShader:Bt.equirect_frag},distanceRGBA:{uniforms:Qe([it.common,it.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Bt.distanceRGBA_vert,fragmentShader:Bt.distanceRGBA_frag},shadow:{uniforms:Qe([it.lights,it.fog,{color:{value:new Mt(0)},opacity:{value:1}}]),vertexShader:Bt.shadow_vert,fragmentShader:Bt.shadow_frag}};Zn.physical={uniforms:Qe([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Dt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Dt},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Dt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Dt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Dt},sheen:{value:0},sheenColor:{value:new Mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Dt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Dt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Dt},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Dt},attenuationDistance:{value:0},attenuationColor:{value:new Mt(0)},specularColor:{value:new Mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Dt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Dt},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Dt}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag};var ta={r:0,b:0,g:0},ss=new kn,jx=new yt;function Qx(i,t,e,n,s,r,o){let a=new Mt(0),c=r===!0?0:1,l,u,h=null,f=0,d=null;function g(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?e:t).get(v)),v}function _(y){let v=!1,x=g(y);x===null?p(a,c):x&&x.isColor&&(p(x,1),v=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(y,v){let x=g(v);x&&(x.isCubeTexture||x.mapping===qa)?(u===void 0&&(u=new ge(new io(1,1,1),new $n({name:"BackgroundCubeMaterial",uniforms:cr(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:Ke,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(T,w,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ss.copy(v.backgroundRotation),ss.x*=-1,ss.y*=-1,ss.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ss.y*=-1,ss.z*=-1),u.material.uniforms.envMap.value=x,u.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(jx.makeRotationFromEuler(ss)),u.material.toneMapped=kt.getTransfer(x.colorSpace)!==ce,(h!==x||f!==x.version||d!==i.toneMapping)&&(u.material.needsUpdate=!0,h=x,f=x.version,d=i.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new ge(new Aa(2,2),new $n({name:"BackgroundMaterial",uniforms:cr(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:yn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=kt.getTransfer(x.colorSpace)!==ce,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||f!==x.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,f=x.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,v){y.getRGB(ta,op(i)),n.buffers.color.setClear(ta.r,ta.g,ta.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(y,v=1){a.set(y),c=v,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,p(a,c)},render:_,addToRenderList:m}}function ty(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(M,R,L,D,N){let G=!1,k=h(D,L,R);r!==k&&(r=k,l(r.object)),G=d(M,D,L,N),G&&g(M,D,L,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,x(M,R,L,D),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function u(M){return i.deleteVertexArray(M)}function h(M,R,L){let D=L.wireframe===!0,N=n[M.id];N===void 0&&(N={},n[M.id]=N);let G=N[R.id];G===void 0&&(G={},N[R.id]=G);let k=G[D];return k===void 0&&(k=f(c()),G[D]=k),k}function f(M){let R=[],L=[],D=[];for(let N=0;N<e;N++)R[N]=0,L[N]=0,D[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:L,attributeDivisors:D,object:M,attributes:{},index:null}}function d(M,R,L,D){let N=r.attributes,G=R.attributes,k=0,j=L.getAttributes();for(let W in j)if(j[W].location>=0){let ut=N[W],vt=G[W];if(vt===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(vt=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(vt=M.instanceColor)),ut===void 0||ut.attribute!==vt||vt&&ut.data!==vt.data)return!0;k++}return r.attributesNum!==k||r.index!==D}function g(M,R,L,D){let N={},G=R.attributes,k=0,j=L.getAttributes();for(let W in j)if(j[W].location>=0){let ut=G[W];ut===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(ut=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(ut=M.instanceColor));let vt={};vt.attribute=ut,ut&&ut.data&&(vt.data=ut.data),N[W]=vt,k++}r.attributes=N,r.attributesNum=k,r.index=D}function _(){let M=r.newAttributes;for(let R=0,L=M.length;R<L;R++)M[R]=0}function m(M){p(M,0)}function p(M,R){let L=r.newAttributes,D=r.enabledAttributes,N=r.attributeDivisors;L[M]=1,D[M]===0&&(i.enableVertexAttribArray(M),D[M]=1),N[M]!==R&&(i.vertexAttribDivisor(M,R),N[M]=R)}function y(){let M=r.newAttributes,R=r.enabledAttributes;for(let L=0,D=R.length;L<D;L++)R[L]!==M[L]&&(i.disableVertexAttribArray(L),R[L]=0)}function v(M,R,L,D,N,G,k){k===!0?i.vertexAttribIPointer(M,R,L,N,G):i.vertexAttribPointer(M,R,L,D,N,G)}function x(M,R,L,D){_();let N=D.attributes,G=L.getAttributes(),k=R.defaultAttributeValues;for(let j in G){let W=G[j];if(W.location>=0){let nt=N[j];if(nt===void 0&&(j==="instanceMatrix"&&M.instanceMatrix&&(nt=M.instanceMatrix),j==="instanceColor"&&M.instanceColor&&(nt=M.instanceColor)),nt!==void 0){let ut=nt.normalized,vt=nt.itemSize,Nt=t.get(nt);if(Nt===void 0)continue;let ne=Nt.buffer,q=Nt.type,Q=Nt.bytesPerElement,mt=q===i.INT||q===i.UNSIGNED_INT||nt.gpuType===Uu;if(nt.isInterleavedBufferAttribute){let st=nt.data,Et=st.stride,It=nt.offset;if(st.isInstancedInterleavedBuffer){for(let zt=0;zt<W.locationSize;zt++)p(W.location+zt,st.meshPerAttribute);M.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let zt=0;zt<W.locationSize;zt++)m(W.location+zt);i.bindBuffer(i.ARRAY_BUFFER,ne);for(let zt=0;zt<W.locationSize;zt++)v(W.location+zt,vt/W.locationSize,q,ut,Et*Q,(It+vt/W.locationSize*zt)*Q,mt)}else{if(nt.isInstancedBufferAttribute){for(let st=0;st<W.locationSize;st++)p(W.location+st,nt.meshPerAttribute);M.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let st=0;st<W.locationSize;st++)m(W.location+st);i.bindBuffer(i.ARRAY_BUFFER,ne);for(let st=0;st<W.locationSize;st++)v(W.location+st,vt/W.locationSize,q,ut,vt*Q,vt/W.locationSize*st*Q,mt)}}else if(k!==void 0){let ut=k[j];if(ut!==void 0)switch(ut.length){case 2:i.vertexAttrib2fv(W.location,ut);break;case 3:i.vertexAttrib3fv(W.location,ut);break;case 4:i.vertexAttrib4fv(W.location,ut);break;default:i.vertexAttrib1fv(W.location,ut)}}}}y()}function T(){P();for(let M in n){let R=n[M];for(let L in R){let D=R[L];for(let N in D)u(D[N].object),delete D[N];delete R[L]}delete n[M]}}function w(M){if(n[M.id]===void 0)return;let R=n[M.id];for(let L in R){let D=R[L];for(let N in D)u(D[N].object),delete D[N];delete R[L]}delete n[M.id]}function E(M){for(let R in n){let L=n[R];if(L[M.id]===void 0)continue;let D=L[M.id];for(let N in D)u(D[N].object),delete D[N];delete L[M.id]}}function P(){S(),o=!0,r!==s&&(r=s,l(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:S,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfProgram:E,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function ey(i,t,e){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function o(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),e.update(u,n,h))}function a(l,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let d=0;for(let g=0;g<h;g++)d+=u[g];e.update(d,n,1)}function c(l,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<l.length;g++)o(l[g],u[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,u,0,f,0,h);let g=0;for(let _=0;_<h;_++)g+=u[_]*f[_];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function ny(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let E=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==cn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let P=E===fo&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==di&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==_n&&!P)}function c(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:T,maxSamples:w}}function iy(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Ee,a=new Dt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):l();else{let y=r?0:n,v=y*4,x=p.clippingState||null;c.value=x,x=u(g,f,v,d);for(let T=0;T!==v;++T)x[T]=e[T];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,f,d,g){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=c.value,g!==!0||m===null){let p=d+_*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let v=0,x=d;v!==_;++v,x+=4)o.copy(h[v]).applyMatrix4(y,a),o.normal.toArray(m,x),m[x+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function sy(i){let t=new WeakMap;function e(o,a){return a===Rl?o.mapping=er:a===Cl&&(o.mapping=nr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Rl||a===Cl)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new au(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var ur=class extends ba{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ks=4,Qf=[.125,.215,.35,.446,.526,.582],us=20,rl=new ur,td=new Mt,ol=null,al=0,cl=0,ll=!1,cs=(1+Math.sqrt(5))/2,qs=1/cs,ed=[new C(-cs,qs,0),new C(cs,qs,0),new C(-qs,0,cs),new C(qs,0,cs),new C(0,cs,-qs),new C(0,cs,qs),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],Ea=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){ol=this._renderer.getRenderTarget(),al=this._renderer.getActiveCubeFace(),cl=this._renderer.getActiveMipmapLevel(),ll=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=id(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ol,al,cl),this._renderer.xr.enabled=ll,t.scissorTest=!1,ea(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===er||t.mapping===nr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ol=this._renderer.getRenderTarget(),al=this._renderer.getActiveCubeFace(),cl=this._renderer.getActiveMipmapLevel(),ll=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:an,minFilter:an,generateMipmaps:!1,type:fo,format:cn,colorSpace:ke,depthBuffer:!1},s=nd(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=nd(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ry(r)),this._blurMaterial=oy(r,t,e)}return s}_compileMaterial(t){let e=new ge(this._lodPlanes[0],t);this._renderer.compile(e,rl)}_sceneToCubeUV(t,e,n,s){let a=new Ne(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(td),u.toneMapping=Bi,u.autoClear=!1;let d=new wn({name:"PMREM.Background",side:Ke,depthWrite:!1,depthTest:!1}),g=new ge(new io,d),_=!1,m=t.background;m?m.isColor&&(d.color.copy(m),t.background=null,_=!0):(d.color.copy(td),_=!0);for(let p=0;p<6;p++){let y=p%3;y===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):y===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let v=this._cubeSize;ea(s,y*v,p>2?v:0,v,v),u.setRenderTarget(s),_&&u.render(g,a),u.render(t,a)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=f,u.autoClear=h,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===er||t.mapping===nr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=sd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=id());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ge(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;ea(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,rl)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=ed[(s-r-1)%ed.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new ge(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*us-1),_=r/g,m=isFinite(r)?1+Math.floor(u*_):us;m>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${us}`);let p=[],y=0;for(let E=0;E<us;++E){let P=E/_,S=Math.exp(-P*P/2);p.push(S),E===0?y+=S:E<m&&(y+=2*S)}for(let E=0;E<p.length;E++)p[E]=p[E]/y;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:v}=this;f.dTheta.value=g,f.mipInt.value=v-n;let x=this._sizeLods[s],T=3*x*(s>v-Ks?s-v+Ks:0),w=4*(this._cubeSize-x);ea(e,T,w,3*x,2*x),c.setRenderTarget(e),c.render(h,rl)}};function ry(i){let t=[],e=[],n=[],s=i,r=i-Ks+1+Qf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Ks?c=Qf[o-i+Ks-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,g=6,_=3,m=2,p=1,y=new Float32Array(_*g*d),v=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let w=0;w<d;w++){let E=w%3*2/3-1,P=w>2?0:-1,S=[E,P,0,E+2/3,P,0,E+2/3,P+1,0,E,P,0,E+2/3,P+1,0,E,P+1,0];y.set(S,_*g*w),v.set(f,m*g*w);let M=[w,w,w,w,w,w];x.set(M,p*g*w)}let T=new De;T.setAttribute("position",new Xt(y,_)),T.setAttribute("uv",new Xt(v,m)),T.setAttribute("faceIndex",new Xt(x,p)),t.push(T),s>Ks&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function nd(i,t,e){let n=new mi(i,t,e);return n.texture.mapping=qa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ea(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function oy(i,t,e){let n=new Float32Array(us),s=new C(0,1,0);return new $n({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function id(){return new $n({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function sd(){return new $n({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function Gu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ay(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Rl||c===Cl,u=c===er||c===nr;if(l||u){let h=t.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new Ea(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let d=a.image;return l&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new Ea(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function cy(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Yr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ly(i,t,e,n){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);for(let g in f.morphAttributes){let _=f.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(h){let f=h.attributes;for(let g in f)t.update(f[g],i.ARRAY_BUFFER);let d=h.morphAttributes;for(let g in d){let _=d[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],i.ARRAY_BUFFER)}}function l(h){let f=[],d=h.index,g=h.attributes.position,_=0;if(d!==null){let y=d.array;_=d.version;for(let v=0,x=y.length;v<x;v+=3){let T=y[v+0],w=y[v+1],E=y[v+2];f.push(T,w,w,E,E,T)}}else if(g!==void 0){let y=g.array;_=g.version;for(let v=0,x=y.length/3-1;v<x;v+=3){let T=v+0,w=v+1,E=v+2;f.push(T,w,w,E,E,T)}}else return;let m=new(sp(f)?Sa:Ma)(f,1);m.version=_;let p=r.get(h);p&&t.remove(p),r.set(h,m)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:u}}function uy(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,f*o,g),e.update(d,n,g))}function u(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function h(f,d,g,_){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)l(f[p]/o,d[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,_,0,g);let p=0;for(let y=0;y<g;y++)p+=d[y]*_[y];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function hy(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function fy(i,t,e){let n=new WeakMap,s=new Qt;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(a);if(f===void 0||f.count!==h){let S=function(){E.dispose(),n.delete(a),a.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],v=0;d===!0&&(v=1),g===!0&&(v=2),_===!0&&(v=3);let x=a.attributes.position.count*v,T=1;x>t.maxTextureSize&&(T=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let w=new Float32Array(x*T*4*h),E=new va(w,x,T,h);E.type=_n,E.needsUpdate=!0;let P=v*4;for(let M=0;M<h;M++){let R=m[M],L=p[M],D=y[M],N=x*T*4*M;for(let G=0;G<R.count;G++){let k=G*P;d===!0&&(s.fromBufferAttribute(R,G),w[N+k+0]=s.x,w[N+k+1]=s.y,w[N+k+2]=s.z,w[N+k+3]=0),g===!0&&(s.fromBufferAttribute(L,G),w[N+k+4]=s.x,w[N+k+5]=s.y,w[N+k+6]=s.z,w[N+k+7]=0),_===!0&&(s.fromBufferAttribute(D,G),w[N+k+8]=s.x,w[N+k+9]=s.y,w[N+k+10]=s.z,w[N+k+11]=D.itemSize===4?s.w:1)}}f={count:h,texture:E,size:new pt(x,T)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let _=0;_<l.length;_++)d+=l[_];let g=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function dy(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=t.get(c,u);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var wa=class extends He{constructor(t,e,n,s,r,o,a,c,l,u=Js){if(u!==Js&&u!==sr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Js&&(n=zi),n===void 0&&u===sr&&(n=ir),super(null,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:$e,this.minFilter=c!==void 0?c:$e,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},cp=new He,rd=new wa(1,1),lp=new va,up=new ru,hp=new Ta,od=[],ad=[],cd=new Float32Array(16),ld=new Float32Array(9),ud=new Float32Array(4);function dr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=od[s];if(r===void 0&&(r=new Float32Array(s),od[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Oe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function $a(i,t){let e=ad[t];e===void 0&&(e=new Int32Array(t),ad[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function py(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function my(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2fv(this.addr,t),Oe(e,t)}}function gy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ue(e,t))return;i.uniform3fv(this.addr,t),Oe(e,t)}}function _y(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4fv(this.addr,t),Oe(e,t)}}function xy(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Oe(e,t)}else{if(Ue(e,n))return;ud.set(n),i.uniformMatrix2fv(this.addr,!1,ud),Oe(e,n)}}function yy(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Oe(e,t)}else{if(Ue(e,n))return;ld.set(n),i.uniformMatrix3fv(this.addr,!1,ld),Oe(e,n)}}function vy(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Oe(e,t)}else{if(Ue(e,n))return;cd.set(n),i.uniformMatrix4fv(this.addr,!1,cd),Oe(e,n)}}function My(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Sy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2iv(this.addr,t),Oe(e,t)}}function by(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3iv(this.addr,t),Oe(e,t)}}function Ty(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4iv(this.addr,t),Oe(e,t)}}function Ay(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Ey(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2uiv(this.addr,t),Oe(e,t)}}function wy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3uiv(this.addr,t),Oe(e,t)}}function Ry(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4uiv(this.addr,t),Oe(e,t)}}function Cy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(rd.compareFunction=ip,r=rd):r=cp,e.setTexture2D(t||r,s)}function Py(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||up,s)}function Iy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||hp,s)}function Ly(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||lp,s)}function Dy(i){switch(i){case 5126:return py;case 35664:return my;case 35665:return gy;case 35666:return _y;case 35674:return xy;case 35675:return yy;case 35676:return vy;case 5124:case 35670:return My;case 35667:case 35671:return Sy;case 35668:case 35672:return by;case 35669:case 35673:return Ty;case 5125:return Ay;case 36294:return Ey;case 36295:return wy;case 36296:return Ry;case 35678:case 36198:case 36298:case 36306:case 35682:return Cy;case 35679:case 36299:case 36307:return Py;case 35680:case 36300:case 36308:case 36293:return Iy;case 36289:case 36303:case 36311:case 36292:return Ly}}function Ny(i,t){i.uniform1fv(this.addr,t)}function Uy(i,t){let e=dr(t,this.size,2);i.uniform2fv(this.addr,e)}function Oy(i,t){let e=dr(t,this.size,3);i.uniform3fv(this.addr,e)}function Fy(i,t){let e=dr(t,this.size,4);i.uniform4fv(this.addr,e)}function By(i,t){let e=dr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function zy(i,t){let e=dr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ky(i,t){let e=dr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Vy(i,t){i.uniform1iv(this.addr,t)}function Hy(i,t){i.uniform2iv(this.addr,t)}function Gy(i,t){i.uniform3iv(this.addr,t)}function Wy(i,t){i.uniform4iv(this.addr,t)}function Xy(i,t){i.uniform1uiv(this.addr,t)}function qy(i,t){i.uniform2uiv(this.addr,t)}function Yy(i,t){i.uniform3uiv(this.addr,t)}function Zy(i,t){i.uniform4uiv(this.addr,t)}function Ky(i,t,e){let n=this.cache,s=t.length,r=$a(e,s);Ue(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||cp,r[o])}function $y(i,t,e){let n=this.cache,s=t.length,r=$a(e,s);Ue(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||up,r[o])}function Jy(i,t,e){let n=this.cache,s=t.length,r=$a(e,s);Ue(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||hp,r[o])}function jy(i,t,e){let n=this.cache,s=t.length,r=$a(e,s);Ue(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||lp,r[o])}function Qy(i){switch(i){case 5126:return Ny;case 35664:return Uy;case 35665:return Oy;case 35666:return Fy;case 35674:return By;case 35675:return zy;case 35676:return ky;case 5124:case 35670:return Vy;case 35667:case 35671:return Hy;case 35668:case 35672:return Gy;case 35669:case 35673:return Wy;case 5125:return Xy;case 36294:return qy;case 36295:return Yy;case 36296:return Zy;case 35678:case 36198:case 36298:case 36306:case 35682:return Ky;case 35679:case 36299:case 36307:return $y;case 35680:case 36300:case 36308:case 36293:return Jy;case 36289:case 36303:case 36311:case 36292:return jy}}var cu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Dy(e.type)}},lu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Qy(e.type)}},uu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},ul=/(\w+)(\])?(\[|\.)?/g;function hd(i,t){i.seq.push(t),i.map[t.id]=t}function tv(i,t,e){let n=i.name,s=n.length;for(ul.lastIndex=0;;){let r=ul.exec(n),o=ul.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){hd(e,l===void 0?new cu(a,i,t):new lu(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new uu(a),hd(e,h)),e=h}}}var Qs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);tv(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function fd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var ev=37297,nv=0;function iv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var dd=new Dt;function sv(i){kt._getMatrix(dd,kt.workingColorSpace,i);let t=`mat3( ${dd.elements.map(e=>e.toFixed(4))} )`;switch(kt.getTransfer(i)){case Ka:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function pd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+iv(i.getShaderSource(t),o)}else return s}function rv(i,t){let e=sv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ov(i,t){let e;switch(t){case mg:e="Linear";break;case gg:e="Reinhard";break;case _g:e="Cineon";break;case xg:e="ACESFilmic";break;case vg:e="AgX";break;case Mg:e="Neutral";break;case yg:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var na=new C;function av(){kt.getLuminanceCoefficients(na);let i=na.x.toFixed(4),t=na.y.toFixed(4),e=na.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Zr).join(`
`)}function lv(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function uv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Zr(i){return i!==""}function md(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function gd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var hv=/^[ \t]*#include +<([\w\d./]+)>/gm;function hu(i){return i.replace(hv,dv)}var fv=new Map;function dv(i,t){let e=Bt[t];if(e===void 0){let n=fv.get(t);if(n!==void 0)e=Bt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return hu(e)}var pv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _d(i){return i.replace(pv,mv)}function mv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xd(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function gv(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Xd?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Zm?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===li&&(t="SHADOWMAP_TYPE_VSM"),t}function _v(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case er:case nr:t="ENVMAP_TYPE_CUBE";break;case qa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function xv(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===nr&&(t="ENVMAP_MODE_REFRACTION"),t}function yv(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Du:t="ENVMAP_BLENDING_MULTIPLY";break;case dg:t="ENVMAP_BLENDING_MIX";break;case pg:t="ENVMAP_BLENDING_ADD";break}return t}function vv(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Mv(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=gv(e),l=_v(e),u=xv(e),h=yv(e),f=vv(e),d=cv(e),g=lv(r),_=s.createProgram(),m,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Zr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Zr).join(`
`),p.length>0&&(p+=`
`)):(m=[xd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Zr).join(`
`),p=[xd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Bi?"#define TONE_MAPPING":"",e.toneMapping!==Bi?Bt.tonemapping_pars_fragment:"",e.toneMapping!==Bi?ov("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Bt.colorspace_pars_fragment,rv("linearToOutputTexel",e.outputColorSpace),av(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Zr).join(`
`)),o=hu(o),o=md(o,e),o=gd(o,e),a=hu(a),a=md(a,e),a=gd(a,e),o=_d(o),a=_d(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===If?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===If?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=y+m+o,x=y+p+a,T=fd(s,s.VERTEX_SHADER,v),w=fd(s,s.FRAGMENT_SHADER,x);s.attachShader(_,T),s.attachShader(_,w),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(R){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(_).trim(),D=s.getShaderInfoLog(T).trim(),N=s.getShaderInfoLog(w).trim(),G=!0,k=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,T,w);else{let j=pd(s,T,"vertex"),W=pd(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+j+`
`+W)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(D===""||N==="")&&(k=!1);k&&(R.diagnostics={runnable:G,programLog:L,vertexShader:{log:D,prefix:m},fragmentShader:{log:N,prefix:p}})}s.deleteShader(T),s.deleteShader(w),P=new Qs(s,_),S=uv(s,_)}let P;this.getUniforms=function(){return P===void 0&&E(this),P};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(_,ev)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=nv++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=T,this.fragmentShader=w,this}var Sv=0,fu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new du(t),e.set(t,n)),n}},du=class{constructor(t){this.id=Sv++,this.code=t,this.usedTimes=0}};function bv(i,t,e,n,s,r,o){let a=new no,c=new fu,l=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return l.add(S),S===0?"uv":`uv${S}`}function m(S,M,R,L,D){let N=L.fog,G=D.geometry,k=S.isMeshStandardMaterial?L.environment:null,j=(S.isMeshStandardMaterial?e:t).get(S.envMap||k),W=j&&j.mapping===qa?j.image.height:null,nt=g[S.type];S.precision!==null&&(d=s.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));let ut=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,vt=ut!==void 0?ut.length:0,Nt=0;G.morphAttributes.position!==void 0&&(Nt=1),G.morphAttributes.normal!==void 0&&(Nt=2),G.morphAttributes.color!==void 0&&(Nt=3);let ne,q,Q,mt;if(nt){let oe=Zn[nt];ne=oe.vertexShader,q=oe.fragmentShader}else ne=S.vertexShader,q=S.fragmentShader,c.update(S),Q=c.getVertexShaderID(S),mt=c.getFragmentShaderID(S);let st=i.getRenderTarget(),Et=i.state.buffers.depth.getReversed(),It=D.isInstancedMesh===!0,zt=D.isBatchedMesh===!0,xe=!!S.map,Ht=!!S.matcap,Ce=!!j,B=!!S.aoMap,Tn=!!S.lightMap,Yt=!!S.bumpMap,Zt=!!S.normalMap,wt=!!S.displacementMap,ye=!!S.emissiveMap,At=!!S.metalnessMap,I=!!S.roughnessMap,b=S.anisotropy>0,z=S.clearcoat>0,Z=S.dispersion>0,J=S.iridescence>0,Y=S.sheen>0,St=S.transmission>0,ot=b&&!!S.anisotropyMap,ht=z&&!!S.clearcoatMap,Jt=z&&!!S.clearcoatNormalMap,tt=z&&!!S.clearcoatRoughnessMap,ft=J&&!!S.iridescenceMap,Rt=J&&!!S.iridescenceThicknessMap,Pt=Y&&!!S.sheenColorMap,dt=Y&&!!S.sheenRoughnessMap,Kt=!!S.specularMap,Ft=!!S.specularColorMap,de=!!S.specularIntensityMap,U=St&&!!S.transmissionMap,rt=St&&!!S.thicknessMap,X=!!S.gradientMap,K=!!S.alphaMap,lt=S.alphaTest>0,at=!!S.alphaHash,Ut=!!S.extensions,Te=Bi;S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(Te=i.toneMapping);let Xe={shaderID:nt,shaderType:S.type,shaderName:S.name,vertexShader:ne,fragmentShader:q,defines:S.defines,customVertexShaderID:Q,customFragmentShaderID:mt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:zt,batchingColor:zt&&D._colorsTexture!==null,instancing:It,instancingColor:It&&D.instanceColor!==null,instancingMorph:It&&D.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:st===null?i.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:ke,alphaToCoverage:!!S.alphaToCoverage,map:xe,matcap:Ht,envMap:Ce,envMapMode:Ce&&j.mapping,envMapCubeUVHeight:W,aoMap:B,lightMap:Tn,bumpMap:Yt,normalMap:Zt,displacementMap:f&&wt,emissiveMap:ye,normalMapObjectSpace:Zt&&S.normalMapType===Eg,normalMapTangentSpace:Zt&&S.normalMapType===Vu,metalnessMap:At,roughnessMap:I,anisotropy:b,anisotropyMap:ot,clearcoat:z,clearcoatMap:ht,clearcoatNormalMap:Jt,clearcoatRoughnessMap:tt,dispersion:Z,iridescence:J,iridescenceMap:ft,iridescenceThicknessMap:Rt,sheen:Y,sheenColorMap:Pt,sheenRoughnessMap:dt,specularMap:Kt,specularColorMap:Ft,specularIntensityMap:de,transmission:St,transmissionMap:U,thicknessMap:rt,gradientMap:X,opaque:S.transparent===!1&&S.blending===$s&&S.alphaToCoverage===!1,alphaMap:K,alphaTest:lt,alphaHash:at,combine:S.combine,mapUv:xe&&_(S.map.channel),aoMapUv:B&&_(S.aoMap.channel),lightMapUv:Tn&&_(S.lightMap.channel),bumpMapUv:Yt&&_(S.bumpMap.channel),normalMapUv:Zt&&_(S.normalMap.channel),displacementMapUv:wt&&_(S.displacementMap.channel),emissiveMapUv:ye&&_(S.emissiveMap.channel),metalnessMapUv:At&&_(S.metalnessMap.channel),roughnessMapUv:I&&_(S.roughnessMap.channel),anisotropyMapUv:ot&&_(S.anisotropyMap.channel),clearcoatMapUv:ht&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Jt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:tt&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:ft&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Rt&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:dt&&_(S.sheenRoughnessMap.channel),specularMapUv:Kt&&_(S.specularMap.channel),specularColorMapUv:Ft&&_(S.specularColorMap.channel),specularIntensityMapUv:de&&_(S.specularIntensityMap.channel),transmissionMapUv:U&&_(S.transmissionMap.channel),thicknessMapUv:rt&&_(S.thicknessMap.channel),alphaMapUv:K&&_(S.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(Zt||b),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!G.attributes.uv&&(xe||K),fog:!!N,useFog:S.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Et,skinning:D.isSkinnedMesh===!0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:vt,morphTextureStride:Nt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Te,decodeVideoTexture:xe&&S.map.isVideoTexture===!0&&kt.getTransfer(S.map.colorSpace)===ce,decodeVideoTextureEmissive:ye&&S.emissiveMap.isVideoTexture===!0&&kt.getTransfer(S.emissiveMap.colorSpace)===ce,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Ve,flipSided:S.side===Ke,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Ut&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ut&&S.extensions.multiDraw===!0||zt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Xe.vertexUv1s=l.has(1),Xe.vertexUv2s=l.has(2),Xe.vertexUv3s=l.has(3),l.clear(),Xe}function p(S){let M=[];if(S.shaderID?M.push(S.shaderID):(M.push(S.customVertexShaderID),M.push(S.customFragmentShaderID)),S.defines!==void 0)for(let R in S.defines)M.push(R),M.push(S.defines[R]);return S.isRawShaderMaterial===!1&&(y(M,S),v(M,S),M.push(i.outputColorSpace)),M.push(S.customProgramCacheKey),M.join()}function y(S,M){S.push(M.precision),S.push(M.outputColorSpace),S.push(M.envMapMode),S.push(M.envMapCubeUVHeight),S.push(M.mapUv),S.push(M.alphaMapUv),S.push(M.lightMapUv),S.push(M.aoMapUv),S.push(M.bumpMapUv),S.push(M.normalMapUv),S.push(M.displacementMapUv),S.push(M.emissiveMapUv),S.push(M.metalnessMapUv),S.push(M.roughnessMapUv),S.push(M.anisotropyMapUv),S.push(M.clearcoatMapUv),S.push(M.clearcoatNormalMapUv),S.push(M.clearcoatRoughnessMapUv),S.push(M.iridescenceMapUv),S.push(M.iridescenceThicknessMapUv),S.push(M.sheenColorMapUv),S.push(M.sheenRoughnessMapUv),S.push(M.specularMapUv),S.push(M.specularColorMapUv),S.push(M.specularIntensityMapUv),S.push(M.transmissionMapUv),S.push(M.thicknessMapUv),S.push(M.combine),S.push(M.fogExp2),S.push(M.sizeAttenuation),S.push(M.morphTargetsCount),S.push(M.morphAttributeCount),S.push(M.numDirLights),S.push(M.numPointLights),S.push(M.numSpotLights),S.push(M.numSpotLightMaps),S.push(M.numHemiLights),S.push(M.numRectAreaLights),S.push(M.numDirLightShadows),S.push(M.numPointLightShadows),S.push(M.numSpotLightShadows),S.push(M.numSpotLightShadowsWithMaps),S.push(M.numLightProbes),S.push(M.shadowMapType),S.push(M.toneMapping),S.push(M.numClippingPlanes),S.push(M.numClipIntersection),S.push(M.depthPacking)}function v(S,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),S.push(a.mask)}function x(S){let M=g[S.type],R;if(M){let L=Zn[M];R=d_.clone(L.uniforms)}else R=S.uniforms;return R}function T(S,M){let R;for(let L=0,D=u.length;L<D;L++){let N=u[L];if(N.cacheKey===M){R=N,++R.usedTimes;break}}return R===void 0&&(R=new Mv(i,M,S,r),u.push(R)),R}function w(S){if(--S.usedTimes===0){let M=u.indexOf(S);u[M]=u[u.length-1],u.pop(),S.destroy()}}function E(S){c.remove(S)}function P(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:T,releaseProgram:w,releaseShaderCache:E,programs:u,dispose:P}}function Tv(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Av(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function yd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function vd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,f,d,g,_,m){let p=i[t];return p===void 0?(p={id:h.id,object:h,geometry:f,material:d,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},i[t]=p):(p.id=h.id,p.object=h,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=_,p.group=m),t++,p}function a(h,f,d,g,_,m){let p=o(h,f,d,g,_,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function c(h,f,d,g,_,m){let p=o(h,f,d,g,_,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function l(h,f){e.length>1&&e.sort(h||Av),n.length>1&&n.sort(f||yd),s.length>1&&s.sort(f||yd)}function u(){for(let h=t,f=i.length;h<f;h++){let d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function Ev(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new vd,i.set(n,[o])):s>=r.length?(o=new vd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function wv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Mt};break;case"SpotLight":e={position:new C,direction:new C,color:new Mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Mt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Mt,groundColor:new Mt};break;case"RectAreaLight":e={color:new Mt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function Rv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Cv=0;function Pv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Iv(i){let t=new wv,e=Rv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new C);let s=new C,r=new yt,o=new yt;function a(l){let u=0,h=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,y=0,v=0,x=0,T=0,w=0,E=0;l.sort(Pv);for(let S=0,M=l.length;S<M;S++){let R=l[S],L=R.color,D=R.intensity,N=R.distance,G=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)u+=L.r*D,h+=L.g*D,f+=L.b*D;else if(R.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(R.sh.coefficients[k],D);E++}else if(R.isDirectionalLight){let k=t.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let j=R.shadow,W=e.get(R);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,n.directionalShadow[d]=W,n.directionalShadowMap[d]=G,n.directionalShadowMatrix[d]=R.shadow.matrix,y++}n.directional[d]=k,d++}else if(R.isSpotLight){let k=t.get(R);k.position.setFromMatrixPosition(R.matrixWorld),k.color.copy(L).multiplyScalar(D),k.distance=N,k.coneCos=Math.cos(R.angle),k.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),k.decay=R.decay,n.spot[_]=k;let j=R.shadow;if(R.map&&(n.spotLightMap[T]=R.map,T++,j.updateMatrices(R),R.castShadow&&w++),n.spotLightMatrix[_]=j.matrix,R.castShadow){let W=e.get(R);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=G,x++}_++}else if(R.isRectAreaLight){let k=t.get(R);k.color.copy(L).multiplyScalar(D),k.halfWidth.set(R.width*.5,0,0),k.halfHeight.set(0,R.height*.5,0),n.rectArea[m]=k,m++}else if(R.isPointLight){let k=t.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),k.distance=R.distance,k.decay=R.decay,R.castShadow){let j=R.shadow,W=e.get(R);W.shadowIntensity=j.intensity,W.shadowBias=j.bias,W.shadowNormalBias=j.normalBias,W.shadowRadius=j.radius,W.shadowMapSize=j.mapSize,W.shadowCameraNear=j.camera.near,W.shadowCameraFar=j.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=G,n.pointShadowMatrix[g]=R.shadow.matrix,v++}n.point[g]=k,g++}else if(R.isHemisphereLight){let k=t.get(R);k.skyColor.copy(R.color).multiplyScalar(D),k.groundColor.copy(R.groundColor).multiplyScalar(D),n.hemi[p]=k,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=it.LTC_FLOAT_1,n.rectAreaLTC2=it.LTC_FLOAT_2):(n.rectAreaLTC1=it.LTC_HALF_1,n.rectAreaLTC2=it.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let P=n.hash;(P.directionalLength!==d||P.pointLength!==g||P.spotLength!==_||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==y||P.numPointShadows!==v||P.numSpotShadows!==x||P.numSpotMaps!==T||P.numLightProbes!==E)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=x+T-w,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=E,P.directionalLength=d,P.pointLength=g,P.spotLength=_,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=y,P.numPointShadows=v,P.numSpotShadows=x,P.numSpotMaps=T,P.numLightProbes=E,n.version=Cv++)}function c(l,u){let h=0,f=0,d=0,g=0,_=0,m=u.matrixWorldInverse;for(let p=0,y=l.length;p<y;p++){let v=l[p];if(v.isDirectionalLight){let x=n.directional[h];x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(v.isSpotLight){let x=n.spot[d];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),d++}else if(v.isRectAreaLight){let x=n.rectArea[g];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let x=n.point[f];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),f++}else if(v.isHemisphereLight){let x=n.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:a,setupView:c,state:n}}function Md(i){let t=new Iv(i),e=[],n=[];function s(u){l.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function c(u){t.setupView(e,u)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Lv(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Md(i),t.set(s,[a])):r>=o.length?(a=new Md(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var pu=class extends un{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Tg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},mu=class extends un{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Dv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Nv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Uv(i,t,e){let n=new lr,s=new pt,r=new pt,o=new Qt,a=new pu({depthPacking:Ag}),c=new mu,l={},u=e.maxTextureSize,h={[yn]:Ke,[Ke]:yn,[Ve]:Ve},f=new $n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pt},radius:{value:4}},vertexShader:Dv,fragmentShader:Nv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new De;g.setAttribute("position",new Xt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new ge(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xd;let p=this.type;this.render=function(w,E,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let S=i.getRenderTarget(),M=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),L=i.state;L.setBlending(Fi),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let D=p!==li&&this.type===li,N=p===li&&this.type!==li;for(let G=0,k=w.length;G<k;G++){let j=w[G],W=j.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let nt=W.getFrameExtents();if(s.multiply(nt),r.copy(W.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/nt.x),s.x=r.x*nt.x,W.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/nt.y),s.y=r.y*nt.y,W.mapSize.y=r.y)),W.map===null||D===!0||N===!0){let vt=this.type!==li?{minFilter:$e,magFilter:$e}:{};W.map!==null&&W.map.dispose(),W.map=new mi(s.x,s.y,vt),W.map.texture.name=j.name+".shadowMap",W.camera.updateProjectionMatrix()}i.setRenderTarget(W.map),i.clear();let ut=W.getViewportCount();for(let vt=0;vt<ut;vt++){let Nt=W.getViewport(vt);o.set(r.x*Nt.x,r.y*Nt.y,r.x*Nt.z,r.y*Nt.w),L.viewport(o),W.updateMatrices(j,vt),n=W.getFrustum(),x(E,P,W.camera,j,this.type)}W.isPointLightShadow!==!0&&this.type===li&&y(W,P),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(S,M,R)};function y(w,E){let P=t.update(_);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new mi(s.x,s.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(E,null,P,f,_,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(E,null,P,d,_,null)}function v(w,E,P,S){let M=null,R=P.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(R!==void 0)M=R;else if(M=P.isPointLight===!0?c:a,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){let L=M.uuid,D=E.uuid,N=l[L];N===void 0&&(N={},l[L]=N);let G=N[D];G===void 0&&(G=M.clone(),N[D]=G,E.addEventListener("dispose",T)),M=G}if(M.visible=E.visible,M.wireframe=E.wireframe,S===li?M.side=E.shadowSide!==null?E.shadowSide:E.side:M.side=E.shadowSide!==null?E.shadowSide:h[E.side],M.alphaMap=E.alphaMap,M.alphaTest=E.alphaTest,M.map=E.map,M.clipShadows=E.clipShadows,M.clippingPlanes=E.clippingPlanes,M.clipIntersection=E.clipIntersection,M.displacementMap=E.displacementMap,M.displacementScale=E.displacementScale,M.displacementBias=E.displacementBias,M.wireframeLinewidth=E.wireframeLinewidth,M.linewidth=E.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let L=i.properties.get(M);L.light=P}return M}function x(w,E,P,S,M){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===li)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,w.matrixWorld);let D=t.update(w),N=w.material;if(Array.isArray(N)){let G=D.groups;for(let k=0,j=G.length;k<j;k++){let W=G[k],nt=N[W.materialIndex];if(nt&&nt.visible){let ut=v(w,nt,S,M);w.onBeforeShadow(i,w,E,P,D,ut,W),i.renderBufferDirect(P,null,D,ut,w,W),w.onAfterShadow(i,w,E,P,D,ut,W)}}}else if(N.visible){let G=v(w,N,S,M);w.onBeforeShadow(i,w,E,P,D,G,null),i.renderBufferDirect(P,null,D,G,w,null),w.onAfterShadow(i,w,E,P,D,G,null)}}let L=w.children;for(let D=0,N=L.length;D<N;D++)x(L[D],E,P,S,M)}function T(w){w.target.removeEventListener("dispose",T);for(let P in l){let S=l[P],M=w.target.uuid;M in S&&(S[M].dispose(),delete S[M])}}}var Ov={[Ml]:Sl,[bl]:El,[Tl]:wl,[tr]:Al,[Sl]:Ml,[El]:bl,[wl]:Tl,[Al]:tr};function Fv(i,t){function e(){let U=!1,rt=new Qt,X=null,K=new Qt(0,0,0,0);return{setMask:function(lt){X!==lt&&!U&&(i.colorMask(lt,lt,lt,lt),X=lt)},setLocked:function(lt){U=lt},setClear:function(lt,at,Ut,Te,Xe){Xe===!0&&(lt*=Te,at*=Te,Ut*=Te),rt.set(lt,at,Ut,Te),K.equals(rt)===!1&&(i.clearColor(lt,at,Ut,Te),K.copy(rt))},reset:function(){U=!1,X=null,K.set(-1,0,0,0)}}}function n(){let U=!1,rt=!1,X=null,K=null,lt=null;return{setReversed:function(at){if(rt!==at){let Ut=t.get("EXT_clip_control");rt?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT);let Te=lt;lt=null,this.setClear(Te)}rt=at},getReversed:function(){return rt},setTest:function(at){at?st(i.DEPTH_TEST):Et(i.DEPTH_TEST)},setMask:function(at){X!==at&&!U&&(i.depthMask(at),X=at)},setFunc:function(at){if(rt&&(at=Ov[at]),K!==at){switch(at){case Ml:i.depthFunc(i.NEVER);break;case Sl:i.depthFunc(i.ALWAYS);break;case bl:i.depthFunc(i.LESS);break;case tr:i.depthFunc(i.LEQUAL);break;case Tl:i.depthFunc(i.EQUAL);break;case Al:i.depthFunc(i.GEQUAL);break;case El:i.depthFunc(i.GREATER);break;case wl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}K=at}},setLocked:function(at){U=at},setClear:function(at){lt!==at&&(rt&&(at=1-at),i.clearDepth(at),lt=at)},reset:function(){U=!1,X=null,K=null,lt=null,rt=!1}}}function s(){let U=!1,rt=null,X=null,K=null,lt=null,at=null,Ut=null,Te=null,Xe=null;return{setTest:function(oe){U||(oe?st(i.STENCIL_TEST):Et(i.STENCIL_TEST))},setMask:function(oe){rt!==oe&&!U&&(i.stencilMask(oe),rt=oe)},setFunc:function(oe,Ln,ei){(X!==oe||K!==Ln||lt!==ei)&&(i.stencilFunc(oe,Ln,ei),X=oe,K=Ln,lt=ei)},setOp:function(oe,Ln,ei){(at!==oe||Ut!==Ln||Te!==ei)&&(i.stencilOp(oe,Ln,ei),at=oe,Ut=Ln,Te=ei)},setLocked:function(oe){U=oe},setClear:function(oe){Xe!==oe&&(i.clearStencil(oe),Xe=oe)},reset:function(){U=!1,rt=null,X=null,K=null,lt=null,at=null,Ut=null,Te=null,Xe=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,u={},h={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,y=null,v=null,x=null,T=null,w=null,E=new Mt(0,0,0),P=0,S=!1,M=null,R=null,L=null,D=null,N=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,j=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(W)[1]),k=j>=1):W.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),k=j>=2);let nt=null,ut={},vt=i.getParameter(i.SCISSOR_BOX),Nt=i.getParameter(i.VIEWPORT),ne=new Qt().fromArray(vt),q=new Qt().fromArray(Nt);function Q(U,rt,X,K){let lt=new Uint8Array(4),at=i.createTexture();i.bindTexture(U,at),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ut=0;Ut<X;Ut++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(rt,0,i.RGBA,1,1,K,0,i.RGBA,i.UNSIGNED_BYTE,lt):i.texImage2D(rt+Ut,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,lt);return at}let mt={};mt[i.TEXTURE_2D]=Q(i.TEXTURE_2D,i.TEXTURE_2D,1),mt[i.TEXTURE_CUBE_MAP]=Q(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),mt[i.TEXTURE_2D_ARRAY]=Q(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),mt[i.TEXTURE_3D]=Q(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),st(i.DEPTH_TEST),o.setFunc(tr),Yt(!1),Zt(Sf),st(i.CULL_FACE),B(Fi);function st(U){u[U]!==!0&&(i.enable(U),u[U]=!0)}function Et(U){u[U]!==!1&&(i.disable(U),u[U]=!1)}function It(U,rt){return h[U]!==rt?(i.bindFramebuffer(U,rt),h[U]=rt,U===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=rt),U===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=rt),!0):!1}function zt(U,rt){let X=d,K=!1;if(U){X=f.get(rt),X===void 0&&(X=[],f.set(rt,X));let lt=U.textures;if(X.length!==lt.length||X[0]!==i.COLOR_ATTACHMENT0){for(let at=0,Ut=lt.length;at<Ut;at++)X[at]=i.COLOR_ATTACHMENT0+at;X.length=lt.length,K=!0}}else X[0]!==i.BACK&&(X[0]=i.BACK,K=!0);K&&i.drawBuffers(X)}function xe(U){return g!==U?(i.useProgram(U),g=U,!0):!1}let Ht={[ls]:i.FUNC_ADD,[$m]:i.FUNC_SUBTRACT,[Jm]:i.FUNC_REVERSE_SUBTRACT};Ht[jm]=i.MIN,Ht[Qm]=i.MAX;let Ce={[tg]:i.ZERO,[eg]:i.ONE,[ng]:i.SRC_COLOR,[yl]:i.SRC_ALPHA,[cg]:i.SRC_ALPHA_SATURATE,[og]:i.DST_COLOR,[sg]:i.DST_ALPHA,[ig]:i.ONE_MINUS_SRC_COLOR,[vl]:i.ONE_MINUS_SRC_ALPHA,[ag]:i.ONE_MINUS_DST_COLOR,[rg]:i.ONE_MINUS_DST_ALPHA,[lg]:i.CONSTANT_COLOR,[ug]:i.ONE_MINUS_CONSTANT_COLOR,[hg]:i.CONSTANT_ALPHA,[fg]:i.ONE_MINUS_CONSTANT_ALPHA};function B(U,rt,X,K,lt,at,Ut,Te,Xe,oe){if(U===Fi){_===!0&&(Et(i.BLEND),_=!1);return}if(_===!1&&(st(i.BLEND),_=!0),U!==Km){if(U!==m||oe!==S){if((p!==ls||x!==ls)&&(i.blendEquation(i.FUNC_ADD),p=ls,x=ls),oe)switch(U){case $s:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bf:i.blendFunc(i.ONE,i.ONE);break;case Tf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Af:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case $s:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bf:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Tf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Af:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}y=null,v=null,T=null,w=null,E.set(0,0,0),P=0,m=U,S=oe}return}lt=lt||rt,at=at||X,Ut=Ut||K,(rt!==p||lt!==x)&&(i.blendEquationSeparate(Ht[rt],Ht[lt]),p=rt,x=lt),(X!==y||K!==v||at!==T||Ut!==w)&&(i.blendFuncSeparate(Ce[X],Ce[K],Ce[at],Ce[Ut]),y=X,v=K,T=at,w=Ut),(Te.equals(E)===!1||Xe!==P)&&(i.blendColor(Te.r,Te.g,Te.b,Xe),E.copy(Te),P=Xe),m=U,S=!1}function Tn(U,rt){U.side===Ve?Et(i.CULL_FACE):st(i.CULL_FACE);let X=U.side===Ke;rt&&(X=!X),Yt(X),U.blending===$s&&U.transparent===!1?B(Fi):B(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let K=U.stencilWrite;a.setTest(K),K&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ye(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?st(i.SAMPLE_ALPHA_TO_COVERAGE):Et(i.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(U){M!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),M=U)}function Zt(U){U!==qm?(st(i.CULL_FACE),U!==R&&(U===Sf?i.cullFace(i.BACK):U===Ym?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Et(i.CULL_FACE),R=U}function wt(U){U!==L&&(k&&i.lineWidth(U),L=U)}function ye(U,rt,X){U?(st(i.POLYGON_OFFSET_FILL),(D!==rt||N!==X)&&(i.polygonOffset(rt,X),D=rt,N=X)):Et(i.POLYGON_OFFSET_FILL)}function At(U){U?st(i.SCISSOR_TEST):Et(i.SCISSOR_TEST)}function I(U){U===void 0&&(U=i.TEXTURE0+G-1),nt!==U&&(i.activeTexture(U),nt=U)}function b(U,rt,X){X===void 0&&(nt===null?X=i.TEXTURE0+G-1:X=nt);let K=ut[X];K===void 0&&(K={type:void 0,texture:void 0},ut[X]=K),(K.type!==U||K.texture!==rt)&&(nt!==X&&(i.activeTexture(X),nt=X),i.bindTexture(U,rt||mt[U]),K.type=U,K.texture=rt)}function z(){let U=ut[nt];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function J(){try{i.compressedTexImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Y(){try{i.texSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function St(){try{i.texSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ot(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ht(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Jt(){try{i.texStorage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function tt(){try{i.texStorage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ft(){try{i.texImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Rt(){try{i.texImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pt(U){ne.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),ne.copy(U))}function dt(U){q.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),q.copy(U))}function Kt(U,rt){let X=l.get(rt);X===void 0&&(X=new WeakMap,l.set(rt,X));let K=X.get(U);K===void 0&&(K=i.getUniformBlockIndex(rt,U.name),X.set(U,K))}function Ft(U,rt){let K=l.get(rt).get(U);c.get(rt)!==K&&(i.uniformBlockBinding(rt,K,U.__bindingPointIndex),c.set(rt,K))}function de(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},nt=null,ut={},h={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,y=null,v=null,x=null,T=null,w=null,E=new Mt(0,0,0),P=0,S=!1,M=null,R=null,L=null,D=null,N=null,ne.set(0,0,i.canvas.width,i.canvas.height),q.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:st,disable:Et,bindFramebuffer:It,drawBuffers:zt,useProgram:xe,setBlending:B,setMaterial:Tn,setFlipSided:Yt,setCullFace:Zt,setLineWidth:wt,setPolygonOffset:ye,setScissorTest:At,activeTexture:I,bindTexture:b,unbindTexture:z,compressedTexImage2D:Z,compressedTexImage3D:J,texImage2D:ft,texImage3D:Rt,updateUBOMapping:Kt,uniformBlockBinding:Ft,texStorage2D:Jt,texStorage3D:tt,texSubImage2D:Y,texSubImage3D:St,compressedTexSubImage2D:ot,compressedTexSubImage3D:ht,scissor:Pt,viewport:dt,reset:de}}function Sd(i,t,e,n){let s=Bv(n);switch(e){case $d:return i*t;case jd:return i*t;case Qd:return i*t*2;case Bu:return i*t/s.components*s.byteLength;case Ya:return i*t/s.components*s.byteLength;case tp:return i*t*2/s.components*s.byteLength;case zu:return i*t*2/s.components*s.byteLength;case Jd:return i*t*3/s.components*s.byteLength;case cn:return i*t*4/s.components*s.byteLength;case ku:return i*t*4/s.components*s.byteLength;case da:case pa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ma:case ga:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Il:case Dl:return Math.max(i,16)*Math.max(t,8)/4;case Pl:case Ll:return Math.max(i,8)*Math.max(t,8)/2;case Nl:case Ul:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ol:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Bl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case zl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case kl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Wl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case ql:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Yl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Zl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Kl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case $l:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case _a:case Jl:case jl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case ep:case Ql:return Math.ceil(i/4)*Math.ceil(t/4)*8;case tu:case eu:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Bv(i){switch(i){case di:case Yd:return{byteLength:1,components:1};case to:case Zd:case fo:return{byteLength:2,components:1};case Ou:case Fu:return{byteLength:2,components:4};case zi:case Uu:case _n:return{byteLength:4,components:1};case Kd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function zv(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new pt,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,b){return d?new OffscreenCanvas(I,b):eo("canvas")}function _(I,b,z){let Z=1,J=At(I);if((J.width>z||J.height>z)&&(Z=z/Math.max(J.width,J.height)),Z<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Y=Math.floor(Z*J.width),St=Math.floor(Z*J.height);h===void 0&&(h=g(Y,St));let ot=b?g(Y,St):h;return ot.width=Y,ot.height=St,ot.getContext("2d").drawImage(I,0,0,Y,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+Y+"x"+St+")."),ot}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),I;return I}function m(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function y(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(I,b,z,Z,J=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Y=b;if(b===i.RED&&(z===i.FLOAT&&(Y=i.R32F),z===i.HALF_FLOAT&&(Y=i.R16F),z===i.UNSIGNED_BYTE&&(Y=i.R8)),b===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.R8UI),z===i.UNSIGNED_SHORT&&(Y=i.R16UI),z===i.UNSIGNED_INT&&(Y=i.R32UI),z===i.BYTE&&(Y=i.R8I),z===i.SHORT&&(Y=i.R16I),z===i.INT&&(Y=i.R32I)),b===i.RG&&(z===i.FLOAT&&(Y=i.RG32F),z===i.HALF_FLOAT&&(Y=i.RG16F),z===i.UNSIGNED_BYTE&&(Y=i.RG8)),b===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RG8UI),z===i.UNSIGNED_SHORT&&(Y=i.RG16UI),z===i.UNSIGNED_INT&&(Y=i.RG32UI),z===i.BYTE&&(Y=i.RG8I),z===i.SHORT&&(Y=i.RG16I),z===i.INT&&(Y=i.RG32I)),b===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),z===i.UNSIGNED_INT&&(Y=i.RGB32UI),z===i.BYTE&&(Y=i.RGB8I),z===i.SHORT&&(Y=i.RGB16I),z===i.INT&&(Y=i.RGB32I)),b===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),z===i.UNSIGNED_INT&&(Y=i.RGBA32UI),z===i.BYTE&&(Y=i.RGBA8I),z===i.SHORT&&(Y=i.RGBA16I),z===i.INT&&(Y=i.RGBA32I)),b===i.RGB&&z===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),b===i.RGBA){let St=J?Ka:kt.getTransfer(Z);z===i.FLOAT&&(Y=i.RGBA32F),z===i.HALF_FLOAT&&(Y=i.RGBA16F),z===i.UNSIGNED_BYTE&&(Y=St===ce?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function x(I,b){let z;return I?b===null||b===zi||b===ir?z=i.DEPTH24_STENCIL8:b===_n?z=i.DEPTH32F_STENCIL8:b===to&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===zi||b===ir?z=i.DEPTH_COMPONENT24:b===_n?z=i.DEPTH_COMPONENT32F:b===to&&(z=i.DEPTH_COMPONENT16),z}function T(I,b){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==$e&&I.minFilter!==an?Math.log2(Math.max(b.width,b.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?b.mipmaps.length:1}function w(I){let b=I.target;b.removeEventListener("dispose",w),P(b),b.isVideoTexture&&u.delete(b)}function E(I){let b=I.target;b.removeEventListener("dispose",E),M(b)}function P(I){let b=n.get(I);if(b.__webglInit===void 0)return;let z=I.source,Z=f.get(z);if(Z){let J=Z[b.__cacheKey];J.usedTimes--,J.usedTimes===0&&S(I),Object.keys(Z).length===0&&f.delete(z)}n.remove(I)}function S(I){let b=n.get(I);i.deleteTexture(b.__webglTexture);let z=I.source,Z=f.get(z);delete Z[b.__cacheKey],o.memory.textures--}function M(I){let b=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(b.__webglFramebuffer[Z]))for(let J=0;J<b.__webglFramebuffer[Z].length;J++)i.deleteFramebuffer(b.__webglFramebuffer[Z][J]);else i.deleteFramebuffer(b.__webglFramebuffer[Z]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[Z])}else{if(Array.isArray(b.__webglFramebuffer))for(let Z=0;Z<b.__webglFramebuffer.length;Z++)i.deleteFramebuffer(b.__webglFramebuffer[Z]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Z=0;Z<b.__webglColorRenderbuffer.length;Z++)b.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[Z]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let z=I.textures;for(let Z=0,J=z.length;Z<J;Z++){let Y=n.get(z[Z]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(z[Z])}n.remove(I)}let R=0;function L(){R=0}function D(){let I=R;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),R+=1,I}function N(I){let b=[];return b.push(I.wrapS),b.push(I.wrapT),b.push(I.wrapR||0),b.push(I.magFilter),b.push(I.minFilter),b.push(I.anisotropy),b.push(I.internalFormat),b.push(I.format),b.push(I.type),b.push(I.generateMipmaps),b.push(I.premultiplyAlpha),b.push(I.flipY),b.push(I.unpackAlignment),b.push(I.colorSpace),b.join()}function G(I,b){let z=n.get(I);if(I.isVideoTexture&&wt(I),I.isRenderTargetTexture===!1&&I.version>0&&z.__version!==I.version){let Z=I.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(z,I,b);return}}e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+b)}function k(I,b){let z=n.get(I);if(I.version>0&&z.__version!==I.version){q(z,I,b);return}e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+b)}function j(I,b){let z=n.get(I);if(I.version>0&&z.__version!==I.version){q(z,I,b);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+b)}function W(I,b){let z=n.get(I);if(I.version>0&&z.__version!==I.version){Q(z,I,b);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+b)}let nt={[fs]:i.REPEAT,[ui]:i.CLAMP_TO_EDGE,[Qr]:i.MIRRORED_REPEAT},ut={[$e]:i.NEAREST,[Nu]:i.NEAREST_MIPMAP_NEAREST,[Zs]:i.NEAREST_MIPMAP_LINEAR,[an]:i.LINEAR,[Kr]:i.LINEAR_MIPMAP_NEAREST,[Kn]:i.LINEAR_MIPMAP_LINEAR},vt={[wg]:i.NEVER,[Dg]:i.ALWAYS,[Rg]:i.LESS,[ip]:i.LEQUAL,[Cg]:i.EQUAL,[Lg]:i.GEQUAL,[Pg]:i.GREATER,[Ig]:i.NOTEQUAL};function Nt(I,b){if(b.type===_n&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===an||b.magFilter===Kr||b.magFilter===Zs||b.magFilter===Kn||b.minFilter===an||b.minFilter===Kr||b.minFilter===Zs||b.minFilter===Kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,nt[b.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,nt[b.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,nt[b.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,ut[b.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,ut[b.minFilter]),b.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,vt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===$e||b.minFilter!==Zs&&b.minFilter!==Kn||b.type===_n&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function ne(I,b){let z=!1;I.__webglInit===void 0&&(I.__webglInit=!0,b.addEventListener("dispose",w));let Z=b.source,J=f.get(Z);J===void 0&&(J={},f.set(Z,J));let Y=N(b);if(Y!==I.__cacheKey){J[Y]===void 0&&(J[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),J[Y].usedTimes++;let St=J[I.__cacheKey];St!==void 0&&(J[I.__cacheKey].usedTimes--,St.usedTimes===0&&S(b)),I.__cacheKey=Y,I.__webglTexture=J[Y].texture}return z}function q(I,b,z){let Z=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Z=i.TEXTURE_3D);let J=ne(I,b),Y=b.source;e.bindTexture(Z,I.__webglTexture,i.TEXTURE0+z);let St=n.get(Y);if(Y.version!==St.__version||J===!0){e.activeTexture(i.TEXTURE0+z);let ot=kt.getPrimaries(kt.workingColorSpace),ht=b.colorSpace===Ui?null:kt.getPrimaries(b.colorSpace),Jt=b.colorSpace===Ui||ot===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Jt);let tt=_(b.image,!1,s.maxTextureSize);tt=ye(b,tt);let ft=r.convert(b.format,b.colorSpace),Rt=r.convert(b.type),Pt=v(b.internalFormat,ft,Rt,b.colorSpace,b.isVideoTexture);Nt(Z,b);let dt,Kt=b.mipmaps,Ft=b.isVideoTexture!==!0,de=St.__version===void 0||J===!0,U=Y.dataReady,rt=T(b,tt);if(b.isDepthTexture)Pt=x(b.format===sr,b.type),de&&(Ft?e.texStorage2D(i.TEXTURE_2D,1,Pt,tt.width,tt.height):e.texImage2D(i.TEXTURE_2D,0,Pt,tt.width,tt.height,0,ft,Rt,null));else if(b.isDataTexture)if(Kt.length>0){Ft&&de&&e.texStorage2D(i.TEXTURE_2D,rt,Pt,Kt[0].width,Kt[0].height);for(let X=0,K=Kt.length;X<K;X++)dt=Kt[X],Ft?U&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,dt.width,dt.height,ft,Rt,dt.data):e.texImage2D(i.TEXTURE_2D,X,Pt,dt.width,dt.height,0,ft,Rt,dt.data);b.generateMipmaps=!1}else Ft?(de&&e.texStorage2D(i.TEXTURE_2D,rt,Pt,tt.width,tt.height),U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,tt.width,tt.height,ft,Rt,tt.data)):e.texImage2D(i.TEXTURE_2D,0,Pt,tt.width,tt.height,0,ft,Rt,tt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Ft&&de&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Pt,Kt[0].width,Kt[0].height,tt.depth);for(let X=0,K=Kt.length;X<K;X++)if(dt=Kt[X],b.format!==cn)if(ft!==null)if(Ft){if(U)if(b.layerUpdates.size>0){let lt=Sd(dt.width,dt.height,b.format,b.type);for(let at of b.layerUpdates){let Ut=dt.data.subarray(at*lt/dt.data.BYTES_PER_ELEMENT,(at+1)*lt/dt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,at,dt.width,dt.height,1,ft,Ut)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,dt.width,dt.height,tt.depth,ft,dt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,X,Pt,dt.width,dt.height,tt.depth,0,dt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ft?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,dt.width,dt.height,tt.depth,ft,Rt,dt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,X,Pt,dt.width,dt.height,tt.depth,0,ft,Rt,dt.data)}else{Ft&&de&&e.texStorage2D(i.TEXTURE_2D,rt,Pt,Kt[0].width,Kt[0].height);for(let X=0,K=Kt.length;X<K;X++)dt=Kt[X],b.format!==cn?ft!==null?Ft?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,X,0,0,dt.width,dt.height,ft,dt.data):e.compressedTexImage2D(i.TEXTURE_2D,X,Pt,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ft?U&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,dt.width,dt.height,ft,Rt,dt.data):e.texImage2D(i.TEXTURE_2D,X,Pt,dt.width,dt.height,0,ft,Rt,dt.data)}else if(b.isDataArrayTexture)if(Ft){if(de&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Pt,tt.width,tt.height,tt.depth),U)if(b.layerUpdates.size>0){let X=Sd(tt.width,tt.height,b.format,b.type);for(let K of b.layerUpdates){let lt=tt.data.subarray(K*X/tt.data.BYTES_PER_ELEMENT,(K+1)*X/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,K,tt.width,tt.height,1,ft,Rt,lt)}b.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,ft,Rt,tt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Pt,tt.width,tt.height,tt.depth,0,ft,Rt,tt.data);else if(b.isData3DTexture)Ft?(de&&e.texStorage3D(i.TEXTURE_3D,rt,Pt,tt.width,tt.height,tt.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,ft,Rt,tt.data)):e.texImage3D(i.TEXTURE_3D,0,Pt,tt.width,tt.height,tt.depth,0,ft,Rt,tt.data);else if(b.isFramebufferTexture){if(de)if(Ft)e.texStorage2D(i.TEXTURE_2D,rt,Pt,tt.width,tt.height);else{let X=tt.width,K=tt.height;for(let lt=0;lt<rt;lt++)e.texImage2D(i.TEXTURE_2D,lt,Pt,X,K,0,ft,Rt,null),X>>=1,K>>=1}}else if(Kt.length>0){if(Ft&&de){let X=At(Kt[0]);e.texStorage2D(i.TEXTURE_2D,rt,Pt,X.width,X.height)}for(let X=0,K=Kt.length;X<K;X++)dt=Kt[X],Ft?U&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,ft,Rt,dt):e.texImage2D(i.TEXTURE_2D,X,Pt,ft,Rt,dt);b.generateMipmaps=!1}else if(Ft){if(de){let X=At(tt);e.texStorage2D(i.TEXTURE_2D,rt,Pt,X.width,X.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ft,Rt,tt)}else e.texImage2D(i.TEXTURE_2D,0,Pt,ft,Rt,tt);m(b)&&p(Z),St.__version=Y.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function Q(I,b,z){if(b.image.length!==6)return;let Z=ne(I,b),J=b.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+z);let Y=n.get(J);if(J.version!==Y.__version||Z===!0){e.activeTexture(i.TEXTURE0+z);let St=kt.getPrimaries(kt.workingColorSpace),ot=b.colorSpace===Ui?null:kt.getPrimaries(b.colorSpace),ht=b.colorSpace===Ui||St===ot?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ht);let Jt=b.isCompressedTexture||b.image[0].isCompressedTexture,tt=b.image[0]&&b.image[0].isDataTexture,ft=[];for(let K=0;K<6;K++)!Jt&&!tt?ft[K]=_(b.image[K],!0,s.maxCubemapSize):ft[K]=tt?b.image[K].image:b.image[K],ft[K]=ye(b,ft[K]);let Rt=ft[0],Pt=r.convert(b.format,b.colorSpace),dt=r.convert(b.type),Kt=v(b.internalFormat,Pt,dt,b.colorSpace),Ft=b.isVideoTexture!==!0,de=Y.__version===void 0||Z===!0,U=J.dataReady,rt=T(b,Rt);Nt(i.TEXTURE_CUBE_MAP,b);let X;if(Jt){Ft&&de&&e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Kt,Rt.width,Rt.height);for(let K=0;K<6;K++){X=ft[K].mipmaps;for(let lt=0;lt<X.length;lt++){let at=X[lt];b.format!==cn?Pt!==null?Ft?U&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt,0,0,at.width,at.height,Pt,at.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt,Kt,at.width,at.height,0,at.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ft?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt,0,0,at.width,at.height,Pt,dt,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt,Kt,at.width,at.height,0,Pt,dt,at.data)}}}else{if(X=b.mipmaps,Ft&&de){X.length>0&&rt++;let K=At(ft[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Kt,K.width,K.height)}for(let K=0;K<6;K++)if(tt){Ft?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,ft[K].width,ft[K].height,Pt,dt,ft[K].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Kt,ft[K].width,ft[K].height,0,Pt,dt,ft[K].data);for(let lt=0;lt<X.length;lt++){let Ut=X[lt].image[K].image;Ft?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt+1,0,0,Ut.width,Ut.height,Pt,dt,Ut.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt+1,Kt,Ut.width,Ut.height,0,Pt,dt,Ut.data)}}else{Ft?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Pt,dt,ft[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Kt,Pt,dt,ft[K]);for(let lt=0;lt<X.length;lt++){let at=X[lt];Ft?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt+1,0,0,Pt,dt,at.image[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,lt+1,Kt,Pt,dt,at.image[K])}}}m(b)&&p(i.TEXTURE_CUBE_MAP),Y.__version=J.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function mt(I,b,z,Z,J,Y){let St=r.convert(z.format,z.colorSpace),ot=r.convert(z.type),ht=v(z.internalFormat,St,ot,z.colorSpace),Jt=n.get(b),tt=n.get(z);if(tt.__renderTarget=b,!Jt.__hasExternalTextures){let ft=Math.max(1,b.width>>Y),Rt=Math.max(1,b.height>>Y);J===i.TEXTURE_3D||J===i.TEXTURE_2D_ARRAY?e.texImage3D(J,Y,ht,ft,Rt,b.depth,0,St,ot,null):e.texImage2D(J,Y,ht,ft,Rt,0,St,ot,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),Zt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,J,tt.__webglTexture,0,Yt(b)):(J===i.TEXTURE_2D||J>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,J,tt.__webglTexture,Y),e.bindFramebuffer(i.FRAMEBUFFER,null)}function st(I,b,z){if(i.bindRenderbuffer(i.RENDERBUFFER,I),b.depthBuffer){let Z=b.depthTexture,J=Z&&Z.isDepthTexture?Z.type:null,Y=x(b.stencilBuffer,J),St=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=Yt(b);Zt(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot,Y,b.width,b.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,Y,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Y,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,St,i.RENDERBUFFER,I)}else{let Z=b.textures;for(let J=0;J<Z.length;J++){let Y=Z[J],St=r.convert(Y.format,Y.colorSpace),ot=r.convert(Y.type),ht=v(Y.internalFormat,St,ot,Y.colorSpace),Jt=Yt(b);z&&Zt(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Jt,ht,b.width,b.height):Zt(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Jt,ht,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ht,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Et(I,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Z=n.get(b.depthTexture);Z.__renderTarget=b,(!Z.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),G(b.depthTexture,0);let J=Z.__webglTexture,Y=Yt(b);if(b.depthTexture.format===Js)Zt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,J,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,J,0);else if(b.depthTexture.format===sr)Zt(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,J,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,J,0);else throw new Error("Unknown depthTexture format")}function It(I){let b=n.get(I),z=I.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==I.depthTexture){let Z=I.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Z){let J=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Z.removeEventListener("dispose",J)};Z.addEventListener("dispose",J),b.__depthDisposeCallback=J}b.__boundDepthTexture=Z}if(I.depthTexture&&!b.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");Et(b.__webglFramebuffer,I)}else if(z){b.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[Z]),b.__webglDepthbuffer[Z]===void 0)b.__webglDepthbuffer[Z]=i.createRenderbuffer(),st(b.__webglDepthbuffer[Z],I,!1);else{let J=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=b.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,Y)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),st(b.__webglDepthbuffer,I,!1);else{let Z=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,J)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function zt(I,b,z){let Z=n.get(I);b!==void 0&&mt(Z.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&It(I)}function xe(I){let b=I.texture,z=n.get(I),Z=n.get(b);I.addEventListener("dispose",E);let J=I.textures,Y=I.isWebGLCubeRenderTarget===!0,St=J.length>1;if(St||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=b.version,o.memory.textures++),Y){z.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer[ot]=[];for(let ht=0;ht<b.mipmaps.length;ht++)z.__webglFramebuffer[ot][ht]=i.createFramebuffer()}else z.__webglFramebuffer[ot]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer=[];for(let ot=0;ot<b.mipmaps.length;ot++)z.__webglFramebuffer[ot]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(St)for(let ot=0,ht=J.length;ot<ht;ot++){let Jt=n.get(J[ot]);Jt.__webglTexture===void 0&&(Jt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&Zt(I)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let ot=0;ot<J.length;ot++){let ht=J[ot];z.__webglColorRenderbuffer[ot]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[ot]);let Jt=r.convert(ht.format,ht.colorSpace),tt=r.convert(ht.type),ft=v(ht.internalFormat,Jt,tt,ht.colorSpace,I.isXRRenderTarget===!0),Rt=Yt(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,ft,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,z.__webglColorRenderbuffer[ot])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),st(z.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),Nt(i.TEXTURE_CUBE_MAP,b);for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0)for(let ht=0;ht<b.mipmaps.length;ht++)mt(z.__webglFramebuffer[ot][ht],I,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,ht);else mt(z.__webglFramebuffer[ot],I,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);m(b)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let ot=0,ht=J.length;ot<ht;ot++){let Jt=J[ot],tt=n.get(Jt);e.bindTexture(i.TEXTURE_2D,tt.__webglTexture),Nt(i.TEXTURE_2D,Jt),mt(z.__webglFramebuffer,I,Jt,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,0),m(Jt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let ot=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ot=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ot,Z.__webglTexture),Nt(ot,b),b.mipmaps&&b.mipmaps.length>0)for(let ht=0;ht<b.mipmaps.length;ht++)mt(z.__webglFramebuffer[ht],I,b,i.COLOR_ATTACHMENT0,ot,ht);else mt(z.__webglFramebuffer,I,b,i.COLOR_ATTACHMENT0,ot,0);m(b)&&p(ot),e.unbindTexture()}I.depthBuffer&&It(I)}function Ht(I){let b=I.textures;for(let z=0,Z=b.length;z<Z;z++){let J=b[z];if(m(J)){let Y=y(I),St=n.get(J).__webglTexture;e.bindTexture(Y,St),p(Y),e.unbindTexture()}}}let Ce=[],B=[];function Tn(I){if(I.samples>0){if(Zt(I)===!1){let b=I.textures,z=I.width,Z=I.height,J=i.COLOR_BUFFER_BIT,Y=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,St=n.get(I),ot=b.length>1;if(ot)for(let ht=0;ht<b.length;ht++)e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let ht=0;ht<b.length;ht++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(J|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(J|=i.STENCIL_BUFFER_BIT)),ot){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,St.__webglColorRenderbuffer[ht]);let Jt=n.get(b[ht]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Jt,0)}i.blitFramebuffer(0,0,z,Z,0,0,z,Z,J,i.NEAREST),c===!0&&(Ce.length=0,B.length=0,Ce.push(i.COLOR_ATTACHMENT0+ht),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Ce.push(Y),B.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,B)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ce))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ot)for(let ht=0;ht<b.length;ht++){e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,St.__webglColorRenderbuffer[ht]);let Jt=n.get(b[ht]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,Jt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let b=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function Yt(I){return Math.min(s.maxSamples,I.samples)}function Zt(I){let b=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function wt(I){let b=o.render.frame;u.get(I)!==b&&(u.set(I,b),I.update())}function ye(I,b){let z=I.colorSpace,Z=I.format,J=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||z!==ke&&z!==Ui&&(kt.getTransfer(z)===ce?(Z!==cn||J!==di)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),b}function At(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=D,this.resetTextureUnits=L,this.setTexture2D=G,this.setTexture2DArray=k,this.setTexture3D=j,this.setTextureCube=W,this.rebindTextures=zt,this.setupRenderTarget=xe,this.updateRenderTargetMipmap=Ht,this.updateMultisampleRenderTarget=Tn,this.setupDepthRenderbuffer=It,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=Zt}function kv(i,t){function e(n,s=Ui){let r,o=kt.getTransfer(s);if(n===di)return i.UNSIGNED_BYTE;if(n===Ou)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fu)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Kd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Yd)return i.BYTE;if(n===Zd)return i.SHORT;if(n===to)return i.UNSIGNED_SHORT;if(n===Uu)return i.INT;if(n===zi)return i.UNSIGNED_INT;if(n===_n)return i.FLOAT;if(n===fo)return i.HALF_FLOAT;if(n===$d)return i.ALPHA;if(n===Jd)return i.RGB;if(n===cn)return i.RGBA;if(n===jd)return i.LUMINANCE;if(n===Qd)return i.LUMINANCE_ALPHA;if(n===Js)return i.DEPTH_COMPONENT;if(n===sr)return i.DEPTH_STENCIL;if(n===Bu)return i.RED;if(n===Ya)return i.RED_INTEGER;if(n===tp)return i.RG;if(n===zu)return i.RG_INTEGER;if(n===ku)return i.RGBA_INTEGER;if(n===da||n===pa||n===ma||n===ga)if(o===ce)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===da)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===da)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Pl||n===Il||n===Ll||n===Dl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Pl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ll)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Dl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Nl||n===Ul||n===Ol)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Nl||n===Ul)return o===ce?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ol)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Fl||n===Bl||n===zl||n===kl||n===Vl||n===Hl||n===Gl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl||n===Kl||n===$l)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Fl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===zl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===kl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Hl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Gl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ql)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Kl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$l)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===_a||n===Jl||n===jl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===_a)return o===ce?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ep||n===Ql||n===tu||n===eu)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===_a)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ql)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===tu)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===eu)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ir?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var gu=class extends Ne{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},xn=class extends be{constructor(){super(),this.isGroup=!0,this.type="Group"}},Vv={type:"move"},jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let _ of t.hand.values()){let m=e.getJointPose(_,n),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;l.inputState.pinching&&f>d+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Vv)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new xn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Hv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Gv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_u=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new He,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new $n({vertexShader:Hv,fragmentShader:Gv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ge(new Aa(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xu=class extends pi{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,g=null,_=new _u,m=e.getContextAttributes(),p=null,y=null,v=[],x=[],T=new pt,w=null,E=new Ne;E.viewport=new Qt;let P=new Ne;P.viewport=new Qt;let S=[E,P],M=new gu,R=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Q=v[q];return Q===void 0&&(Q=new jr,v[q]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(q){let Q=v[q];return Q===void 0&&(Q=new jr,v[q]=Q),Q.getGripSpace()},this.getHand=function(q){let Q=v[q];return Q===void 0&&(Q=new jr,v[q]=Q),Q.getHandSpace()};function D(q){let Q=x.indexOf(q.inputSource);if(Q===-1)return;let mt=v[Q];mt!==void 0&&(mt.update(q.inputSource,q.frame,l||o),mt.dispatchEvent({type:q.type,data:q.inputSource}))}function N(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",G);for(let q=0;q<v.length;q++){let Q=x[q];Q!==null&&(x[q]=null,v[q].disconnect(Q))}R=null,L=null,_.reset(),t.setRenderTarget(p),d=null,f=null,h=null,s=null,y=null,ne.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",N),s.addEventListener("inputsourceschange",G),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(T),s.renderState.layers===void 0){let Q={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new mi(d.framebufferWidth,d.framebufferHeight,{format:cn,type:di,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let Q=null,mt=null,st=null;m.depth&&(st=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=m.stencil?sr:Js,mt=m.stencil?ir:zi);let Et={colorFormat:e.RGBA8,depthFormat:st,scaleFactor:r};h=new XRWebGLBinding(s,e),f=h.createProjectionLayer(Et),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new mi(f.textureWidth,f.textureHeight,{format:cn,type:di,depthTexture:new wa(f.textureWidth,f.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ne.setContext(s),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function G(q){for(let Q=0;Q<q.removed.length;Q++){let mt=q.removed[Q],st=x.indexOf(mt);st>=0&&(x[st]=null,v[st].disconnect(mt))}for(let Q=0;Q<q.added.length;Q++){let mt=q.added[Q],st=x.indexOf(mt);if(st===-1){for(let It=0;It<v.length;It++)if(It>=x.length){x.push(mt),st=It;break}else if(x[It]===null){x[It]=mt,st=It;break}if(st===-1)break}let Et=v[st];Et&&Et.connect(mt)}}let k=new C,j=new C;function W(q,Q,mt){k.setFromMatrixPosition(Q.matrixWorld),j.setFromMatrixPosition(mt.matrixWorld);let st=k.distanceTo(j),Et=Q.projectionMatrix.elements,It=mt.projectionMatrix.elements,zt=Et[14]/(Et[10]-1),xe=Et[14]/(Et[10]+1),Ht=(Et[9]+1)/Et[5],Ce=(Et[9]-1)/Et[5],B=(Et[8]-1)/Et[0],Tn=(It[8]+1)/It[0],Yt=zt*B,Zt=zt*Tn,wt=st/(-B+Tn),ye=wt*-B;if(Q.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(ye),q.translateZ(wt),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Et[10]===-1)q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let At=zt+wt,I=xe+wt,b=Yt-ye,z=Zt+(st-ye),Z=Ht*xe/I*At,J=Ce*xe/I*At;q.projectionMatrix.makePerspective(b,z,Z,J,At,I),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function nt(q,Q){Q===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Q.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let Q=q.near,mt=q.far;_.texture!==null&&(_.depthNear>0&&(Q=_.depthNear),_.depthFar>0&&(mt=_.depthFar)),M.near=P.near=E.near=Q,M.far=P.far=E.far=mt,(R!==M.near||L!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),R=M.near,L=M.far),E.layers.mask=q.layers.mask|2,P.layers.mask=q.layers.mask|4,M.layers.mask=E.layers.mask|P.layers.mask;let st=q.parent,Et=M.cameras;nt(M,st);for(let It=0;It<Et.length;It++)nt(Et[It],st);Et.length===2?W(M,E,P):M.projectionMatrix.copy(E.projectionMatrix),ut(q,M,st)};function ut(q,Q,mt){mt===null?q.matrix.copy(Q.matrixWorld):(q.matrix.copy(mt.matrixWorld),q.matrix.invert(),q.matrix.multiply(Q.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=ar*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(q){c=q,f!==null&&(f.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let vt=null;function Nt(q,Q){if(u=Q.getViewerPose(l||o),g=Q,u!==null){let mt=u.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let st=!1;mt.length!==M.cameras.length&&(M.cameras.length=0,st=!0);for(let It=0;It<mt.length;It++){let zt=mt[It],xe=null;if(d!==null)xe=d.getViewport(zt);else{let Ce=h.getViewSubImage(f,zt);xe=Ce.viewport,It===0&&(t.setRenderTargetTextures(y,Ce.colorTexture,f.ignoreDepthValues?void 0:Ce.depthStencilTexture),t.setRenderTarget(y))}let Ht=S[It];Ht===void 0&&(Ht=new Ne,Ht.layers.enable(It),Ht.viewport=new Qt,S[It]=Ht),Ht.matrix.fromArray(zt.transform.matrix),Ht.matrix.decompose(Ht.position,Ht.quaternion,Ht.scale),Ht.projectionMatrix.fromArray(zt.projectionMatrix),Ht.projectionMatrixInverse.copy(Ht.projectionMatrix).invert(),Ht.viewport.set(xe.x,xe.y,xe.width,xe.height),It===0&&(M.matrix.copy(Ht.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),st===!0&&M.cameras.push(Ht)}let Et=s.enabledFeatures;if(Et&&Et.includes("depth-sensing")){let It=h.getDepthInformation(mt[0]);It&&It.isValid&&It.texture&&_.init(t,It,s.renderState)}}for(let mt=0;mt<v.length;mt++){let st=x[mt],Et=v[mt];st!==null&&Et!==void 0&&Et.update(st,Q,l||o)}vt&&vt(q,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}let ne=new ap;ne.setAnimationLoop(Nt),this.setAnimationLoop=function(q){vt=q},this.dispose=function(){}}},rs=new kn,Wv=new yt;function Xv(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,op(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,v,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),u(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,y,v):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ke&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ke&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let y=t.get(p),v=y.envMap,x=y.envMapRotation;v&&(m.envMap.value=v,rs.copy(x),rs.x*=-1,rs.y*=-1,rs.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(rs.y*=-1,rs.z*=-1),m.envMapRotation.value.setFromMatrix4(Wv.makeRotationFromEuler(rs)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,y,v){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=v*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ke&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){let y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function qv(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,v){let x=v.program;n.uniformBlockBinding(y,x)}function l(y,v){let x=s[y.id];x===void 0&&(g(y),x=u(y),s[y.id]=x,y.addEventListener("dispose",m));let T=v.program;n.updateUBOMapping(y,T);let w=t.render.frame;r[y.id]!==w&&(f(y),r[y.id]=w)}function u(y){let v=h();y.__bindingPointIndex=v;let x=i.createBuffer(),T=y.__size,w=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,T,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,x),x}function h(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){let v=s[y.id],x=y.uniforms,T=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let w=0,E=x.length;w<E;w++){let P=Array.isArray(x[w])?x[w]:[x[w]];for(let S=0,M=P.length;S<M;S++){let R=P[S];if(d(R,w,S,T)===!0){let L=R.__offset,D=Array.isArray(R.value)?R.value:[R.value],N=0;for(let G=0;G<D.length;G++){let k=D[G],j=_(k);typeof k=="number"||typeof k=="boolean"?(R.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,L+N,R.__data)):k.isMatrix3?(R.__data[0]=k.elements[0],R.__data[1]=k.elements[1],R.__data[2]=k.elements[2],R.__data[3]=0,R.__data[4]=k.elements[3],R.__data[5]=k.elements[4],R.__data[6]=k.elements[5],R.__data[7]=0,R.__data[8]=k.elements[6],R.__data[9]=k.elements[7],R.__data[10]=k.elements[8],R.__data[11]=0):(k.toArray(R.__data,N),N+=j.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(y,v,x,T){let w=y.value,E=v+"_"+x;if(T[E]===void 0)return typeof w=="number"||typeof w=="boolean"?T[E]=w:T[E]=w.clone(),!0;{let P=T[E];if(typeof w=="number"||typeof w=="boolean"){if(P!==w)return T[E]=w,!0}else if(P.equals(w)===!1)return P.copy(w),!0}return!1}function g(y){let v=y.uniforms,x=0,T=16;for(let E=0,P=v.length;E<P;E++){let S=Array.isArray(v[E])?v[E]:[v[E]];for(let M=0,R=S.length;M<R;M++){let L=S[M],D=Array.isArray(L.value)?L.value:[L.value];for(let N=0,G=D.length;N<G;N++){let k=D[N],j=_(k),W=x%T,nt=W%j.boundary,ut=W+nt;x+=nt,ut!==0&&T-ut<j.storage&&(x+=T-ut),L.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=x,x+=j.storage}}}let w=x%T;return w>0&&(x+=T-w),y.__size=x,y.__cache={},this}function _(y){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),v}function m(y){let v=y.target;v.removeEventListener("dispose",m);let x=o.indexOf(v.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Ra=class{constructor(t={}){let{canvas:e=$g(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let g=new Uint32Array(4),_=new Int32Array(4),m=null,p=null,y=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ae,this.toneMapping=Bi,this.toneMappingExposure=1;let x=this,T=!1,w=0,E=0,P=null,S=-1,M=null,R=new Qt,L=new Qt,D=null,N=new Mt(0),G=0,k=e.width,j=e.height,W=1,nt=null,ut=null,vt=new Qt(0,0,k,j),Nt=new Qt(0,0,k,j),ne=!1,q=new lr,Q=!1,mt=!1,st=new yt,Et=new yt,It=new C,zt=new Qt,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ht=!1;function Ce(){return P===null?W:1}let B=n;function Tn(A,O){return e.getContext(A,O)}try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",lt,!1),e.addEventListener("webglcontextcreationerror",at,!1),B===null){let O="webgl2";if(B=Tn(O,A),B===null)throw Tn(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Yt,Zt,wt,ye,At,I,b,z,Z,J,Y,St,ot,ht,Jt,tt,ft,Rt,Pt,dt,Kt,Ft,de,U;function rt(){Yt=new cy(B),Yt.init(),Ft=new kv(B,Yt),Zt=new ny(B,Yt,t,Ft),wt=new Fv(B,Yt),Zt.reverseDepthBuffer&&f&&wt.buffers.depth.setReversed(!0),ye=new hy(B),At=new Tv,I=new zv(B,Yt,wt,At,Zt,Ft,ye),b=new sy(x),z=new ay(x),Z=new x_(B),de=new ty(B,Z),J=new ly(B,Z,ye,de),Y=new dy(B,J,Z,ye),Pt=new fy(B,Zt,I),tt=new iy(At),St=new bv(x,b,z,Yt,Zt,de,tt),ot=new Xv(x,At),ht=new Ev,Jt=new Lv(Yt),Rt=new Qx(x,b,z,wt,Y,d,c),ft=new Uv(x,Y,Zt),U=new qv(B,ye,Zt,wt),dt=new ey(B,Yt,ye),Kt=new uy(B,Yt,ye),ye.programs=St.programs,x.capabilities=Zt,x.extensions=Yt,x.properties=At,x.renderLists=ht,x.shadowMap=ft,x.state=wt,x.info=ye}rt();let X=new xu(x,B);this.xr=X,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let A=Yt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Yt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(A){A!==void 0&&(W=A,this.setSize(k,j,!1))},this.getSize=function(A){return A.set(k,j)},this.setSize=function(A,O,V=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=A,j=O,e.width=Math.floor(A*W),e.height=Math.floor(O*W),V===!0&&(e.style.width=A+"px",e.style.height=O+"px"),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(k*W,j*W).floor()},this.setDrawingBufferSize=function(A,O,V){k=A,j=O,W=V,e.width=Math.floor(A*V),e.height=Math.floor(O*V),this.setViewport(0,0,A,O)},this.getCurrentViewport=function(A){return A.copy(R)},this.getViewport=function(A){return A.copy(vt)},this.setViewport=function(A,O,V,H){A.isVector4?vt.set(A.x,A.y,A.z,A.w):vt.set(A,O,V,H),wt.viewport(R.copy(vt).multiplyScalar(W).round())},this.getScissor=function(A){return A.copy(Nt)},this.setScissor=function(A,O,V,H){A.isVector4?Nt.set(A.x,A.y,A.z,A.w):Nt.set(A,O,V,H),wt.scissor(L.copy(Nt).multiplyScalar(W).round())},this.getScissorTest=function(){return ne},this.setScissorTest=function(A){wt.setScissorTest(ne=A)},this.setOpaqueSort=function(A){nt=A},this.setTransparentSort=function(A){ut=A},this.getClearColor=function(A){return A.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor.apply(Rt,arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha.apply(Rt,arguments)},this.clear=function(A=!0,O=!0,V=!0){let H=0;if(A){let F=!1;if(P!==null){let et=P.texture.format;F=et===ku||et===zu||et===Ya}if(F){let et=P.texture.type,ct=et===di||et===zi||et===to||et===ir||et===Ou||et===Fu,gt=Rt.getClearColor(),_t=Rt.getClearAlpha(),Lt=gt.r,Ot=gt.g,xt=gt.b;ct?(g[0]=Lt,g[1]=Ot,g[2]=xt,g[3]=_t,B.clearBufferuiv(B.COLOR,0,g)):(_[0]=Lt,_[1]=Ot,_[2]=xt,_[3]=_t,B.clearBufferiv(B.COLOR,0,_))}else H|=B.COLOR_BUFFER_BIT}O&&(H|=B.DEPTH_BUFFER_BIT),V&&(H|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",lt,!1),e.removeEventListener("webglcontextcreationerror",at,!1),ht.dispose(),Jt.dispose(),At.dispose(),b.dispose(),z.dispose(),Y.dispose(),de.dispose(),U.dispose(),St.dispose(),X.dispose(),X.removeEventListener("sessionstart",pf),X.removeEventListener("sessionend",mf),Qi.stop()};function K(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function lt(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let A=ye.autoReset,O=ft.enabled,V=ft.autoUpdate,H=ft.needsUpdate,F=ft.type;rt(),ye.autoReset=A,ft.enabled=O,ft.autoUpdate=V,ft.needsUpdate=H,ft.type=F}function at(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ut(A){let O=A.target;O.removeEventListener("dispose",Ut),Te(O)}function Te(A){Xe(A),At.remove(A)}function Xe(A){let O=At.get(A).programs;O!==void 0&&(O.forEach(function(V){St.releaseProgram(V)}),A.isShaderMaterial&&St.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,V,H,F,et){O===null&&(O=xe);let ct=F.isMesh&&F.matrixWorld.determinant()<0,gt=Gm(A,O,V,H,F);wt.setMaterial(H,ct);let _t=V.index,Lt=1;if(H.wireframe===!0){if(_t=J.getWireframeAttribute(V),_t===void 0)return;Lt=2}let Ot=V.drawRange,xt=V.attributes.position,jt=Ot.start*Lt,pe=(Ot.start+Ot.count)*Lt;et!==null&&(jt=Math.max(jt,et.start*Lt),pe=Math.min(pe,(et.start+et.count)*Lt)),_t!==null?(jt=Math.max(jt,0),pe=Math.min(pe,_t.count)):xt!=null&&(jt=Math.max(jt,0),pe=Math.min(pe,xt.count));let ve=pe-jt;if(ve<0||ve===1/0)return;de.setup(F,H,gt,V,_t);let rn,ie=dt;if(_t!==null&&(rn=Z.get(_t),ie=Kt,ie.setIndex(rn)),F.isMesh)H.wireframe===!0?(wt.setLineWidth(H.wireframeLinewidth*Ce()),ie.setMode(B.LINES)):ie.setMode(B.TRIANGLES);else if(F.isLine){let bt=H.linewidth;bt===void 0&&(bt=1),wt.setLineWidth(bt*Ce()),F.isLineSegments?ie.setMode(B.LINES):F.isLineLoop?ie.setMode(B.LINE_LOOP):ie.setMode(B.LINE_STRIP)}else F.isPoints?ie.setMode(B.POINTS):F.isSprite&&ie.setMode(B.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)ie.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))ie.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let bt=F._multiDrawStarts,ni=F._multiDrawCounts,se=F._multiDrawCount,Dn=_t?Z.get(_t).bytesPerElement:1,Ls=At.get(H).currentProgram.getUniforms();for(let pn=0;pn<se;pn++)Ls.setValue(B,"_gl_DrawID",pn),ie.render(bt[pn]/Dn,ni[pn])}else if(F.isInstancedMesh)ie.renderInstances(jt,ve,F.count);else if(V.isInstancedBufferGeometry){let bt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,ni=Math.min(V.instanceCount,bt);ie.renderInstances(jt,ve,ni)}else ie.render(jt,ve)};function oe(A,O,V){A.transparent===!0&&A.side===Ve&&A.forceSinglePass===!1?(A.side=Ke,A.needsUpdate=!0,Oo(A,O,V),A.side=yn,A.needsUpdate=!0,Oo(A,O,V),A.side=Ve):Oo(A,O,V)}this.compile=function(A,O,V=null){V===null&&(V=A),p=Jt.get(V),p.init(O),v.push(p),V.traverseVisible(function(F){F.isLight&&F.layers.test(O.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),A!==V&&A.traverseVisible(function(F){F.isLight&&F.layers.test(O.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),p.setupLights();let H=new Set;return A.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let et=F.material;if(et)if(Array.isArray(et))for(let ct=0;ct<et.length;ct++){let gt=et[ct];oe(gt,V,F),H.add(gt)}else oe(et,V,F),H.add(et)}),v.pop(),p=null,H},this.compileAsync=function(A,O,V=null){let H=this.compile(A,O,V);return new Promise(F=>{function et(){if(H.forEach(function(ct){At.get(ct).currentProgram.isReady()&&H.delete(ct)}),H.size===0){F(A);return}setTimeout(et,10)}Yt.get("KHR_parallel_shader_compile")!==null?et():setTimeout(et,10)})};let Ln=null;function ei(A){Ln&&Ln(A)}function pf(){Qi.stop()}function mf(){Qi.start()}let Qi=new ap;Qi.setAnimationLoop(ei),typeof self<"u"&&Qi.setContext(self),this.setAnimationLoop=function(A){Ln=A,X.setAnimationLoop(A),A===null?Qi.stop():Qi.start()},X.addEventListener("sessionstart",pf),X.addEventListener("sessionend",mf),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(O),O=X.getCamera()),A.isScene===!0&&A.onBeforeRender(x,A,O,P),p=Jt.get(A,v.length),p.init(O),v.push(p),Et.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),q.setFromProjectionMatrix(Et),mt=this.localClippingEnabled,Q=tt.init(this.clippingPlanes,mt),m=ht.get(A,y.length),m.init(),y.push(m),X.enabled===!0&&X.isPresenting===!0){let et=x.xr.getDepthSensingMesh();et!==null&&Fc(et,O,-1/0,x.sortObjects)}Fc(A,O,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(nt,ut),Ht=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,Ht&&Rt.addToRenderList(m,A),this.info.render.frame++,Q===!0&&tt.beginShadows();let V=p.state.shadowsArray;ft.render(V,A,O),Q===!0&&tt.endShadows(),this.info.autoReset===!0&&this.info.reset();let H=m.opaque,F=m.transmissive;if(p.setupLights(),O.isArrayCamera){let et=O.cameras;if(F.length>0)for(let ct=0,gt=et.length;ct<gt;ct++){let _t=et[ct];_f(H,F,A,_t)}Ht&&Rt.render(A);for(let ct=0,gt=et.length;ct<gt;ct++){let _t=et[ct];gf(m,A,_t,_t.viewport)}}else F.length>0&&_f(H,F,A,O),Ht&&Rt.render(A),gf(m,A,O);P!==null&&(I.updateMultisampleRenderTarget(P),I.updateRenderTargetMipmap(P)),A.isScene===!0&&A.onAfterRender(x,A,O),de.resetDefaultState(),S=-1,M=null,v.pop(),v.length>0?(p=v[v.length-1],Q===!0&&tt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function Fc(A,O,V,H){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)V=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||q.intersectsSprite(A)){H&&zt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Et);let ct=Y.update(A),gt=A.material;gt.visible&&m.push(A,ct,gt,V,zt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||q.intersectsObject(A))){let ct=Y.update(A),gt=A.material;if(H&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),zt.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),zt.copy(ct.boundingSphere.center)),zt.applyMatrix4(A.matrixWorld).applyMatrix4(Et)),Array.isArray(gt)){let _t=ct.groups;for(let Lt=0,Ot=_t.length;Lt<Ot;Lt++){let xt=_t[Lt],jt=gt[xt.materialIndex];jt&&jt.visible&&m.push(A,ct,jt,V,zt.z,xt)}}else gt.visible&&m.push(A,ct,gt,V,zt.z,null)}}let et=A.children;for(let ct=0,gt=et.length;ct<gt;ct++)Fc(et[ct],O,V,H)}function gf(A,O,V,H){let F=A.opaque,et=A.transmissive,ct=A.transparent;p.setupLightsView(V),Q===!0&&tt.setGlobalState(x.clippingPlanes,V),H&&wt.viewport(R.copy(H)),F.length>0&&Uo(F,O,V),et.length>0&&Uo(et,O,V),ct.length>0&&Uo(ct,O,V),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function _f(A,O,V,H){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[H.id]===void 0&&(p.state.transmissionRenderTarget[H.id]=new mi(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?fo:di,minFilter:Kn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:kt.workingColorSpace}));let et=p.state.transmissionRenderTarget[H.id],ct=H.viewport||R;et.setSize(ct.z,ct.w);let gt=x.getRenderTarget();x.setRenderTarget(et),x.getClearColor(N),G=x.getClearAlpha(),G<1&&x.setClearColor(16777215,.5),x.clear(),Ht&&Rt.render(V);let _t=x.toneMapping;x.toneMapping=Bi;let Lt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),p.setupLightsView(H),Q===!0&&tt.setGlobalState(x.clippingPlanes,H),Uo(A,V,H),I.updateMultisampleRenderTarget(et),I.updateRenderTargetMipmap(et),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Ot=!1;for(let xt=0,jt=O.length;xt<jt;xt++){let pe=O[xt],ve=pe.object,rn=pe.geometry,ie=pe.material,bt=pe.group;if(ie.side===Ve&&ve.layers.test(H.layers)){let ni=ie.side;ie.side=Ke,ie.needsUpdate=!0,xf(ve,V,H,rn,ie,bt),ie.side=ni,ie.needsUpdate=!0,Ot=!0}}Ot===!0&&(I.updateMultisampleRenderTarget(et),I.updateRenderTargetMipmap(et))}x.setRenderTarget(gt),x.setClearColor(N,G),Lt!==void 0&&(H.viewport=Lt),x.toneMapping=_t}function Uo(A,O,V){let H=O.isScene===!0?O.overrideMaterial:null;for(let F=0,et=A.length;F<et;F++){let ct=A[F],gt=ct.object,_t=ct.geometry,Lt=H===null?ct.material:H,Ot=ct.group;gt.layers.test(V.layers)&&xf(gt,O,V,_t,Lt,Ot)}}function xf(A,O,V,H,F,et){A.onBeforeRender(x,O,V,H,F,et),A.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),F.onBeforeRender(x,O,V,H,A,et),F.transparent===!0&&F.side===Ve&&F.forceSinglePass===!1?(F.side=Ke,F.needsUpdate=!0,x.renderBufferDirect(V,O,H,F,A,et),F.side=yn,F.needsUpdate=!0,x.renderBufferDirect(V,O,H,F,A,et),F.side=Ve):x.renderBufferDirect(V,O,H,F,A,et),A.onAfterRender(x,O,V,H,F,et)}function Oo(A,O,V){O.isScene!==!0&&(O=xe);let H=At.get(A),F=p.state.lights,et=p.state.shadowsArray,ct=F.state.version,gt=St.getParameters(A,F.state,et,O,V),_t=St.getProgramCacheKey(gt),Lt=H.programs;H.environment=A.isMeshStandardMaterial?O.environment:null,H.fog=O.fog,H.envMap=(A.isMeshStandardMaterial?z:b).get(A.envMap||H.environment),H.envMapRotation=H.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Lt===void 0&&(A.addEventListener("dispose",Ut),Lt=new Map,H.programs=Lt);let Ot=Lt.get(_t);if(Ot!==void 0){if(H.currentProgram===Ot&&H.lightsStateVersion===ct)return vf(A,gt),Ot}else gt.uniforms=St.getUniforms(A),A.onBeforeCompile(gt,x),Ot=St.acquireProgram(gt,_t),Lt.set(_t,Ot),H.uniforms=gt.uniforms;let xt=H.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(xt.clippingPlanes=tt.uniform),vf(A,gt),H.needsLights=Xm(A),H.lightsStateVersion=ct,H.needsLights&&(xt.ambientLightColor.value=F.state.ambient,xt.lightProbe.value=F.state.probe,xt.directionalLights.value=F.state.directional,xt.directionalLightShadows.value=F.state.directionalShadow,xt.spotLights.value=F.state.spot,xt.spotLightShadows.value=F.state.spotShadow,xt.rectAreaLights.value=F.state.rectArea,xt.ltc_1.value=F.state.rectAreaLTC1,xt.ltc_2.value=F.state.rectAreaLTC2,xt.pointLights.value=F.state.point,xt.pointLightShadows.value=F.state.pointShadow,xt.hemisphereLights.value=F.state.hemi,xt.directionalShadowMap.value=F.state.directionalShadowMap,xt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,xt.spotShadowMap.value=F.state.spotShadowMap,xt.spotLightMatrix.value=F.state.spotLightMatrix,xt.spotLightMap.value=F.state.spotLightMap,xt.pointShadowMap.value=F.state.pointShadowMap,xt.pointShadowMatrix.value=F.state.pointShadowMatrix),H.currentProgram=Ot,H.uniformsList=null,Ot}function yf(A){if(A.uniformsList===null){let O=A.currentProgram.getUniforms();A.uniformsList=Qs.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function vf(A,O){let V=At.get(A);V.outputColorSpace=O.outputColorSpace,V.batching=O.batching,V.batchingColor=O.batchingColor,V.instancing=O.instancing,V.instancingColor=O.instancingColor,V.instancingMorph=O.instancingMorph,V.skinning=O.skinning,V.morphTargets=O.morphTargets,V.morphNormals=O.morphNormals,V.morphColors=O.morphColors,V.morphTargetsCount=O.morphTargetsCount,V.numClippingPlanes=O.numClippingPlanes,V.numIntersection=O.numClipIntersection,V.vertexAlphas=O.vertexAlphas,V.vertexTangents=O.vertexTangents,V.toneMapping=O.toneMapping}function Gm(A,O,V,H,F){O.isScene!==!0&&(O=xe),I.resetTextureUnits();let et=O.fog,ct=H.isMeshStandardMaterial?O.environment:null,gt=P===null?x.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:ke,_t=(H.isMeshStandardMaterial?z:b).get(H.envMap||ct),Lt=H.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Ot=!!V.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),xt=!!V.morphAttributes.position,jt=!!V.morphAttributes.normal,pe=!!V.morphAttributes.color,ve=Bi;H.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ve=x.toneMapping);let rn=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ie=rn!==void 0?rn.length:0,bt=At.get(H),ni=p.state.lights;if(Q===!0&&(mt===!0||A!==M)){let An=A===M&&H.id===S;tt.setState(H,A,An)}let se=!1;H.version===bt.__version?(bt.needsLights&&bt.lightsStateVersion!==ni.state.version||bt.outputColorSpace!==gt||F.isBatchedMesh&&bt.batching===!1||!F.isBatchedMesh&&bt.batching===!0||F.isBatchedMesh&&bt.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&bt.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&bt.instancing===!1||!F.isInstancedMesh&&bt.instancing===!0||F.isSkinnedMesh&&bt.skinning===!1||!F.isSkinnedMesh&&bt.skinning===!0||F.isInstancedMesh&&bt.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&bt.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&bt.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&bt.instancingMorph===!1&&F.morphTexture!==null||bt.envMap!==_t||H.fog===!0&&bt.fog!==et||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==tt.numPlanes||bt.numIntersection!==tt.numIntersection)||bt.vertexAlphas!==Lt||bt.vertexTangents!==Ot||bt.morphTargets!==xt||bt.morphNormals!==jt||bt.morphColors!==pe||bt.toneMapping!==ve||bt.morphTargetsCount!==ie)&&(se=!0):(se=!0,bt.__version=H.version);let Dn=bt.currentProgram;se===!0&&(Dn=Oo(H,O,F));let Ls=!1,pn=!1,Or=!1,Me=Dn.getUniforms(),Yn=bt.uniforms;if(wt.useProgram(Dn.program)&&(Ls=!0,pn=!0,Or=!0),H.id!==S&&(S=H.id,pn=!0),Ls||M!==A){wt.buffers.depth.getReversed()?(st.copy(A.projectionMatrix),jg(st),Qg(st),Me.setValue(B,"projectionMatrix",st)):Me.setValue(B,"projectionMatrix",A.projectionMatrix),Me.setValue(B,"viewMatrix",A.matrixWorldInverse);let wi=Me.map.cameraPosition;wi!==void 0&&wi.setValue(B,It.setFromMatrixPosition(A.matrixWorld)),Zt.logarithmicDepthBuffer&&Me.setValue(B,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Me.setValue(B,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,pn=!0,Or=!0)}if(F.isSkinnedMesh){Me.setOptional(B,F,"bindMatrix"),Me.setOptional(B,F,"bindMatrixInverse");let An=F.skeleton;An&&(An.boneTexture===null&&An.computeBoneTexture(),Me.setValue(B,"boneTexture",An.boneTexture,I))}F.isBatchedMesh&&(Me.setOptional(B,F,"batchingTexture"),Me.setValue(B,"batchingTexture",F._matricesTexture,I),Me.setOptional(B,F,"batchingIdTexture"),Me.setValue(B,"batchingIdTexture",F._indirectTexture,I),Me.setOptional(B,F,"batchingColorTexture"),F._colorsTexture!==null&&Me.setValue(B,"batchingColorTexture",F._colorsTexture,I));let Fr=V.morphAttributes;if((Fr.position!==void 0||Fr.normal!==void 0||Fr.color!==void 0)&&Pt.update(F,V,Dn),(pn||bt.receiveShadow!==F.receiveShadow)&&(bt.receiveShadow=F.receiveShadow,Me.setValue(B,"receiveShadow",F.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(Yn.envMap.value=_t,Yn.flipEnvMap.value=_t.isCubeTexture&&_t.isRenderTargetTexture===!1?-1:1),H.isMeshStandardMaterial&&H.envMap===null&&O.environment!==null&&(Yn.envMapIntensity.value=O.environmentIntensity),pn&&(Me.setValue(B,"toneMappingExposure",x.toneMappingExposure),bt.needsLights&&Wm(Yn,Or),et&&H.fog===!0&&ot.refreshFogUniforms(Yn,et),ot.refreshMaterialUniforms(Yn,H,W,j,p.state.transmissionRenderTarget[A.id]),Qs.upload(B,yf(bt),Yn,I)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Qs.upload(B,yf(bt),Yn,I),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Me.setValue(B,"center",F.center),Me.setValue(B,"modelViewMatrix",F.modelViewMatrix),Me.setValue(B,"normalMatrix",F.normalMatrix),Me.setValue(B,"modelMatrix",F.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){let An=H.uniformsGroups;for(let wi=0,Ri=An.length;wi<Ri;wi++){let Mf=An[wi];U.update(Mf,Dn),U.bind(Mf,Dn)}}return Dn}function Wm(A,O){A.ambientLightColor.needsUpdate=O,A.lightProbe.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function Xm(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(A,O,V){At.get(A.texture).__webglTexture=O,At.get(A.depthTexture).__webglTexture=V;let H=At.get(A);H.__hasExternalTextures=!0,H.__autoAllocateDepthBuffer=V===void 0,H.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),H.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(A,O){let V=At.get(A);V.__webglFramebuffer=O,V.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,V=0){P=A,w=O,E=V;let H=!0,F=null,et=!1,ct=!1;if(A){let _t=At.get(A);if(_t.__useDefaultFramebuffer!==void 0)wt.bindFramebuffer(B.FRAMEBUFFER,null),H=!1;else if(_t.__webglFramebuffer===void 0)I.setupRenderTarget(A);else if(_t.__hasExternalTextures)I.rebindTextures(A,At.get(A.texture).__webglTexture,At.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let xt=A.depthTexture;if(_t.__boundDepthTexture!==xt){if(xt!==null&&At.has(xt)&&(A.width!==xt.image.width||A.height!==xt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(A)}}let Lt=A.texture;(Lt.isData3DTexture||Lt.isDataArrayTexture||Lt.isCompressedArrayTexture)&&(ct=!0);let Ot=At.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ot[O])?F=Ot[O][V]:F=Ot[O],et=!0):A.samples>0&&I.useMultisampledRTT(A)===!1?F=At.get(A).__webglMultisampledFramebuffer:Array.isArray(Ot)?F=Ot[V]:F=Ot,R.copy(A.viewport),L.copy(A.scissor),D=A.scissorTest}else R.copy(vt).multiplyScalar(W).floor(),L.copy(Nt).multiplyScalar(W).floor(),D=ne;if(wt.bindFramebuffer(B.FRAMEBUFFER,F)&&H&&wt.drawBuffers(A,F),wt.viewport(R),wt.scissor(L),wt.setScissorTest(D),et){let _t=At.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+O,_t.__webglTexture,V)}else if(ct){let _t=At.get(A.texture),Lt=O||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,_t.__webglTexture,V||0,Lt)}S=-1},this.readRenderTargetPixels=function(A,O,V,H,F,et,ct){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(gt=gt[ct]),gt){wt.bindFramebuffer(B.FRAMEBUFFER,gt);try{let _t=A.texture,Lt=_t.format,Ot=_t.type;if(!Zt.textureFormatReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Zt.textureTypeReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-H&&V>=0&&V<=A.height-F&&B.readPixels(O,V,H,F,Ft.convert(Lt),Ft.convert(Ot),et)}finally{let _t=P!==null?At.get(P).__webglFramebuffer:null;wt.bindFramebuffer(B.FRAMEBUFFER,_t)}}},this.readRenderTargetPixelsAsync=async function(A,O,V,H,F,et,ct){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=At.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ct!==void 0&&(gt=gt[ct]),gt){let _t=A.texture,Lt=_t.format,Ot=_t.type;if(!Zt.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Zt.textureTypeReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=A.width-H&&V>=0&&V<=A.height-F){wt.bindFramebuffer(B.FRAMEBUFFER,gt);let xt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,xt),B.bufferData(B.PIXEL_PACK_BUFFER,et.byteLength,B.STREAM_READ),B.readPixels(O,V,H,F,Ft.convert(Lt),Ft.convert(Ot),0);let jt=P!==null?At.get(P).__webglFramebuffer:null;wt.bindFramebuffer(B.FRAMEBUFFER,jt);let pe=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Jg(B,pe,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,xt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,et),B.deleteBuffer(xt),B.deleteSync(pe),et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(A,O=null,V=0){A.isTexture!==!0&&(Yr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,A=arguments[1]);let H=Math.pow(2,-V),F=Math.floor(A.image.width*H),et=Math.floor(A.image.height*H),ct=O!==null?O.x:0,gt=O!==null?O.y:0;I.setTexture2D(A,0),B.copyTexSubImage2D(B.TEXTURE_2D,V,0,0,ct,gt,F,et),wt.unbindTexture()},this.copyTextureToTexture=function(A,O,V=null,H=null,F=0){A.isTexture!==!0&&(Yr("WebGLRenderer: copyTextureToTexture function signature has changed."),H=arguments[0]||null,A=arguments[1],O=arguments[2],F=arguments[3]||0,V=null);let et,ct,gt,_t,Lt,Ot,xt,jt,pe,ve=A.isCompressedTexture?A.mipmaps[F]:A.image;V!==null?(et=V.max.x-V.min.x,ct=V.max.y-V.min.y,gt=V.isBox3?V.max.z-V.min.z:1,_t=V.min.x,Lt=V.min.y,Ot=V.isBox3?V.min.z:0):(et=ve.width,ct=ve.height,gt=ve.depth||1,_t=0,Lt=0,Ot=0),H!==null?(xt=H.x,jt=H.y,pe=H.z):(xt=0,jt=0,pe=0);let rn=Ft.convert(O.format),ie=Ft.convert(O.type),bt;O.isData3DTexture?(I.setTexture3D(O,0),bt=B.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(I.setTexture2DArray(O,0),bt=B.TEXTURE_2D_ARRAY):(I.setTexture2D(O,0),bt=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,O.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,O.unpackAlignment);let ni=B.getParameter(B.UNPACK_ROW_LENGTH),se=B.getParameter(B.UNPACK_IMAGE_HEIGHT),Dn=B.getParameter(B.UNPACK_SKIP_PIXELS),Ls=B.getParameter(B.UNPACK_SKIP_ROWS),pn=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,ve.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ve.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,_t),B.pixelStorei(B.UNPACK_SKIP_ROWS,Lt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Ot);let Or=A.isDataArrayTexture||A.isData3DTexture,Me=O.isDataArrayTexture||O.isData3DTexture;if(A.isRenderTargetTexture||A.isDepthTexture){let Yn=At.get(A),Fr=At.get(O),An=At.get(Yn.__renderTarget),wi=At.get(Fr.__renderTarget);wt.bindFramebuffer(B.READ_FRAMEBUFFER,An.__webglFramebuffer),wt.bindFramebuffer(B.DRAW_FRAMEBUFFER,wi.__webglFramebuffer);for(let Ri=0;Ri<gt;Ri++)Or&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,At.get(A).__webglTexture,F,Ot+Ri),A.isDepthTexture?(Me&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,At.get(O).__webglTexture,F,pe+Ri),B.blitFramebuffer(_t,Lt,et,ct,xt,jt,et,ct,B.DEPTH_BUFFER_BIT,B.NEAREST)):Me?B.copyTexSubImage3D(bt,F,xt,jt,pe+Ri,_t,Lt,et,ct):B.copyTexSubImage2D(bt,F,xt,jt,pe+Ri,_t,Lt,et,ct);wt.bindFramebuffer(B.READ_FRAMEBUFFER,null),wt.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Me?A.isDataTexture||A.isData3DTexture?B.texSubImage3D(bt,F,xt,jt,pe,et,ct,gt,rn,ie,ve.data):O.isCompressedArrayTexture?B.compressedTexSubImage3D(bt,F,xt,jt,pe,et,ct,gt,rn,ve.data):B.texSubImage3D(bt,F,xt,jt,pe,et,ct,gt,rn,ie,ve):A.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,F,xt,jt,et,ct,rn,ie,ve.data):A.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,F,xt,jt,ve.width,ve.height,rn,ve.data):B.texSubImage2D(B.TEXTURE_2D,F,xt,jt,et,ct,rn,ie,ve);B.pixelStorei(B.UNPACK_ROW_LENGTH,ni),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,se),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Dn),B.pixelStorei(B.UNPACK_SKIP_ROWS,Ls),B.pixelStorei(B.UNPACK_SKIP_IMAGES,pn),F===0&&O.generateMipmaps&&B.generateMipmap(bt),wt.unbindTexture()},this.copyTextureToTexture3D=function(A,O,V=null,H=null,F=0){return A.isTexture!==!0&&(Yr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),V=arguments[0]||null,H=arguments[1]||null,A=arguments[2],O=arguments[3],F=arguments[4]||0),Yr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,O,V,H,F)},this.initRenderTarget=function(A){At.get(A).__webglFramebuffer===void 0&&I.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?I.setTextureCube(A,0):A.isData3DTexture?I.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?I.setTexture2DArray(A,0):I.setTexture2D(A,0),wt.unbindTexture()},this.resetState=function(){w=0,E=0,P=null,wt.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=kt._getDrawingBufferColorSpace(t),e.unpackColorSpace=kt._getUnpackColorSpace()}};var Ca=class extends be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},so=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=nu,this.updateRanges=[],this.version=0,this.uuid=Bn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Bn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Bn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},je=new C,ro=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyMatrix4(t),this.setXYZ(e,je.x,je.y,je.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.applyNormalMatrix(t),this.setXYZ(e,je.x,je.y,je.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)je.fromBufferAttribute(this,e),je.transformDirection(t),this.setXYZ(e,je.x,je.y,je.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Fn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ae(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Fn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Fn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Fn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Fn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array),s=ae(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),n=ae(n,this.array),s=ae(s,this.array),r=ae(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Xt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var bd=new C,Td=new Qt,Ad=new Qt,Yv=new C,Ed=new yt,ia=new C,hl=new Se,wd=new yt,fl=new zn,Pa=class extends ge{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Ef,this.bindMatrix=new yt,this.bindMatrixInverse=new yt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Vt),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ia),this.boundingBox.expandByPoint(ia)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Se),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ia),this.boundingSphere.expandByPoint(ia)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),hl.copy(this.boundingSphere),hl.applyMatrix4(s),t.ray.intersectsSphere(hl)!==!1&&(wd.copy(s).invert(),fl.copy(t.ray).applyMatrix4(wd),!(this.boundingBox!==null&&fl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,fl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Qt,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Ef?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Sg?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,s=this.geometry;Td.fromBufferAttribute(s.attributes.skinIndex,t),Ad.fromBufferAttribute(s.attributes.skinWeight,t),bd.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let o=Ad.getComponent(r);if(o!==0){let a=Td.getComponent(r);Ed.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(Yv.copy(bd).applyMatrix4(Ed),o)}}return e.applyMatrix4(this.bindMatrixInverse)}},oo=class extends be{constructor(){super(),this.isBone=!0,this.type="Bone"}},hs=class extends He{constructor(t=null,e=1,n=1,s,r,o,a,c,l=$e,u=$e,h,f){super(null,o,a,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Rd=new yt,Zv=new yt,Ia=class i{constructor(t=[],e=[]){this.uuid=Bn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new yt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new yt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=t.length;r<o;r++){let a=t[r]?t[r].matrixWorld:Zv;Rd.multiplyMatrices(a,e[r]),Rd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new hs(e,t,t,cn,_n);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){let r=t.bones[n],o=e[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new oo),this.bones.push(o),this.boneInverses.push(new yt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let o=e[s];t.bones.push(o.uuid);let a=n[s];t.boneInverses.push(a.toArray())}return t}},ds=class extends Xt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ys=new yt,Cd=new yt,sa=[],Pd=new Vt,Kv=new yt,Hr=new ge,Gr=new Se,La=class extends ge{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ds(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Kv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Vt),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ys),Pd.copy(t.boundingBox).applyMatrix4(Ys),this.boundingBox.union(Pd)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Se),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ys),Gr.copy(t.boundingSphere).applyMatrix4(Ys),this.boundingSphere.union(Gr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Hr.geometry=this.geometry,Hr.material=this.material,Hr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gr.copy(this.boundingSphere),Gr.applyMatrix4(n),t.ray.intersectsSphere(Gr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ys),Cd.multiplyMatrices(n,Ys),Hr.matrixWorld=Cd,Hr.raycast(t,sa);for(let o=0,a=sa.length;o<a;o++){let c=sa[o];c.instanceId=r,c.object=this,e.push(c)}sa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ds(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new hs(new Float32Array(s*this.count),s,this.count,Bu,_n));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};function dl(i,t){return i-t}function $v(i,t){return i.z-t.z}function Jv(i,t){return t.z-i.z}var yu=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,s){let r=this.pool,o=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let a=r[this.index];o.push(a),this.index++,a.start=t,a.count=e,a.z=n,a.index=s}reset(){this.list.length=0,this.index=0}},on=new yt,jv=new Mt(1,1,1),pl=new lr,ra=new Vt,os=new Se,Wr=new C,Id=new C,Qv=new C,ml=new yu,Ze=new ge,oa=[];function tM(i,t,e=0){let n=t.itemSize;if(i.isInterleavedBufferAttribute||i.array.constructor!==t.array.constructor){let s=i.count;for(let r=0;r<s;r++)for(let o=0;o<n;o++)t.setComponent(r+e,o,i.getComponent(r,o))}else t.array.set(i.array,e*n);t.needsUpdate=!0}function as(i,t){if(i.constructor!==t.constructor){let e=Math.min(i.length,t.length);for(let n=0;n<e;n++)t[n]=i[n]}else{let e=Math.min(i.length,t.length);t.set(new i.constructor(i.buffer,0,e))}}var Da=class extends ge{get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}constructor(t,e,n=e*2,s){super(new De,s),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawInstances=null,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new hs(e,t,t,cn,_n);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new hs(e,t,t,Ya,zi);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new hs(e,t,t,cn,_n);n.colorSpace=kt.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,s=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let o=t.getAttribute(r),{array:a,itemSize:c,normalized:l}=o,u=new a.constructor(n*c),h=new Xt(u,c,l);e.setAttribute(r,h)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(s):new Uint16Array(s);e.setIndex(new Xt(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let s=t.getAttribute(n),r=e.getAttribute(n);if(s.itemSize!==r.itemSize||s.normalized!==r.normalized)throw new Error("BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vt);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,s=e.length;n<s;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,on),this.getBoundingBoxAt(r,ra).applyMatrix4(on),t.union(ra)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Se);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,s=e.length;n<s;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,on),this.getBoundingSphereAt(r,os).applyMatrix4(on),t.union(os)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},s=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(dl),s=this._availableInstanceIds.shift(),this._instanceInfo[s]=n):(s=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;on.identity().toArray(r.image.data,s*16),r.needsUpdate=!0;let o=this._colorsTexture;return o&&(jv.toArray(o.image.data,s*4),o.needsUpdate=!0),this._visibilityChanged=!0,s}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let s={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;s.vertexStart=this._nextVertexStart,s.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let o=t.getIndex();if(o!==null&&(s.indexStart=this._nextIndexStart,s.reservedIndexCount=n===-1?o.count:n),s.indexStart!==-1&&s.indexStart+s.reservedIndexCount>this._maxIndexCount||s.vertexStart+s.reservedVertexCount>this._maxVertexCount)throw new Error("BatchedMesh: Reserved space request exceeds the maximum buffer size.");let c;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(dl),c=this._availableGeometryIds.shift(),r[c]=s):(c=this._geometryCount,this._geometryCount++,r.push(s)),this.setGeometryAt(c,t),this._nextIndexStart=s.indexStart+s.reservedIndexCount,this._nextVertexStart=s.vertexStart+s.reservedVertexCount,c}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,s=n.getIndex()!==null,r=n.getIndex(),o=e.getIndex(),a=this._geometryInfo[t];if(s&&o.count>a.reservedIndexCount||e.attributes.position.count>a.reservedVertexCount)throw new Error("BatchedMesh: Reserved space not large enough for provided geometry.");let c=a.vertexStart,l=a.reservedVertexCount;a.vertexCount=e.getAttribute("position").count;for(let u in n.attributes){let h=e.getAttribute(u),f=n.getAttribute(u);tM(h,f,c);let d=h.itemSize;for(let g=h.count,_=l;g<_;g++){let m=c+g;for(let p=0;p<d;p++)f.setComponent(m,p,0)}f.needsUpdate=!0,f.addUpdateRange(c*d,l*d)}if(s){let u=a.indexStart,h=a.reservedIndexCount;a.indexCount=e.getIndex().count;for(let f=0;f<o.count;f++)r.setX(u+f,c+o.getX(f));for(let f=o.count,d=h;f<d;f++)r.setX(u+f,c);r.needsUpdate=!0,r.addUpdateRange(u,a.reservedIndexCount)}return a.start=s?a.indexStart:a.vertexStart,a.count=s?a.indexCount:a.vertexCount,a.boundingBox=null,e.boundingBox!==null&&(a.boundingBox=e.boundingBox.clone()),a.boundingSphere=null,e.boundingSphere!==null&&(a.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let s=0,r=n.length;s<r;s++)n[s].geometryIndex===t&&this.deleteInstance(s);return e[t].active=!1,this._availableGeometryIds.push(t),this._visibilityChanged=!0,this}deleteInstance(t){let e=this._instanceInfo;return t>=e.length||e[t].active===!1?this:(e[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this)}optimize(){let t=0,e=0,n=this._geometryInfo,s=n.map((o,a)=>a).sort((o,a)=>n[o].vertexStart-n[a].vertexStart),r=this.geometry;for(let o=0,a=n.length;o<a;o++){let c=s[o],l=n[c];if(l.active!==!1){if(r.index!==null){if(l.indexStart!==e){let{indexStart:u,vertexStart:h,reservedIndexCount:f}=l,d=r.index,g=d.array,_=t-h;for(let m=u;m<u+f;m++)g[m]=g[m]+_;d.array.copyWithin(e,u,u+f),d.addUpdateRange(e,f),l.indexStart=e}e+=l.reservedIndexCount}if(l.vertexStart!==t){let{vertexStart:u,reservedVertexCount:h}=l,f=r.attributes;for(let d in f){let g=f[d],{array:_,itemSize:m}=g;_.copyWithin(t*m,u*m,(u+h)*m),g.addUpdateRange(t*m,h*m)}l.vertexStart=t}t+=l.reservedVertexCount,l.start=r.index?l.indexStart:l.vertexStart,this._nextIndexStart=r.index?l.indexStart+l.reservedIndexCount:0,this._nextVertexStart=l.vertexStart+l.reservedVertexCount}}return this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[t];if(s.boundingBox===null){let r=new Vt,o=n.index,a=n.attributes.position;for(let c=s.start,l=s.start+s.count;c<l;c++){let u=c;o&&(u=o.getX(u)),r.expandByPoint(Wr.fromBufferAttribute(a,u))}s.boundingBox=r}return e.copy(s.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[t];if(s.boundingSphere===null){let r=new Se;this.getBoundingBoxAt(t,ra),ra.getCenter(r.center);let o=n.index,a=n.attributes.position,c=0;for(let l=s.start,u=s.start+s.count;l<u;l++){let h=l;o&&(h=o.getX(h)),Wr.fromBufferAttribute(a,h),c=Math.max(c,r.center.distanceToSquared(Wr))}r.radius=Math.sqrt(c),s.boundingSphere=r}return e.copy(s.boundingSphere),e}setMatrixAt(t,e){let n=this._instanceInfo,s=this._matricesTexture,r=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?this:(e.toArray(r,t*16),s.needsUpdate=!0,this)}getMatrixAt(t,e){let n=this._instanceInfo,s=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?null:e.fromArray(s,t*16)}setColorAt(t,e){this._colorsTexture===null&&this._initColorsTexture();let n=this._colorsTexture,s=this._colorsTexture.image.data,r=this._instanceInfo;return t>=r.length||r[t].active===!1?this:(e.toArray(s,t*4),n.needsUpdate=!0,this)}getColorAt(t,e){let n=this._colorsTexture.image.data,s=this._instanceInfo;return t>=s.length||s[t].active===!1?null:e.fromArray(n,t*4)}setVisibleAt(t,e){let n=this._instanceInfo;return t>=n.length||n[t].active===!1||n[t].visible===e?this:(n[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){let e=this._instanceInfo;return t>=e.length||e[t].active===!1?!1:e[t].visible}setGeometryIdAt(t,e){let n=this._instanceInfo,s=this._geometryInfo;return t>=n.length||n[t].active===!1||e>=s.length||s[e].active===!1?null:(n[t].geometryIndex=e,this)}getGeometryIdAt(t){let e=this._instanceInfo;return t>=e.length||e[t].active===!1?-1:e[t].geometryIndex}getGeometryRangeAt(t,e={}){if(t<0||t>=this._geometryCount)return null;let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(dl);e[e.length-1]===n.length;)n.pop(),e.pop();if(t<n.length)throw new Error(`BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let s=new Int32Array(t),r=new Int32Array(t);as(this._multiDrawCounts,s),as(this._multiDrawStarts,r),this._multiDrawCounts=s,this._multiDrawStarts=r,this._maxInstanceCount=t;let o=this._indirectTexture,a=this._matricesTexture,c=this._colorsTexture;o.dispose(),this._initIndirectTexture(),as(o.image.data,this._indirectTexture.image.data),a.dispose(),this._initMatricesTexture(),as(a.image.data,this._matricesTexture.image.data),c&&(c.dispose(),this._initColorsTexture(),as(c.image.data,this._colorsTexture.image.data))}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(a=>a.active);if(Math.max(...n.map(a=>a.vertexStart+a.reservedVertexCount))>t)throw new Error(`BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(c=>c.indexStart+c.reservedIndexCount))>e)throw new Error(`BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new De,this._initializeGeometry(r));let o=this.geometry;r.index&&as(r.index.array,o.index.array);for(let a in r.attributes)as(r.attributes[a].array,o.attributes[a].array)}raycast(t,e){let n=this._instanceInfo,s=this._geometryInfo,r=this.matrixWorld,o=this.geometry;Ze.material=this.material,Ze.geometry.index=o.index,Ze.geometry.attributes=o.attributes,Ze.geometry.boundingBox===null&&(Ze.geometry.boundingBox=new Vt),Ze.geometry.boundingSphere===null&&(Ze.geometry.boundingSphere=new Se);for(let a=0,c=n.length;a<c;a++){if(!n[a].visible||!n[a].active)continue;let l=n[a].geometryIndex,u=s[l];Ze.geometry.setDrawRange(u.start,u.count),this.getMatrixAt(a,Ze.matrixWorld).premultiply(r),this.getBoundingBoxAt(l,Ze.geometry.boundingBox),this.getBoundingSphereAt(l,Ze.geometry.boundingSphere),Ze.raycast(t,oa);for(let h=0,f=oa.length;h<f;h++){let d=oa[h];d.object=this,d.batchId=a,e.push(d)}oa.length=0}Ze.material=null,Ze.geometry.index=null,Ze.geometry.attributes={},Ze.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._geometryInfo=t._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox!==null?e.boundingBox.clone():null,boundingSphere:e.boundingSphere!==null?e.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(e=>({...e})),this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._geometryCount=t._geometryCount,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){return this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this}onBeforeRender(t,e,n,s,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let o=s.getIndex(),a=o===null?1:o.array.BYTES_PER_ELEMENT,c=this._instanceInfo,l=this._multiDrawStarts,u=this._multiDrawCounts,h=this._geometryInfo,f=this.perObjectFrustumCulled,d=this._indirectTexture,g=d.image.data;f&&(on.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),pl.setFromProjectionMatrix(on,t.coordinateSystem));let _=0;if(this.sortObjects){on.copy(this.matrixWorld).invert(),Wr.setFromMatrixPosition(n.matrixWorld).applyMatrix4(on),Id.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(on);for(let y=0,v=c.length;y<v;y++)if(c[y].visible&&c[y].active){let x=c[y].geometryIndex;this.getMatrixAt(y,on),this.getBoundingSphereAt(x,os).applyMatrix4(on);let T=!1;if(f&&(T=!pl.intersectsSphere(os)),!T){let w=h[x],E=Qv.subVectors(os.center,Wr).dot(Id);ml.push(w.start,w.count,E,y)}}let m=ml.list,p=this.customSort;p===null?m.sort(r.transparent?Jv:$v):p.call(this,m,n);for(let y=0,v=m.length;y<v;y++){let x=m[y];l[_]=x.start*a,u[_]=x.count,g[_]=x.index,_++}ml.reset()}else for(let m=0,p=c.length;m<p;m++)if(c[m].visible&&c[m].active){let y=c[m].geometryIndex,v=!1;if(f&&(this.getMatrixAt(m,on),this.getBoundingSphereAt(y,os).applyMatrix4(on),v=!pl.intersectsSphere(os)),!v){let x=h[y];l[_]=x.start*a,u[_]=x.count,g[_]=m,_++}}d.needsUpdate=!0,this._multiDrawCount=_,this._visibilityChanged=!1}onBeforeShadow(t,e,n,s,r,o){this.onBeforeRender(t,null,s,r,o)}},ao=class extends un{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Mt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Na=new C,Ua=new C,Ld=new yt,Xr=new zn,aa=new Se,gl=new C,Dd=new C,gi=class extends be{constructor(t=new De,e=new ao){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Na.fromBufferAttribute(e,s-1),Ua.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Na.distanceTo(Ua);t.setAttribute("lineDistance",new en(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),aa.copy(n.boundingSphere),aa.applyMatrix4(s),aa.radius+=r,t.ray.intersectsSphere(aa)===!1)return;Ld.copy(s).invert(),Xr.copy(t.ray).applyMatrix4(Ld);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){let d=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=l){let p=u.getX(_),y=u.getX(_+1),v=ca(this,t,Xr,c,p,y);v&&e.push(v)}if(this.isLineLoop){let _=u.getX(g-1),m=u.getX(d),p=ca(this,t,Xr,c,_,m);p&&e.push(p)}}else{let d=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=l){let p=ca(this,t,Xr,c,_,_+1);p&&e.push(p)}if(this.isLineLoop){let _=ca(this,t,Xr,c,g-1,d);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ca(i,t,e,n,s,r){let o=i.geometry.attributes.position;if(Na.fromBufferAttribute(o,s),Ua.fromBufferAttribute(o,r),e.distanceSqToSegment(Na,Ua,gl,Dd)>n)return;gl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(gl);if(!(c<t.near||c>t.far))return{distance:c,point:Dd.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var Nd=new C,Ud=new C,ps=class extends gi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Nd.fromBufferAttribute(e,s),Ud.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Nd.distanceTo(Ud);t.setAttribute("lineDistance",new en(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ms=class extends gi{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},co=class extends un{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Od=new yt,vu=new zn,la=new Se,ua=new C,gs=class extends be{constructor(t=new De,e=new co){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),la.copy(n.boundingSphere),la.applyMatrix4(s),la.radius+=r,t.ray.intersectsSphere(la)===!1)return;Od.copy(s).invert(),vu.copy(t.ray).applyMatrix4(Od);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,h=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let g=f,_=d;g<_;g++){let m=l.getX(g);ua.fromBufferAttribute(h,m),Fd(ua,m,c,s,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(h.count,o.start+o.count);for(let g=f,_=d;g<_;g++)ua.fromBufferAttribute(h,g),Fd(ua,g,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Fd(i,t,e,n,s,r,o){let a=vu.distanceSqToPoint(i);if(a<e){let c=new C;vu.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Oa=class i extends De{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new C,f=new C,d=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){let y=[],v=p/n,x=0;p===0&&o===0?x=.5/e:p===n&&c===Math.PI&&(x=-.5/e);for(let T=0;T<=e;T++){let w=T/e;h.x=-t*Math.cos(s+w*r)*Math.sin(o+v*a),h.y=t*Math.cos(o+v*a),h.z=t*Math.sin(s+w*r)*Math.sin(o+v*a),g.push(h.x,h.y,h.z),f.copy(h).normalize(),_.push(f.x,f.y,f.z),m.push(w+x,1-v),y.push(l++)}u.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let v=u[p][y+1],x=u[p][y],T=u[p+1][y],w=u[p+1][y+1];(p!==0||o>0)&&d.push(v,x,w),(p!==n-1||c<Math.PI)&&d.push(x,T,w)}this.setIndex(d),this.setAttribute("position",new en(g,3)),this.setAttribute("normal",new en(_,3)),this.setAttribute("uv",new en(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var _i=class extends un{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Mt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Vu,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},vn=class extends _i{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new pt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ze(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Mt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Mt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Mt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Fa=class extends un{static get type(){return"MeshPhongMaterial"}constructor(t){super(),this.isMeshPhongMaterial=!0,this.color=new Mt(16777215),this.specular=new Mt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Vu,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Du,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function ha(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function eM(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function nM(i){function t(s,r){return i[s]-i[r]}let e=i.length,n=new Array(e);for(let s=0;s!==e;++s)n[s]=s;return n.sort(t),n}function Bd(i,t,e){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=e[r]*t;for(let c=0;c!==t;++c)s[o++]=i[a+c]}return s}function fp(i,t,e,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(t.push(r.time),e.push.apply(e,o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(t.push(r.time),o.toArray(e,e.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(t.push(r.time),e.push(o)),r=i[s++];while(r!==void 0)}var ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Mu=class extends ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wf,endingEnd:wf}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Rf:r=t,a=2*e-n;break;case Cf:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Rf:o=t,c=2*n-e;break;case Cf:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(n-e)/(s-e),_=g*g,m=_*g,p=-f*m+2*f*_-f*g,y=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*g+1,v=(-1-d)*m+(1.5+d)*_+.5*g,x=d*m-d*_;for(let T=0;T!==a;++T)r[T]=p*o[u+T]+y*o[l+T]+v*o[c+T]+x*o[h+T];return r}},Su=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(s-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[l+f]*h+o[c+f]*u;return r}},bu=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Rn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ha(e,this.TimeBufferType),this.values=ha(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ha(t.times,Array),values:ha(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new bu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Su(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Mu(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case rr:e=this.InterpolantFactoryMethodDiscrete;break;case or:e=this.InterpolantFactoryMethodLinear;break;case Bc:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rr;case this.InterpolantFactoryMethodLinear:return or;case this.InterpolantFactoryMethodSmooth:return Bc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&eM(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Bc,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(s)c=!0;else{let h=a*n,f=h-n,d=h+n;for(let g=0;g!==n;++g){let _=e[h+g];if(_!==e[f+g]||_!==e[d+g]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Rn.prototype.TimeBufferType=Float32Array;Rn.prototype.ValueBufferType=Float32Array;Rn.prototype.DefaultInterpolation=or;var Vi=class extends Rn{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=rr;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ba=class extends Rn{};Ba.prototype.ValueTypeName="color";var xi=class extends Rn{};xi.prototype.ValueTypeName="number";var Tu=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let u=l+a;l!==u;l+=4)ln.slerpFlat(r,0,o,l-a,o,l,c);return r}},yi=class extends Rn{InterpolantFactoryMethodLinear(t){return new Tu(this.times,this.values,this.getValueSize(),t)}};yi.prototype.ValueTypeName="quaternion";yi.prototype.InterpolantFactoryMethodSmooth=void 0;var Hi=class extends Rn{constructor(t,e,n){super(t,e,n)}};Hi.prototype.ValueTypeName="string";Hi.prototype.ValueBufferType=Array;Hi.prototype.DefaultInterpolation=rr;Hi.prototype.InterpolantFactoryMethodLinear=void 0;Hi.prototype.InterpolantFactoryMethodSmooth=void 0;var vi=class extends Rn{};vi.prototype.ValueTypeName="vector";var za=class{constructor(t="",e=-1,n=[],s=bg){this.name=t,this.tracks=n,this.duration=e,this.blendMode=s,this.uuid=Bn(),this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,s=1/(t.fps||1);for(let o=0,a=n.length;o!==a;++o)e.push(sM(n[o]).scale(s));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r}static toJSON(t){let e=[],n=t.tracks,s={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode};for(let r=0,o=n.length;r!==o;++r)e.push(Rn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(t,e,n,s){let r=e.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let u=nM(c);c=Bd(c,1,u),l=Bd(l,1,u),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new xi(".morphTargetInfluences["+e[a].name+"]",c,l).scale(1/n))}return new this(t,-1,o)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let s=t;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===e)return n[s];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=t.length;a<c;a++){let l=t[a],u=l.name.match(r);if(u&&u.length>1){let h=u[1],f=s[h];f||(s[h]=f=[]),f.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],e,n));return o}static parseAnimation(t,e){if(!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(h,f,d,g,_){if(d.length!==0){let m=[],p=[];fp(d,m,p,g),m.length!==0&&_.push(new h(f,m,p))}},s=[],r=t.name||"default",o=t.fps||30,a=t.blendMode,c=t.length||-1,l=t.hierarchy||[];for(let h=0;h<l.length;h++){let f=l[h].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let _=0;_<f[g].morphTargets.length;_++)d[f[g].morphTargets[_]]=-1;for(let _ in d){let m=[],p=[];for(let y=0;y!==f[g].morphTargets.length;++y){let v=f[g];m.push(v.time),p.push(v.morphTarget===_?1:0)}s.push(new xi(".morphTargetInfluence["+_+"]",m,p))}c=d.length*o}else{let d=".bones["+e[h].name+"]";n(vi,d+".position",f,"pos",s),n(yi,d+".quaternion",f,"rot",s),n(vi,d+".scale",f,"scl",s)}}return s.length===0?null:new this(r,c,s,a)}resetDuration(){let t=this.tracks,e=0;for(let n=0,s=t.length;n!==s;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let e=0;e<this.tracks.length;e++)t.push(this.tracks[e].clone());return new this.constructor(this.name,this.duration,t,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function iM(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return xi;case"vector":case"vector2":case"vector3":case"vector4":return vi;case"color":return Ba;case"quaternion":return yi;case"bool":case"boolean":return Vi;case"string":return Hi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function sM(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=iM(i.type);if(i.times===void 0){let e=[],n=[];fp(i.keys,e,n,"value"),i.times=e,i.values=n}return t.parse!==void 0?t.parse(i):new t(i.name,i.times,i.values,i.interpolation)}var Oi={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Au=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],g=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null}}},rM=new Au,Vn=class{constructor(t){this.manager=t!==void 0?t:rM,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Vn.DEFAULT_MATERIAL_NAME="__DEFAULT";var ci={},Eu=class extends Error{constructor(t,e){super(t),this.response=e}},Gi=class extends Vn{constructor(t){super(t)}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=Oi.get(t);if(r!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0),r;if(ci[t]!==void 0){ci[t].push({onLoad:e,onProgress:n,onError:s});return}ci[t]=[],ci[t].push({onLoad:e,onProgress:n,onError:s});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=ci[t],h=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=f?parseInt(f):0,g=d!==0,_=0,m=new ReadableStream({start(p){y();function y(){h.read().then(({done:v,value:x})=>{if(v)p.close();else{_+=x.byteLength;let T=new ProgressEvent("progress",{lengthComputable:g,loaded:_,total:d});for(let w=0,E=u.length;w<E;w++){let P=u[w];P.onProgress&&P.onProgress(T)}p.enqueue(x),y()}},v=>{p.error(v)})}}});return new Response(m)}else throw new Eu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return l.json();default:if(a===void 0)return l.text();{let h=/charset="?([^;"\s]*)"?/i.exec(a),f=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(f);return l.arrayBuffer().then(g=>d.decode(g))}}}).then(l=>{Oi.add(t,l);let u=ci[t];delete ci[t];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onLoad&&d.onLoad(l)}}).catch(l=>{let u=ci[t];if(u===void 0)throw this.manager.itemError(t),l;delete ci[t];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onError&&d.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}};var wu=class extends Vn{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Oi.get(t);if(o!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0),o;let a=eo("img");function c(){u(),Oi.add(t,this),e&&e(this),r.manager.itemEnd(t)}function l(h){u(),s&&s(h),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(t),a.src=t,a}};var ka=class extends Vn{constructor(t){super(t)}load(t,e,n,s){let r=new He,o=new wu(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},hr=class extends be{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Mt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Va=class extends hr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Mt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},_l=new yt,zd=new C,kd=new C,lo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pt(512,512),this.map=null,this.mapPass=null,this.matrix=new yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new lr,this._frameExtents=new pt(1,1),this._viewportCount=1,this._viewports=[new Qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;zd.setFromMatrixPosition(t.matrixWorld),e.position.copy(zd),kd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(kd),e.updateMatrixWorld(),_l.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_l),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(_l)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ru=class extends lo{constructor(){super(new Ne(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){let e=this.camera,n=ar*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},Ha=class extends hr{constructor(t,e,n=0,s=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.target=new be,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Ru}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Vd=new yt,qr=new C,xl=new C,Cu=class extends lo{constructor(){super(new Ne(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new pt(4,2),this._viewportCount=6,this._viewports=[new Qt(2,1,1,1),new Qt(0,1,1,1),new Qt(3,1,1,1),new Qt(1,1,1,1),new Qt(3,0,1,1),new Qt(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),qr.setFromMatrixPosition(t.matrixWorld),n.position.copy(qr),xl.copy(n.position),xl.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(xl),n.updateMatrixWorld(),s.makeTranslation(-qr.x,-qr.y,-qr.z),Vd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Vd)}},Ga=class extends hr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Cu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Pu=class extends lo{constructor(){super(new ur(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fr=class extends hr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.target=new be,this.shadow=new Pu}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Wi=class{static decodeText(t){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(t);let e="";for(let n=0,s=t.length;n<s;n++)e+=String.fromCharCode(t[n]);try{return decodeURIComponent(escape(e))}catch{return e}}static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var Wa=class extends Vn{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(t){return this.options=t,this}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Oi.get(t);if(o!==void 0){if(r.manager.itemStart(t),o.then){o.then(l=>{e&&e(l),r.manager.itemEnd(t)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let c=fetch(t,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Oi.add(t,l),e&&e(l),r.manager.itemEnd(t),l}).catch(function(l){s&&s(l),Oi.remove(t),r.manager.itemError(t),r.manager.itemEnd(t)});Oi.add(t,c),r.manager.itemStart(t)}};var Wu="\\[\\]\\.:\\/",oM=new RegExp("["+Wu+"]","g"),Xu="[^"+Wu+"]",aM="[^"+Wu.replace("\\.","")+"]",cM=/((?:WC+[\/:])*)/.source.replace("WC",Xu),lM=/(WCOD+)?/.source.replace("WCOD",aM),uM=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xu),hM=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xu),fM=new RegExp("^"+cM+lM+uM+hM+"$"),dM=["material","materials","bones","map"],Iu=class{constructor(t,e,n){let s=n||me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},me=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(oM,"")}static parseTrackName(t){let e=fM.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);dM.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};me.Composite=Iu;me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};me.prototype.GetterByBindingType=[me.prototype._getValue_direct,me.prototype._getValue_array,me.prototype._getValue_arrayElement,me.prototype._getValue_toArray];me.prototype.SetterByBindingTypeAndVersioning=[[me.prototype._setValue_direct,me.prototype._setValue_direct_setNeedsUpdate,me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[me.prototype._setValue_array,me.prototype._setValue_array_setNeedsUpdate,me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[me.prototype._setValue_arrayElement,me.prototype._setValue_arrayElement_setNeedsUpdate,me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[me.prototype._setValue_fromArray,me.prototype._setValue_fromArray_setNeedsUpdate,me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var jS=new Float32Array(1);var Hd=new yt,uo=class{constructor(t,e,n=0,s=1/0){this.ray=new zn(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new no,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Hd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Hd),this}intersectObject(t,e=!0,n=[]){return Lu(t,this,n,e),n.sort(Gd),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Lu(t[s],this,n,e);return n.sort(Gd),n}};function Gd(i,t){return i.distance-t.distance}function Lu(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Lu(r[o],t,e,!0)}}var ho=class{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ze(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Wd=new C,fa=new C,hn=class{constructor(t=new C,e=new C){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Wd.subVectors(t,this.start),fa.subVectors(this.end,this.start);let n=fa.dot(fa),r=fa.dot(Wd)/n;return e&&(r=ze(r,0,1)),r}closestPointToPoint(t,e,n){let s=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(s).add(this.start)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};var Xa=class extends pi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var dp={type:"change"},Yu={type:"start"},mp={type:"end"},Ja=new zn,pp=new Ee,mM=Math.cos(70*ys.DEG2RAD),Fe=new C,fn=2*Math.PI,le={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},qu=1e-6,ja=class extends Xa{constructor(t,e=null){super(t,e),this.state=le.NONE,this.enabled=!0,this.target=new C,this.cursor=new C,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:_s.ROTATE,MIDDLE:_s.DOLLY,RIGHT:_s.PAN},this.touches={ONE:xs.ROTATE,TWO:xs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new C,this._lastQuaternion=new ln,this._lastTargetPosition=new C,this._quat=new ln().setFromUnitVectors(t.up,new C(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ho,this._sphericalDelta=new ho,this._scale=1,this._panOffset=new C,this._rotateStart=new pt,this._rotateEnd=new pt,this._rotateDelta=new pt,this._panStart=new pt,this._panEnd=new pt,this._panDelta=new pt,this._dollyStart=new pt,this._dollyEnd=new pt,this._dollyDelta=new pt,this._dollyDirection=new C,this._mouse=new pt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=_M.bind(this),this._onPointerDown=gM.bind(this),this._onPointerUp=xM.bind(this),this._onContextMenu=AM.bind(this),this._onMouseWheel=MM.bind(this),this._onKeyDown=SM.bind(this),this._onTouchStart=bM.bind(this),this._onTouchMove=TM.bind(this),this._onMouseDown=yM.bind(this),this._onMouseMove=vM.bind(this),this._interceptControlDown=EM.bind(this),this._interceptControlUp=wM.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(dp),this.update(),this.state=le.NONE}update(t=null){let e=this.object.position;Fe.copy(e).sub(this.target),Fe.applyQuaternion(this._quat),this._spherical.setFromVector3(Fe),this.autoRotate&&this.state===le.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=fn:n>Math.PI&&(n-=fn),s<-Math.PI?s+=fn:s>Math.PI&&(s-=fn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Fe.setFromSpherical(this._spherical),Fe.applyQuaternion(this._quatInverse),e.copy(this.target).add(Fe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Fe.length();o=this._clampDistance(a*this._scale);let c=a-o;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let a=new C(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new C(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),o=Fe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Ja.origin.copy(this.object.position),Ja.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ja.direction))<mM?this.object.lookAt(this.target):(pp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ja.intersectPlane(pp,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>qu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>qu||this._lastTargetPosition.distanceToSquared(this.target)>qu?(this.dispatchEvent(dp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?fn/60*this.autoRotateSpeed*t:fn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Fe.setFromMatrixColumn(e,0),Fe.multiplyScalar(-t),this._panOffset.add(Fe)}_panUp(t,e){this.screenSpacePanning===!0?Fe.setFromMatrixColumn(e,1):(Fe.setFromMatrixColumn(e,0),Fe.crossVectors(this.object.up,Fe)),Fe.multiplyScalar(t),this._panOffset.add(Fe)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Fe.copy(s).sub(this.target);let r=Fe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(fn*this._rotateDelta.x/e.clientHeight),this._rotateUp(fn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(fn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-fn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(fn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-fn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(fn*this._rotateDelta.x/e.clientHeight),this._rotateUp(fn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new pt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function gM(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function _M(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function xM(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(mp),this.state=le.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function yM(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case _s.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=le.DOLLY;break;case _s.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=le.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=le.ROTATE}break;case _s.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=le.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=le.PAN}break;default:this.state=le.NONE}this.state!==le.NONE&&this.dispatchEvent(Yu)}function vM(i){switch(this.state){case le.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case le.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case le.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function MM(i){this.enabled===!1||this.enableZoom===!1||this.state!==le.NONE||(i.preventDefault(),this.dispatchEvent(Yu),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(mp))}function SM(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function bM(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case xs.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=le.TOUCH_ROTATE;break;case xs.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=le.TOUCH_PAN;break;default:this.state=le.NONE}break;case 2:switch(this.touches.TWO){case xs.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=le.TOUCH_DOLLY_PAN;break;case xs.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=le.TOUCH_DOLLY_ROTATE;break;default:this.state=le.NONE}break;default:this.state=le.NONE}this.state!==le.NONE&&this.dispatchEvent(Yu)}function TM(i){switch(this._trackPointer(i),this.state){case le.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case le.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case le.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case le.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=le.NONE}}function AM(i){this.enabled!==!1&&i.preventDefault()}function EM(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function wM(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Zu(i,t){if(t===np)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(t===po||t===Za){let e=i.getIndex();if(e===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)o.push(c);i.setIndex(o),e=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=e.count-2,s=[];if(t===po)for(let o=1;o<=n;o++)s.push(e.getX(0)),s.push(e.getX(o)),s.push(e.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(e.getX(o)),s.push(e.getX(o+1)),s.push(e.getX(o+2))):(s.push(e.getX(o+2)),s.push(e.getX(o+1)),s.push(e.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),i}var Qa=class extends Vn{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new eh(e)}),this.register(function(e){return new nh(e)}),this.register(function(e){return new hh(e)}),this.register(function(e){return new fh(e)}),this.register(function(e){return new dh(e)}),this.register(function(e){return new sh(e)}),this.register(function(e){return new rh(e)}),this.register(function(e){return new oh(e)}),this.register(function(e){return new ah(e)}),this.register(function(e){return new th(e)}),this.register(function(e){return new ch(e)}),this.register(function(e){return new ih(e)}),this.register(function(e){return new uh(e)}),this.register(function(e){return new lh(e)}),this.register(function(e){return new ju(e)}),this.register(function(e){return new ph(e)}),this.register(function(e){return new mh(e)})}load(t,e,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=Wi.extractUrlBase(t);o=Wi.resolveURL(l,this.path)}else o=Wi.extractUrlBase(t);this.manager.itemStart(t);let a=function(l){s?s(l):console.error(l),r.manager.itemError(t),r.manager.itemEnd(t)},c=new Gi(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(t,function(l){try{r.parse(l,o,function(u){e(u),r.manager.itemEnd(t)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,s){let r,o={},a={},c=new TextDecoder;if(typeof t=="string")r=JSON.parse(t);else if(t instanceof ArrayBuffer)if(c.decode(new Uint8Array(t,0,4))===vp){try{o[Gt.KHR_BINARY_GLTF]=new gh(t)}catch(h){s&&s(h);return}r=JSON.parse(o[Gt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(t));else r=t;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new bh(r,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](l);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],f=r.extensionsRequired||[];switch(h){case Gt.KHR_MATERIALS_UNLIT:o[h]=new Qu;break;case Gt.KHR_DRACO_MESH_COMPRESSION:o[h]=new _h(r,this.dracoLoader);break;case Gt.KHR_TEXTURE_TRANSFORM:o[h]=new xh;break;case Gt.KHR_MESH_QUANTIZATION:o[h]=new yh;break;default:f.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(t,e){let n=this;return new Promise(function(s,r){n.parse(t,e,s,r)})}};function RM(){let i={};return{get:function(t){return i[t]},add:function(t,e){i[t]=e},remove:function(t){delete i[t]},removeAll:function(){i={}}}}var Gt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},ju=class{constructor(t){this.parser=t,this.name=Gt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,s=e.length;n<s;n++){let r=e[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,s=e.cache.get(n);if(s)return s;let r=e.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[t],l,u=new Mt(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],ke);let h=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new fr(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ga(u),l.distance=h;break;case"spot":l=new Ha(u),l.distance=h,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),l.decay=2,Mi(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=e.createUniqueName(c.name||"light_"+t),s=Promise.resolve(l),e.cache.add(n,s),s}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,r=n.json.nodes[t],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(e.cache,a,c)})}},Qu=class{constructor(){this.name=Gt.KHR_MATERIALS_UNLIT}getMaterialType(){return wn}extendParams(t,e,n){let s=[];t.color=new Mt(1,1,1),t.opacity=1;let r=e.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;t.color.setRGB(o[0],o[1],o[2],ke),t.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(t,"map",r.baseColorTexture,Ae))}return Promise.all(s)}},th=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(e.emissiveIntensity=r),Promise.resolve()}},eh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(e.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(e,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(e,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(e,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new pt(a,a)}return Promise.all(r)}},nh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_DISPERSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return e.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},ih=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(e.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(e,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(e.iridescenceIOR=o.iridescenceIor),e.iridescenceThicknessRange===void 0&&(e.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(e,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},sh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_SHEEN}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];e.sheenColor=new Mt(0,0,0),e.sheenRoughness=0,e.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;e.sheenColor.setRGB(a[0],a[1],a[2],ke)}return o.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(e,"sheenColorMap",o.sheenColorTexture,Ae)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(e,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},rh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(e.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(e,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},oh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_VOLUME}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];e.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(e,"thicknessMap",o.thicknessTexture)),e.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return e.attenuationColor=new Mt().setRGB(a[0],a[1],a[2],ke),Promise.all(r)}},ah=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_IOR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return e.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},ch=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_SPECULAR}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];e.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(e,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return e.specularColor=new Mt().setRGB(a[0],a[1],a[2],ke),o.specularColorTexture!==void 0&&r.push(n.assignTexture(e,"specularColorMap",o.specularColorTexture,Ae)),Promise.all(r)}},lh=class{constructor(t){this.parser=t,this.name=Gt.EXT_MATERIALS_BUMP}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return e.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(e,"bumpMap",o.bumpTexture)),Promise.all(r)}},uh=class{constructor(t){this.parser=t,this.name=Gt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){let n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:vn}extendMaterialParams(t,e){let n=this.parser,s=n.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(e.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(e.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(e,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},hh=class{constructor(t){this.parser=t,this.name=Gt.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,s=n.textures[t];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=e.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,r.source,o)}},fh=class{constructor(t){this.parser=t,this.name=Gt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(t){let e=this.name,n=this.parser,s=n.json,r=s.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(t,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(e)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(t)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(t){let e=new Image;e.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",e.onload=e.onerror=function(){t(e.height===1)}})),this.isSupported}},dh=class{constructor(t){this.parser=t,this.name=Gt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(t){let e=this.name,n=this.parser,s=n.json,r=s.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(t,o.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(e)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(t)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(t){let e=new Image;e.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",e.onload=e.onerror=function(){t(e.height===1)}})),this.isSupported}},ph=class{constructor(t){this.name=Gt.EXT_MESHOPT_COMPRESSION,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,u=s.count,h=s.byteStride,f=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,f,s.mode,s.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(d),u,h,f,s.mode,s.filter),d})})}else return null}},mh=class{constructor(t){this.name=Gt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=e.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Cn.TRIANGLES&&l.mode!==Cn.TRIANGLE_STRIP&&l.mode!==Cn.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(u=>(c[l]=u,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(t)),Promise.all(a).then(l=>{let u=l.pop(),h=u.isGroup?u.children:[u],f=l[0].count,d=[];for(let g of h){let _=new yt,m=new C,p=new ln,y=new C(1,1,1),v=new La(g.geometry,g.material,f);for(let x=0;x<f;x++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,x),c.SCALE&&y.fromBufferAttribute(c.SCALE,x),v.setMatrixAt(x,_.compose(m,p,y));for(let x in c)if(x==="_COLOR_0"){let T=c[x];v.instanceColor=new ds(T.array,T.itemSize,T.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&g.geometry.setAttribute(x,c[x]);be.prototype.copy.call(v,g),this.parser.assignFinalMaterial(v),d.push(v)}return u.isGroup?(u.clear(),u.add(...d),u):d[0]}))}},vp="glTF",mo=12,gp={JSON:1313821514,BIN:5130562},gh=class{constructor(t){this.name=Gt.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,mo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==vp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-mo,r=new DataView(t,mo),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===gp.JSON){let l=new Uint8Array(t,mo+o,a);this.content=n.decode(l)}else if(c===gp.BIN){let l=mo+o;this.body=t.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},_h=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Gt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,s=this.dracoLoader,r=t.extensions[this.name].bufferView,o=t.extensions[this.name].attributes,a={},c={},l={};for(let u in o){let h=Mh[u]||u.toLowerCase();a[h]=o[u]}for(let u in t.attributes){let h=Mh[u]||u.toLowerCase();if(o[u]!==void 0){let f=n.accessors[t.attributes[u]],d=pr[f.componentType];l[h]=d.name,c[h]=f.normalized===!0}}return e.getDependency("bufferView",r).then(function(u){return new Promise(function(h,f){s.decodeDracoFile(u,function(d){for(let g in d.attributes){let _=d.attributes[g],m=c[g];m!==void 0&&(_.normalized=m)}h(d)},a,l,ke,f)})})}},xh=class{constructor(){this.name=Gt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){return(e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0||(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),t.needsUpdate=!0),t}},yh=class{constructor(){this.name=Gt.KHR_MESH_QUANTIZATION}},tc=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s*3+s;for(let o=0;o!==s;o++)e[o]=n[r+o];return e}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,u=s-e,h=(n-e)/u,f=h*h,d=f*h,g=t*l,_=g-l,m=-2*d+3*f,p=d-f,y=1-m,v=p-f+h;for(let x=0;x!==a;x++){let T=o[_+x+a],w=o[_+x+c]*u,E=o[g+x+a],P=o[g+x]*u;r[x]=y*T+v*w+m*E+p*P}return r}},CM=new ln,vh=class extends tc{interpolate_(t,e,n,s){let r=super.interpolate_(t,e,n,s);return CM.fromArray(r).normalize().toArray(r),r}},Cn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},pr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},_p={9728:$e,9729:an,9984:Nu,9985:Kr,9986:Zs,9987:Kn},xp={33071:ui,33648:Qr,10497:fs},Ku={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Mh={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Xi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},PM={CUBICSPLINE:void 0,LINEAR:or,STEP:rr},$u={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function IM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new _i({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:yn})),i.DefaultMaterial}function vs(i,t,e){for(let n in e.extensions)i[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function Mi(i,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(i.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function LM(i,t,e){let n=!1,s=!1,r=!1;for(let l=0,u=t.length;l<u;l++){let h=t[l];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,u=t.length;l<u;l++){let h=t[l];if(n){let f=h.POSITION!==void 0?e.getDependency("accessor",h.POSITION):i.attributes.position;o.push(f)}if(s){let f=h.NORMAL!==void 0?e.getDependency("accessor",h.NORMAL):i.attributes.normal;a.push(f)}if(r){let f=h.COLOR_0!==void 0?e.getDependency("accessor",h.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let u=l[0],h=l[1],f=l[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function DM(i,t){if(i.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)i.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(i.morphTargetInfluences.length===e.length){i.morphTargetDictionary={};for(let n=0,s=e.length;n<s;n++)i.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function NM(i){let t,e=i.extensions&&i.extensions[Gt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+Ju(e.attributes):t=i.indices+":"+Ju(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)t+=":"+Ju(i.targets[n]);return t}function Ju(i){let t="",e=Object.keys(i).sort();for(let n=0,s=e.length;n<s;n++)t+=e[n]+":"+i[e[n]]+";";return t}function Sh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function UM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var OM=new yt,bh=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new RM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new ka(this.options.manager):this.textureLoader=new Wa(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Gi(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return vs(r,a,s),Mi(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();t(a)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=e.length;s<r;s++){let o=e[s].joints;for(let a=0,c=o.length;a<c;a++)t[o[a]].isBone=!0}for(let s=0,r=t.length;s<r;s++){let o=t[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,u]of o.children.entries())r(u,a.children[l])};return r(n,s),s.name+="_instance_"+t.uses[e]++,s}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let s=t(e[n]);if(s)return s}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let s=0;s<e.length;s++){let r=t(e[s]);r&&n.push(r)}return n}getDependency(t,e){let n=t+":"+e,s=this.cache.get(n);if(!s){switch(t){case"scene":s=this.loadScene(e);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(e)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(e)});break;case"accessor":s=this.loadAccessor(e);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(e)});break;case"buffer":s=this.loadBuffer(e);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(e)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(e)});break;case"skin":s=this.loadSkin(e);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(e)});break;case"camera":s=this.loadCamera(e);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(t,e)}),!s)throw new Error("Unknown type: "+t);break}this.cache.add(n,s)}return s}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,s=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(s.map(function(r,o){return n.getDependency(t,o)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[Gt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Wi.resolveURL(e.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let s=e.byteLength||0,r=e.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(t){let e=this,n=this.json,s=this.json.accessors[t];if(s.bufferView===void 0&&s.sparse===void 0){let o=Ku[s.type],a=pr[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new Xt(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Ku[s.type],l=pr[s.componentType],u=l.BYTES_PER_ELEMENT,h=u*c,f=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,_,m;if(d&&d!==h){let p=Math.floor(f/d),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,v=e.cache.get(y);v||(_=new l(a,p*d,s.count*d/u),v=new so(_,d/u),e.cache.add(y,v)),m=new ro(v,c,f%d/u,g)}else a===null?_=new l(s.count*c):_=new l(a,f,s.count*c),m=new Xt(_,c,g);if(s.sparse!==void 0){let p=Ku.SCALAR,y=pr[s.sparse.indices.componentType],v=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,T=new y(o[1],v,s.sparse.count*p),w=new l(o[2],x,s.sparse.count*c);a!==null&&(m=new Xt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let E=0,P=T.length;E<P;E++){let S=T[E];if(m.setX(S,w[E*c]),c>=2&&m.setY(S,w[E*c+1]),c>=3&&m.setZ(S,w[E*c+2]),c>=4&&m.setW(S,w[E*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(t){let e=this.json,n=this.options,r=e.textures[t].source,o=e.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(t,r,a)}loadTextureImage(t,e,n){let s=this,r=this.json,o=r.textures[t],a=r.images[e],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(e,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return u.magFilter=_p[f.magFilter]||an,u.minFilter=_p[f.minFilter]||Kn,u.wrapS=xp[f.wrapS]||fs,u.wrapT=xp[f.wrapT]||fs,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==$e&&u.minFilter!==an,s.associations.set(u,{textures:t}),u}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(t,e){let n=this,s=this.json,r=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(h=>h.clone());let o=s.images[t],a=self.URL||self.webkitURL,c=o.uri||"",l=!1;if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(h){l=!0;let f=new Blob([h],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");let u=Promise.resolve(c).then(function(h){return new Promise(function(f,d){let g=f;e.isImageBitmapLoader===!0&&(g=function(_){let m=new He(_);m.needsUpdate=!0,f(m)}),e.load(Wi.resolveURL(h,r.path),g,void 0,d)})}).then(function(h){return l===!0&&a.revokeObjectURL(c),Mi(h,o),h.userData.mimeType=o.mimeType||UM(o.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),h});return this.sourceCache[t]=u,u}assignTexture(t,e,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Gt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Gt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[Gt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),t[e]=o,o})}assignFinalMaterial(t){let e=t.geometry,n=t.material,s=e.attributes.tangent===void 0,r=e.attributes.color!==void 0,o=e.attributes.normal===void 0;if(t.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new co,un.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(t.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new ao,un.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}t.material=n}getMaterialType(){return _i}loadMaterial(t){let e=this,n=this.json,s=this.extensions,r=n.materials[t],o,a={},c=r.extensions||{},l=[];if(c[Gt.KHR_MATERIALS_UNLIT]){let h=s[Gt.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),l.push(h.extendParams(a,r,e))}else{let h=r.pbrMetallicRoughness||{};if(a.color=new Mt(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){let f=h.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],ke),a.opacity=f[3]}h.baseColorTexture!==void 0&&l.push(e.assignTexture(a,"map",h.baseColorTexture,Ae)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(l.push(e.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),l.push(e.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(t)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(t,a)})))}r.doubleSided===!0&&(a.side=Ve);let u=r.alphaMode||$u.OPAQUE;if(u===$u.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===$u.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==wn&&(l.push(e.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new pt(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;a.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&o!==wn&&(l.push(e.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==wn){let h=r.emissiveFactor;a.emissive=new Mt().setRGB(h[0],h[1],h[2],ke)}return r.emissiveTexture!==void 0&&o!==wn&&l.push(e.assignTexture(a,"emissiveMap",r.emissiveTexture,Ae)),Promise.all(l).then(function(){let h=new o(a);return r.name&&(h.name=r.name),Mi(h,r),e.associations.set(h,{materials:t}),r.extensions&&vs(s,h,r),h})}createUniqueName(t){let e=me.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){let e=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[Gt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,e).then(function(c){return yp(c,a,e)})}let o=[];for(let a=0,c=t.length;a<c;a++){let l=t[a],u=NM(l),h=s[u];if(h)o.push(h.promise);else{let f;l.extensions&&l.extensions[Gt.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=yp(new De,l,e),s[u]={primitive:l,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(t){let e=this,n=this.json,s=this.extensions,r=n.meshes[t],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let u=o[c].material===void 0?IM(this.cache):this.getDependency("material",o[c].material);a.push(u)}return a.push(e.loadGeometries(o)),Promise.all(a).then(function(c){let l=c.slice(0,c.length-1),u=c[c.length-1],h=[];for(let d=0,g=u.length;d<g;d++){let _=u[d],m=o[d],p,y=l[d];if(m.mode===Cn.TRIANGLES||m.mode===Cn.TRIANGLE_STRIP||m.mode===Cn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new Pa(_,y):new ge(_,y),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===Cn.TRIANGLE_STRIP?p.geometry=Zu(p.geometry,Za):m.mode===Cn.TRIANGLE_FAN&&(p.geometry=Zu(p.geometry,po));else if(m.mode===Cn.LINES)p=new ps(_,y);else if(m.mode===Cn.LINE_STRIP)p=new gi(_,y);else if(m.mode===Cn.LINE_LOOP)p=new ms(_,y);else if(m.mode===Cn.POINTS)p=new gs(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&DM(p,r),p.name=e.createUniqueName(r.name||"mesh_"+t),Mi(p,r),m.extensions&&vs(s,p,m),e.assignFinalMaterial(p),h.push(p)}for(let d=0,g=h.length;d<g;d++)e.associations.set(h[d],{meshes:t,primitives:d});if(h.length===1)return r.extensions&&vs(s,h[0],r),h[0];let f=new xn;r.extensions&&vs(s,f,r),e.associations.set(f,{meshes:t});for(let d=0,g=h.length;d<g;d++)f.add(h[d]);return f})}loadCamera(t){let e,n=this.json.cameras[t],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Ne(ys.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(e=new ur(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),Mi(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let s=0,r=e.joints.length;s<r;s++)n.push(this._loadNodeShallow(e.joints[s]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,u=o.length;l<u;l++){let h=o[l];if(h){a.push(h);let f=new yt;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[l])}return new Ia(a,c)})}loadAnimation(t){let e=this.json,n=this,s=e.animations[t],r=s.name?s.name:"animation_"+t,o=[],a=[],c=[],l=[],u=[];for(let h=0,f=s.channels.length;h<f;h++){let d=s.channels[h],g=s.samplers[d.sampler],_=d.target,m=_.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,y=s.parameters!==void 0?s.parameters[g.output]:g.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",y)),l.push(g),u.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(u)]).then(function(h){let f=h[0],d=h[1],g=h[2],_=h[3],m=h[4],p=[];for(let y=0,v=f.length;y<v;y++){let x=f[y],T=d[y],w=g[y],E=_[y],P=m[y];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let S=n._createAnimationTracks(x,T,w,E,P);if(S)for(let M=0;M<S.length;M++)p.push(S[M])}return new za(r,void 0,p)})}createNodeMesh(t){let e=this.json,n=this,s=e.nodes[t];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(t){let e=this.json,n=this,s=e.nodes[t],r=n._loadNodeShallow(t),o=[],a=s.children||[];for(let l=0,u=a.length;l<u;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let u=l[0],h=l[1],f=l[2];f!==null&&u.traverse(function(d){d.isSkinnedMesh&&d.bind(f,OM)});for(let d=0,g=h.length;d<g;d++)u.add(h[d]);return u})}_loadNodeShallow(t){let e=this.json,n=this.extensions,s=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let r=e.nodes[t],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(t)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(t)}).forEach(function(l){a.push(l)}),this.nodeCache[t]=Promise.all(a).then(function(l){let u;if(r.isBone===!0?u=new oo:l.length>1?u=new xn:l.length===1?u=l[0]:u=new be,u!==l[0])for(let h=0,f=l.length;h<f;h++)u.add(l[h]);if(r.name&&(u.userData.name=r.name,u.name=o),Mi(u,r),r.extensions&&vs(n,u,r),r.matrix!==void 0){let h=new yt;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);return s.associations.has(u)||s.associations.set(u,{}),s.associations.get(u).nodes=t,u}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],s=this,r=new xn;n.name&&(r.name=s.createUniqueName(n.name)),Mi(r,n),n.extensions&&vs(e,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let u=0,h=c.length;u<h;u++)r.add(c[u]);let l=u=>{let h=new Map;for(let[f,d]of s.associations)(f instanceof un||f instanceof He)&&h.set(f,d);return u.traverse(f=>{let d=s.associations.get(f);d!=null&&h.set(f,d)}),h};return s.associations=l(r),r})}_createAnimationTracks(t,e,n,s,r){let o=[],a=t.name?t.name:t.uuid,c=[];Xi[r.path]===Xi.weights?t.traverse(function(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}):c.push(a);let l;switch(Xi[r.path]){case Xi.weights:l=xi;break;case Xi.rotation:l=yi;break;case Xi.position:case Xi.scale:l=vi;break;default:n.itemSize===1?l=xi:l=vi;break}let u=s.interpolation!==void 0?PM[s.interpolation]:or,h=this._getArrayFromAccessor(n);for(let f=0,d=c.length;f<d;f++){let g=new l(c[f]+"."+Xi[r.path],e.array,h,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Sh(e.constructor),s=new Float32Array(e.length);for(let r=0,o=e.length;r<o;r++)s[r]=e[r]*n;e=s}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let s=this instanceof yi?vh:tc;return new s(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function FM(i,t,e){let n=t.attributes,s=new Vt;if(n.POSITION!==void 0){let a=e.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new C(c[0],c[1],c[2]),new C(l[0],l[1],l[2])),a.normalized){let u=Sh(pr[a.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=t.targets;if(r!==void 0){let a=new C,c=new C;for(let l=0,u=r.length;l<u;l++){let h=r[l];if(h.POSITION!==void 0){let f=e.json.accessors[h.POSITION],d=f.min,g=f.max;if(d!==void 0&&g!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),f.normalized){let _=Sh(pr[f.componentType]);c.multiplyScalar(_)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Se;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function yp(i,t,e){let n=t.attributes,s=[];function r(o,a){return e.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=Mh[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(t.indices!==void 0&&!i.index){let o=e.getDependency("accessor",t.indices).then(function(a){i.setIndex(a)});s.push(o)}return kt.workingColorSpace!==ke&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${kt.workingColorSpace}" not supported.`),Mi(i,t),FM(i,t,e),Promise.all(s).then(function(){return t.targets!==void 0?LM(i,t.targets,e):i})}var Th=new WeakMap,ec=class extends Vn{constructor(t){super(t),this.decoderPath="",this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL="",this.defaultAttributeIDs={position:"POSITION",normal:"NORMAL",color:"COLOR",uv:"TEX_COORD"},this.defaultAttributeTypes={position:"Float32Array",normal:"Float32Array",color:"Float32Array",uv:"Float32Array"}}setDecoderPath(t){return this.decoderPath=t,this}setDecoderConfig(t){return this.decoderConfig=t,this}setWorkerLimit(t){return this.workerLimit=t,this}load(t,e,n,s){let r=new Gi(this.manager);r.setPath(this.path),r.setResponseType("arraybuffer"),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials),r.load(t,o=>{this.parse(o,e,s)},n,s)}parse(t,e,n=()=>{}){this.decodeDracoFile(t,e,null,null,Ae,n).catch(n)}decodeDracoFile(t,e,n,s,r=ke,o=()=>{}){let a={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:s||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:r};return this.decodeGeometry(t,a).then(e).catch(o)}decodeGeometry(t,e){let n=JSON.stringify(e);if(Th.has(t)){let c=Th.get(t);if(c.key===n)return c.promise;if(t.byteLength===0)throw new Error("THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.")}let s,r=this.workerNextTaskID++,o=t.byteLength,a=this._getWorker(r,o).then(c=>(s=c,new Promise((l,u)=>{s._callbacks[r]={resolve:l,reject:u},s.postMessage({type:"decode",id:r,taskConfig:e,buffer:t},[t])}))).then(c=>this._createGeometry(c.geometry));return a.catch(()=>!0).then(()=>{s&&r&&this._releaseTask(s,r)}),Th.set(t,{key:n,promise:a}),a}_createGeometry(t){let e=new De;t.index&&e.setIndex(new Xt(t.index.array,1));for(let n=0;n<t.attributes.length;n++){let s=t.attributes[n],r=s.name,o=s.array,a=s.itemSize,c=new Xt(o,a);r==="color"&&(this._assignVertexColorSpace(c,s.vertexColorSpace),c.normalized=!(o instanceof Float32Array)),e.setAttribute(r,c)}return e}_assignVertexColorSpace(t,e){if(e!==Ae)return;let n=new Mt;for(let s=0,r=t.count;s<r;s++)n.fromBufferAttribute(t,s),kt.toWorkingColorSpace(n,Ae),t.setXYZ(s,n.r,n.g,n.b)}_loadLibrary(t,e){let n=new Gi(this.manager);return n.setPath(this.decoderPath),n.setResponseType(e),n.setWithCredentials(this.withCredentials),new Promise((s,r)=>{n.load(t,s,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let t=typeof WebAssembly!="object"||this.decoderConfig.type==="js",e=[];return t?e.push(this._loadLibrary("draco_decoder.js","text")):(e.push(this._loadLibrary("draco_wasm_wrapper.js","text")),e.push(this._loadLibrary("draco_decoder.wasm","arraybuffer"))),this.decoderPending=Promise.all(e).then(n=>{let s=n[0];t||(this.decoderConfig.wasmBinary=n[1]);let r=BM.toString(),o=["/* draco decoder */",s,"","/* worker */",r.substring(r.indexOf("{")+1,r.lastIndexOf("}"))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([o]))}),this.decoderPending}_getWorker(t,e){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let s=new Worker(this.workerSourceURL);s._callbacks={},s._taskCosts={},s._taskLoad=0,s.postMessage({type:"init",decoderConfig:this.decoderConfig}),s.onmessage=function(r){let o=r.data;switch(o.type){case"decode":s._callbacks[o.id].resolve(o);break;case"error":s._callbacks[o.id].reject(o);break;default:console.error('THREE.DRACOLoader: Unexpected message, "'+o.type+'"')}},this.workerPool.push(s)}else this.workerPool.sort(function(s,r){return s._taskLoad>r._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[t]=e,n._taskLoad+=e,n})}_releaseTask(t,e){t._taskLoad-=t._taskCosts[e],delete t._callbacks[e],delete t._taskCosts[e]}debug(){console.log("Task load: ",this.workerPool.map(t=>t._taskLoad))}dispose(){for(let t=0;t<this.workerPool.length;++t)this.workerPool[t].terminate();return this.workerPool.length=0,this.workerSourceURL!==""&&URL.revokeObjectURL(this.workerSourceURL),this}};function BM(){let i,t;onmessage=function(o){let a=o.data;switch(a.type){case"init":i=a.decoderConfig,t=new Promise(function(u){i.onModuleLoaded=function(h){u({draco:h})},DracoDecoderModule(i)});break;case"decode":let c=a.buffer,l=a.taskConfig;t.then(u=>{let h=u.draco,f=new h.Decoder;try{let d=e(h,f,new Int8Array(c),l),g=d.attributes.map(_=>_.array.buffer);d.index&&g.push(d.index.array.buffer),self.postMessage({type:"decode",id:a.id,geometry:d},g)}catch(d){console.error(d),self.postMessage({type:"error",id:a.id,error:d.message})}finally{h.destroy(f)}});break}};function e(o,a,c,l){let u=l.attributeIDs,h=l.attributeTypes,f,d,g=a.GetEncodedGeometryType(c);if(g===o.TRIANGULAR_MESH)f=new o.Mesh,d=a.DecodeArrayToMesh(c,c.byteLength,f);else if(g===o.POINT_CLOUD)f=new o.PointCloud,d=a.DecodeArrayToPointCloud(c,c.byteLength,f);else throw new Error("THREE.DRACOLoader: Unexpected geometry type.");if(!d.ok()||f.ptr===0)throw new Error("THREE.DRACOLoader: Decoding failed: "+d.error_msg());let _={index:null,attributes:[]};for(let m in u){let p=self[h[m]],y,v;if(l.useUniqueIDs)v=u[m],y=a.GetAttributeByUniqueId(f,v);else{if(v=a.GetAttributeId(f,o[u[m]]),v===-1)continue;y=a.GetAttribute(f,v)}let x=s(o,a,f,m,p,y);m==="color"&&(x.vertexColorSpace=l.vertexColorSpace),_.attributes.push(x)}return g===o.TRIANGULAR_MESH&&(_.index=n(o,a,f)),o.destroy(f),_}function n(o,a,c){let u=c.num_faces()*3,h=u*4,f=o._malloc(h);a.GetTrianglesUInt32Array(c,h,f);let d=new Uint32Array(o.HEAPF32.buffer,f,u).slice();return o._free(f),{array:d,itemSize:1}}function s(o,a,c,l,u,h){let f=h.num_components(),g=c.num_points()*f,_=g*u.BYTES_PER_ELEMENT,m=r(o,u),p=o._malloc(_);a.GetAttributeDataArrayForAllPoints(c,h,m,_,p);let y=new u(o.HEAPF32.buffer,p,g).slice();return o._free(p),{name:l,array:y,itemSize:f}}function r(o,a){switch(a){case Float32Array:return o.DT_FLOAT32;case Int8Array:return o.DT_INT8;case Int16Array:return o.DT_INT16;case Int32Array:return o.DT_INT32;case Uint8Array:return o.DT_UINT8;case Uint16Array:return o.DT_UINT16;case Uint32Array:return o.DT_UINT32}}}var mr=Math.pow(2,-24),go=Symbol("SKIP_GENERATION"),nc={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[go]:!1};function he(i,t,e){return e.min.x=t[i],e.min.y=t[i+1],e.min.z=t[i+2],e.max.x=t[i+3],e.max.y=t[i+4],e.max.z=t[i+5],e}function _o(i){let t=-1,e=-1/0;for(let n=0;n<3;n++){let s=i[n+3]-i[n];s>e&&(e=s,t=n)}return t}function Ah(i,t,e){for(let n=0;n<3;n++){let s=t[i+2*n],r=t[i+2*n+1],o=s-r,a=s+r;o<e[n]&&(e[n]=o),a>e[n+3]&&(e[n+3]=a)}}function ic(i){let t=i[3]-i[0],e=i[4]-i[1],n=i[5]-i[2];return 2*(t*e+e*n+n*t)}function $t(i,t){return t[i+15]===65535}function re(i,t){return t[i+6]}function ue(i,t){return t[i+14]}function te(i){return i+8}function ee(i,t){let e=t[i+6];return i+e*8}function gr(i,t){return t[i+7]}function sc(i,t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0,h=1/0,f=1/0,d=1/0,g=-1/0,_=-1/0,m=-1/0,p=i.offset||0;for(let y=(t-p)*6,v=(t+e-p)*6;y<v;y+=6){let x=i[y+0],T=i[y+1],w=x-T,E=x+T;w<r&&(r=w),E>c&&(c=E),x<h&&(h=x),x>g&&(g=x);let P=i[y+2],S=i[y+3],M=P-S,R=P+S;M<o&&(o=M),R>l&&(l=R),P<f&&(f=P),P>_&&(_=P);let L=i[y+4],D=i[y+5],N=L-D,G=L+D;N<a&&(a=N),G>u&&(u=G),L<d&&(d=L),L>m&&(m=L)}n[0]=r,n[1]=o,n[2]=a,n[3]=c,n[4]=l,n[5]=u,s[0]=h,s[1]=f,s[2]=d,s[3]=g,s[4]=_,s[5]=m}var jn=8,wh=8,Eh=new Int32Array(jn),Jn=new Float32Array(jn*6),_r=new Float32Array(jn*6),Hn=new Float32Array(6),rc=new Float32Array(6),qi=new Int32Array(wh),Sp=new Float32Array(wh*6);function VM(i,t,e,n){for(let s=0;s<3;s++){let r=t[i+2*s],o=t[i+2*s+1],a=r-o,c=r+o;a<e[n+s]&&(e[n+s]=a),c>e[n+s+3]&&(e[n+s+3]=c)}}function bp(i,t){let e=i[t+3]-i[t],n=i[t+4]-i[t+1],s=i[t+5]-i[t+2];return 2*(e*n+n*s+s*e)}function Tp(i,t,e,n,s,r){let o=-1,a=0;if(r===0)o=_o(t),o!==-1&&(a=(t[o]+t[o+3])/2);else if(r===1)o=_o(i),o!==-1&&(a=HM(e,n,s,o));else if(r===2){let c=ic(i),l=1.25*s,u=e.offset||0,h=(n-u)*6,f=(n+s-u)*6;for(let d=0;d<3;d++){let g=t[d],p=(t[d+3]-g)/jn;if(s<wh){for(let y=0;y<s;y++){let v=h+y*6,x=e[v+2*d],T=y;for(;T>0&&e[qi[T-1]+2*d]>x;)qi[T]=qi[T-1],T--;qi[T]=v}for(let y=0;y<3;y++)Hn[y]=1/0,Hn[y+3]=-1/0,rc[y]=1/0,rc[y+3]=-1/0;for(let y=s-1;y>=0;y--)Ah(qi[y],e,rc),Sp.set(rc,y*6);for(let y=0;y<s-1;y++){Ah(qi[y],e,Hn);let v=e[qi[y+1]+2*d];if(e[qi[y]+2*d]===v)continue;let x=y+1,T=s-x,w=ic(Hn)/c,E=bp(Sp,x*6)/c,P=1+1.25*(w*x+E*T);P<l&&(o=d,l=P,a=v)}}else{for(let x=0;x<jn;x++){Eh[x]=0;for(let T=0;T<3;T++)Jn[x*6+T]=1/0,Jn[x*6+T+3]=-1/0}for(let x=h;x<f;x+=6){let E=~~((e[x+2*d]-g)/p);E>=jn&&(E=jn-1),Eh[E]++,VM(x,e,Jn,E*6)}let y=(jn-1)*6;for(let x=0;x<6;x++)_r[y+x]=Jn[y+x];for(let x=jn-2;x>=0;x--){let T=x*6,w=T+6;for(let E=0;E<3;E++)_r[T+E]=Math.min(Jn[T+E],_r[w+E]),_r[T+E+3]=Math.max(Jn[T+E+3],_r[w+E+3])}let v=0;for(let x=0;x<jn-1;x++){let T=x*6,w=Eh[x];if(w!==0)for(let R=0;R<3;R++)v===0?(Hn[R]=Jn[T+R],Hn[R+3]=Jn[T+R+3]):(Hn[R]=Math.min(Hn[R],Jn[T+R]),Hn[R+3]=Math.max(Hn[R+3],Jn[T+R+3]));v+=w;let E=0,P=0;v!==0&&(E=ic(Hn)/c);let S=s-v;S!==0&&(P=bp(_r,T+6)/c);let M=1+1.25*(E*v+P*S);M<l&&(o=d,l=M,a=g+p+x*p)}}}}else console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:o,pos:a}}function HM(i,t,e,n){let s=0,r=i.offset;for(let o=t,a=t+e;o<a;o++)s+=i[(o-r)*6+n*2];return s/e}function Ap(i,t,e,n,s,r){let o=n,a=n+s-1,c=r.pos,l=r.axis*2,u=e.offset||0;for(;;){for(;o<=a&&e[(o-u)*6+l]<c;)o++;for(;o<=a&&e[(a-u)*6+l]>=c;)a--;if(o<a){for(let h=0;h<t;h++){let f=i[o*t+h];i[o*t+h]=i[a*t+h],i[a*t+h]=f}for(let h=0;h<6;h++){let f=o-u,d=a-u,g=e[f*6+h];e[f*6+h]=e[d*6+h],e[d*6+h]=g}o++,a--}else return o}}var GM=Math.pow(2,32),xr=new Float32Array(6),oc=new Float32Array(6);function WM(i,t,e,n,s,r){let{maxDepth:o,verbose:a,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:h,useSharedArrayBuffer:f=!1}=s,d=i.primitiveBuffer,g=i.primitiveBufferStride,_=f?SharedArrayBuffer:ArrayBuffer,m=new _(32*Math.max(1,2*Math.ceil(n)-1)),p=new Float32Array(m),y=new Uint32Array(m),v=new Uint16Array(m),x=0,T=!1;return sc(t,e,n,xr,oc),P(e,n,0),m.slice(0,x*32);function w(S){h&&h((S-r.offset)/r.count)}function E(S,M,R){let L=S*2;y[S+6]=M,v[L+14]=R,v[L+15]=65535,w(M+R)}function P(S,M,R){let L=x++,D=L*8;p.set(xr,D),!T&&R>=o&&(T=!0,a&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let N=M>l;if(M<=c&&!N||R>=o){E(D,S,M);return}let G=Tp(xr,oc,t,S,M,u),k=G.axis===-1?-1:Ap(d,g,t,S,M,G);if(G.axis===-1||k===S||k===S+M){if(!N){E(D,S,M);return}G.axis=Math.max(0,_o(xr)),k=S+Math.max(1,Math.floor(M/2))}y[D+7]=G.axis;let j=k-S;sc(t,S,j,xr,oc),P(S,j,R+1);let W=x-L;if(W>GM)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");y[D+6]=W;let nt=M-j;sc(t,k,nt,xr,oc),P(k,nt,R+1)}}function Ep(i,t){let e=i.getRootRanges(t.range),n=e[0],s=e[e.length-1],r={offset:n.offset,count:s.offset+s.count-n.offset},o=new Float32Array(6*r.count);o.offset=r.offset,i.computePrimitiveBounds(r.offset,r.count,o),i._roots=e.map(a=>WM(i,o,a.offset,a.count,t,r))}var Yi=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var Rh=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},Wt=new Rh;var Zi,vr,yr=[],ac=new Yi(()=>new Vt);function wp(i,t,e,n,s,r){Zi=ac.getPrimitive(),vr=ac.getPrimitive(),yr.push(Zi,vr),Wt.setBuffer(i._roots[t]);let o=Ch(0,i.geometry,e,n,s,r);Wt.clearBuffer(),ac.releasePrimitive(Zi),ac.releasePrimitive(vr),yr.pop(),yr.pop();let a=yr.length;return a>0&&(vr=yr[a-1],Zi=yr[a-2]),o}function Ch(i,t,e,n,s=null,r=0,o=0){let{float32Array:a,uint16Array:c,uint32Array:l}=Wt,u=i*2;if($t(u,c)){let f=re(i,l),d=ue(u,c);return he(i,a,Zi),n(f,d,!1,o,r+i/8,Zi)}else{let M=function(L){let{uint16Array:D,uint32Array:N}=Wt,G=L*2;for(;!$t(G,D);)L=te(L),G=L*2;return re(L,N)},R=function(L){let{uint16Array:D,uint32Array:N}=Wt,G=L*2;for(;!$t(G,D);)L=ee(L,N),G=L*2;return re(L,N)+ue(G,D)},f=te(i),d=ee(i,l),g=f,_=d,m,p,y,v;if(s&&(y=Zi,v=vr,he(g,a,y),he(_,a,v),m=s(y),p=s(v),p<m)){g=d,_=f;let L=m;m=p,p=L,y=v}y||(y=Zi,he(g,a,y));let x=$t(g*2,c),T=e(y,x,m,o+1,r+g/8),w;if(T===2){let L=M(g),N=R(g)-L;w=n(L,N,!0,o+1,r+g/8,y)}else w=T&&Ch(g,t,e,n,s,r,o+1);if(w)return!0;v=vr,he(_,a,v);let E=$t(_*2,c),P=e(v,E,p,o+1,r+_/8),S;if(P===2){let L=M(_),N=R(_)-L;S=n(L,N,!0,o+1,r+_/8,v)}else S=P&&Ch(_,t,e,n,s,r,o+1);return!!S}}var xo=new Wt.constructor,cc=new Wt.constructor,Ki=new Yi(()=>new Vt),Mr=new Vt,Sr=new Vt,Ih=new Vt,Lh=new Vt,Dh=!1;function Rp(i,t,e,n){if(Dh)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Dh=!0;let s=i._roots,r=t._roots,o,a=0,c=0,l=new yt().copy(e).invert();for(let u=0,h=s.length;u<h;u++){xo.setBuffer(s[u]),c=0;let f=Ki.getPrimitive();he(0,xo.float32Array,f),f.applyMatrix4(l);for(let d=0,g=r.length;d<g&&(cc.setBuffer(r[d]),o=Gn(0,0,e,l,n,a,c,0,0,f),cc.clearBuffer(),c+=r[d].byteLength/32,!o);d++);if(Ki.releasePrimitive(f),xo.clearBuffer(),a+=s[u].byteLength/32,o)break}return Dh=!1,o}function Gn(i,t,e,n,s,r=0,o=0,a=0,c=0,l=null,u=!1){let h,f;u?(h=cc,f=xo):(h=xo,f=cc);let d=h.float32Array,g=h.uint32Array,_=h.uint16Array,m=f.float32Array,p=f.uint32Array,y=f.uint16Array,v=i*2,x=t*2,T=$t(v,_),w=$t(x,y),E=!1;if(w&&T)u?E=s(re(t,p),ue(t*2,y),re(i,g),ue(i*2,_),c,o+t/8,a,r+i/8):E=s(re(i,g),ue(i*2,_),re(t,p),ue(t*2,y),a,r+i/8,c,o+t/8);else if(w){let P=Ki.getPrimitive();he(t,m,P),P.applyMatrix4(e);let S=te(i),M=ee(i,g);he(S,d,Mr),he(M,d,Sr);let R=P.intersectsBox(Mr),L=P.intersectsBox(Sr);E=R&&Gn(t,S,n,e,s,o,r,c,a+1,P,!u)||L&&Gn(t,M,n,e,s,o,r,c,a+1,P,!u),Ki.releasePrimitive(P)}else{let P=te(t),S=ee(t,p);he(P,m,Ih),he(S,m,Lh);let M=l.intersectsBox(Ih),R=l.intersectsBox(Lh);if(M&&R)E=Gn(i,P,e,n,s,r,o,a,c+1,l,u)||Gn(i,S,e,n,s,r,o,a,c+1,l,u);else if(M)if(T)E=Gn(i,P,e,n,s,r,o,a,c+1,l,u);else{let L=Ki.getPrimitive();L.copy(Ih).applyMatrix4(e);let D=te(i),N=ee(i,g);he(D,d,Mr),he(N,d,Sr);let G=L.intersectsBox(Mr),k=L.intersectsBox(Sr);E=G&&Gn(P,D,n,e,s,o,r,c,a+1,L,!u)||k&&Gn(P,N,n,e,s,o,r,c,a+1,L,!u),Ki.releasePrimitive(L)}else if(R)if(T)E=Gn(i,S,e,n,s,r,o,a,c+1,l,u);else{let L=Ki.getPrimitive();L.copy(Lh).applyMatrix4(e);let D=te(i),N=ee(i,g);he(D,d,Mr),he(N,d,Sr);let G=L.intersectsBox(Mr),k=L.intersectsBox(Sr);E=G&&Gn(S,D,n,e,s,o,r,c,a+1,L,!u)||k&&Gn(S,N,n,e,s,o,r,c,a+1,L,!u),Ki.releasePrimitive(L)}}return E}var lc=new class{constructor(){let i=null,t=null,e=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,o)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=o,this.buffer=i=r._roots[o],this.uint16Array=e=new Uint16Array(i),this.uint32Array=t=new Uint32Array(i)},this.reset=()=>{this.root=null,this.buffer=i=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=r=>{let o=r*2;for(;!$t(o,e);)r=te(r),o=r*2;return re(r,t)},this.getRangeEnd=r=>{let o=r*2;for(;!$t(o,e);)r=ee(r,t),o=r*2;return re(r,t)+ue(o,e)};let s=(r,o,a)=>{let c=o*2,l=$t(c,e);if(!r(a,l,o)&&!l){let h=te(o),f=ee(o,t);s(r,h,a+1),s(r,f,a+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{s(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((o,a,c)=>{if(a){let l=c*2,u=t[c+6],h=e[l+14];return r(o,a,new Float32Array(i,c*4,6),u,h)}else{let l=gr(c,t);return r(o,a,new Float32Array(i,c*4,6),l)}})}}};var Cp=new Vt,br=new Float32Array(6),uc=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...nc,...t},"maxLeafSize"in t&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafSize}),Ep(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0;for(let h=t,f=t+e;h<f;h++){this.writePrimitiveBounds(h,br,0);let[d,g,_,m,p,y]=br;d<r&&(r=d),m>c&&(c=m),g<o&&(o=g),p>l&&(l=p),_<a&&(a=_),y>u&&(u=y)}return n[s+0]=r,n[s+1]=o,n[s+2]=a,n[s+3]=c,n[s+4]=l,n[s+5]=u,n}computePrimitiveBounds(t,e,n){let s=n.offset||0;for(let r=t,o=t+e;r<o;r++){this.writePrimitiveBounds(r,br,0);let[a,c,l,u,h,f]=br,d=(a+u)/2,g=(c+h)/2,_=(l+f)/2,m=(u-a)/2,p=(h-c)/2,y=(f-l)/2,v=(r-s)*6;n[v+0]=d,n[v+1]=m+(Math.abs(d)+m)*mr,n[v+2]=g,n[v+3]=p+(Math.abs(g)+p)*mr,n[v+4]=_,n[v+5]=y+(Math.abs(_)+y)*mr}return n}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e)for(let n=0,s=e.length;n<s;n++)e[n]+=t;else{let n=this._roots;for(let s=0;s<n.length;s++){let r=n[s],o=new Uint32Array(r),a=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let u=8*l,h=2*u;$t(h,a)&&(o[u+6]+=t)}}}}traverse(t,e=0){lc.setBVH(this,e),lc.traverse(t),lc.reset()}refit(){let t=this._roots;for(let e=0,n=t.length;e<n;e++){let s=t[e],r=new Uint32Array(s),o=new Uint16Array(s),a=new Float32Array(s),c=s.byteLength/32;for(let l=c-1;l>=0;l--){let u=l*8,h=u*2;if($t(h,o)){let d=re(u,r),g=ue(h,o);this.writePrimitiveRangeBounds(d,g,br,0),a.set(br,u)}else{let d=te(u),g=ee(u,r);for(let _=0;_<3;_++){let m=a[d+_],p=a[d+_+3],y=a[g+_],v=a[g+_+3];a[u+_]=m<y?m:y,a[u+_+3]=p>v?p:v}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{he(0,new Float32Array(n),Cp),t.union(Cp)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:n,intersectsRange:s,intersectsPrimitive:r,scratchPrimitive:o,iterate:a}=t;if(s&&r){let h=s;s=(f,d,g,_,m)=>h(f,d,g,_,m)?!0:a(f,d,this,r,g,_,o)}else s||(r?s=(h,f,d,g)=>a(h,f,this,r,d,g,o):s=(h,f,d)=>d);let c=!1,l=0,u=this._roots;for(let h=0,f=u.length;h<f;h++){let d=u[h];if(c=wp(this,h,n,s,e,l),c)break;l+=d.byteLength/32}return c}bvhcast(t,e,n){let{intersectsRanges:s}=n;return Rp(this,t,e,s)}};function Pp(){return typeof SharedArrayBuffer<"u"}function Nh(i){return i.index?i.index.count:i.attributes.position.count}function $i(i){return Nh(i)/3}function qM(i,t=ArrayBuffer){return i>65535?new Uint32Array(new t(4*i)):new Uint16Array(new t(2*i))}function Ip(i,t){if(!i.index){let e=i.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=qM(e,n);i.setIndex(new Xt(s,1));for(let r=0;r<e;r++)s[r]=r}}function YM(i,t,e){let n=Nh(i)/e,s=t||i.drawRange,r=s.start/e,o=(s.start+s.count)/e,a=Math.max(0,r),c=Math.min(n,o)-a;return{offset:Math.floor(a),count:Math.floor(c)}}function ZM(i,t){return i.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function Uh(i,t,e){let n=YM(i,t,e),s=ZM(i,e);if(!s.length)return[n];let r=[],o=n.offset,a=n.offset+n.count,c=Nh(i)/e,l=[];for(let f of s){let{offset:d,count:g}=f,_=d,m=isFinite(g)?g:c-d,p=d+m;_<a&&p>o&&(l.push({pos:Math.max(o,_),isStart:!0}),l.push({pos:Math.min(a,p),isStart:!1}))}l.sort((f,d)=>f.pos!==d.pos?f.pos-d.pos:f.type==="end"?-1:1);let u=0,h=null;for(let f of l){let d=f.pos;u!==0&&d!==h&&r.push({offset:h,count:d-h}),u+=f.isStart?1:-1,h=d}return r}function KM(i,t){let e=i[i.length-1],n=e.offset+e.count>2**16,s=i.reduce((l,u)=>l+u.count,0),r=n?4:2,o=t?new SharedArrayBuffer(s*r):new ArrayBuffer(s*r),a=n?new Uint32Array(o):new Uint16Array(o),c=0;for(let l=0;l<i.length;l++){let{offset:u,count:h}=i[l];for(let f=0;f<h;f++)a[c+f]=u+f;c+=h}return a}var hc=class extends uc{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!Pp())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...nc,...e},e[go]||this.init(e)}init(t){let{geometry:e,primitiveStride:n}=this;if(t.indirect){let s=Uh(e,t.range,n),r=KM(s,t.useSharedArrayBuffer);this._indirectBuffer=r}else Ip(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new Vt))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Uh(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var Sn=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,s=-1/0;for(let r=0,o=t.length;r<o;r++){let c=t[r][e];n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}setFromPoints(t,e){let n=1/0,s=-1/0;for(let r=0,o=e.length;r<o;r++){let a=e[r],c=t.dot(a);n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}isSeparated(t){return this.min>t.max||t.min>this.max}};Sn.prototype.setFromBox=(function(){let i=new C;return function(e,n){let s=n.min,r=n.max,o=1/0,a=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let u=0;u<=1;u++){i.x=s.x*c+r.x*(1-c),i.y=s.y*l+r.y*(1-l),i.z=s.z*u+r.z*(1-u);let h=e.dot(i);o=Math.min(h,o),a=Math.max(h,a)}this.min=o,this.max=a}})();var $M=(function(){let i=new C,t=new C,e=new C;return function(s,r,o){let a=s.start,c=i,l=r.start,u=t;e.subVectors(a,l),i.subVectors(s.end,s.start),t.subVectors(r.end,r.start);let h=e.dot(u),f=u.dot(c),d=u.dot(u),g=e.dot(c),m=c.dot(c)*d-f*f,p,y;m!==0?p=(h*f-g*d)/m:p=0,y=(h+p*f)/d,o.x=p,o.y=y}})(),yo=(function(){let i=new pt,t=new C,e=new C;return function(s,r,o,a){$M(s,r,i);let c=i.x,l=i.y;if(c>=0&&c<=1&&l>=0&&l<=1){s.at(c,o),r.at(l,a);return}else if(c>=0&&c<=1){l<0?r.at(0,a):r.at(1,a),s.closestPointToPoint(a,!0,o);return}else if(l>=0&&l<=1){c<0?s.at(0,o):s.at(1,o),r.closestPointToPoint(o,!0,a);return}else{let u;c<0?u=s.start:u=s.end;let h;l<0?h=r.start:h=r.end;let f=t,d=e;if(s.closestPointToPoint(h,!0,t),r.closestPointToPoint(u,!0,e),f.distanceToSquared(h)<=d.distanceToSquared(u)){o.copy(f),a.copy(h);return}else{o.copy(u),a.copy(d);return}}}})(),Lp=(function(){let i=new C,t=new C,e=new Ee,n=new hn;return function(r,o){let{radius:a,center:c}=r,{a:l,b:u,c:h}=o;if(n.start=l,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a||(n.start=l,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a)||(n.start=u,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a))return!0;let _=o.getPlane(e);if(Math.abs(_.distanceToPoint(c))<=a){let p=_.projectPoint(c,t);if(o.containsPoint(p))return!0}return!1}})();var JM=["x","y","z"],Si=1e-15,Dp=Si*Si;function Pn(i){return Math.abs(i)<Si}var Ge=class extends tn{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new C),this.satBounds=new Array(4).fill().map(()=>new Sn),this.points=[this.a,this.b,this.c],this.plane=new Ee,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new hn,this.needsUpdate=!0}intersectsSphere(t){return Lp(t,this)}update(){let t=this.a,e=this.b,n=this.c,s=this.points,r=this.satAxes,o=this.satBounds,a=r[0],c=o[0];this.getNormal(a),c.setFromPoints(a,s);let l=r[1],u=o[1];l.subVectors(t,e),u.setFromPoints(l,s);let h=r[2],f=o[2];h.subVectors(e,n),f.setFromPoints(h,s);let d=r[3],g=o[3];d.subVectors(n,t),g.setFromPoints(d,s);let _=l.length(),m=h.length(),p=d.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,_<Si?m<Si||p<Si?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(n)):m<Si?p<Si?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):p<Si&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(a,t),this.needsUpdate=!1}};Ge.prototype.closestPointToSegment=(function(){let i=new C,t=new C,e=new hn;return function(s,r=null,o=null){this.needsUpdate&&this.update();let{start:a,end:c}=s,l=this.points,u,h=1/0,f=this.plane.distanceToPoint(a),d=this.plane.distanceToPoint(c);if(f*d<0&&this.plane.intersectLine(s,i)!==null&&this.containsPoint(i))return r&&r.copy(i),o&&o.copy(i),0;for(let g=0;g<3;g++){let _=(g+1)%3;e.start.copy(l[g]),e.end.copy(l[_]),yo(e,s,i,t),u=i.distanceToSquared(t),u<h&&(h=u,r&&r.copy(i),o&&o.copy(t))}return this.closestPointToPoint(a,i),u=a.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),o&&o.copy(a)),this.closestPointToPoint(c,i),u=c.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),o&&o.copy(c)),Math.sqrt(h)}})();Ge.prototype.intersectsTriangle=(function(){let i=new Ge,t=new Sn,e=new Sn,n=new C,s=new C,r=new C,o=new C,a=new hn,c=new hn,l=new C,u=new pt,h=new pt;function f(v,x,T,w){let E=n;!v.isDegenerateIntoPoint&&!v.isDegenerateIntoSegment?E.copy(v.plane.normal):E.copy(x.plane.normal);let P=v.satBounds,S=v.satAxes;for(let L=1;L<4;L++){let D=P[L],N=S[L];if(t.setFromPoints(N,x.points),D.isSeparated(t)||(o.copy(E).cross(N),t.setFromPoints(o,v.points),e.setFromPoints(o,x.points),t.isSeparated(e)))return!1}let M=x.satBounds,R=x.satAxes;for(let L=1;L<4;L++){let D=M[L],N=R[L];if(t.setFromPoints(N,v.points),D.isSeparated(t)||(o.crossVectors(E,N),t.setFromPoints(o,v.points),e.setFromPoints(o,x.points),t.isSeparated(e)))return!1}return T&&(w||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),T.start.set(0,0,0),T.end.set(0,0,0)),!0}function d(v,x,T,w,E,P,S,M,R,L,D){let N=S/(S-M);L.x=w+(E-w)*N,D.start.subVectors(x,v).multiplyScalar(N).add(v),N=S/(S-R),L.y=w+(P-w)*N,D.end.subVectors(T,v).multiplyScalar(N).add(v)}function g(v,x,T,w,E,P,S,M,R,L,D){if(E>0)d(v.c,v.a,v.b,w,x,T,R,S,M,L,D);else if(P>0)d(v.b,v.a,v.c,T,x,w,M,S,R,L,D);else if(M*R>0||S!=0)d(v.a,v.b,v.c,x,T,w,S,M,R,L,D);else if(M!=0)d(v.b,v.a,v.c,T,x,w,M,S,R,L,D);else if(R!=0)d(v.c,v.a,v.b,w,x,T,R,S,M,L,D);else return!0;return!1}function _(v,x,T,w){let E=x.degenerateSegment,P=v.plane.distanceToPoint(E.start),S=v.plane.distanceToPoint(E.end);return Pn(P)?Pn(S)?f(v,x,T,w):(T&&(T.start.copy(E.start),T.end.copy(E.start)),v.containsPoint(E.start)):Pn(S)?(T&&(T.start.copy(E.end),T.end.copy(E.end)),v.containsPoint(E.end)):v.plane.intersectLine(E,n)!=null?(T&&(T.start.copy(n),T.end.copy(n)),v.containsPoint(n)):!1}function m(v,x,T){let w=x.a;return Pn(v.plane.distanceToPoint(w))&&v.containsPoint(w)?(T&&(T.start.copy(w),T.end.copy(w)),!0):!1}function p(v,x,T){let w=v.degenerateSegment,E=x.a;return w.closestPointToPoint(E,!0,n),E.distanceToSquared(n)<Dp?(T&&(T.start.copy(E),T.end.copy(E)),!0):!1}function y(v,x,T,w){if(v.isDegenerateIntoSegment)if(x.isDegenerateIntoSegment){let E=v.degenerateSegment,P=x.degenerateSegment,S=s,M=r;E.delta(S),P.delta(M);let R=n.subVectors(P.start,E.start),L=S.x*M.y-S.y*M.x;if(Pn(L))return!1;let D=(R.x*M.y-R.y*M.x)/L,N=-(S.x*R.y-S.y*R.x)/L;if(D<0||D>1||N<0||N>1)return!1;let G=E.start.z+S.z*D,k=P.start.z+M.z*N;return Pn(G-k)?(T&&(T.start.copy(E.start).addScaledVector(S,D),T.end.copy(E.start).addScaledVector(S,D)),!0):!1}else return x.isDegenerateIntoPoint?p(v,x,T):_(x,v,T,w);else{if(v.isDegenerateIntoPoint)return x.isDegenerateIntoPoint?x.a.distanceToSquared(v.a)<Dp?(T&&(T.start.copy(v.a),T.end.copy(v.a)),!0):!1:x.isDegenerateIntoSegment?p(x,v,T):m(x,v,T);if(x.isDegenerateIntoPoint)return m(v,x,T);if(x.isDegenerateIntoSegment)return _(v,x,T,w)}}return function(x,T=null,w=!1){this.needsUpdate&&this.update(),x.isExtendedTriangle?x.needsUpdate&&x.update():(i.copy(x),i.update(),x=i);let E=y(this,x,T,w);if(E!==void 0)return E;let P=this.plane,S=x.plane,M=S.distanceToPoint(this.a),R=S.distanceToPoint(this.b),L=S.distanceToPoint(this.c);Pn(M)&&(M=0),Pn(R)&&(R=0),Pn(L)&&(L=0);let D=M*R,N=M*L;if(D>0&&N>0)return!1;let G=P.distanceToPoint(x.a),k=P.distanceToPoint(x.b),j=P.distanceToPoint(x.c);Pn(G)&&(G=0),Pn(k)&&(k=0),Pn(j)&&(j=0);let W=G*k,nt=G*j;if(W>0&&nt>0)return!1;s.copy(P.normal),r.copy(S.normal);let ut=s.cross(r),vt=0,Nt=Math.abs(ut.x),ne=Math.abs(ut.y);ne>Nt&&(Nt=ne,vt=1),Math.abs(ut.z)>Nt&&(vt=2);let Q=JM[vt],mt=this.a[Q],st=this.b[Q],Et=this.c[Q],It=x.a[Q],zt=x.b[Q],xe=x.c[Q];if(g(this,mt,st,Et,D,N,M,R,L,u,a))return f(this,x,T,w);if(g(x,It,zt,xe,W,nt,G,k,j,h,c))return f(this,x,T,w);if(u.y<u.x){let Ht=u.y;u.y=u.x,u.x=Ht,l.copy(a.start),a.start.copy(a.end),a.end.copy(l)}if(h.y<h.x){let Ht=h.y;h.y=h.x,h.x=Ht,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<h.x||h.y<u.x?!1:(T&&(h.x>u.x?T.start.copy(c.start):T.start.copy(a.start),h.y<u.y?T.end.copy(c.end):T.end.copy(a.end)),!0)}})();Ge.prototype.distanceToPoint=(function(){let i=new C;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();Ge.prototype.distanceToTriangle=(function(){let i=new C,t=new C,e=["a","b","c"],n=new hn,s=new hn;return function(o,a=null,c=null){let l=a||c?n:null;if(this.intersectsTriangle(o,l,!0))return(a||c)&&(a&&l.getCenter(a),c&&l.getCenter(c)),0;let u=1/0;for(let h=0;h<3;h++){let f,d=e[h],g=o[d];this.closestPointToPoint(g,i),f=g.distanceToSquared(i),f<u&&(u=f,a&&a.copy(i),c&&c.copy(g));let _=this[d];o.closestPointToPoint(_,i),f=_.distanceToSquared(i),f<u&&(u=f,a&&a.copy(_),c&&c.copy(i))}for(let h=0;h<3;h++){let f=e[h],d=e[(h+1)%3];n.set(this[f],this[d]);for(let g=0;g<3;g++){let _=e[g],m=e[(g+1)%3];s.set(o[_],o[m]),yo(n,s,i,t);let p=i.distanceToSquared(t);p<u&&(u=p,a&&a.copy(i),c&&c.copy(t))}}return Math.sqrt(u)}})();var we=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new C,this.max=new C,this.matrix=new yt,this.invMatrix=new yt,this.points=new Array(8).fill().map(()=>new C),this.satAxes=new Array(3).fill().map(()=>new C),this.satBounds=new Array(3).fill().map(()=>new Sn),this.alignedSatBounds=new Array(3).fill().map(()=>new Sn),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};we.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,n=this.max,s=this.points;for(let l=0;l<=1;l++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){let f=1*l|2*u|4*h,d=s[f];d.x=l?n.x:e.x,d.y=u?n.y:e.y,d.z=h?n.z:e.z,d.applyMatrix4(t)}let r=this.satBounds,o=this.satAxes,a=s[0];for(let l=0;l<3;l++){let u=o[l],h=r[l],f=1<<l,d=s[f];u.subVectors(a,d),h.setFromPoints(u,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();we.prototype.intersectsBox=(function(){let i=new Sn;return function(e){this.needsUpdate&&this.update();let n=e.min,s=e.max,r=this.satBounds,o=this.satAxes,a=this.alignedSatBounds;if(i.min=n.x,i.max=s.x,a[0].isSeparated(i)||(i.min=n.y,i.max=s.y,a[1].isSeparated(i))||(i.min=n.z,i.max=s.z,a[2].isSeparated(i)))return!1;for(let c=0;c<3;c++){let l=o[c],u=r[c];if(i.setFromBox(l,e),u.isSeparated(i))return!1}return!0}})();we.prototype.intersectsTriangle=(function(){let i=new Ge,t=new Array(3),e=new Sn,n=new Sn,s=new C;return function(o){this.needsUpdate&&this.update(),o.isExtendedTriangle?o.needsUpdate&&o.update():(i.copy(o),i.update(),o=i);let a=this.satBounds,c=this.satAxes;t[0]=o.a,t[1]=o.b,t[2]=o.c;for(let f=0;f<3;f++){let d=a[f],g=c[f];if(e.setFromPoints(g,t),d.isSeparated(e))return!1}let l=o.satBounds,u=o.satAxes,h=this.points;for(let f=0;f<3;f++){let d=l[f],g=u[f];if(e.setFromPoints(g,h),d.isSeparated(e))return!1}for(let f=0;f<3;f++){let d=c[f];for(let g=0;g<4;g++){let _=u[g];if(s.crossVectors(d,_),e.setFromPoints(s,t),n.setFromPoints(s,h),e.isSeparated(n))return!1}}return!0}})();we.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();we.prototype.distanceToPoint=(function(){let i=new C;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();we.prototype.distanceToBox=(function(){let i=["x","y","z"],t=new Array(12).fill().map(()=>new hn),e=new Array(12).fill().map(()=>new hn),n=new C,s=new C;return function(o,a=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(o))return(c||l)&&(o.getCenter(s),this.closestPointToPoint(s,n),o.closestPointToPoint(n,s),c&&c.copy(n),l&&l.copy(s)),0;let u=a*a,h=o.min,f=o.max,d=this.points,g=1/0;for(let m=0;m<8;m++){let p=d[m];s.copy(p).clamp(h,f);let y=p.distanceToSquared(s);if(y<g&&(g=y,c&&c.copy(p),l&&l.copy(s),y<u))return Math.sqrt(y)}let _=0;for(let m=0;m<3;m++)for(let p=0;p<=1;p++)for(let y=0;y<=1;y++){let v=(m+1)%3,x=(m+2)%3,T=p<<v|y<<x,w=1<<m|p<<v|y<<x,E=d[T],P=d[w];t[_].set(E,P);let M=i[m],R=i[v],L=i[x],D=e[_],N=D.start,G=D.end;N[M]=h[M],N[R]=p?h[R]:f[R],N[L]=y?h[L]:f[L],G[M]=f[M],G[R]=p?h[R]:f[R],G[L]=y?h[L]:f[L],_++}for(let m=0;m<=1;m++)for(let p=0;p<=1;p++)for(let y=0;y<=1;y++){s.x=m?f.x:h.x,s.y=p?f.y:h.y,s.z=y?f.z:h.z,this.closestPointToPoint(s,n);let v=s.distanceToSquared(n);if(v<g&&(g=v,c&&c.copy(n),l&&l.copy(s),v<u))return Math.sqrt(v)}for(let m=0;m<12;m++){let p=t[m];for(let y=0;y<12;y++){let v=e[y];yo(p,v,n,s);let x=n.distanceToSquared(s);if(x<g&&(g=x,c&&c.copy(n),l&&l.copy(s),x<u))return Math.sqrt(x)}}return Math.sqrt(g)}})();var Oh=class extends Yi{constructor(){super(()=>new Ge)}},nn=new Oh;var vo=new C,Fh=new C;function Np(i,t,e={},n=0,s=1/0){let r=n*n,o=s*s,a=1/0,c=null;if(i.shapecast({boundsTraverseOrder:u=>(vo.copy(t).clamp(u.min,u.max),vo.distanceToSquared(t)),intersectsBounds:(u,h,f)=>f<a&&f<o,intersectsTriangle:(u,h)=>{u.closestPointToPoint(t,vo);let f=t.distanceToSquared(vo);return f<a&&(Fh.copy(vo),a=f,c=h),f<r}}),a===1/0)return null;let l=Math.sqrt(a);return e.point?e.point.copy(Fh):e.point=Fh.clone(),e.distance=l,e.faceIndex=c,e}var fc=parseInt("170")>=169,jM=parseInt("170")<=161,Ms=new C,Ss=new C,bs=new C,dc=new pt,pc=new pt,mc=new pt,Up=new C,Op=new C,Fp=new C,Mo=new C;function QM(i,t,e,n,s,r,o,a){let c;if(r===Ke?c=i.intersectTriangle(n,e,t,!0,s):c=i.intersectTriangle(t,e,n,r!==Ve,s),c===null)return null;let l=i.origin.distanceTo(s);return l<o||l>a?null:{distance:l,point:s.clone()}}function Bp(i,t,e,n,s,r,o,a,c,l,u){Ms.fromBufferAttribute(t,r),Ss.fromBufferAttribute(t,o),bs.fromBufferAttribute(t,a);let h=QM(i,Ms,Ss,bs,Mo,c,l,u);if(h){if(n){dc.fromBufferAttribute(n,r),pc.fromBufferAttribute(n,o),mc.fromBufferAttribute(n,a),h.uv=new pt;let d=tn.getInterpolation(Mo,Ms,Ss,bs,dc,pc,mc,h.uv);fc||(h.uv=d)}if(s){dc.fromBufferAttribute(s,r),pc.fromBufferAttribute(s,o),mc.fromBufferAttribute(s,a),h.uv1=new pt;let d=tn.getInterpolation(Mo,Ms,Ss,bs,dc,pc,mc,h.uv1);fc||(h.uv1=d),jM&&(h.uv2=h.uv1)}if(e){Up.fromBufferAttribute(e,r),Op.fromBufferAttribute(e,o),Fp.fromBufferAttribute(e,a),h.normal=new C;let d=tn.getInterpolation(Mo,Ms,Ss,bs,Up,Op,Fp,h.normal);h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1),fc||(h.normal=d)}let f={a:r,b:o,c:a,normal:new C,materialIndex:0};if(tn.getNormal(Ms,Ss,bs,f.normal),h.face=f,h.faceIndex=r,fc){let d=new C;tn.getBarycoord(Mo,Ms,Ss,bs,d),h.barycoord=d}}return h}function zp(i){return i&&i.isMaterial?i.side:i}function Tr(i,t,e,n,s,r,o){let a=n*3,c=a+0,l=a+1,u=a+2,{index:h,groups:f}=i;i.index&&(c=h.getX(c),l=h.getX(l),u=h.getX(u));let{position:d,normal:g,uv:_,uv1:m}=i.attributes;if(Array.isArray(t)){let p=n*3;for(let y=0,v=f.length;y<v;y++){let{start:x,count:T,materialIndex:w}=f[y];if(p>=x&&p<x+T){let E=zp(t[w]),P=Bp(e,d,g,_,m,c,l,u,E,r,o);if(P)if(P.faceIndex=n,P.face.materialIndex=w,s)s.push(P);else return P}}}else{let p=zp(t),y=Bp(e,d,g,_,m,c,l,u,p,r,o);if(y)if(y.faceIndex=n,y.face.materialIndex=0,s)s.push(y);else return y}return null}function fe(i,t,e,n){let s=i.a,r=i.b,o=i.c,a=t,c=t+1,l=t+2;e&&(a=e.getX(a),c=e.getX(c),l=e.getX(l)),s.x=n.getX(a),s.y=n.getY(a),s.z=n.getZ(a),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),o.x=n.getX(l),o.y=n.getY(l),o.z=n.getZ(l)}function kp(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++)Tr(c,t,e,u,r,o,a)}function Vp(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=Tr(a,t,e,h,null,r,o),d&&d.distance<l&&(u=d,l=d.distance)}return u}function Hp(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=i,h=t+i;u<h;u++){let f;if(f=u,fe(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function Gp(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,g=!1){let _=f*2;if($t(_,a)){let m=re(f,o),p=ue(_,a),y=1/0,v=1/0,x=1/0,T=-1/0,w=-1/0,E=-1/0;for(let P=3*m,S=3*(m+p);P<S;P++){let M=n[P],R=s.getX(M),L=s.getY(M),D=s.getZ(M);R<y&&(y=R),R>T&&(T=R),L<v&&(v=L),L>w&&(w=L),D<x&&(x=D),D>E&&(E=D)}return c[f+0]!==y||c[f+1]!==v||c[f+2]!==x||c[f+3]!==T||c[f+4]!==w||c[f+5]!==E?(c[f+0]=y,c[f+1]=v,c[f+2]=x,c[f+3]=T,c[f+4]=w,c[f+5]=E,!0):!1}else{let m=te(f),p=ee(f,o),y=g,v=!1,x=!1;if(t){if(!y){let M=m/8+d/32,R=p/8+d/32;v=t.has(M),x=t.has(R),y=!v&&!x}}else v=!0,x=!0;let T=y||v,w=y||x,E=!1;T&&(E=h(m,d,y));let P=!1;w&&(P=h(p,d,y));let S=E||P;if(S)for(let M=0;M<3;M++){let R=m+M,L=p+M,D=c[R],N=c[R+3],G=c[L],k=c[L+3];c[f+M]=D<G?D:G,c[f+M+3]=N>k?N:k}return S}}}function Je(i,t,e,n,s){let r,o,a,c,l,u,h=1/e.direction.x,f=1/e.direction.y,d=1/e.direction.z,g=e.origin.x,_=e.origin.y,m=e.origin.z,p=t[i],y=t[i+3],v=t[i+1],x=t[i+3+1],T=t[i+2],w=t[i+3+2];return h>=0?(r=(p-g)*h,o=(y-g)*h):(r=(y-g)*h,o=(p-g)*h),f>=0?(a=(v-_)*f,c=(x-_)*f):(a=(x-_)*f,c=(v-_)*f),r>c||a>o||((a>r||isNaN(r))&&(r=a),(c<o||isNaN(o))&&(o=c),d>=0?(l=(T-m)*d,u=(w-m)*d):(l=(w-m)*d,u=(T-m)*d),r>u||l>o)?!1:((l>r||r!==r)&&(r=l),(u<o||o!==o)&&(o=u),r<=s&&o>=n)}function Wp(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++){let f=l?l[u]:u;Tr(c,t,e,f,r,o,a)}}function Xp(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=Tr(a,t,e,c?c[h]:h,null,r,o),d&&d.distance<l&&(u=d,l=d.distance)}return u}function qp(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=i,h=t+i;u<h;u++){let f;if(f=e.resolveTriangleIndex(u),fe(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function Yp(i,t,e,n,s,r,o){Wt.setBuffer(i._roots[t]),Je(0,Wt.float32Array,n,r,o)&&Bh(0,i,e,n,s,r,o),Wt.clearBuffer()}function Bh(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=Wt,u=i*2;if($t(u,c)){let f=re(i,l),d=ue(u,c);kp(t,e,n,f,d,s,r,o)}else{let f=te(i);Je(f,a,n,r,o)&&Bh(f,t,e,n,s,r,o);let d=ee(i,l);Je(d,a,n,r,o)&&Bh(d,t,e,n,s,r,o)}}var tS=["x","y","z"];function Zp(i,t,e,n,s,r){Wt.setBuffer(i._roots[t]);let o=null;return Je(0,Wt.float32Array,n,s,r)&&(o=zh(0,i,e,n,s,r)),Wt.clearBuffer(),o}function zh(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=Wt,l=i*2;if($t(l,a)){let h=re(i,c),f=ue(l,a);return Vp(t,e,n,h,f,s,r)}else{let h=gr(i,c),f=tS[h],g=n.direction[f]>=0,_,m;g?(_=te(i),m=ee(i,c)):(_=ee(i,c),m=te(i));let y=Je(_,o,n,s,r)?zh(_,t,e,n,s,r):null;if(y){let T=y.point[f];if(g?T<=o[m+h]:T>=o[m+h+3])return y}let x=Je(m,o,n,s,r)?zh(m,t,e,n,s,r):null;return y&&x?y.distance<=x.distance?y:x:y||x||null}}var _c=new Vt,Ar=new Ge,Er=new Ge,So=new yt,Kp=new we,xc=new we;function $p(i,t,e,n){Wt.setBuffer(i._roots[t]);let s=kh(0,i,e,n);return Wt.clearBuffer(),s}function kh(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=Wt,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),Kp.set(e.boundingBox.min,e.boundingBox.max,n),s=Kp),$t(c,o)){let u=t.geometry,h=u.index,f=u.attributes.position,d=e.index,g=e.attributes.position,_=re(i,a),m=ue(c,o);if(So.copy(n).invert(),e.boundsTree)return he(i,r,xc),xc.matrix.copy(So),xc.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>xc.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let v=_*3,x=(m+_)*3;v<x;v+=3)if(fe(Er,v,h,f),Er.needsUpdate=!0,y.intersectsTriangle(Er))return!0;return!1}});{let p=$i(e);for(let y=_*3,v=(m+_)*3;y<v;y+=3){fe(Ar,y,h,f),Ar.a.applyMatrix4(So),Ar.b.applyMatrix4(So),Ar.c.applyMatrix4(So),Ar.needsUpdate=!0;for(let x=0,T=p*3;x<T;x+=3)if(fe(Er,x,d,g),Er.needsUpdate=!0,Ar.intersectsTriangle(Er))return!0}}}else{let u=te(i),h=ee(i,a);return he(u,r,_c),!!(s.intersectsBox(_c)&&kh(u,t,e,n,s)||(he(h,r,_c),s.intersectsBox(_c)&&kh(h,t,e,n,s)))}}var yc=new yt,Vh=new we,bo=new we,eS=new C,nS=new C,iS=new C,sS=new C;function Jp(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Vh.set(t.boundingBox.min,t.boundingBox.max,e),Vh.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,f=nn.getPrimitive(),d=nn.getPrimitive(),g=eS,_=nS,m=null,p=null;s&&(m=iS,p=sS);let y=1/0,v=null,x=null;return yc.copy(e).invert(),bo.matrix.copy(yc),i.shapecast({boundsTraverseOrder:T=>Vh.distanceToBox(T),intersectsBounds:(T,w,E)=>E<y&&E<o?(w&&(bo.min.copy(T.min),bo.max.copy(T.max),bo.needsUpdate=!0),!0):!1,intersectsRange:(T,w)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:P=>bo.distanceToBox(P),intersectsBounds:(P,S,M)=>M<y&&M<o,intersectsRange:(P,S)=>{for(let M=P,R=P+S;M<R;M++){fe(d,3*M,h,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let L=T,D=T+w;L<D;L++){fe(f,3*L,l,c),f.needsUpdate=!0;let N=f.distanceToTriangle(d,g,m);if(N<y&&(_.copy(g),p&&p.copy(m),y=N,v=L,x=M),N<r)return!0}}}});{let E=$i(t);for(let P=0,S=E;P<S;P++){fe(d,3*P,h,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let M=T,R=T+w;M<R;M++){fe(f,3*M,l,c),f.needsUpdate=!0;let L=f.distanceToTriangle(d,g,m);if(L<y&&(_.copy(g),p&&p.copy(m),y=L,v=M,x=P),L<r)return!0}}}}}),nn.releasePrimitive(f),nn.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(_):n.point=_.clone(),n.distance=y,n.faceIndex=v,s&&(s.point?s.point.copy(p):s.point=p.clone(),s.point.applyMatrix4(yc),_.applyMatrix4(yc),s.distance=_.sub(s.point).length(),s.faceIndex=x),n)}function jp(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,g=!1){let _=f*2;if($t(_,a)){let m=re(f,o),p=ue(_,a),y=1/0,v=1/0,x=1/0,T=-1/0,w=-1/0,E=-1/0;for(let P=m,S=m+p;P<S;P++){let M=3*i.resolveTriangleIndex(P);for(let R=0;R<3;R++){let L=M+R;L=n?n[L]:L;let D=s.getX(L),N=s.getY(L),G=s.getZ(L);D<y&&(y=D),D>T&&(T=D),N<v&&(v=N),N>w&&(w=N),G<x&&(x=G),G>E&&(E=G)}}return c[f+0]!==y||c[f+1]!==v||c[f+2]!==x||c[f+3]!==T||c[f+4]!==w||c[f+5]!==E?(c[f+0]=y,c[f+1]=v,c[f+2]=x,c[f+3]=T,c[f+4]=w,c[f+5]=E,!0):!1}else{let m=te(f),p=ee(f,o),y=g,v=!1,x=!1;if(t){if(!y){let M=m/8+d/32,R=p/8+d/32;v=t.has(M),x=t.has(R),y=!v&&!x}}else v=!0,x=!0;let T=y||v,w=y||x,E=!1;T&&(E=h(m,d,y));let P=!1;w&&(P=h(p,d,y));let S=E||P;if(S)for(let M=0;M<3;M++){let R=m+M,L=p+M,D=c[R],N=c[R+3],G=c[L],k=c[L+3];c[f+M]=D<G?D:G,c[f+M+3]=N>k?N:k}return S}}}function Qp(i,t,e,n,s,r,o){Wt.setBuffer(i._roots[t]),Je(0,Wt.float32Array,n,r,o)&&Hh(0,i,e,n,s,r,o),Wt.clearBuffer()}function Hh(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=Wt,u=i*2;if($t(u,c)){let f=re(i,l),d=ue(u,c);Wp(t,e,n,f,d,s,r,o)}else{let f=te(i);Je(f,a,n,r,o)&&Hh(f,t,e,n,s,r,o);let d=ee(i,l);Je(d,a,n,r,o)&&Hh(d,t,e,n,s,r,o)}}var rS=["x","y","z"];function tm(i,t,e,n,s,r){Wt.setBuffer(i._roots[t]);let o=null;return Je(0,Wt.float32Array,n,s,r)&&(o=Gh(0,i,e,n,s,r)),Wt.clearBuffer(),o}function Gh(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=Wt,l=i*2;if($t(l,a)){let h=re(i,c),f=ue(l,a);return Xp(t,e,n,h,f,s,r)}else{let h=gr(i,c),f=rS[h],g=n.direction[f]>=0,_,m;g?(_=te(i),m=ee(i,c)):(_=ee(i,c),m=te(i));let y=Je(_,o,n,s,r)?Gh(_,t,e,n,s,r):null;if(y){let T=y.point[f];if(g?T<=o[m+h]:T>=o[m+h+3])return y}let x=Je(m,o,n,s,r)?Gh(m,t,e,n,s,r):null;return y&&x?y.distance<=x.distance?y:x:y||x||null}}var vc=new Vt,wr=new Ge,Rr=new Ge,To=new yt,em=new we,Mc=new we;function nm(i,t,e,n){Wt.setBuffer(i._roots[t]);let s=Wh(0,i,e,n);return Wt.clearBuffer(),s}function Wh(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=Wt,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),em.set(e.boundingBox.min,e.boundingBox.max,n),s=em),$t(c,o)){let u=t.geometry,h=u.index,f=u.attributes.position,d=e.index,g=e.attributes.position,_=re(i,a),m=ue(c,o);if(To.copy(n).invert(),e.boundsTree)return he(i,r,Mc),Mc.matrix.copy(To),Mc.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>Mc.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let v=_,x=m+_;v<x;v++)if(fe(Rr,3*t.resolveTriangleIndex(v),h,f),Rr.needsUpdate=!0,y.intersectsTriangle(Rr))return!0;return!1}});{let p=$i(e);for(let y=_,v=m+_;y<v;y++){let x=t.resolveTriangleIndex(y);fe(wr,3*x,h,f),wr.a.applyMatrix4(To),wr.b.applyMatrix4(To),wr.c.applyMatrix4(To),wr.needsUpdate=!0;for(let T=0,w=p*3;T<w;T+=3)if(fe(Rr,T,d,g),Rr.needsUpdate=!0,wr.intersectsTriangle(Rr))return!0}}}else{let u=te(i),h=ee(i,a);return he(u,r,vc),!!(s.intersectsBox(vc)&&Wh(u,t,e,n,s)||(he(h,r,vc),s.intersectsBox(vc)&&Wh(h,t,e,n,s)))}}var Sc=new yt,Xh=new we,Ao=new we,oS=new C,aS=new C,cS=new C,lS=new C;function im(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Xh.set(t.boundingBox.min,t.boundingBox.max,e),Xh.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,f=nn.getPrimitive(),d=nn.getPrimitive(),g=oS,_=aS,m=null,p=null;s&&(m=cS,p=lS);let y=1/0,v=null,x=null;return Sc.copy(e).invert(),Ao.matrix.copy(Sc),i.shapecast({boundsTraverseOrder:T=>Xh.distanceToBox(T),intersectsBounds:(T,w,E)=>E<y&&E<o?(w&&(Ao.min.copy(T.min),Ao.max.copy(T.max),Ao.needsUpdate=!0),!0):!1,intersectsRange:(T,w)=>{if(t.boundsTree){let E=t.boundsTree;return E.shapecast({boundsTraverseOrder:P=>Ao.distanceToBox(P),intersectsBounds:(P,S,M)=>M<y&&M<o,intersectsRange:(P,S)=>{for(let M=P,R=P+S;M<R;M++){let L=E.resolveTriangleIndex(M);fe(d,3*L,h,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let D=T,N=T+w;D<N;D++){let G=i.resolveTriangleIndex(D);fe(f,3*G,l,c),f.needsUpdate=!0;let k=f.distanceToTriangle(d,g,m);if(k<y&&(_.copy(g),p&&p.copy(m),y=k,v=D,x=M),k<r)return!0}}}})}else{let E=$i(t);for(let P=0,S=E;P<S;P++){fe(d,3*P,h,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let M=T,R=T+w;M<R;M++){let L=i.resolveTriangleIndex(M);fe(f,3*L,l,c),f.needsUpdate=!0;let D=f.distanceToTriangle(d,g,m);if(D<y&&(_.copy(g),p&&p.copy(m),y=D,v=M,x=P),D<r)return!0}}}}}),nn.releasePrimitive(f),nn.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(_):n.point=_.clone(),n.distance=y,n.faceIndex=v,s&&(s.point?s.point.copy(p):s.point=p.clone(),s.point.applyMatrix4(Sc),_.applyMatrix4(Sc),s.distance=_.sub(s.point).length(),s.faceIndex=x),n)}function qh(i,t,e){return i===null?null:(i.point.applyMatrix4(t.matrixWorld),i.distance=i.point.distanceTo(e.ray.origin),i.object=t,i)}var bc=new we,Tc=new zn,sm=new C,rm=new yt,om=new C,Yh=["getX","getY","getZ"],Ac=class i extends hc{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,s=t._roots,r=t._indirectBuffer,o=n.getIndex(),a={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(a.roots=s.map(c=>c.slice()),a.index=o?o.array.slice():null,a.indirectBuffer=r?r.slice():null):(a.roots=s,a.index=o?o.array:null,a.indirectBuffer=r),a}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:s,roots:r,indirectBuffer:o}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let a=new i(e,{...n,[go]:!0});if(a._roots=r,a._indirectBuffer=o||null,n.setIndex){let l=e.getIndex();if(l===null){let u=new Xt(t.index,1,!1);e.setIndex(u)}else l.array!==s&&(l.array.set(s),l.needsUpdate=!0)}return a;function c(l){for(let u=0;u<l.length;u++){let h=l[u],f=new Uint32Array(h),d=new Uint16Array(h);for(let g=0,_=h.byteLength/32;g<_;g++){let m=8*g,p=2*m;$t(p,d)||(f[m+6]=f[m+6]/8-g)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(t,e={}){e.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),e={...e,targetLeafSize:e.maxLeafTris}),super(t,e)}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,l=(r?r[t]:t)*3,u=l+0,h=l+1,f=l+2;a&&(u=a[u],h=a[h],f=a[f]);for(let d=0;d<3;d++){let g=o[Yh[d]](u),_=o[Yh[d]](h),m=o[Yh[d]](f),p=g;_<p&&(p=_),m<p&&(p=m);let y=g;_>y&&(y=_),m>y&&(y=m),e[n+d]=p,e[n+d+3]=y}return e}computePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,c=o.normalized;if(t<0||e+t-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=o.array,u=o.offset||0,h=3;o.isInterleavedBufferAttribute&&(h=o.data.stride);let f=["getX","getY","getZ"],d=n.offset;for(let g=t,_=t+e;g<_;g++){let p=(r?r[g]:g)*3,y=(g-d)*6,v=p+0,x=p+1,T=p+2;a&&(v=a[v],x=a[x],T=a[T]),c||(v=v*h+u,x=x*h+u,T=T*h+u);for(let w=0;w<3;w++){let E,P,S;c?(E=o[f[w]](v),P=o[f[w]](x),S=o[f[w]](T)):(E=l[v+w],P=l[x+w],S=l[T+w]);let M=E;P<M&&(M=P),S<M&&(M=S);let R=E;P>R&&(R=P),S>R&&(R=S);let L=(R-M)/2,D=w*2;n[y+D+0]=M+L,n[y+D+1]=L+(Math.abs(M)+L)*mr}}return n}raycastObject3D(t,e,n=[]){let{material:s}=t;if(s===void 0)return;rm.copy(t.matrixWorld).invert(),Tc.copy(e.ray).applyMatrix4(rm),om.setFromMatrixScale(t.matrixWorld),sm.copy(Tc.direction).multiply(om);let r=sm.length(),o=e.near/r,a=e.far/r;if(e.firstHitOnly===!0){let c=this.raycastFirst(Tc,s,o,a);c=qh(c,t,e),c&&n.push(c)}else{let c=this.raycast(Tc,s,o,a);for(let l=0,u=c.length;l<u;l++){let h=qh(c[l],t,e);h&&n.push(h)}}return n}refit(t=null){return(this.indirect?jp:Gp)(this,t)}raycast(t,e=yn,n=0,s=1/0){let r=this._roots,o=[],a=this.indirect?Qp:Yp;for(let c=0,l=r.length;c<l;c++)a(this,c,e,t,o,n,s);return o}raycastFirst(t,e=yn,n=0,s=1/0){let r=this._roots,o=null,a=this.indirect?tm:Zp;for(let c=0,l=r.length;c<l;c++){let u=a(this,c,e,t,n,s);u!=null&&(o==null||u.distance<o.distance)&&(o=u)}return o}intersectsGeometry(t,e){let n=!1,s=this._roots,r=this.indirect?nm:$p;for(let o=0,a=s.length;o<a&&(n=r(this,o,t,e),!n);o++);return n}shapecast(t){let e=nn.getPrimitive(),n=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?qp:Hp});return nn.releasePrimitive(e),n}bvhcast(t,e,n){let{intersectsRanges:s,intersectsTriangles:r}=n,o=nn.getPrimitive(),a=this.geometry.index,c=this.geometry.attributes.position,l=this.indirect?g=>{let _=this.resolveTriangleIndex(g);fe(o,_*3,a,c)}:g=>{fe(o,g*3,a,c)},u=nn.getPrimitive(),h=t.geometry.index,f=t.geometry.attributes.position,d=t.indirect?g=>{let _=t.resolveTriangleIndex(g);fe(u,_*3,h,f)}:g=>{fe(u,g*3,h,f)};if(r){if(!(t instanceof i))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let g=(_,m,p,y,v,x,T,w)=>{for(let E=p,P=p+y;E<P;E++){d(E),u.a.applyMatrix4(e),u.b.applyMatrix4(e),u.c.applyMatrix4(e),u.needsUpdate=!0;for(let S=_,M=_+m;S<M;S++)if(l(S),o.needsUpdate=!0,r(o,u,S,E,v,x,T,w))return!0}return!1};if(s){let _=s;s=function(m,p,y,v,x,T,w,E){return _(m,p,y,v,x,T,w,E)?!0:g(m,p,y,v,x,T,w,E)}}else s=g}return super.bvhcast(t,e,{intersectsRanges:s})}intersectsBox(t,e){return bc.set(t.min,t.max,e),bc.needsUpdate=!0,this.shapecast({intersectsBounds:n=>bc.intersectsBox(n),intersectsTriangle:n=>bc.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},s={},r=0,o=1/0){return(this.indirect?im:Jp)(this,t,e,n,s,r,o)}closestPointToPoint(t,e={},n=0,s=1/0){return Np(this,t,e,n,s)}};var iE=parseInt("170")>=166,Cr={Mesh:ge.prototype.raycast,Line:gi.prototype.raycast,LineSegments:ps.prototype.raycast,LineLoop:ms.prototype.raycast,Points:gs.prototype.raycast,BatchedMesh:Da.prototype.raycast},We=new ge,Ec=[];function am(i,t){if(this.isBatchedMesh)uS.call(this,i,t);else{let{geometry:e}=this;if(e.boundsTree)e.boundsTree.raycastObject3D(this,i,t);else{let n;if(this instanceof ge)n=Cr.Mesh;else if(this instanceof ps)n=Cr.LineSegments;else if(this instanceof ms)n=Cr.LineLoop;else if(this instanceof gi)n=Cr.Line;else if(this instanceof gs)n=Cr.Points;else throw new Error("BVH: Fallback raycast function not found.");n.call(this,i,t)}}}function uS(i,t){if(this.boundsTrees){let e=this.boundsTrees,n=this._drawInfo||this._instanceInfo,s=this._drawRanges||this._geometryInfo,r=this.matrixWorld;We.material=this.material,We.geometry=this.geometry;let o=We.geometry.boundsTree,a=We.geometry.drawRange;We.geometry.boundingSphere===null&&(We.geometry.boundingSphere=new Se);for(let c=0,l=n.length;c<l;c++){if(!this.getVisibleAt(c))continue;let u=n[c].geometryIndex;if(We.geometry.boundsTree=e[u],this.getMatrixAt(c,We.matrixWorld).premultiply(r),!We.geometry.boundsTree){this.getBoundingBoxAt(u,We.geometry.boundingBox),this.getBoundingSphereAt(u,We.geometry.boundingSphere);let h=s[u];We.geometry.setDrawRange(h.start,h.count)}We.raycast(i,Ec);for(let h=0,f=Ec.length;h<f;h++){let d=Ec[h];d.object=this,d.batchId=c,t.push(d)}Ec.length=0}We.geometry.boundsTree=o,We.geometry.drawRange=a,We.material=null,We.geometry=null}else Cr.BatchedMesh.call(this,i,t)}function cm(i={}){let{type:t=Ac}=i;return this.boundsTree=new t(this,i),this.boundsTree}var lm=new Se;function hS(i,t){let e=this.geometry;if(e.boundingSphere||e.computeBoundingSphere(),lm.copy(e.boundingSphere).applyMatrix4(this.matrixWorld),!i.ray.intersectsSphere(lm))return;e.boundsTree||cm.call(e),am.call(this,i,t)}var $=i=>document.querySelector(i),Tt=(i,t,e)=>{let n=document.createElement(i);return t&&(n.className=t),e!=null&&(n.textContent=e),n},Pc=i=>i.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(),Ir=i=>{for(let t=i.length-1;t>0;t--){let e=Math.floor(Math.random()*(t+1));[i[t],i[e]]=[i[e],i[t]]}return i},fS=["","gauche","droite"],rf={skeletal:"#e9dfc7",joints:"#9fc5d6",insertions:"#d98b5f",muscular:"#c0443a",fascia:"#e2d6c6",arteries:"#d9413d",veins:"#3f6fd8",heart:"#a8323a",lymphoid:"#7fbf7a",nervous:"#e6c84f",visceral:"#b98ad0",regions:"#7f8c99",reference:"#5fa8d3"},dS={o:"Origine",i:"Terminaison",a:"Action",n:"Innervation",nerves:"Nerfs",arteries:"Art\xE8res",roots:"Racines",from:"Provient de",course:"Trajet",sensory:"Sensitif",motor:"Moteur",clinical:"Clinique",branches:"Branches",supplies:"Territoire",type:"Type",articulates:"S'articule avec",features:"Particularit\xE9s",muscles:"Muscles",drains:"Draine",to:"Se jette dans",into:"Se jette dans",tributaries:"Affluents",attach:"Attaches",layers:"Feuillets",compartments:"Loges",perforations:"Perforations",continuity:"Continuité",contents:"Contenu"},Po,Pr,In,Qn=[],Re=[],$h=[],Ro=[],Em=new Map,Co=new Map,Cc=new Map,Ie=null,ti=!1,Lr=!1,Io=null,Nc=[],qt={on:!1,done:!1,show:new Set,pins:[],cur:0,title:""},pS=new Set(["arteries","veins","nervous","lymphoid"]);function mS(){let i=location.hash.replace("#","");if(i==="fluide"||i==="detaille")return i;try{let n=localStorage.getItem("atlas-qualite");if(n==="fluide"||n==="detaille")return n}catch{}let t=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,e=navigator.deviceMemory&&navigator.deviceMemory<=4;return t||e?"fluide":"detaille"}var Ic=mS(),of=Ic==="fluide",gS=/^(skeletal|muscular|cardiovascular|nervous|joints|visceral)/,sn=$("#view"),Ei,tch=matchMedia("(pointer: coarse)").matches,msaa=tch||!of&&Math.min(window.devicePixelRatio||1,2)<1.5,one=!tch;try{Ei=new Ra({canvas:sn,antialias:msaa&&!one,depth:!one,alpha:!0,powerPreference:"high-performance"})}catch(i){let t=$("#fatal");throw t.hidden=!1,t.textContent="Ce navigateur n'arrive pas \xE0 d\xE9marrer WebGL, la vue 3D ne peut pas s'afficher. Essayez avec un autre navigateur ou activez l'acc\xE9l\xE9ration mat\xE9rielle.",i}var Lo=Math.min(window.devicePixelRatio||1,of&&!tch?1.5:2),rsc=1;Ei.setPixelRatio(Lo);function um(i){i!==rsc&&(rsc=i,one||Ei.setPixelRatio(Math.max(.6,Lo*i)))}Ei.setClearColor(0,0);Ei.toneMapping=Mg;var ji=new Ca;ji.matrixWorldAutoUpdate=!1;var _e=new Ne(40,1,.01,30);ji.add(_e);ji.add(new Va(16775410,4871528,1.05));var wm=new fr(16777215,2.4);wm.position.set(.4,.6,1);_e.add(wm,wm.target);var rim=new fr(14214399,2);rim.position.set(-.5,.6,-1);_e.add(rim,rim.target);var qn=new ja(_e,sn);qn.enableDamping=!0;qn.dampingFactor=.12;qn.zoomSpeed=1.5;qn.zoomToCursor=!0;qn.minDistance=.02;qn.maxDistance=8;var xS=new _i({color:10334920,transparent:!0,opacity:.07,depthWrite:!1,side:Ve,roughness:1}),Xn=new ge(new Oa(1,16,12),new wn({color:14964526,depthTest:!1,transparent:!0}));Xn.renderOrder=10;Xn.visible=!1;ji.add(Xn);var Ts=!0,Wn=null,bn=()=>{Ts=!0};qn.addEventListener("change",bn);function Rm(){let i=sn.clientWidth,t=sn.clientHeight;!i||!t||(Ei.setSize(i,t,!1),_e.aspect=i/t,ws=-1,_e.updateProjectionMatrix(),bn())}new ResizeObserver(Rm).observe(sn);{let o=new ResizeObserver(()=>{ws=-1,bn()});for(let k of["#sheet","#quiz","#exam"])o.observe($(k))}function yS(i){let t=ys.degToRad(_e.fov)/2,e=Math.atan(Math.tan(t)*_e.aspect);return i/Math.sin(Math.min(t,e))}// Animation de caméra : durée 900-1300 ms selon la distance (250 ms si mouvement réduit), ease-in-out cubique, temps réel (rAF).
// Les contrôles sont suspendus et leurs deltas internes remis à zéro pour qu'ils ne luttent pas contre le mouvement.
var camRM=matchMedia("(prefers-reduced-motion: reduce)");function camGo(toT,toP,imm){let d=Math.max(toT.distanceTo(qn.target),toP.distanceTo(_e.position));qn._sphericalDelta.set(0,0,0);qn._panOffset.set(0,0,0);qn._scale=1;qn._performCursorZoom=!1;wzP=0;qn.enabled=!1;Ts=!0;Wn={t0:imm?-1e9:null,dur:camRM.matches?250:900+400*Math.min(1,d/2),fromT:qn.target.clone(),toT,fromP:_e.position.clone(),toP}}
function camStop(){Wn&&(Wn=null,qn.enabled=!0,bn())}
function Uc(i,t,e,hit){let n=e||_e.position.clone().sub(qn.target).normalize(),c=hit||i,s=Math.max(yS(t)*1.15,hit?.04:.05);hit&&(s=Math.min(s,Math.max(_e.position.distanceTo(hit),.04)));s=Math.min(s,4);camGo(c.clone(),c.clone().add(n.multiplyScalar(s)))}function af(i){let t=Math.tan(ys.degToRad(_e.fov)/2),e=Math.max(1.08/t,.56/(t*_e.aspect)),n=new C(0,.9,0);camGo(n,new C(0,.9,e),i)}var ws=-1;function cf(){let i=sn.clientWidth,t=sn.clientHeight,e=0;if(i<900){let n=$("#exam").hidden?$("#quiz").hidden?$("#sheet").hidden?null:$("#sheet"):$("#quiz"):$("#exam");n&&(e=Math.round(n.offsetHeight/2))}e!==ws&&(ws=e,e?_e.setViewOffset(i,t,0,e,i,t):_e.clearViewOffset())}function Cm(i){let t=new Vt;for(let e of i)e.box&&t.union(e.box);return t}function Do(i,t=1.4,hit){let e=Cm([i]);if(e.isEmpty())return;let n=e.getBoundingSphere(new Se);Uc(n.center,Math.max(n.radius,.01)*t,null,hit)}var Ji=new C,Zh=0,Eo=0;var wzP=0,wzX=0,wzY=0;
sn.addEventListener("pointerdown",camStop,!0);sn.addEventListener("wheel",e=>{camStop(),e.preventDefault(),e.stopImmediatePropagation(),zFocus(e.clientX,e.clientY),wzP+=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1)*(e.ctrlKey?10:1),wzX=e.clientX,wzY=e.clientY,Ts=!0},{passive:!1,capture:!0});
addEventListener("keydown",e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;let c=e.code,a={ArrowLeft:1,ArrowRight:1,ArrowUp:1,ArrowDown:1}[c];if(a){for(let k=0;k<6;k++)qn._handleKeyDown({code:c,shiftKey:!e.shiftKey,ctrlKey:!1,metaKey:!1,preventDefault(){}});e.preventDefault(),Ts=!0}else if(e.key==="+"||e.key==="="||e.key==="-"||e.key==="_"){wzP+=e.key==="-"||e.key==="_"?150:-150;let r=sn.getBoundingClientRect();wzX=r.left+r.width/2,wzY=r.top+r.height/2,zFocus(wzX,wzY),Ts=!0}else if(c==="KeyR"||c==="Home")$("#tReset").click()});
try{matchMedia("(pointer:fine)").matches&&!localStorage.atlasHint2&&setTimeout(()=>{dn("Clic gauche : tourner · Clic droit ou Maj + glisser : déplacer · Molette, pincer ou + / − : zoomer · R : recentrer",9000),localStorage.atlasHint2=1},5000)}catch{}
// ---- Contact shadows (screen-space ambient occlusion). Two neighbouring muscles are lit alike up to their common edge, so the relief
// reads flat; the grooves between structures and the hollows of a surface are darkened. Computed from the depth of what is drawn, not
// baked on the meshes: hiding a muscle (dissection) must not leave the one under it in the dark.
// 1. Depth of the opaque structures (ghosted layers, the fascia veil and the marker do not write depth).
// 2. Occlusion per pixel at half resolution: 14 samples on a spiral disc of world radius 1.4 cm (wider from far away, so the whole body
//    keeps its volume), each occluding by how far it rises above the tangent plane, fading to nothing at the radius. Normals from depth
//    differences.
// 3. The image is multiplied by the occlusion, blurred 4 x 4 (the size of the sample rotation pattern) between pixels of like depth.
//    Shadows are warm, not grey. The canvas alpha is kept.
// ---- Frame pipeline. Measured on an integrated GPU with the detailed models (3 to 4 million triangles, several per pixel): a pass
// over the geometry costs about 10 ms whatever its resolution or shader, 4x multisampling 8 ms more (mostly its resolve), and reading
// the depth of a multisampled target back (a blit) as much as a pass. Drawing depth, then the multisampled scene, left no time: the
// app used to drop to 60 % resolution without shadows as soon as the camera moved. With a mouse (one) the scene now goes to an
// offscreen target, flagged isXRRenderTarget so that three.js tone-maps and encodes it exactly as on screen, and one full-screen quad
// copies it to the canvas times the occlusion (the canvas needs neither antialiasing nor depth). Two targets:
// - R, a still frame: multisampled as the canvas was, its depth resolved for step 2. Slow, and the same image as before.
// - M, a frame in motion (mot: the camera moved, or frames follow each other): no multisampling, so its depth texture is the one
//   the scene was drawn with and the geometry is drawn once. Full resolution, shadows on; edges are smoothed in the quad (FXAA).
//   The adaptive resolution (rsc, see Pm) shrinks this target only, the quad upscales.
// Touch devices keep the older way, which tile-based GPUs handle well (nothing multisampled to store and resolve): depth in a pass of
// its own at half resolution (R), the scene straight to the antialiased canvas, the quad blended over it. There the shadows are
// dropped below 85 % resolution: they cost a whole pass.
// For the bench: FX.draw() draws one frame, FX.mot forces the motion (true) or still (false) variant, FX.aa = false leaves the
// motion frame unsmoothed, FX.st is [adaptive resolution level (index in RSL), last frame drawn as motion].
var FX={ao:!0,wet:!0,fas:!0,aa:!0},FXU={w:{value:1},b:{value:1}},aoS=null,mot=!1;
// Passe de profondeur du chemin tactile : écrit alpha .99 sur les os pour que l'AO d'écran y reste léger (comme BONE_MASK).
function boneDepth(){let m=new $n({clipping:!0,side:Ve,uniforms:{bm:{value:1}},
vertexShader:"#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}",
fragmentShader:"#include <clipping_planes_pars_fragment>\nuniform float bm;void main(){\n#include <clipping_planes_fragment>\ngl_FragColor=vec4(0.,0.,0.,bm);}"});
m.onBeforeRender=(r,s,c,g,o)=>{let b=o.material===fm.bone?.99:1;b!==m.uniforms.bm.value&&(m.uniforms.bm.value=b,m.uniformsNeedUpdate=!0)};return m}
function aoInit(){let T=s=>Object.assign(new mi(1,1,{depthTexture:new wa(1,1),samples:s,internalFormat:"RGBA8",colorSpace:Ei.outputColorSpace}),{isXRRenderTarget:!0}),
R=one?T(msaa?4:0):new mi(1,1,{depthTexture:new wa(1,1)}),M=one?T(0):null,A=new mi(1,1,{depthBuffer:!1}),vs="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
mk=(fs,u,x)=>new $n(Object.assign({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:!1,depthWrite:!1,toneMapped:!1},x)),
// Depth is read a quarter of a pixel off centre: when the depth texture is twice the size of this pass, the centre falls on the corner of four texels.
mA=mk(`uniform sampler2D tD;uniform mat4 pI;uniform vec2 px;uniform float rad,prj,asp;varying vec2 vUv;
vec3 P3(vec2 u){vec4 p=pI*vec4(u*2.-1.,textureLod(tD,u+px*.25,0.).x*2.-1.,1.);return p.xyz/p.w;}
void main(){
if(textureLod(tD,vUv+px*.25,0.).x>=1.){gl_FragColor=vec4(1.);return;}
vec3 P=P3(vUv),r=P3(vUv+vec2(px.x,0.))-P,l=P-P3(vUv-vec2(px.x,0.)),u=P3(vUv+vec2(0.,px.y))-P,d=P-P3(vUv-vec2(0.,px.y));
vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
float rs=min(rad*prj/-P.z,.1),n=fract((mod(gl_FragCoord.x,4.)*5.+mod(gl_FragCoord.y,4.)*7.)/16.),o=0.;
for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=6.2831853*n+float(i)*2.3999632;vec3 v=P3(vUv+vec2(cos(a)/asp,sin(a))*sqrt(f)*rs)-P;float l2=dot(v,v);
o+=max(0.,dot(N,v)*inversesqrt(l2+1e-9)-.12)*max(0.,1.-l2/(rad*rad));}
gl_FragColor=vec4(vec3(1.-clamp(o/14.*5.,0.,1.)*smoothstep(1.,3.,rs/px.y)),1.);}`,{tD:{value:null},pI:{value:new yt},px:{value:new pt},rad:{value:.014},prj:{value:1},asp:{value:1}}),
bl="float s=0.,w=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 u=vUv+(vec2(float(i),float(j))-1.5)*px;float k=max(.02,1.-abs((1.-textureLod(tD,u,0.).x)/d0-1.)*25.);s+=textureLod(tA,u,0.).x*k;w+=k;}vec3 o=mix(vec3(.30,.17,.16),vec3(1.),s/w);",
// FXAA 3.11 (T. Lottes), quality variant with a short search, on the encoded colour (cp: its texel). The sub-pixel term is kept low:
// it is the one that softens texture detail, and the fibres must stay as sharp in motion as at rest.
fx=`float lm(vec2 u){return dot(textureLod(tC,u,0.).rgb,vec3(.299,.587,.114));}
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
mC=mk("uniform sampler2D tA,tD,tC;uniform vec2 px,cp;uniform float on,aa;varying vec2 vUv;"+(one?fx+"void main(){float d0=1.-textureLod(tD,vUv,0.).x;vec4 c=aa>.5?fxaa():textureLod(tC,vUv,0.);if(on<.5||d0<=0.){gl_FragColor=c;return;}"+bl+"float bm=step(.95,c.a)*step(c.a,.995);gl_FragColor=vec4(c.rgb*mix(o,vec3(1.),bm*.65),max(c.a,bm));}":"void main(){float d0=1.-textureLod(tD,vUv,0.).x;if(d0<=0.)discard;"+bl+"float a=textureLod(tC,vUv,0.).a,bm=step(.95,a)*step(a,.995);gl_FragColor=vec4(mix(o,vec3(1.),bm*.65),1.);}"),{tA:{value:A.texture},tD:{value:null},tC:{value:null},px:{value:new pt},cp:{value:new pt},on:{value:1},aa:{value:0}},one?{}:{blending:5,blendSrc:200,blendDst:202,blendSrcAlpha:200,blendDstAlpha:201}),
q=new ge(new Aa(2,2),mA);q.frustumCulled=!1;return{R,M,A,mA,mC,q,cam:new ur(-1,1,1,-1,0,1),dm:boneDepth(),sz:new pt}}
function aoDraw(){FXU.w.value=+FX.wet;FXU.b.value=+FX.fas;let ao=FX.ao&&(one||rsc>.8);if(!one&&!ao){Ei.render(ji,_e);return}
aoS||(aoS=aoInit());let{R,M,A,mA,mC,q,cam,dm,sz}=aoS,mo=one&&(FX.mot==null?mot:FX.mot),D=mo?M:R,k=mo?rsc:1;Ei.getDrawingBufferSize(sz);
let dw=Math.max(1,one?Math.round(sz.x*k):sz.x>>1),dh=Math.max(1,one?Math.round(sz.y*k):sz.y>>1),w=one?Math.max(1,dw>>1):dw,h=one?Math.max(1,dh>>1):dh,u=mA.uniforms,v=mC.uniforms;
(D.width!==dw||D.height!==dh)&&D.setSize(dw,dh);(A.width!==w||A.height!==h)&&A.setSize(w,h);Ei.setRenderTarget(D);
if(one)Ei.render(ji,_e);else{let hid=[];for(let c of Oc)c.mesh.visible&&c.mesh.material.transparent&&(c.mesh.visible=!1,hid.push(c.mesh));Xn.visible&&(Xn.visible=!1,hid.push(Xn));
ji.overrideMaterial=dm;Ei.clear();Ei.render(ji,_e);ji.overrideMaterial=null;for(let m of hid)m.visible=!0}
if(ao){u.tD.value=D.depthTexture;u.pI.value.copy(_e.projectionMatrixInverse);u.px.value.set(1/w,1/h);u.asp.value=w/h;u.prj.value=_e.projectionMatrix.elements[5]*.5;u.rad.value=.014*Math.min(3,Math.max(1,_e.position.distanceTo(qn.target)/.5));
q.material=mA;Ei.setRenderTarget(A);Ei.render(q,cam)}
Ei.setRenderTarget(null);v.tD.value=D.depthTexture;v.tC.value=D.texture;v.px.value.set(1/w,1/h);v.cp.value.set(1/dw,1/dh);v.on.value=+ao;v.aa.value=+(mo&&msaa&&FX.aa);q.material=mC;
if(one)Ei.render(q,cam);else{Ei.render(ji,_e);let ac=Ei.autoClear;Ei.autoClear=!1;Ei.render(q,cam);Ei.autoClear=ac}}
FX.draw=aoDraw;Object.defineProperty(FX,"st",{get:()=>[rsl,mot]});
// ---- Adaptive resolution. A device that cannot hold the frame rate during a gesture draws fewer pixels (rsc: the motion target
// shrinks, or the canvas on touch devices); still frames are always at full resolution. In small steps (RSL), and only on evidence:
// - frames are judged in windows of 30 in a row within one gesture, by their mean interval without the 3 longest, so a hitch of a
//   few frames (a decode, a garbage collection) does nothing; nothing is counted while a layer loads or is being corrected;
// - a step down when the mean is over 23.5 ms (under 43 images per second). If that step does not shorten the frames by 4 %, it is
//   taken back and none is tried for the next 40 slow windows (rsX): the device is bound by the triangle count, not by the pixels
//   (or the browser caps the frame rate), and would lose sharpness for nothing;
// - a step up after rsW windows under 19 ms, twice as many each time, so the level cannot flicker.
var RSL=[1,.92,.85,.75,.65],rsl=0,rsF=[],rsP=0,rsG=0,rsW=4,rsX=0,cmP=new yt;
function rsStep(d){if(Eo<5||p1Busy||p1Q.length||Re.some(x=>x.state==="loading"))return;if(rsF.push(Math.min(d,100))<30)return;
let m=rsF.sort((x,y)=>x-y).slice(0,27).reduce((x,y)=>x+y)/27;rsF=[];
if(rsP){m>rsP*.96&&(rsl--,rsX=40);rsP=0}else if(m>23.5){rsG=0;rsX?rsX--:rsl<RSL.length-1&&(rsP=m,rsl++)}else if(m<19&&rsl>0&&++rsG>=rsW){rsl--;rsG=0;rsW*=2}}
// The inertia of a gesture drifts on for over a second at less than a pixel per frame. With no pointer down, it is cut once it falls
// under a third of a pixel per frame (1.5e-4 rad), so that the still frame comes when the image looks still, not a second later.
function rsEnd(){let s=qn._sphericalDelta,p=qn._panOffset,k=qn.dampingFactor;(Math.abs(s.theta)+Math.abs(s.phi))*k<1.5e-4&&s.set(0,0,0);p.length()*k<1.5e-4*_e.position.distanceTo(qn.target)&&p.set(0,0,0)}
var rfT=0;function Pm(i){let rfD=i-rfT;rfT=i;if(requestAnimationFrame(Pm),Wn){Wn.t0==null&&(Wn.t0=i);let s=Math.min(1,(i-Wn.t0)/Wn.dur),r=s<.5?4*s*s*s:1-Math.pow(-2*s+2,3)/2;qn.target.lerpVectors(Wn.fromT,Wn.toT,r),_e.position.lerpVectors(Wn.fromP,Wn.toP,r);s===1&&(Wn=null,qn.enabled=!0);Ts=!0}if(wzP){let d=Math.abs(wzP)<1?wzP:wzP*(1-Math.pow(.8,Math.min(rfD,50)/16.7));wzP-=d,qn._handleMouseWheel({clientX:wzX,clientY:wzY,deltaY:d}),Ts=!0}if(qn.dampingFactor=1-Math.pow(.88,Math.min(rfD,50)/16.7),Dc||rsEnd(),qn.update()&&(Ts=!0),Nr&&(AS(),Ts=!0),!Ts){(mot||!one&&rsc<1)&&i-Zh>(one?220:1200)&&(one||um(1),mot=!1,Eo=0,Ts=!0);return}Ts=!1;let t=i-Zh;Zh=i,t<120?(Eo++,rsStep(rfD),(one||Eo>2)&&um(RSL[rsl])):(Eo=0,rsF.length=0);let e=_e.position.distanceTo(qn.target);_e.near=Math.max(.001,e*.01),_e.far=e+12,ws<0&&cf(),_e.updateProjectionMatrix(),_e.updateMatrixWorld(),mot=one&&(Eo>2||!cmP.equals(_e.matrixWorld)),cmP.copy(_e.matrixWorld);let n=$("#mark"),cw=sn.clientWidth,ch=sn.clientHeight;Io&&(Xn.position.fromArray(Io.p),Xn.scale.setScalar(_e.position.distanceTo(Xn.position)*.008),Xn.updateMatrixWorld(),Ji.copy(Xn.position).project(_e),n.hidden=Ji.z>1,n.style.transform=`translate3d(${((Ji.x+1)/2*cw).toFixed(1)}px,${((1-Ji.y)/2*ch).toFixed(1)}px,0) translate(10px,-50%)`);for(let s of qt.pins)Ji.copy(s.p).project(_e),s.el.hidden=Ji.z>1,s.el.style.transform=`translate3d(${((Ji.x+1)/2*cw).toFixed(1)}px,${((1-Ji.y)/2*ch).toFixed(1)}px,0) translate(-50%,-50%)`;aoDraw()}var lf=new ec().setDecoderPath("draco/");lf.setDecoderConfig({type:"js"});lf.setWorkerLimit(2);var vS=new Qa().setDRACOLoader(lf),Ti=i=>In[i][1]||In[i][0],Im=i=>Ti(i.n)+(i.side?` (${fS[i.side]})`:""),Oc=[],Nr=!1,fT=fibTex(),fG=h=>{let c=new Mt(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`},MS=i=>(i.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 fib;
attribute float apw;
varying vec4 vFib;
varying float vApW;
varying vec3 vObj;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vFib = fib; vApW = apw; vObj = position;`),t.uniforms.mAlb={value:fT.a},t.uniforms.mNor={value:fT.n},t.uniforms.tAlb={value:fT.ta},t.uniforms.tNor={value:fT.tn},t.uniforms.fxW=FXU.w,t.uniforms.fxB=FXU.b,t.uniforms.fNor={value:fT.f},t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D mAlb, mNor, tAlb, tNor, fNor;
uniform float fxW, fxB;
float gCr;
// Wet flesh, per light (direction L, colour C): small glints on the crests of the bundles (cr), on the shaded normal N, so they break
// into streaks along the fibres. A broad sheen on the smooth normal of the mesh made the muscle a plastic shell.
vec3 fibWet(vec3 L, vec3 C, vec3 V, vec3 N, float cr) {
  float nh = clamp(dot(N, normalize(L + V)), 0.0, 1.0) * step(0.0, dot(N, L));
  return C * (pow(nh, 70.0) * 0.2 * cr * fxW);
}
varying vec4 vFib;
varying float vApW;
varying vec3 vObj;
// Procedural fibre textures (canvas, built once; see fibTex): muscle 1024 px (about 340 fibres across 16 cm), tendon 512 px.
// Palette (linear): flesh base, silky pink-silver glaze of the myotendinous zone.
const vec3 FL_B = ${fG("#b4483f")}, GLZ_A = ${fG("#d9b4ad")}, GLZ_B = ${fG("#e3cbc4")};
// Tangent frame from screen derivatives (as three.js does without tangents), applied to a tangent-space normal m.
vec3 fibPert(vec3 N, vec3 q0, vec3 q1, vec2 uv, vec3 m) {
  vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float d = max(dot(T, T), dot(B, B)), sc = d == 0.0 ? 0.0 : inversesqrt(d);
  return normalize(mat3(T * sc, B * sc, N) * m);
}
vec3 fibTs(vec2 xy, float k) { vec2 v = xy * 2.0 - 1.0; v *= k; return vec3(v, sqrt(max(0.0, 1.0 - dot(v, v)))); }`).replace("#include <color_fragment>",`#include <color_fragment>
  float fibM = clamp(abs(vFib.w) * 5.0, 0.0, 1.0);
  // Texture coordinates aligned with the fibres, no distortion on curved surfaces. u = across the fibres, v = along them (the textures
  // are all longitudinal filaments). Sheets: u is the width in the sheet plane. Round muscles (w < 0): the two across-fibre axes
  // (fq.x, fq.y) are the two planes of a biplanar projection, blended by the angle around the axis (the normal of a round section is
  // radial), so there is no seam and no stretching. The fan convergence is already in these coordinates (fibSt).
  bool fibR = vFib.w < 0.0;
  vec2 fq = fibR ? vFib.x * normalize(vFib.yz + 1e-9) : vFib.yz;
  float fqL = max(length(fq), 1e-6);
  float fwA = fibR ? pow(abs(fq.y) / fqL, 4.0) : 1.0, fwB = fibR ? pow(abs(fq.x) / fqL, 4.0) : 0.0;
  fwB = fwB / (fwA + fwB + 1e-6);
  float fal = fibR ? dot(vObj, vec3(0.3, 0.9, 0.3)) : vFib.x;
  vec2 uvA = vec2(fq.x, fal) / 0.16, uvB = vec2(fq.y, fal) / 0.16 + vec2(0.37, 0.61);
  // 18 texture reads in all, and on a close-up they are most of the frame. Those whose weight is exactly zero are skipped: the second
  // plane on a sheet (fwB = 0), the junction noise away from the junction, the tendon textures on flesh; 5 are left on most pixels and
  // the image is the same. Inside a branch the mip level must come from derivatives taken outside it (textureGrad).
  vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  // Flesh: fine scale (about 19 fibres/cm) plus the same texture 4x coarser, which carries the fibres at normal viewing distance.
  vec4 mnA = texture2D(mNor, uvA), mcA = texture2D(mNor, uvA * 0.25 + vec2(0.19, 0.43)), mnB = mnA, mcB = mcA;
  vec3 maA = texture2D(mAlb, uvA).rgb, mbA = texture2D(mAlb, uvA * 0.25 + vec2(0.19, 0.43)).rgb, maB = maA, mbB = mbA;
  // Fascicles (fNor: 8 cm across, 16 cm along). Gluteus maximus and deltoid (|w| = 0.4) have the coarsest bundles of the body: 8 mm.
  vec2 fasS = vec2(abs(vFib.w) > 0.3 ? 1.1 : 2.0, 1.0);
  vec4 faA = texture2D(fNor, uvA * fasS), faB = faA;
  if (fibR) {
    mnB = textureGrad(mNor, uvB, dxB, dyB); mcB = textureGrad(mNor, uvB * 0.25 + vec2(0.71, 0.13), dxB * 0.25, dyB * 0.25);
    maB = textureGrad(mAlb, uvB, dxB, dyB).rgb; mbB = textureGrad(mAlb, uvB * 0.25 + vec2(0.71, 0.13), dxB * 0.25, dyB * 0.25).rgb;
    faB = textureGrad(fNor, uvB * fasS, dxB * fasS, dyB * fasS);
  }
  vec3 texM = mix(mix(maA, maB, fwB), mix(mbA, mbB, fwB), 0.45);
  float fibHt = mix(mix(mnA.b, mnB.b, fwB), mix(mcA.b, mcB.b, fwB), 0.35);
  float fasH = mix(faA.b, faB.b, fwB), fasT = mix(faA.g, faB.g, fwB);
  // Myotendinous junction, same for every tendon and aponeurosis. vApW is a per-vertex weight (0 flesh .. 1 tendon): the muscle side
  // rises toward the tendon, the tendon side falls toward the muscle, both Laplacian-smoothed (applyTendonWeights, p1Apo), so the
  // two meet at the same value. A wide ramp, broken only by the fine fibre height (+-0.06, no low or mid frequency). Over 0.10..0.65 the
  // flesh turns into a translucent pink-silver glaze that still shows the red fibres; then 0.65..1 the ivory tendon.
  float baseT = smoothstep(0.34, 0.92, vApW);
  // Fibres do not all end at the same height: each bundle shifts the junction along its own length (two noises across the fibres,
  // constant along them, bundles of about 5 and 1 mm), most in the middle of the ramp. The flesh then runs into the tendon in long
  // fingers that follow the fibres, not along the line of the mesh.
  float stK = 0.52;
  if (baseT > 0.0 && baseT < 1.0) {
    stK = textureGrad(mNor, vec2(uvA.x * 0.07, 0.37), vec2(dxA.x * 0.07, 0.0), vec2(dyA.x * 0.07, 0.0)).b * 0.6 + textureGrad(mNor, vec2(uvA.x * 0.31, 0.71), vec2(dxA.x * 0.31, 0.0), vec2(dyA.x * 0.31, 0.0)).b * 0.4;
    if (fibR) stK = mix(stK, textureGrad(mNor, vec2(uvB.x * 0.07, 0.37), vec2(dxB.x * 0.07, 0.0), vec2(dyB.x * 0.07, 0.0)).b * 0.6 + textureGrad(mNor, vec2(uvB.x * 0.31, 0.71), vec2(dxB.x * 0.31, 0.0), vec2(dyB.x * 0.31, 0.0)).b * 0.4, fwB);
  }
  float mT = clamp(baseT + (fibHt - 0.5) * 0.12 + (stK - 0.52) * 3.6 * baseT * (1.0 - baseT), 0.0, 1.0);
  float aponMask = smoothstep(0.65, 1.0, mT);
  // Fibrous tissue: finer weave (2x).
  vec4 tnA = vec4(0.0), tnB = tnA;
  vec3 texT = vec3(0.0);
  if (aponMask > 0.0) {
    tnA = textureGrad(tNor, uvA * 2.0, dxA * 2.0, dyA * 2.0); texT = textureGrad(tAlb, uvA * 2.0, dxA * 2.0, dyA * 2.0).rgb; tnB = tnA;
    if (fibR) { tnB = textureGrad(tNor, uvB * 2.0, dxB * 2.0, dyB * 2.0); texT = mix(texT, textureGrad(tAlb, uvB * 2.0, dxB * 2.0, dyB * 2.0).rgb, fwB); }
  }
  float tenHt = mix(tnA.b, tnB.b, fwB);
  vec3 cF = diffuseColor.rgb;
  vec3 cM = texM * (cF / FL_B);
  float fibLm = clamp(dot(texM, vec3(0.2126, 0.7152, 0.0722)) / dot(FL_B, vec3(0.2126, 0.7152, 0.0722)), 0.6, 1.4);
  cM = mix(cM, mix(GLZ_A, GLZ_B, fibHt) * (0.8 + 0.2 * fibLm), 0.82 * smoothstep(0.10, 0.65, mT));
  // Each bundle has its own tone; the grooves between bundles are deep red (the light does not reach the bottom), not black. None on
  // the glaze and the tendon.
  float fasM = fxB * (1.0 - smoothstep(0.3, 0.7, mT));
  gCr = smoothstep(0.55, 0.95, fasH) * fasM;
  cM *= mix(vec3(1.0), (0.84 + 0.3 * fasT) * mix(vec3(0.5, 0.26, 0.22), vec3(1.0), smoothstep(0.0, 0.55, fasH)), fasM);
  diffuseColor.rgb = mix(cF, mix(cM, texT, aponMask), fibM);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, mix(mix(0.74, 0.56, fibHt), mix(0.68, 0.55, tenHt), aponMask), fibM);`).replace("#include <specularmap_fragment>",`#include <specularmap_fragment>
  specularStrength = mix(specularStrength, mix(0.45 + 0.4 * fibHt, 0.45, aponMask), fibM);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  vec3 fdx = dFdx(-vViewPosition), fdy = dFdy(-vViewPosition);
  // No relief on grazing faces (muscle edges, silhouettes). Modest normal scale, 0.45 on flesh and 0.4 on tendon.
  float fbf = smoothstep(0.12, 0.45, abs(dot(normal, normalize(vViewPosition)))) * fibM;
  vec2 xyA = mix(mix(mnA.xy, mcA.xy, 0.35), tnA.xy, aponMask), xyB = mix(mix(mnB.xy, mcB.xy, 0.35), tnB.xy, aponMask);
  float fns = mix(0.45, 0.4, aponMask) * fbf;
  // The rounded bundles tilt the normal across the fibres: this is what the lights catch.
  float fasK = 0.9 * fbf * fasM;
  normal = normalize(mix(fibPert(normal, fdx, fdy, uvA, fibTs(xyA, fns) + vec3((faA.r * 2.0 - 1.0) * fasK, 0.0, 0.0)), fibPert(normal, fdx, fdy, uvB, fibTs(xyB, fns) + vec3((faB.r * 2.0 - 1.0) * fasK, 0.0, 0.0)), fwB));
  float fndv = abs(dot(normal, normalize(vViewPosition)));
  diffuseColor.rgb *= mix(vec3(0.74, 0.5, 0.45), vec3(1.0), mix(1.0, smoothstep(0.0, 0.5, fndv), fibM * (1.0 - 0.5 * aponMask)));`).replace("#include <opaque_fragment>",`  // Pseudo-SSS: the shadow side of flesh keeps a deep red instead of going grey, with a warmer band at the terminator (wrap lighting).
  float sssA = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) + 1e-4;
  float sssL = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722)) / sssA;
  float sssB = smoothstep(0.02, 0.14, sssL) * (1.0 - smoothstep(0.14, 0.45, sssL));
  outgoingLight += diffuseColor.rgb * vec3(0.55, 0.07, 0.04) * (0.4 * sssB + 0.12 * (1.0 - smoothstep(0.0, 0.2, sssL))) * fibM * (1.0 - 0.5 * aponMask);
  #if NUM_DIR_LIGHTS > 0
  {
    vec3 wV = normalize(vViewPosition), wS = fibWet(directionalLights[0].direction, directionalLights[0].color, wV, normal, gCr);
    #if NUM_DIR_LIGHTS > 1
    wS += fibWet(directionalLights[1].direction, directionalLights[1].color, wV, normal, gCr);
    #endif
    outgoingLight += wS * fibM * (1.0 - 0.6 * aponMask);
  }
  #endif
#include <opaque_fragment>`)},i.customProgramCacheKey=()=>"fib4",i),jh=i=>of?new Fa({vertexColors:!0,side:Ve,shininess:i.shine,specular:i.spec}):new _i({vertexColors:!0,side:Ve,roughness:i.rough,metalness:0}),GZ=i=>(i.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 0.65, abs(dot(normal, normalize(vViewPosition)))));`)},i.customProgramCacheKey=()=>"gz",i),fm={plain:GZ(jh({shine:28,spec:1842204,rough:.55})),bone:boneMat(),muscle:Object.assign(MS(jh({shine:55,spec:3815994,rough:.4})),{polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1})},Ps=jh({shine:40,spec:3355443,rough:.45});Ps.color.setRGB(1,.86,.66);Ps.emissive=new Mt(14964526);Ps.emissiveIntensity=.5;Ps.polygonOffset=!0;Ps.polygonOffsetFactor=-1;Ps.polygonOffsetUnits=-1;var Qh=new xn;ji.add(Qh);var tf=i=>qt.on?qt.show.has(i):!i.hidden&&(!brK||brK.has(i)),uf=()=>!qt.on&&ti&&!!Ie,SS=i=>!qt.on&&i!==Ie&&(uf()||Re[i.sys].xray),bS=i=>tf(i)&&!(uf()&&i!==Ie&&i.sys!==Ie.sys&&i.sys!==0);function hf(i){i.chunk&&(i.chunk.dirty=!0,Nr=!0,bn())}function Ur(){for(let i of Oc)i.dirty=!0;Nr=!0,bn()}function Ai(i){Ie=i,Qh.clear(),i&&i.meshes.length&&Qh.add(i.meshes[0]),Nr=!0,bn()}function TS(i){let t=0,e=0;for(let s of i.structs)tf(s)?t+=s.i1-s.i0:e+=s.i+1;if(e===i.sig||(i.sig=e,i.empty=t===0,i.empty))return;if(t===i.all.length){i.geo.setIndex(i.allAttr),i.geo.setDrawRange(0,1/0);return}i.draw||(i.draw=new Uint32Array(i.all.length),i.drawAttr=new Xt(i.draw,1));let n=0;for(let s of i.structs)tf(s)&&(i.draw.set(i.all.subarray(s.i0,s.i1),n),n+=s.i1-s.i0);i.drawAttr.needsUpdate=!0,i.geo.setIndex(i.drawAttr),i.geo.setDrawRange(0,t)}function AS(){Nr=!1;let i=uf(),s=Ei.clippingPlanes.length?Ve:yn;for(let m of[fm.bone,fm.muscle])m.side!==s&&(m.side=s,m.needsUpdate=!0);for(let t of Oc){t.dirty&&(TS(t),t.dirty=!1);let e=!qt.on&&(i||Re[t.sys].xray);t.mesh.visible=!t.empty&&!(i&&t.sys!==Ie.sys&&t.sys!==0),t.mesh.material=e?xS:t.mat,t.mesh.renderOrder=e?1:t.mat.p2ro||0}}function ES(i){return i.y>1.42?0:Math.abs(i.x)>.165&&i.y>.62&&i.y<1.45?i.x>0?1:2:i.y<.86?i.x>0?3:4:i.y>1.12?5:6}var wS=new Mt("#b4483f"),RS=new Mt("#e3ddd4"),dm=new Map,FBR=/^(Linea alba|.*(tendon|aponeuros|retinaculum|iliotibial|thoracolumbar|inguinal ligament|transverse metac|transverse metat))/i,FBX=/sheath|bursa|groove|synovial/i,FIV={r:Math.round(RS.r*255),g:Math.round(RS.g*255),b:Math.round(RS.b*255),amp:.2,fb:1};
// ---- Matériau des os. Ivoire chaud non uniforme, grain fin et pores, petit brillant (vernis faible), lu par sommet dans
// l'attribut bo (outils/reliefs/cuire.py) : x = creux (occlusion et teinte plus jaune), y = rugosité des insertions, z = cartilage.
// Le grain est un bruit 3D sur la position monde (pas d'UV), effacé quand un pixel couvre plus d'un millimètre et demi.
// Une lumière rasante propre aux os (venue d'en haut à gauche de la vue) fait lire les reliefs ; les muscles n'en reçoivent pas.
// À la souris, l'image passe par une cible hors écran : les os y marquent leur alpha (0,99) et l'ombre de contact (aoDraw) n'y
// garde qu'un tiers de sa force, car elle tache de brun les petits reliefs ; l'occlusion des os vient alors de l'attribut bo.
var BONE_V=["#include <common>",`#include <common>
attribute vec3 bo;
varying vec3 vBo;
varying vec3 vWp;`,"#include <begin_vertex>",`#include <begin_vertex>
vBo = bo; vWp = position;`],BONE_F=`varying vec3 vBo;
varying vec3 vWp;
float bHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec4 bNoise(vec3 x){vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=bHash(i),b=bHash(i+vec3(1,0,0)),c=bHash(i+vec3(0,1,0)),d=bHash(i+vec3(1,1,0)),e=bHash(i+vec3(0,0,1)),f1=bHash(i+vec3(1,0,1)),g=bHash(i+vec3(0,1,1)),h=bHash(i+vec3(1,1,1));
  float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f1,k7=-a+b+c-d+e-f1-g+h;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
    du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}`,BONE_N=`
  float bCav=vBo.x*.8,bRug=vBo.y,bCart=vBo.z;
  float bFade=(1.-bCart)*(1.-smoothstep(5e-4,1.5e-3,length(fwidth(vWp))));
  vec4 bG=bNoise(vWp*650.);
  #ifndef BONE_LITE
  bG+=.5*bNoise(vWp*1700.+7.);
  #endif
  vec3 bGv=(viewMatrix*vec4(bG.yzw*mix(.05,.24,bRug)*bFade,0.)).xyz;
  normal=normalize(normal-(bGv-dot(bGv,normal)*normal));
  float bL=bNoise(vWp*13.).x*.6+bNoise(vWp*48.+3.).x*.4;
  vec3 bTint=mix(vec3(1.),vec3(.95,.87,.72),smoothstep(.4,.8,bL)*.7)*(1.+.05*(bL-.5));
  bTint=mix(bTint,bTint*vec3(.9,.82,.66),bCav*.7);
  vec3 bPc=vWp*700.,bPi=floor(bPc),bPj=vec3(bHash(bPi+3.),bHash(bPi+5.),bHash(bPi+9.))-.5;
  float bPr=.08+.14*bHash(bPi+13.),bPo=step(.975,bHash(bPi+11.))*smoothstep(bPr,bPr*.4,length(fract(bPc)-.5-bPj*.5))*bFade;
  bTint*=1.-.3*bPo;
  diffuseColor.rgb*=mix(vec3(1.-.2*bCav),bTint,1.-bCart);
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+.12*bRug-.12*bCart+.08*bPo,.05,1.);
  #endif
  diffuseColor.rgb*=mix(.6,1.,smoothstep(0.,.65,abs(dot(normal,normalize(vViewPosition)))));`,BONE_AO=`
  { float bAo=1.-.5*bCav; reflectedLight.indirectDiffuse*=bAo; reflectedLight.indirectSpecular*=bAo; reflectedLight.directDiffuse*=1.-.12*bCav; }`,BONE_RAKE=`
  { vec3 bLd=normalize(vec3(-.55,.75,.35)); outgoingLight+=diffuseColor.rgb*max(dot(normal,bLd),0.)*.32*(1.-.5*bCav); }
#include <opaque_fragment>
  #ifdef BONE_MASK
  gl_FragColor.a=.99;
  #endif`;
function boneMat(){let m=of?new Fa({vertexColors:!0,side:Ve,shininess:30,specular:2500640}):new vn({vertexColors:!0,side:Ve,roughness:.5,metalness:0,clearcoat:.12,clearcoatRoughness:.4});
m.onBeforeCompile=t=>{of&&(t.fragmentShader="#define BONE_LITE\n"+t.fragmentShader);one&&(t.fragmentShader="#define BONE_MASK\n"+t.fragmentShader);t.vertexShader=t.vertexShader.replace(BONE_V[0],BONE_V[1]).replace(BONE_V[2],BONE_V[3]);
t.fragmentShader=t.fragmentShader.replace("#include <common>","#include <common>\n"+BONE_F).replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>"+BONE_N)
.replace("#include <clearcoat_normal_fragment_begin>","#include <clearcoat_normal_fragment_begin>\n  clearcoatNormal=normal;").replace("#include <aomap_fragment>","#include <aomap_fragment>"+BONE_AO).replace("#include <opaque_fragment>",BONE_RAKE)};
m.customProgramCacheKey=()=>"bone1";return m}
function CS(i,t){let e=dm.get(i);if(!e){let n=i.color.clone(),s=0,fb=0;t&&(/tendon/i.test(i.name)?(n.copy(RS),s=.2,fb=1):/ligament|bursa|cartilage|capsule/i.test(i.name)||(n.copy(wS).multiplyScalar(.94+[...i.name].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7)%13/100),s=.2)),e={r:Math.round(n.r*255),g:Math.round(n.g*255),b:Math.round(n.b*255),amp:s,fb},dm.set(i,e)}return e}
// Fibres set by hand where the data below gets them wrong (left side; x is mirrored on the right). Three numbers: their direction. A fourth
// one: the point they converge on. Abdominal wall (sheets wrapping the trunk, no narrow end): external oblique down and medially, internal
// oblique up and medially, transversus horizontal. Latissimus dorsi: its insertion surface in the data is the slip on the scapula, not
// the humerus.
var fDir={"External abdominal oblique muscle":[-.6,-.75,.25],"Internal abdominal oblique muscle":[-.6,.75,.25],"Transversus abdominis muscle":[-1,0,.3],"Latissimus dorsi muscle":[.19,1.36,0,1],"Platysma":[.35,-1,.1]};
// Attachment surfaces of a muscle (data/attach.json: centre and radius of its origin and insertion; which is which is not reliable there,
// only the places are). Its own (o, e), then for a head or part those of the whole muscle (po, pe: the heads of pectoralis major share
// one insertion). A side missing on the left is mirrored from the right.
var fAt={};function fibAt(id){let m=id.match(/^(.*)\.([lr])$/),r={};if(!m)return r;let par=m[1].match(/(?:head|part|belly) of (.+?)\)?$/),get=(nm,pre)=>{for(let[sd,sg]of[[m[2],1],[m[2]==="l"?"r":"l",-1]]){let v=fAt[nm+"."+sd];if(v)for(let[k,j]of[["o",0],["e",4]])r[pre+k]||v[j]==null||(r[pre+k]={p:new C(v[j]*sg,v[j+1],v[j+2]),r:v[j+3]})}};get(m[1],""),par&&get(par[1][0].toUpperCase()+par[1].slice(1),"p");return r}
function PS(i,t,e,n,id){let s=Math.max(1,Math.floor((n-e)/2e3)),r=0,o=0,a=0,c=0;for(let d=e;d<n;d+=s)o+=i[d*3],a+=i[d*3+1],c+=i[d*3+2],r++;o/=r,a/=r,c/=r;let l=[0,0,0,0,0,0];for(let d=e;d<n;d+=s){let g=i[d*3]-o,_=i[d*3+1]-a,m=i[d*3+2]-c;l[0]+=g*g,l[1]+=g*_,l[2]+=g*m,l[3]+=_*_,l[4]+=_*m,l[5]+=m*m}
let mul=v=>v.set(l[0]*v.x+l[1]*v.y+l[2]*v.z,l[1]*v.x+l[3]*v.y+l[4]*v.z,l[2]*v.x+l[4]*v.y+l[5]*v.z),u=new C(/\.r$/.test(id||"")?-.3:.3,1,.2).normalize();for(let d=0;d<40;d++){if(mul(u),!u.lengthSq()){u.set(0,1,0);break}u.normalize()}
let w2=new C().crossVectors(u,Math.abs(u.y)<.9?new C(0,1,0):new C(1,0,0)).normalize();for(let d=0;d<40;d++){mul(w2);w2.addScaledVector(u,-w2.dot(u));if(!w2.lengthSq())break;w2.normalize()}
// Flatness zs: thickness over width, 0.05 (sheet) to 1 (round). Sheets (zs < 0.5) keep a single across-fibre coordinate, their width in the
// sheet's plane, so fibres run unbroken over the bumps of the surface. ponytail: fibres widen where a sheet turns away from its mean plane
// (flank of the abdominal wall); unroll the sheet (arc length) if that shows.
let th=new C().crossVectors(u,w2);th.lengthSq()<.5&&th.set(0,0,0);let l3=th.lengthSq()?mul(th.clone()).dot(th):0,l2=w2.lengthSq()?mul(w2.clone()).dot(w2):0,zs=l2>0?Math.min(1,Math.max(.05,(Math.sqrt(l3/l2)-.15)*1.6)):1,fx=id&&fDir[id.replace(/\.[lr]$/,"")];fx&&(zs=Math.min(zs,.3));
// Fan sheets with no attachment data: fibres converge toward the narrower end. For each candidate axis in the sheet's plane compare
// the spread of its two end slices. Sheets only: on a round muscle any crosswise direction ends in a narrow slice. On a narrow sheet
// (width under a third of the length) the axis must stay near its length: across a strap that tapers into a tendon, one edge slice is
// shorter than the other.
let best=null,cd=[],q=new C;let l1=mul(u.clone()).dot(u);for(let k=0;k<16&&zs<.5;k++){if(l2<.12*l1&&Math.abs(Math.sin(k*Math.PI/16))>.4)continue;let A=u.clone().multiplyScalar(Math.cos(k*Math.PI/16)).addScaledVector(w2,Math.sin(k*Math.PI/16));if(!A.lengthSq())continue;let t0=1/0,t1=-1/0;for(let d=e;d<n;d+=s){let x=(i[d*3]-o)*A.x+(i[d*3+1]-a)*A.y+(i[d*3+2]-c)*A.z;x<t0&&(t0=x),x>t1&&(t1=x)}let L=t1-t0;if(!(L>0))continue;let sl=[[0,new C,0],[0,new C,0]];for(let d=e;d<n;d+=s){let x=(i[d*3]-o)*A.x+(i[d*3+1]-a)*A.y+(i[d*3+2]-c)*A.z,k=x<t0+L*.2?0:x>t1-L*.2?1:-1;k<0||(sl[k][0]++,sl[k][1].add(q.set(i[d*3],i[d*3+1],i[d*3+2])))}if(!sl[0][0]||!sl[1][0])continue;for(let z of sl)z[1].divideScalar(z[0]);for(let d=e;d<n;d+=s){let x=(i[d*3]-o)*A.x+(i[d*3+1]-a)*A.y+(i[d*3+2]-c)*A.z,k=x<t0+L*.2?0:x>t1-L*.2?1:-1;if(k<0)continue;q.set(i[d*3],i[d*3+1],i[d*3+2]).sub(sl[k][1]);let h=q.dot(A);sl[k][2]+=q.lengthSq()-h*h}let W=sl.map(z=>Math.sqrt(z[2]/z[0])),nk=W[0]<W[1]?0:1,rr=W[nk]/Math.max(W[1-nk],1e-9);cd.push({rr,A:A.clone().multiplyScalar(nk?1:-1),end:sl[nk][1],D:Math.abs(sl[1][1].clone().sub(sl[0][1]).dot(A)),L})}for(let z of cd)(!best||z.rr<best.rr)&&(best=z);
// Re-aim the fibre axis; the thickness axis stays the muscle's own normal (least spread), made perpendicular to the new axis.
let aim=A=>{u=A.clone().normalize();th.lengthSq()&&(th.addScaledVector(u,-th.dot(u)),th.lengthSq()<1e-6?th.set(0,0,0):th.normalize())},c0=new C(o,a,c),sx=/\.r$/.test(id)?-1:1,ap=null,ax=null;
// Where the fibres go, in order of trust: set by hand, from the attachment surfaces, from the shape alone. A surface counts if it lies on
// the muscle (within 3 cm). A head with one surface of its own borrows the whole muscle's farthest one.
let near=P=>{for(let d=e;d<n;d+=s)if(q.set(i[d*3],i[d*3+1],i[d*3+2]).distanceToSquared(P.p)<9e-4)return!0},A=fx||!id?{}:fibAt(id),own=[A.o,A.e].filter(P=>P&&near(P)),par=[A.po,A.pe].filter(P=>P&&near(P)),pk=own.length>1?own:own.length?[own[0],par.sort((x,y)=>y.p.distanceTo(own[0].p)-x.p.distanceTo(own[0].p))[0]].filter(Boolean):par;
pk.sort((x,y)=>x.r-y.r);fx&&(fx[3]?pk=[{p:new C(fx[0]*sx,fx[1],fx[2]),r:.01,k:1}]:aim(new C(fx[0]*sx,fx[1],fx[2])));
// From the narrower surface N, fibres run to the other one (or to the middle of the muscle). On a sheet they fan out from N when N is
// small next to the far end of the muscle and that end is the wide one (pectoral, lower trapezius, gluteus medius): rays from a point
// just behind N. A strap that narrows again at the far end keeps parallel fibres, which follow its outline.
if(pk.length){let N=pk[0],d=(pk[1]?pk[1].p:c0).clone().sub(N.p).normalize(),x0=1/0,x1=-1/0,X=k=>q.set(i[k*3],i[k*3+1],i[k*3+2]).sub(N.p).dot(d);for(let k=e;k<n;k+=s){let x=X(k);x<x0&&(x0=x),x>x1&&(x1=x)}let wA=0,nA=0,wF=0,xF=0,nF=0;for(let k=e;k<n;k+=s){let x=X(k),w=q.lengthSq()-x*x;wA+=w,nA++,x>x1-.2*(x1-x0)&&(wF+=w,xF+=x,nF++)}wA=Math.sqrt(wA/nA),wF=Math.sqrt(wF/nF),xF/=nF;
zs<.5&&(N.k||N.r<.4*wF&&wF>=wA)?(ax=d,ap=N.p.clone().addScaledVector(d,-Math.max(xF*N.r/(wF-N.r),.08*xF))):d.lengthSq()&&aim(d)}
else if(!fx&&best&&best.rr<.4)ax=best.A.clone().negate(),ap=best.end.clone().addScaledVector(best.A,Math.max(best.D*best.rr/(1-best.rr),best.L*.12));
if(ap){let L0=q.copy(c0).sub(ap).dot(ax),f=th.lengthSq()?th.clone().addScaledVector(ax,-th.dot(ax)).normalize():new C().crossVectors(ax,Math.abs(ax.y)<.9?new C(0,1,0):new C(1,0,0)).normalize(),h=new C().crossVectors(f,ax).normalize();for(let d=e;d<n;d++){q.set(i[d*3],i[d*3+1],i[d*3+2]).sub(ap);let al=Math.max(q.dot(ax),L0*.1),k=L0/al;t[d*4]=al,t[d*4+1]=q.dot(h)*k,t[d*4+2]=0}return}
let f=th.lengthSq()?th:new C().crossVectors(u,Math.abs(u.y)<.9?new C(0,1,0):new C(1,0,0)).normalize(),h=new C().crossVectors(f,u).normalize();
// Ring muscles around an opening (orbicularis oculi, sphincters): fibres circle its centre, so the across-fibre coordinate is the distance to it.
if(/orbicularis oculi|sphincter/i.test(id)){for(let d=e;d<n;d++)q.set(i[d*3],i[d*3+1],i[d*3+2]).sub(c0),t[d*4]=0,t[d*4+1]=Math.hypot(q.dot(u),q.dot(h)),t[d*4+2]=0;return}
for(let d=e;d<n;d++){let g=i[d*3],_=i[d*3+1],m=i[d*3+2];t[d*4]=g*u.x+_*u.y+m*u.z,t[d*4+1]=g*h.x+_*h.y+m*h.z,t[d*4+2]=zs<.5?0:(g*f.x+_*f.y+m*f.z)*zs}fibSt(t,e,n,zs<.5),zs<.5||fibRd(t,e,n,zs)}
// Round muscles: the shader keeps only the angle around the fibre axis, laid on a circle of the muscle's mean radius (stored in x; a
// negative amplitude flags it). Fibres then run unbroken over the bumps of the surface and converge where the muscle narrows.
function fibRd(t,e,n,zs){let a=0,b=0;for(let d=e;d<n;d++)a+=t[d*4+1]**2,b+=(t[d*4+2]/zs)**2;a=Math.sqrt(a/(n-e)),b=Math.sqrt(b/(n-e));if(!(a>0&&b>0))return;for(let d=e;d<n;d++)t[d*4]=a*Math.SQRT2,t[d*4+2]*=a/b/zs,t[d*4+3]*=-1}
// Slice coordinates: centre each slice across the fibre axis and (wide) scale its width to the muscle's mean width.
// A fibre keeps its relative place from end to end, so fibres follow a bulging belly and converge into narrow tendons. Centre and width
// are smooth cubic fits along the axis: piecewise values would put a kink in every fibre at each slice boundary.
function fibSt(t,e,n,wide){let x0=1/0,x1=-1/0;for(let d=e;d<n;d++){let x=t[d*4];x<x0&&(x0=x),x>x1&&(x1=x)}if(!(x1>x0))return;let X=d=>(t[d*4]-x0)/(x1-x0)*2-1,fit=f=>{let A=new Float64Array(16),b=new Float64Array(4);for(let d=e;d<n;d++){let x=X(d),p=[1,x,x*x,x*x*x],v=f(d);for(let r=0;r<4;r++){b[r]+=p[r]*v;for(let c=0;c<4;c++)A[r*4+c]+=p[r]*p[c]}}for(let r=0;r<4;r++)A[r*5]+=1e-9*(A[0]+1);for(let c=0;c<4;c++){let m=c;for(let r=c+1;r<4;r++)Math.abs(A[r*4+c])>Math.abs(A[m*4+c])&&(m=r);for(let k=0;k<4;k++)[A[c*4+k],A[m*4+k]]=[A[m*4+k],A[c*4+k]];[b[c],b[m]]=[b[m],b[c]];for(let r=0;r<4;r++){if(r===c)continue;let g=A[r*4+c]/A[c*5];for(let k=0;k<4;k++)A[r*4+k]-=g*A[c*4+k];b[r]-=g*b[c]}}let q=[0,1,2,3].map(r=>b[r]/A[r*5]);return d=>{let x=X(d);return q[0]+x*(q[1]+x*(q[2]+x*q[3]))}};
for(let k=1;k<3;k++){let m=fit(d=>t[d*4+k]),mv=new Float64Array(n-e);for(let d=e;d<n;d++)mv[d-e]=m(d);for(let d=e;d<n;d++)t[d*4+k]-=mv[d-e];if(k>1||!wide)continue;let G=0;for(let d=e;d<n;d++)G+=t[d*4+k]**2;G=Math.sqrt(G/(n-e));if(!(G>0))continue;let r2=fit(d=>t[d*4+k]**2),sc=new Float64Array(n-e);for(let d=e;d<n;d++)sc[d-e]=G/Math.max(Math.sqrt(Math.max(r2(d),0)),G/3);for(let d=e;d<n;d++)t[d*4+k]*=sc[d-e]}}
// Flat-shaded structures (each triangle with its own three vertices and its face normal: external oblique, multifidus) show as facets.
// Give the vertices that share a position one normal, the area-weighted mean of their faces.
function nWeld(p,o,l,i0,i1){for(let j=i0;j<Math.min(i1,i0+90);j+=3){let a=l[j]*3,b=l[j+1]*3,c=l[j+2]*3;for(let k=0;k<3;k++)if(o[a+k]!==o[b+k]||o[a+k]!==o[c+k])return}
let m=new Map,K=v=>p[v]+","+p[v+1]+","+p[v+2];for(let j=i0;j<i1;j+=3){let a=l[j]*3,b=l[j+1]*3,c=l[j+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,g=nx*o[a]+ny*o[a+1]+nz*o[a+2]<0?-1:1;for(let v of[a,b,c]){let k=K(v),t=m.get(k);t||m.set(k,t=[0,0,0]),t[0]+=nx*g,t[1]+=ny*g,t[2]+=nz*g}}
for(let j=i0;j<i1;j++){let v=l[j]*3,t=m.get(K(v)),h=Math.hypot(t[0],t[1],t[2]);h&&(o[v]=t[0]/h*32767,o[v+1]=t[1]/h*32767,o[v+2]=t[2]/h*32767)}}
// ---- Phase 1 anatomical fixes (thoracic wall, axilla, shoulder, arm, abdominal wall). Vessels and nerves are moved after decoding,
// against the real surfaces of the muscles they must lie on or under; the Draco data stay as they are, so models/ and lite/ match.
// Ray casts through muscle volumes. Each triangle is projected to (s, t, depth) by proj and bucketed by its (s, t) footprint; a query
// point gives the line of constant (s, t) through it, and the function returns where that line is inside the meshes: sorted
// [enter, exit] depth intervals (union of all parts). Faces are told apart by their outward normal (orientation fixed from each mesh's
// signed volume, or given as sg for a cropped part): facing toward decreasing depth = entering. dir(x, y, z, out) is the unit direction of increasing depth. open: the line
// starts at depth 0 inside the volume (a bone around the axis), so an exit met first closes an interval from 0. open = 2: an open sheet
// (a fascia), the sorted crossing depths themselves.
function p1Ray(parts,proj,dir,cell,open){let M=new Map,q=[0,0,0],D=[0,0,0],T=[];
for(let{pos:P,idx:I,i0,i1,sg:S0}of parts){let V=0;if(!S0)for(let t=i0;t<i1;t+=3){let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;V+=P[a]*((P[b+1]-P[a+1])*(P[c+2]-P[a+2])-(P[b+2]-P[a+2])*(P[c+1]-P[a+1]))+P[a+1]*((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]))+P[a+2]*((P[b]-P[a])*(P[c+1]-P[a+1])-(P[b+1]-P[a+1])*(P[c]-P[a]))}let sg=S0||(V<0?-1:1);
for(let t=i0;t<i1;t+=3){let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
dir((P[a]+P[b]+P[c])/3,(P[a+1]+P[b+1]+P[c+1])/3,(P[a+2]+P[b+2]+P[c+2])/3,D);let f=((uy*vz-uz*vy)*D[0]+(uz*vx-ux*vz)*D[1]+(ux*vy-uy*vx)*D[2])*sg,r=new Float64Array(10);
for(let k=0;k<3;k++){let v=I[t+k]*3;proj(P[v],P[v+1],P[v+2],q);r[k*3]=q[0];r[k*3+1]=q[1];r[k*3+2]=q[2]}r[9]=f;
let j=T.push(r)-1,s0=Math.floor(Math.min(r[0],r[3],r[6])/cell),s1=Math.floor(Math.max(r[0],r[3],r[6])/cell),t0=Math.floor(Math.min(r[1],r[4],r[7])/cell),t1=Math.floor(Math.max(r[1],r[4],r[7])/cell);
if((s1-s0+1)*(t1-t0+1)>400)continue;for(let s=s0;s<=s1;s++)for(let u=t0;u<=t1;u++){let k=s+","+u;(M.get(k)||M.set(k,[]).get(k)).push(j)}}}
return(x,y,z)=>{proj(x,y,z,q);let S=q[0],U=q[1],l=M.get(Math.floor(S/cell)+","+Math.floor(U/cell)),h=[];if(!l)return h;
for(let j of l){let r=T[j],d=(r[4]-r[7])*(r[0]-r[6])+(r[6]-r[3])*(r[1]-r[7]);if(!d)continue;let a=((r[4]-r[7])*(S-r[6])+(r[6]-r[3])*(U-r[7]))/d,b=((r[7]-r[1])*(S-r[6])+(r[0]-r[6])*(U-r[7]))/d,c=1-a-b;
a>=0&&b>=0&&c>=0&&h.push([a*r[2]+b*r[5]+c*r[8],r[9]])}h.sort((u,v)=>u[0]-v[0]);let o=[],k=0,s0=0;if(open===2)return h.map(v=>v[0]);for(let[d,f]of h)f<0?k++||(s0=d):k>0?--k||o.push([s0,d]):open&&o.push([0,d]);return o}}
// Projections. Front: the pectorals face forward, depth = z (anterior). Radial: the lateral wall of the thorax, depth = distance to the
// trunk's vertical axis (x = 0, the model's plane of symmetry; z = zc), (s, t) = (arc length on a circle of radius r0, height).
var p1Front=(x,y,z,q)=>(q[0]=x,q[1]=y,q[2]=z,q),p1Rad=(zc,r0)=>(x,y,z,q)=>(q[0]=Math.atan2(z-zc,Math.abs(x))*r0,q[1]=y,q[2]=Math.hypot(x,z-zc),q);
// Bounds for a vertex at depth d: allowed range [lo, hi] less the inside of the volumes `ins` (each kept clear by m). The free stretch
// nearest to d is returned; when nothing is free (two muscles that touch or overlap in the model) the middle of [lo, hi] is the
// target, so the tube lies along their contact; pf < 0 keeps it at lo instead (out of the lower muscle), pf > 0 at hi.
function p1Gap(d,ins,lo,hi,m,pf){let g=[],a=lo;for(let[u,v]of ins){if(v+m<=a)continue;if(u-m>=hi)break;u-m>a&&g.push([a,u-m]);a=Math.max(a,v+m)}a<hi&&g.push([a,hi]);
let b=null,bd=1/0;for(let[u,v]of g){let e=d<u?u-d:d>v?d-v:0;e<bd&&(bd=e,b=[u,v])}return b||(pf<0?[lo,lo]:pf>0?[hi,hi]:lo>-1/0&&hi<1/0?[(lo+hi)/2,(lo+hi)/2]:[lo,hi])}
// Deep face of the outermost layer of a muscle on that line: its top interval, merged downward through gaps under 3 mm.
function p1Deep(ins){let i=ins.length-1,a=ins[i][0];for(;i>0&&a-ins[i-1][1]<.003;i--)a=ins[i-1][0];return a}
var p1Merge=(...L)=>{let a=[].concat(...L).sort((u,v)=>u[0]-v[0]),o=[];for(let v of a)o.length&&v[0]<=o[o.length-1][1]?o[o.length-1][1]=Math.max(o[o.length-1][1],v[1]):o.push([v[0],v[1]]);return o};
// Tube radius of a mesh: r = 2 V / A (cylinder: V = pi r^2 L, A = 2 pi r L). Vessel meshes are open at their ends, so the volume is taken
// from the mesh's own centroid, which keeps the missing end caps' share small.
function p1Radius(P,I,i0,i1){let V=0,A=0,o=[0,0,0],n=0;for(let t=i0;t<i1;t++)for(let k=0;k<3;k++)o[k]+=P[I[t]*3+k],n+=k?0:1;o=o.map(v=>v/n);
for(let t=i0;t<i1;t+=3){let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;A+=Math.hypot(nx,ny,nz)/2;V+=((P[a]-o[0])*nx+(P[a+1]-o[1])*ny+(P[a+2]-o[2])*nz)/6}return A>0?Math.min(.004,Math.max(2e-4,2*Math.abs(V)/A)):.001}
// Move the vertices v0..v1 of a vessel or nerve so that each one's depth (along dir) stays within the bounds [lo, hi] that
// lim(x, y, z, d, k) returns for vertex k (null where nothing constrains it). The whole cross-section moves together: each vertex takes the strongest
// push found within 2.5 radii (the far side of the tube). The push spreads with a smooth falloff over `reach` metres, so the path bends
// gently around the muscle instead of stepping at its edge, and fades to zero within 6 mm of the anchors (the parent vessel the structure must
// stay attached to). Passes with a shrinking falloff: the wide one bends the path, the narrow ones take back what it overshot.
// Returns how many vertices still miss their bounds by more than half a radius. ponytail: hash grid neighbours, a few thousand vertices.
function p1Push(P,v0,v1,lim,dir,depth,r,reach,anchors){let n=v1-v0,D=[0,0,0],aw=new Float32Array(n).fill(1);
if(anchors&&anchors.length)for(let k=0;k<n;k++){let i=(v0+k)*3,dm=1/0;for(let A of anchors)for(let j=A.v0;j<A.v1;j++){let d2=(A.pos[j*3]-P[i])**2+(A.pos[j*3+1]-P[i+1])**2+(A.pos[j*3+2]-P[i+2])**2;d2<dm&&(dm=d2)}let f=Math.min(1,Math.sqrt(dm)/P1_FADE);aw[k]=f*f*(3-2*f)}
let grid=R=>{let g=new Map,K=(x,y,z)=>Math.floor(x/R)+","+Math.floor(y/R)+","+Math.floor(z/R);for(let k=0;k<n;k++){let i=(v0+k)*3,key=K(P[i],P[i+1],P[i+2]);(g.get(key)||g.set(key,[]).get(key)).push(k)}
return(k,f)=>{let i=(v0+k)*3,cx=Math.floor(P[i]/R),cy=Math.floor(P[i+1]/R),cz=Math.floor(P[i+2]/R);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){let l=g.get(cx+a+","+(cy+b)+","+(cz+c));if(l)for(let m of l){let j=(v0+m)*3,d2=(P[j]-P[i])**2+(P[j+1]-P[i+1])**2+(P[j+2]-P[i+2])**2;d2<R*R&&f(m,d2)}}}};
let need=k=>{let i=(v0+k)*3,d=depth(P[i],P[i+1],P[i+2]),b=lim(P[i],P[i+1],P[i+2],d,k);if(!b)return 0;let[lo,hi]=b;return lo>hi?(lo+hi)/2-d:d<lo?lo-d:d>hi?hi-d:0},rc=Math.max(2.5*r,.0015);
for(let R of[reach,reach/2,reach/4,rc,rc]){let s=new Float32Array(n),c=new Float32Array(n);for(let k=0;k<n;k++)s[k]=need(k);
// Strongest push within the cross-section (back and out kept apart, then summed: a tube squeezed between two sheets takes both).
let g=grid(rc);for(let k=0;k<n;k++){let lo=0,hi=0;g(k,m=>{lo=Math.min(lo,s[m]),hi=Math.max(hi,s[m])});c[k]=lo+hi}
let G=grid(R);for(let k=0;k<n;k++){let a=0,t=0;G(k,(m,d2)=>{let q=1-d2/(R*R);q*=q;a+=q*c[m];t+=q});let v=t?a/t:0,q=c[k];q<0&&v>q&&(v=q),q>0&&v<q&&(v=q),s[k]=v*aw[k]}
for(let k=0;k<n;k++){let i=(v0+k)*3;dir(P[i],P[i+1],P[i+2],D);P[i]+=D[0]*s[k];P[i+1]+=D[1]*s[k];P[i+2]+=D[2]*s[k]}}
let bad=0,tot=0,mx=0;for(let k=0;k<n;k++){let i=(v0+k)*3;if(!lim(P[i],P[i+1],P[i+2],depth(P[i],P[i+1],P[i+2]),k))continue;tot++;let e=Math.abs(need(k));e>Math.max(.5*r,3e-4)&&bad++;mx=Math.max(mx,e)}return{tot,bad,max:mx}}
// The fixes. Each: target structure (id), or several moved as one (ids: a nerve plexus, so its parts stay joined), the muscles it is
// placed against (refs), the parents it stays attached to (anchors, used when loaded), and run(T, R, A) with T the target part, R / A
// the ref / anchor parts by name. A part: {pos, idx, v0, v1, i0, i1}; a group target also has who[k], the index in ids of vertex k.
var P1_PM=["Sternocostal head of pectoralis major muscle","Clavicular head of pectoralis major muscle","(Abdominal part of pectoralis major muscle)"],
P1_ZF=(x,y,z,o)=>(o[0]=0,o[1]=0,o[2]=1,o),P1_Z=(x,y,z)=>z,P1_M=3e-4,P1_C=.004,P1_FADE=.006,
P1_SA="Serratus anterior muscle",P1_SS="Subscapularis muscle",P1_TM="Teres major muscle",P1_LD="Latissimus dorsi muscle",P1_pm="Pectoralis minor muscle",
P1_IC=["Innermost intercostal muscles","Internal intercostal muscles","External intercostal muscles"],P1_BI=["Long head of biceps brachii","Short head of biceps brachii"],
P1_DE=["Clavicular part of deltoid muscle","Acromial part of deltoid muscle"],P1_BR="Brachialis muscle",P1_CB="Coracobrachialis muscle",P1_HU="Humerus",
P1_PX=["Roots of brachial plexus","Superior trunk of brachial plexus","Middle trunk of brachial plexus","Inferior trunk of brachial plexus","Anterior division of superior trunk of brachial plexus","Anterior division of middle trunk of brachial plexus","Anterior division of inferior trunk of brachial plexus","Posterior division of superior trunk of brachial plexus","Posterior division of middle trunk of brachial plexus","Posterior division of inferior trunk of brachial plexus"],
P1_SN=["Superior subscapular nerve","Inferior subscapular nerve"];
// Ray structures are built once per muscle set and projection, shared by every fix that uses them, and dropped when the queue is done.
// The key carries the side (sign of x of the first vertex): the left and right limbs are mirrored chunks with the same layout, and
// without it the right arm reused the left arm's rays (its fixes then did nothing).
var p1RC=new Map;function p1C(key,L,proj,dir,open){let k=key+(open?"o"+open:"")+"|"+L.map(p=>p.pos.length+":"+p.v0+":"+p.i0+(p.pos[p.v0*3]<0?"r":"")).join(","),r=p1RC.get(k);r||p1RC.set(k,r=p1Ray(L,proj,dir,P1_C,open));return r}
var p1Top=I=>I.length?I[I.length-1][1]:-1/0;
// Pectoral region: rays front to back (depth = z).
var p1Pec=R=>[p1C("front",P1_PM.map(k=>R[k]),p1Front,P1_ZF),p1C("front",[R[P1_pm]],p1Front,P1_ZF)];
// Thoracic lateral wall: radial depth around the trunk axis, centred on the serratus anterior (z centre of its bounding box, mean radius).
function p1Wall(sa){let z0=1/0,z1=-1/0,r=0,n=0,P=sa.pos;for(let i=sa.v0;i<sa.v1;i++)z0=Math.min(z0,P[i*3+2]),z1=Math.max(z1,P[i*3+2]);let zc=(z0+z1)/2;
for(let i=sa.v0;i<sa.v1;i++)r+=Math.hypot(P[i*3],P[i*3+2]-zc),n++;let dir=(x,y,z,o)=>{let L=Math.hypot(x,z-zc)||1;return o[0]=x/L,o[1]=0,o[2]=(z-zc)/L,o},proj=p1Rad(zc,r/n),key="wall"+P.length+":"+sa.v0;
return{proj,dir,depth:(x,y,z)=>Math.hypot(x,z-zc),ray:L=>p1C(key,L,proj,dir)}}
// Arm: radial depth from the shaft axis of the humerus (its principal axis through its centroid); (s, t) = (arc length around the axis,
// measured from the front so the seam is behind the bone, position along it).
function p1Hum(h){let P=h.pos,c=[0,0,0],n=h.v1-h.v0;for(let i=h.v0;i<h.v1;i++)for(let k=0;k<3;k++)c[k]+=P[i*3+k]/n;let M=[0,0,0,0,0,0,0,0,0];
for(let i=h.v0;i<h.v1;i++){let d=[0,1,2].map(k=>P[i*3+k]-c[k]);for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=d[a]*d[b]}let a=[0,1,0];
for(let it=0;it<50;it++){let v=[0,1,2].map(r=>M[r*3]*a[0]+M[r*3+1]*a[1]+M[r*3+2]*a[2]),L=Math.hypot(...v);a=v.map(x=>x/L)}
let e1=[-a[2]*a[0],-a[2]*a[1],1-a[2]*a[2]],L1=Math.hypot(...e1);e1=e1.map(x=>x/L1);let e2=[a[1]*e1[2]-a[2]*e1[1],a[2]*e1[0]-a[0]*e1[2],a[0]*e1[1]-a[1]*e1[0]],r0=.015,
loc=(x,y,z)=>{let d=[x-c[0],y-c[1],z-c[2]],t=d[0]*a[0]+d[1]*a[1]+d[2]*a[2],u=[d[0]-t*a[0],d[1]-t*a[1],d[2]-t*a[2]];return[t,u]},key="hum"+P.length+":"+h.v0,
proj=(x,y,z,q)=>{let[t,u]=loc(x,y,z);return q[0]=Math.atan2(u[0]*e2[0]+u[1]*e2[1]+u[2]*e2[2],u[0]*e1[0]+u[1]*e1[1]+u[2]*e1[2])*r0,q[1]=t,q[2]=Math.hypot(...u),q},
dir=(x,y,z,o)=>{let u=loc(x,y,z)[1],L=Math.hypot(...u)||1;return o[0]=u[0]/L,o[1]=u[1]/L,o[2]=u[2]/L,o};
return{proj,dir,depth:(x,y,z)=>Math.hypot(...loc(x,y,z)[1]),ray:(L,open)=>p1C(key,L,proj,dir,open)}}
// On the outer face of serratus anterior (deepest point `off` radii off it, or off the intercostal muscles where the serratus is absent),
// clear of the muscles `ob` they run under or beside. Where no serratus or intercostal lies on the ray but an obstacle does, the nearest
// free place outside it.
function p1OnWall(T,R,A,ob,an,off,ic){let W=p1Wall(R[P1_SA]),sa=W.ray([R[P1_SA]]),o=ob.length&&W.ray(ob.map(k=>R[k])),w=ic&&W.ray(P1_IC.map(k=>R[k]));
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let c=sa(x,y,z),t=Math.max(p1Top(c),w?p1Top(w(x,y,z)):-1/0),O=o?o(x,y,z):[];return t>-1/0?p1Gap(d,O,t+off*T.r,1/0,P1_M):O.length?p1Gap(d,O,-1/0,1/0,P1_M):null},W.dir,W.depth,T.r,.012,an.map(k=>A[k]).filter(Boolean))}
var p1Fix=[
// 1A-1. Lateral pectoral nerve (course: « nerf pectoral supérieur »): under the deep face of pectoralis major, on pectoralis minor.
// 1B. Pectoral branches of the thoraco-acromial artery: same interpectoral plane, still joined to their trunk. Where the two muscles touch
// they stay on pectoralis minor (course: the branch supplies pectoralis minor, then « traverse le grand pectoral »).
...[["Lateral pectoral nerve",[]],["Pectoral branches of thoraco-acromial artery",["Thoraco-acromial artery"]]].map(([id,an])=>({id,refs:[...P1_PM,P1_pm],anchors:an,run(T,R,A){let[PM,pm]=p1Pec(R);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let a=PM(x,y,z),b=pm(x,y,z);if(!a.length&&!b.length)return null;
return p1Gap(d,p1Merge(a,b),b.length?p1Top(b)+P1_M:-1/0,a.length?p1Deep(a)-P1_M:1/0,P1_M,an.length?-1:0)},P1_ZF,P1_Z,T.r,.012,an.map(k=>A[k]).filter(Boolean))}})),
// 1A-3. Medial pectoral nerve: behind pectoralis minor, through it (back to front) halfway down its stretch over the muscle, then between
// it and the deep face of pectoralis major. The nerve runs downward, so "proximal" is above the middle height yp of that stretch.
{id:"Medial pectoral nerve",refs:[...P1_PM,P1_pm],run(T,R){let[PM,pm]=p1Pec(R),y0=1/0,y1=-1/0,P=T.pos;
for(let i=T.v0;i<T.v1;i++)pm(P[i*3],P[i*3+1],P[i*3+2]).length&&(y0=Math.min(y0,P[i*3+1]),y1=Math.max(y1,P[i*3+1]));let yp=(y0+y1)/2;
return p1Push(P,T.v0,T.v1,(x,y,z,d)=>{let a=PM(x,y,z),b=pm(x,y,z),hi=a.length?p1Deep(a)-P1_M:1/0;if(!a.length&&!b.length)return null;
return b.length?y>yp?p1Gap(d,p1Merge(a,b),-1/0,b[0][0]-P1_M,P1_M):p1Gap(d,p1Merge(a,b),p1Top(b)+P1_M,hi,P1_M):p1Gap(d,a,-1/0,hi,P1_M)},P1_ZF,P1_Z,T.r,.008)}},
// 1A-4/5. Lateral thoracic vein and artery, thoracodorsal vein: centre 1.5 radii out from the serratus anterior (the artery also off the
// intercostal muscles below the serratus), clear of the pectorals near the axilla.
// 1B. Thoracodorsal artery, subscapular vein: same outer face, in the posterior axillary space (clear of subscapularis, teres major and
// latissimus dorsi), next to the thoracodorsal nerve and vein.
...[["Lateral thoracic vein",["Axillary vein"],[P1_pm]],["Thoracodorsal vein",["Subscapular vein","Axillary vein"],[P1_pm,...P1_PM]],["Lateral thoracic artery",["Axillary artery"],[P1_pm],1],
["Thoracodorsal artery",["Subscapular artery"],[P1_SS,P1_TM,P1_LD]],["Subscapular vein",["Axillary vein"],[P1_SS,P1_TM,P1_LD]]].map(([id,an,ob,ic])=>({id,refs:[P1_SA,...ob,...(ic?P1_IC:[])],anchors:an,run(T,R,A){return p1OnWall(T,R,A,ob,an,.5,ic)}})),
// 1A-6. Long thoracic nerve: pressed on the outer face of serratus anterior (deepest point 0.1 to 2.4 radii off it), outside latissimus
// dorsi. Thoracodorsal nerve: outside serratus anterior and under the deep face of latissimus dorsi.
{id:"Long thoracic nerve",refs:[P1_SA,P1_LD],run(T,R){let W=p1Wall(R[P1_SA]),sa=W.ray([R[P1_SA]]),ld=W.ray([R[P1_LD]]);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let c=sa(x,y,z);if(!c.length)return null;let t=p1Top(c);return p1Gap(d,ld(x,y,z),t+.1*T.r,t+2.4*T.r,P1_M)},W.dir,W.depth,T.r,.012)}},
{id:"Thoracodorsal nerve",refs:[P1_SA,P1_LD],run(T,R){let W=p1Wall(R[P1_SA]),sa=W.ray([R[P1_SA]]),ld=W.ray([R[P1_LD]]);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let c=sa(x,y,z),l=ld(x,y,z);if(!c.length&&!l.length)return null;return p1Gap(d,p1Merge(c,l),c.length?p1Top(c)+.3*T.r:-1/0,l.length?l[0][0]-P1_M:1/0,P1_M)},W.dir,W.depth,T.r,.012)}},
// 1B. Brachial plexus in the neck: trunks and divisions out of the omohyoid, which crosses them (course: superior trunk above its tendon,
// inferior trunk against the clavicle), to the nearest free side. Roots, trunks and divisions move as one so they stay joined.
{ids:P1_PX,refs:["Omohyoid muscle"],run(T,R){let o=p1C("front",[R["Omohyoid muscle"]],p1Front,P1_ZF);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let I=o(x,y,z);return I.length?p1Gap(d,I,-1/0,1/0,P1_M):null},P1_ZF,P1_Z,T.r,.012)}},
// 1B. Posterior cord, divisions and subscapular nerves in the axilla: out of the serratus anterior. The subscapular nerves lie on the
// front of subscapularis (course: « à la face antérieure de la scapula »), between it and the serratus (the two overlap a few mm in the
// model: the nerves then sit on the serratus, in the subscapularis' front layer); the plexus parts in the axilla.
// Moved as one, attached to the nerves that leave them (axillary, radial, thoracodorsal).
{ids:[...P1_PX.slice(1),"Posterior cord of brachial plexus",...P1_SN],refs:[P1_SA,P1_SS,P1_TM],anchors:["Axillary nerve","Radial nerve"],run(T,R,A){let W=p1Wall(R[P1_SA]),sa=W.ray([R[P1_SA]]),ss=W.ray([R[P1_SS],R[P1_TM]]),nS=T.ids.length-2;
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d,k)=>{let c=sa(x,y,z);if(!c.length)return null;let s=ss(x,y,z),O=p1Merge(c,s);return T.who[k]>=nS?p1Gap(d,O,p1Top(c)+.3*T.r,s.length?s[0][0]-P1_M:1/0,P1_M,-1):p1Gap(d,O,p1Top(c)+.5*T.r,1/0,P1_M)},W.dir,W.depth,T.r,.012,this.anchors.map(k=>A[k]).filter(Boolean))}},
// 1B. Anterior circumflex humeral artery and vein: deep to the deltoid, on the front of the surgical neck, under the tendons of
// coracobrachialis and the short head of biceps (course: « passe au-devant de l'humérus, en dessous des tendons du coraco-brachial et
// du chef court du biceps »). Where the deltoid covers them.
...[["Anterior circumflex humeral artery","Axillary artery"],["Anterior circumflex humeral vein","Axillary vein"]].map(([id,an])=>({id,refs:[P1_HU,...P1_DE,P1_CB,...P1_BI],anchors:[an],run(T,R,A){
let H=p1Hum(R[P1_HU]),de=H.ray(P1_DE.map(k=>R[k])),hu=H.ray([R[P1_HU]],1),tn=H.ray([R[P1_CB],...P1_BI.map(k=>R[k])]);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let D=de(x,y,z);if(!D.length)return null;let b=hu(x,y,z);return p1Gap(d,p1Merge(D,b,tn(x,y,z)),b.length?p1Top(b)+.5*T.r:-1/0,D[0][0]-P1_M,P1_M)},H.dir,H.depth,T.r,.01,[A[an]].filter(Boolean))}})),
// 1B. Musculocutaneous nerve: after piercing coracobrachialis (left as it is), between biceps in front and brachialis behind (course:
// « chemine entre le muscle brachial et le muscle biceps brachial »).
{id:"Musculocutaneous nerve",refs:[P1_HU,...P1_BI,P1_BR],run(T,R){let H=p1Hum(R[P1_HU]),bi=H.ray(P1_BI.map(k=>R[k])),br=H.ray([R[P1_BR]]);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let B=bi(x,y,z),b=br(x,y,z);if(!B.length&&!b.length)return null;return p1Gap(d,p1Merge(B,b),b.length?p1Top(b)+P1_M:-1/0,B.length?B[0][0]-P1_M:1/0,P1_M)},H.dir,H.depth,T.r,.012)}},
// 1C. Median and ulnar nerves in the arm: with the brachial artery in the medial bicipital groove, medial to coracobrachialis and the
// biceps (only the musculocutaneous nerve pierces coracobrachialis). In the model both nerves run 1.5 to 2 cm lateral to the artery,
// inside the medial edge of the two muscles. Their stretch along the muscles is brought against the artery (centres 4.5 mm apart):
// the median nerve in front of it, on its lateral side above and crossing to its medial side toward the elbow, as it already does;
// the ulnar nerve behind and medial to it, down to mid-arm where it leaves for the posterior compartment. Each cross-section moves as
// one, so the tube keeps its shape; the shift fades over 2.5 to 4 cm at both ends, where the model's own course is kept.
// P1_BA: centre line of the model's left brachial artery (x mirrored on the right), so the nerves do not wait for the artery layer.
...[["Median nerve",1.2,1.17,.3,.95,1],["Ulnar nerve",1.25,1.21,-.6,-.8,0]].map(([id,ya,yb,dx,dz,cross])=>({id,refs:[],run(T){let P=T.pos,sg=P[T.v0*3]<0?-1:1,B=new Map,st=(a,b,v)=>{let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)},
at=(L,y)=>{let i=1;for(;i<L.length-1&&L[i][1]>y;i++);let a=L[i-1],b=L[i],t=Math.min(1,Math.max(0,(a[1]-y)/(a[1]-b[1])));return[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t]};
for(let i=T.v0;i<T.v1;i++){let y=P[i*3+1];if(y<yb-.01||y>1.39)continue;let k=Math.round(y*100),b=B.get(k);b||B.set(k,b=[0,0,0,0]);b[0]+=P[i*3];b[1]+=y;b[2]+=P[i*3+2];b[3]++}
let C=[...B.values()].map(b=>[b[0]/b[3],b[1]/b[3],b[2]/b[3]]).sort((a,b)=>b[1]-a[1]),tot=0,mx=0;if(C.length<2)return{tot:0,bad:0,max:0};
for(let i=T.v0;i<T.v1;i++){let y=P[i*3+1],w=st(1.372,1.347,y)*st(yb,ya,y);if(!w)continue;let[ax,az]=at(P1_BA,y),[nx,nz]=at(C,y);ax*=sg;
let l=cross?Math.min(1,Math.max(-1,(nx-ax)*sg/.008)):1,ux=sg*dx*l,L=Math.hypot(ux,dz),ex=(ax+ux/L*.0045-nx)*w,ez=(az+dz/L*.0045-nz)*w;P[i*3]+=ex;P[i*3+2]+=ez;tot++;mx=Math.max(mx,Math.hypot(ex,ez))}return{tot,bad:0,max:mx}}}))];
var P1_BA=[[.136,1.366,-.012],[.138,1.36,-.012],[.142,1.35,-.012],[.146,1.34,-.013],[.149,1.33,-.015],[.151,1.32,-.017],[.155,1.31,-.019],[.159,1.3,-.02],[.163,1.29,-.021],[.167,1.28,-.023],[.169,1.27,-.024],[.171,1.261,-.024],[.173,1.25,-.025],[.174,1.24,-.025],[.176,1.23,-.025],[.177,1.22,-.025],[.179,1.209,-.024],[.181,1.2,-.024],[.183,1.19,-.023],[.186,1.18,-.022],[.19,1.17,-.019],[.194,1.16,-.016]];
// 3. Missing stretches of nerves, built from the neighbouring structures and merged into the loaded structure (same name, selection,
// sheet). Musculocutaneous nerve: the model's nerve starts under the biceps, 8 cm below the plexus, and never meets coracobrachialis.
// Its first part is added: from the lateral cord (the model has no separate cord: the first stretch of the median nerve stands for it),
// obliquely down and out through coracobrachialis (course: « perfore le muscle coraco-brachial »), to the loaded nerve, which then runs
// between biceps and brachialis. It enters the deep medial face of the muscle about 4 cm below the tip of the coracoid process.
// A tube along a Catmull-Rom curve through C[1]..C[n-2] (C[0] and C[n-1] only shape the ends), radius r, 8 sides, normals outward.
function p3Tube(C,r){let L=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
for(let s=1;s<C.length-2;s++)for(let k=0;k<(s===C.length-3?11:10);k++)L.push([0,1,2].map(j=>cr(C[s-1][j],C[s][j],C[s+1][j],C[s+2][j],k/10)));
let N=null,F=L.map((p,i)=>{let a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],T=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...T)||1;T=T.map(v=>v/l);N=N||[1,0,0];
let d=N[0]*T[0]+N[1]*T[1]+N[2]*T[2];N=N.map((v,j)=>v-d*T[j]);l=Math.hypot(...N)||1;N=N.map(v=>v/l);return[p,N,[T[1]*N[2]-T[2]*N[1],T[2]*N[0]-T[0]*N[2],T[0]*N[1]-T[1]*N[0]]]});
return p2Grid(9,L.length,(u,v)=>{let[p,n,b]=F[Math.round(v*(L.length-1))],c=Math.cos(u*2*Math.PI)*r,s=Math.sin(u*2*Math.PI)*r;return[p[0]+n[0]*c+b[0]*s,p[1]+n[1]*c+b[1]*s,p[2]+n[2]*c+b[2]*s]})}
// Centre of the vertices of part p within h of height y (null if none).
function p3Mid(p,y,h){let c=[0,0,0],n=0,P=p.pos;for(let i=p.v0;i<p.v1;i++)if(Math.abs(P[i*3+1]-y)<h){c[0]+=P[i*3];c[1]+=P[i*3+1];c[2]+=P[i*3+2];n++}return n?c.map(v=>v/n):null}
var p3Gen=[{id:"Musculocutaneous nerve",refs:[P1_CB,"Median nerve",P1_HU,...P1_BI,P1_BR],gen(T,R){let y1=-1/0;for(let i=T.v0;i<T.v1;i++)y1=Math.max(y1,T.pos[i*3+1]);
let cb=R[P1_CB],me=R["Median nerve"],C=[p3Mid(me,y1+.075,.004),p3Mid(me,y1+.062,.004),p3Mid(cb,y1+.028,.004),p3Mid(cb,y1+.012,.004),p3Mid(T,y1-.002,.003),p3Mid(T,y1-.014,.004)];
return C.every(Boolean)?p3Tube(C,p1Radius(T.pos,T.idx,T.i0,T.i1)):null}},
// Brachial veins: the model's mesh is one flattened ribbon, 1.5 to 2 cm lateral to and behind the artery, with a 3 cm sideways hook
// at mid-arm that no move can straighten. It is replaced (rep) by the two brachial veins of the course (« deux veines satellites de
// l'artère brachiale »), 3 mm across, against the artery: both begin at the union of the radial and ulnar veins at the elbow, the
// medial one on the medial side of the artery, the lateral one on its anterolateral side. In the lower third of the arm the lateral one
// crosses in front of the artery and ends in the medial one; the medial one ends in the basilic vein where the basilic comes alongside
// the artery, behind the median nerve, which crosses to the front of the artery there. Above, the model has no room for them: the biceps
// lies against the front and lateral side of the artery, the median nerve in front of it, the basilic vein medial to it, the ulnar nerve
// behind; the basilic vein carries the blood on to the axillary vein. Points (left side, x mirrored on the right) placed on the model as
// corrected (data/trajets.json applied), clear of the muscles, the nerves, the basilic vein and the artery.
{id:"Brachial veins",refs:[],gen(T){let sg=T.pos[T.v0*3]<0?-1:1,t=C=>p3Tube(C.map(p=>[p[0]*sg,p[1],p[2]]),.0015),a=t(P3_BV[0]),b=t(P3_BV[1]),
pos=new Float32Array(a.pos.length+b.pos.length),idx=new Uint32Array(a.idx.length+b.idx.length);
pos.set(a.pos);pos.set(b.pos,a.pos.length);idx.set(a.idx);for(let k=0;k<b.idx.length;k++)idx[a.idx.length+k]=b.idx[k]+a.pos.length/3;return{pos,idx,rep:1}}}];
var P3_BV=[[[.232,1.064,-.016],[.23,1.074,-.0148],[.2305,1.078,-.01],[.2268,1.081,-.0062],[.2205,1.087,-.0075],[.2185,1.094,-.009],[.2182,1.1,-.0097],[.2161,1.11,-.0106],[.2125,1.12,-.0111],[.2065,1.13,-.0102],[.1992,1.14,-.0096],[.1918,1.15,-.0125],
[.1867,1.16,-.0174],[.1822,1.17,-.0225],[.1805,1.177,-.0245],[.1774,1.185,-.027]],
[[.232,1.064,-.016],[.23,1.074,-.0148],[.2318,1.083,-.0105],[.2312,1.092,-.0062],[.2262,1.1,-.0047],[.2226,1.11,-.0068],[.218,1.12,-.0065],[.2107,1.13,-.0052],[.2025,1.14,-.0044],[.1949,1.15,-.0065],[.1885,1.155,-.0104],
[.1867,1.16,-.0174],[.1845,1.166,-.02]]];
// Add the mesh g {pos, idx} to a loaded structure (or put it in place of its own mesh if g.rep): the structure is rebuilt in a chunk of its own (its vertices + g) and leaves the
// shared chunk's draw list; the fixes already applied keep their marks (they follow the new chunk).
function p3Join(st,g){let c=st.chunk,n=g.rep?0:st.v1-st.v0,ni=g.rep?0:st.i1-st.i0,pos=new Float32Array(n*3+g.pos.length),idx=new Uint32Array(ni+g.idx.length),col=c.geo.attributes.color.array,sy=Re[st.sys];
pos.set(c.pos.subarray(st.v0*3,st.v0*3+n*3));pos.set(g.pos,n*3);for(let t=0;t<ni;t++)idx[t]=c.all[st.i0+t]-st.v0;for(let t=0;t<g.idx.length;t++)idx[ni+t]=g.idx[t]+n;
let G=new De;G.setAttribute("position",new Xt(pos,3)),G.setIndex(new Xt(idx,1)),G.computeVertexNormals(),G.computeBoundingBox();
let me=new ge(G,{color:new Mt().setRGB(col[st.v0*3]/255,col[st.v0*3+1]/255,col[st.v0*3+2]/255),name:"p3"});me.updateMatrixWorld();
c.structs.splice(c.structs.indexOf(st),1);c.sig=-1;c.dirty=!0;sy.meshes.splice(sy.meshes.indexOf(st.meshes[0]),1);st.box=G.boundingBox.clone();IS([{st,parts:[me]}]);
for(let k in st)/^p[12]c/.test(k)&&st[k]===c&&(st[k]=st.chunk);bvAdd(st.meshes);Ie===st&&Ai(st);Nr=!0}
// 4. Courses rebuilt from the relations of the course (dissection file of A. Renard, checked against the synthesis): outils/rapports-liste.js
// states each relation (between which muscles, under which retinaculum, along which artery), outils/rapports.js measures it on the
// geometry, outils/trajets.js moves the centre line of each nerve and vessel until the relations hold and writes data/trajets.json:
// per structure, nodes of its centre line and their displacement, flat [x,y,z,dx,dy,dz,...] in tenths of a millimetre, left side
// (x mirrored on the right). Each vertex takes the displacement of its two nearest nodes (inverse square distance). Applied once the
// fixes above are done for the structure, since the nodes were measured on their result. ?brut in the URL loads without it.
var P4=null;function p4Move(st,N,sg){let P=st.chunk.pos,n=N.length/6;for(let i=st.v0;i<st.v1;i++){let x=P[i*3]*sg,y=P[i*3+1],z=P[i*3+2],a=0,b=-1,da=1/0,db=1/0;
for(let k=0;k<n;k++){let ex=N[k*6]-x,ey=N[k*6+1]-y,ez=N[k*6+2]-z,d=ex*ex+ey*ey+ez*ez;d<da?(b=a,db=da,a=k,da=d):d<db&&(b=k,db=d)}
let wa=1/(da+1e-8),wb=b<0?0:1/(db+1e-8),s=wa+wb;a*=6;b=b<0?a:b*6;P[i*3]+=sg*(wa*N[a+3]+wb*N[b+3])/s;P[i*3+1]+=(wa*N[a+4]+wb*N[b+4])/s;P[i*3+2]+=(wa*N[a+5]+wb*N[b+5])/s}p1Done(st)}
function p4All(){if(!P4||p1Busy||p1Q.length)return;let n=0;for(let sd of["l","r"])for(let id in P4){let st=Em.get(id+"."+sd)||Em.get(id);if(!st||!st.chunk||st.p4===st.chunk)continue;
if(p1Fix.some((F,fi)=>(F.ids||[F.id]).includes(id)&&st["p1c"+fi]!==st.chunk)||p3Gen.some(G=>G.id===id&&!st.p3))continue;p4Move(st,P4[id],st.id.endsWith(".r")?-1:1);st.p4=st.chunk;n++}n&&bn()}
/[?&]brut(&|$)/.test(location.search)||fetch("data/trajets.json").then(r=>r.ok?r.json():null).then(j=>{if(!j)return;for(let k in j)j[k]=Float32Array.from(j[k],v=>v/1e4);P4=j;applyPhase1AnatomicalFixes()}).catch(()=>{});
// 2. Abdominal wall: aponeurotic weight 0..1 per vertex (the muscle shader sharpens it with the fibre noise into pearly ivory), fleshy parts left as they are. Landmarks from the real geometry: the
// linea semilunaris is the lateral border of rectus abdominis (per height), the anterior superior iliac spine is the bony landmark.
// Transversus and internal oblique turn aponeurotic at the linea semilunaris. External oblique: its fleshy fibres end on a line from the
// top of the linea semilunaris (9th costal cartilage) to the ASIS, and none run in front of / below the ASIS (inguinal ligament,
// aponeurosis of the groin). Front wall only (in front of rectus' back face less 3 cm): the posterior aponeurosis of transversus is left.
var P1_APO=["External abdominal oblique muscle","Internal abdominal oblique muscle","Transversus abdominis muscle"];
function p1Apo(T,ra,asis,eo,apw){let P=ra.pos,b=new Map;for(let i=ra.v0;i<ra.v1;i++){let k=Math.round(P[i*3+1]*100),m=b.get(k);m||b.set(k,m=[0,1/0]);m[0]=Math.max(m[0],Math.abs(P[i*3])),m[1]=Math.min(m[1],P[i*3+2])}
let ks=[...b.keys()].sort((x,y)=>x-y),at=y=>{let k=Math.min(ks[ks.length-1],Math.max(ks[0],y*100)),i=Math.floor(k),f=k-i,u=b.get(i)||b.get(i+1)||b.get(i-1),v=b.get(i+1)||u;return u?[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f]:[0,-1/0]},
yt=ks[ks.length-1]/100,xt=at(yt)[0],ax=Math.abs(asis[0]),ss=(a,c,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(c-a)));return t*t*(3-2*t)};
for(let i=T.v0;i<T.v1;i++){let x=Math.abs(T.pos[i*3]),y=T.pos[i*3+1],z=T.pos[i*3+2],[xs,zb]=at(y),a;
if(eo){let xj=xt+(ax-xt)*Math.min(1,Math.max(0,(yt-y)/(yt-asis[1])));a=Math.max(1-ss(xj-.018,xj+.022,x),ss(asis[1]+.01,asis[1]-.005,y)*ss(asis[2]-.03,asis[2]-.012,z))}else a=1-ss(xs-.018,xs+.022,x);
a*=ss(zb-.035,zb-.025,z);a>apw[i]&&(apw[i]=a)}}
// Phase 1 pass, run each time a file is decoded (DS): a fix is queued once its targets and all its refs are loaded, in whichever quality
// (models/ or lite/) they came from, and again if they are reloaded (new chunk). Moves are made on the merged world-space positions; a
// group is copied into one array, moved, and copied back. The queue runs one fix per idle callback, so loading never freezes for the
// whole set, and drops the shared ray structures when it is done.
function p1Part(st){let c=st&&st.chunk;return c&&{pos:c.pos,idx:c.all,v0:st.v0,v1:st.v1,i0:st.i0,i1:st.i1}}
function p1Done(st){let c=st.chunk,m=st.meshes[0],P=c.pos,v=new C;st.box.makeEmpty();for(let i=st.v0;i<st.v1;i++)st.box.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));
m.geometry.boundingSphere=st.box.getBoundingSphere(new Se);c.geo.attributes.position.needsUpdate=!0;c.geo.boundingBox.union(st.box);c.geo.boundingSphere=c.geo.boundingBox.getBoundingSphere(new Se);m.geometry.boundsTree&&(m.geometry.boundsTree=null),bvAdd([m])}
// Run fix F on the loaded structures S(id): one target as it is, a group gathered into one array (who[k] = which id) and scattered back.
function p1Run(F,S,P){let ids=(F.ids||[F.id]).filter(k=>S(k)&&S(k).chunk),R={},A={};for(let k of F.refs)R[k]=P(k);for(let k of F.anchors||[])A[k]=P(k);
let Ts=ids.map(P),n=Ts.reduce((s,t)=>s+t.v1-t.v0,0),T=Ts.length>1?{pos:new Float32Array(n*3),v0:0,v1:n,who:new Uint8Array(n),ids}:Ts[0],o=0,r=0;
for(let[j,t]of Ts.entries())r+=p1Radius(t.pos,t.idx,t.i0,t.i1)/Ts.length,T!==t&&(T.pos.set(t.pos.subarray(t.v0*3,t.v1*3),o*3),T.who.fill(j,o,o+t.v1-t.v0),o+=t.v1-t.v0);T.r=F.r||r;
let res=F.run(T,R,A);o=0;for(let t of Ts)T!==t&&(t.pos.set(T.pos.subarray(o*3,(o+t.v1-t.v0)*3),t.v0*3),o+=t.v1-t.v0);ids.forEach(k=>p1Done(S(k)));return{id:ids.join(" + "),...res}}
// The muscles are loaded (hidden) with the nerves and vessels, so their corrected courses do not depend on the layers shown.
var p1Log=[],p1Q=[],p1Busy=!1;function applyPhase1AnatomicalFixes(){if(Re.some(s=>/^(nervous|arteries|veins)$/.test(s.key)&&s.state!=="off")){let m=Re.find(s=>s.key==="muscular");m&&m.state==="off"&&!m.promise&&Lm(m).catch(()=>{})}
for(let sd of["l","r"]){let S=k=>Em.get(k+"."+sd)||Em.get(k),P=k=>p1Part(S(k));
p1Fix.forEach((F,fi)=>{let ids=F.ids||[F.id],sts=ids.map(S).filter(Boolean),key="p1c"+fi;if(!sts.length||sts.some(s=>!s.chunk)||sts.every(s=>s[key]===s.chunk)||F.refs.some(k=>!P(k)))return;
sts.forEach(s=>s[key]=s.chunk);p1Q.push(()=>{if(sts.some(s=>s[key]!==s.chunk))return;let t=performance.now(),r=p1Run(F,S,P);p1Log.push({...r,id:r.id+"."+sd,ms:Math.round(performance.now()-t)})})});
p3Gen.forEach(G=>{let st=S(G.id);if(!st||!st.chunk||st.p3||G.refs.some(k=>!P(k)))return;st.p3=1;p1Q.push(()=>{let R={},t=performance.now();for(let k of G.refs)R[k]=P(k);let g=G.gen(P(G.id),R);g&&p3Join(st,g);p1Log.push({id:st.id,gen:g?g.idx.length/3:0,ms:Math.round(performance.now()-t)})})});
let ra=S("Rectus abdominis muscle"),hip=$h.find(l=>In[l.n][0]==="Anterior superior iliac spine"&&(l.p[0]>0)===(sd==="l"));if(!ra||!ra.chunk||!hip)continue;
for(let id of P1_APO){let st=S(id);if(!st||!st.chunk||st.p1a===st.chunk)continue;let g=st.chunk.geo.attributes;p1Apo(p1Part(st),p1Part(ra),hip.p,id===P1_APO[0],g.apw.array);{let w=g.apw.array.slice(st.v0,st.v1);twSmooth(w,st.v0,st.chunk.all,st.i0,st.i1,10);g.apw.array.set(w,st.v0)}g.apw.needsUpdate=!0;st.p1a=st.chunk;p1Log.push({id:st.id,apo:1})}}
for(let sd of["l","r"]){let S=k=>Em.get(k+"."+sd)||Em.get(k);applyPhase2FasciaFixes(sd,S,k=>p1Part(S(k)))}
if(p1Q.length&&!p1Busy){p1Busy=!0;let step=()=>{try{p1Q.shift()()}catch(e){console.error("Phase 1",e)}bn();p1Q.length?bvI(step):(p1Busy=!1,p1RC.clear(),p4All())};bvI(step)}else p4All()}
// ---- Phase 2: fascias. Translucent connective-tissue veil, opacity slider and clicks that go through it, recalage of the fascia sheets
// against the real muscle surfaces (same ray structures and queue as phase 1), and the fascias the course needs that the model lacks.
// Fascia meshes are open sheets: against them the rays give crossing depths (p1Ray open = 2), not inside intervals.
// Veil material: ivory-champagne, 35 % by default; a light Fresnel term makes it fainter facing the camera and more opaque and pearly at
// grazing angles, so folds and septa stay readable. Drawn after the opaque layers, pulled forward against z-fighting on the muscles.
function createFasciaMaterial(){let m=jh({shine:60,spec:3355443,rough:.5});m.vertexColors=!1;m.color.set(14866118);Object.assign(m,{transparent:!0,opacity:.35,depthWrite:!1,side:Ve,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,p2ro:3});
m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
  float p2f = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
  p2f *= p2f;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.97, 0.92), 0.3 * p2f);
  gl_FragColor.a = min(1.0, gl_FragColor.a * mix(0.75, 1.35, p2f));`)};m.customProgramCacheKey=()=>"p2f";return m}
typeof jh<"u"&&(fm.fascia=createFasciaMaterial());
// Opacity slider in the Fascias layer row (5 to 100 %). Below 75 % a click goes through the fascias to what lies behind; a fascia is still
// picked when nothing else is under the cursor, with Alt + click, from 75 % up, or from search.
var p2Alt=!1;function p2Slider(row){let r=Tt("input","op");Object.assign(r,{type:"range",min:5,max:100,value:35,title:"Opacit\xE9 des fascias"});r.setAttribute("aria-label","Opacit\xE9 des fascias");r.oninput=()=>{fm.fascia.opacity=r.value/100,bn()};row.append(r)}
var p2Thru=st=>Re[st.sys].key==="fascia"&&fm.fascia.opacity<.75&&!p2Alt;typeof sn<"u"&&sn.addEventListener("pointerdown",e=>{p2Alt=e.altKey},!0);
// Limb and trunk frames. p2Axis: principal axis of some bones through their centroid; radial depth from it (s = arc around it measured
// from the front, t = along it) or, for septa, circumferential depth (arc length around the axis at the point's own radius).
function p2Axis(L,circ){let c=[0,0,0],n=0;for(let p of L)for(let i=p.v0;i<p.v1;i++,n++)for(let k=0;k<3;k++)c[k]+=p.pos[i*3+k];c=c.map(v=>v/n);let M=[0,0,0,0,0,0,0,0,0];
for(let p of L)for(let i=p.v0;i<p.v1;i++){let d=[0,1,2].map(k=>p.pos[i*3+k]-c[k]);for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=d[a]*d[b]}let a=[0,1,0];
for(let it=0;it<50;it++){let v=[0,1,2].map(r=>M[r*3]*a[0]+M[r*3+1]*a[1]+M[r*3+2]*a[2]),l=Math.hypot(...v);a=v.map(x=>x/l)}
let e1=[-a[2]*a[0],-a[2]*a[1],1-a[2]*a[2]],l1=Math.hypot(...e1);e1=e1.map(x=>x/l1);let e2=[a[1]*e1[2]-a[2]*e1[1],a[2]*e1[0]-a[0]*e1[2],a[0]*e1[1]-a[1]*e1[0]],
loc=(x,y,z)=>{let d=[x-c[0],y-c[1],z-c[2]],t=d[0]*a[0]+d[1]*a[1]+d[2]*a[2],u=[d[0]-t*a[0],d[1]-t*a[1],d[2]-t*a[2]];return[t,u,Math.hypot(...u),Math.atan2(u[0]*e2[0]+u[1]*e2[1]+u[2]*e2[2],u[0]*e1[0]+u[1]*e1[1]+u[2]*e1[2])]},
key=(circ?"axc":"axr")+L.map(p=>p.pos.length+":"+p.v0).join(","),proj,dir,depth;
if(circ)proj=(x,y,z,q)=>{let[t,,r,f]=loc(x,y,z);return q[0]=r,q[1]=t,q[2]=f*r,q},depth=(x,y,z)=>{let[,,r,f]=loc(x,y,z);return f*r},dir=(x,y,z,o)=>{let[,u,r]=loc(x,y,z),w=[a[1]*u[2]-a[2]*u[1],a[2]*u[0]-a[0]*u[2],a[0]*u[1]-a[1]*u[0]];r=r||1;return o[0]=w[0]/r,o[1]=w[1]/r,o[2]=w[2]/r,o};
else proj=(x,y,z,q)=>{let[t,,r,f]=loc(x,y,z);return q[0]=f*.015,q[1]=t,q[2]=r,q},depth=(x,y,z)=>loc(x,y,z)[2],dir=(x,y,z,o)=>{let[,u,r]=loc(x,y,z);r=r||1;return o[0]=u[0]/r,o[1]=u[1]/r,o[2]=u[2]/r,o};
return{proj,dir,depth,ray:(L2,open)=>p1C(key,L2,proj,dir,open)}}
// Trunk: radial depth from the vertical axis at the abdominal wall's centre (x = 0, z = centre of transversus abdominis on both sides).
function p2Trunk(L){let z0=1/0,z1=-1/0,r=0,n=0;for(let p of L)for(let i=p.v0;i<p.v1;i++)z0=Math.min(z0,p.pos[i*3+2]),z1=Math.max(z1,p.pos[i*3+2]);let zc=(z0+z1)/2;for(let p of L)for(let i=p.v0;i<p.v1;i++)r+=Math.hypot(p.pos[i*3],p.pos[i*3+2]-zc),n++;
let proj=p1Rad(zc,r/n),dir=(x,y,z,o)=>{let l=Math.hypot(x,z-zc)||1;return o[0]=x/l,o[1]=0,o[2]=(z-zc)/l,o};return{proj,dir,depth:(x,y,z)=>Math.hypot(x,z-zc),ray:(L2,open)=>p1C("trunk"+zc.toFixed(4),L2,proj,dir,open)}}
var P2_PM=P1_PM,P2_FR=[p1Front,P1_ZF,P1_Z],p2Flat=R=>[].concat(...Object.values(R)).filter(Boolean),
P2_BACK=["Iliocostalis lumborum muscle","Iliocostalis thoracis muscle","Longissimus thoracis muscle","Spinalis thoracis muscle","Multifidus lumborum muscle","Multifidus thoracis muscle","Quadratus lumborum muscle","Psoas major",P1_LD,"Serratus posterior inferior muscle","Transversus abdominis muscle","Internal abdominal oblique muscle"],
P2_THIGH=["Vastus medialis muscle","Vastus lateralis muscle","Vastus intermedius muscle","Rectus femoris muscle","Sartorius muscle","Gracilis muscle","Adductor longus","Adductor brevis","Adductor magnus","Long head of biceps femoris","Short head of biceps femoris","Semimembranosus muscle","Semitendinosus muscle"],
P2_LEG=["Tibialis anterior muscle","Extensor digitorum longus","Extensor hallucis longus","Fibularis longus muscle","Fibularis brevis muscle","Soleus muscle","Medial head of gastrocnemius","Lateral head of gastrocnemius","Tibialis posterior muscle","Flexor digitorum longus","Flexor hallucis longus","Popliteus muscle"],
P2_POP=["Medial head of gastrocnemius","Lateral head of gastrocnemius","Semimembranosus muscle","Semitendinosus muscle","Long head of biceps femoris","Short head of biceps femoris","Plantaris muscle","Popliteus muscle"],
P2_DEL=[...P1_DE,"Scapular spinal part of deltoid muscle"],P2_VEINS=["Cephalic vein","Basilic vein","Median antebrachial vein","Median cubital vein"];
// Triangles of sheet T to open where the tubes L pass: centroid inside one of them (front-to-back or side rays) or within g of its surface.
function p2Cut(T,L,g){let R=[p1Ray(L,p1Front,P1_ZF,P1_C),p1Ray(L,(x,y,z,q)=>(q[0]=y,q[1]=z,q[2]=x,q),(x,y,z,o)=>(o[0]=1,o[1]=0,o[2]=0,o),P1_C)],o=[],P=T.pos,I=T.idx;
for(let t=T.i0;t<T.i1;t+=3){let c=[0,1,2].map(k=>(P[I[t]*3+k]+P[I[t+1]*3+k]+P[I[t+2]*3+k])/3);if(R[0](...c).some(([u,w])=>c[2]>u-g&&c[2]<w+g)||R[1](...c).some(([u,w])=>c[0]>u-g&&c[0]<w+g))o.push(t)}return o}
// Sheet out of the volumes L along the axis (x, y or z) nearest each vertex's normal, to the nearest free side: one pass per axis.
var P2_AX=[[(x,y,z,q)=>(q[0]=y,q[1]=z,q[2]=x,q),(x,y,z,o)=>(o[0]=1,o[1]=0,o[2]=0,o),(x,y,z)=>x,"ax0"],[(x,y,z,q)=>(q[0]=z,q[1]=x,q[2]=y,q),(x,y,z,o)=>(o[0]=0,o[1]=1,o[2]=0,o),(x,y,z)=>y,"ax1"],[p1Front,P1_ZF,P1_Z,"front"]];
// Obstacles cropped to the box of the sheet (+5 cm, so the muscles crossing its rays stay whole): only their triangles there, with the orientation of the whole mesh.
function p2Crop(L,T){let m=[1/0,1/0,1/0],M=[-1/0,-1/0,-1/0];for(let i=T.v0;i<T.v1;i++)for(let k=0;k<3;k++)m[k]=Math.min(m[k],T.pos[i*3+k]-.05),M[k]=Math.max(M[k],T.pos[i*3+k]+.05);
return L.map(p=>{let P=p.pos,I=p.idx,V=0,o=[];for(let t=p.i0;t<p.i1;t+=3){let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;V+=P[a]*((P[b+1]-P[a+1])*(P[c+2]-P[a+2])-(P[b+2]-P[a+2])*(P[c+1]-P[a+1]))+P[a+1]*((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]))+P[a+2]*((P[b]-P[a])*(P[c+1]-P[a+1])-(P[b+1]-P[a+1])*(P[c]-P[a]));
let ok=0;for(let k=0;k<3;k++){let lo=Math.min(P[a+k],P[b+k],P[c+k]),hi=Math.max(P[a+k],P[b+k],P[c+k]);hi>=m[k]&&lo<=M[k]&&ok++}ok===3&&o.push(I[t],I[t+1],I[t+2])}return{pos:P,idx:Uint32Array.from(o),v0:p.v0,v1:p.v1,i0:0,i1:o.length,sg:V<0?-1:1}}).filter(p=>p.i1)}
function p2Out3(T,L){L=p2Crop(L,T);let N=p2Normals(T),w=new Uint8Array(T.v1-T.v0),r={tot:0,bad:0,max:0};for(let k=0;k<w.length;k++){let a=Math.abs(N[k*3]),b=Math.abs(N[k*3+1]),c=Math.abs(N[k*3+2]);w[k]=a>=b&&a>=c?0:b>=c?1:2}
P2_AX.forEach(([pr,dr,dp,key],j)=>{let I=p1Ray(L,pr,dr,P1_C),q=[0,0,0],s=p1Push(T.pos,T.v0,T.v1,(x,y,z,d,k)=>{if(w[k]!==j)return null;let a=I(x,y,z);return a.length?p1Gap(d,a,-1/0,1/0,P1_M):null},dr,dp,T.r,.008);r.tot+=s.tot,r.bad+=s.bad,r.max=Math.max(r.max,s.max)});return r}
// Sheet out of the volumes on its ray, to the nearest free side.
var p2Out=(T,ray,F)=>p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let I=ray(x,y,z);return I.length?p1Gap(d,I,-1/0,1/0,P1_M):null},F.dir,F.depth,T.r,.01);
// Tube T off sheet S (circumferential rays around the bones' axis), to the side where part G lies (its compartment), 1.5 radii clear.
function p2OffSheet(T,S,bones,G,an){let A=p2Axis(bones,1),h=A.ray([S],2),c=[0,0,0],n=0;for(let i=G.v0;i<G.v1;i++,n++)for(let k=0;k<3;k++)c[k]+=G.pos[i*3+k];c=c.map(v=>v/n);let ag=A.depth(...c)/Math.max(1e-6,A.proj(...c,[0,0,0])[0]);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let H=h(x,y,z);if(!H.length)return null;let q=A.proj(x,y,z,[0,0,0]),s=ag*q[0]>d?1:-1;return s>0?[H[H.length-1]+1.5*T.r,1/0]:[-1/0,H[0]-1.5*T.r]},A.dir,A.depth,T.r,.015,an)}
// Fixes: same form as phase 1 (r: fixed half-thickness for a sheet; refs ending in * take both sides, for a midline fascia).
var p2Fix=[
// 1. Clavipectoral fascia: out of pectoralis major and minor, subclavius and the clavicle (front-to-back rays).
// Its lower part (clavi-pectoro-axillary) reaches the axilla: out of the muscles there too.
{id:"Clavipectoral fascia",r:4e-4,refs:[...P2_PM,P1_pm,"Subclavius muscle","Clavicle",P1_LD,P1_TM,P1_SA,P1_CB,"Short head of biceps brachii","Medial head of triceps brachii",...P1_IC],run(T,R){return p2Out3(T,p2Flat(R))}},
// 2. Pectoral fascia: strictly on the front of pectoralis major. Above the muscle (infraclavicular part) the pectoral nerves are kept
// under it: they reach the muscle through the clavipectoral fascia, not through this one.
{id:"Pectoral fascia",r:4e-4,refs:P2_PM,run(T,R){let I=p1C("front",P2_PM.map(k=>R[k]),p1Front,P1_ZF);return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let a=I(x,y,z);return a.length?[p1Top(a)+P1_M,1/0]:null},P1_ZF,P1_Z,T.r,.01)}},
...["Lateral pectoral nerve","Medial pectoral nerve"].map(id=>({id,refs:[...P2_PM,"Pectoral fascia"],run(T,R){let I=p1C("front",P2_PM.map(k=>R[k]),p1Front,P1_ZF),h=p1C("front",[R["Pectoral fascia"]],p1Front,P1_ZF,2);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{if(I(x,y,z).length)return null;let H=h(x,y,z);return H.length?[-1/0,H[0]-1.5*T.r]:null},P1_ZF,P1_Z,T.r,.008)}})),
// 4. Thoracolumbar fascia, three layers: out of the back muscles (erector spinae, quadratus lumborum, psoas, latissimus dorsi...).
...["Anterior","Middle","Posterior"].map(l=>({id:l+" layer of thoracolumbar fascia",r:4e-4,refs:P2_BACK,run(T,R){return p2Out(T,p1C("front",p2Flat(R),p1Front,P1_ZF),{dir:P1_ZF,depth:P1_Z})}})),
// 5. Transversalis fascia: on the deep face of the first muscle met from the inside (transversus, rectus, quadratus lumborum, psoas,
// iliacus), 1.6 to 2.4 mm in, which leaves room for the posterior layer of the rectus sheath.
{id:"Transversalis fascia",r:4e-4,refs:["Transversus abdominis muscle*","Rectus abdominis muscle*","Quadratus lumborum muscle*","Psoas major*","Iliacus muscle*"],run(T,R){let L=p2Flat(R),W=p2Trunk(R["Transversus abdominis muscle*"]),I=W.ray(L);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let a=I(x,y,z);return a.length?[a[0][0]-.0024,a[0][0]-.0016]:null},W.dir,W.depth,T.r,.012)}},
// 6. Intermuscular septa of the thigh: out of the muscles around the femur (circumferential rays); the medial one also off the femoral vessels.
// 7. Superficial fibular nerve off the anterior septum of the leg, to the side of fibularis longus (lateral compartment), before the
// septa move so they then clear it.
...[["Superficial fibular nerve","Anterior intermuscular septum of leg",["Tibia","Fibula"],"Fibularis longus muscle",[]]].map(([id,sp,bo,g,an])=>({id,refs:[sp,...bo,g],anchors:an,run(T,R,A){return p2OffSheet(T,R[sp],bo.map(k=>R[k]),R[g],an.map(k=>A[k]).filter(Boolean))}})),
// The femoral vessels run across the medial septum's surface in the model: the septum is opened where they pass (cut: its triangles
// inside the vessels' lumen, about an eighth of it).
...[["Medial femoral intermuscular septum",["Femoral artery","Femoral vein"]],["Lateral femoral intermuscular septum",[]]].map(([id,ex])=>({id,r:4e-4,refs:[...P2_THIGH,"Gluteus maximus muscle",...ex],run(T,R){return p2Out3(T,[...P2_THIGH,"Gluteus maximus muscle"].map(k=>R[k]))},cut:ex.length?(T,R)=>p2Cut(T,ex.map(k=>R[k]),0):null})),
// 7. Septa of the leg: anterior and posterior around the tibia and fibula (circumferential), transverse radial; the anterior one also
// off the superficial fibular nerve.
...[["Anterior intermuscular septum of leg",1,["Superficial fibular nerve"]],["Posterior intermuscular septum of leg",1,[]],["Transverse intermuscular septum of leg",0,[]]].map(([id,circ,ex])=>({id,r:4e-4,refs:[...P2_LEG,"Plantaris muscle",...ex],run(T,R){return p2Out3(T,[...P2_LEG,"Plantaris muscle",...ex].map(k=>R[k]))}})),
// 7. Superficial fibular nerve: deep to the crural fascia, then through it in the lower third of the leg (course: it becomes
// subcutaneous in the lower part of the leg).
{id:"Superficial fibular nerve",refs:["Tibia","Fibula","Crural fascia"],run(T,R){let A=p2Axis([R.Tibia,R.Fibula]),h=A.ray([R["Crural fascia"]],2),y0=1/0,y1=-1/0;for(let i=R.Tibia.v0;i<R.Tibia.v1;i++)y0=Math.min(y0,R.Tibia.pos[i*3+1]),y1=Math.max(y1,R.Tibia.pos[i*3+1]);let yl=y0+(y1-y0)/3;
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let H=h(x,y,z);if(!H.length)return null;return y>yl?[-1/0,H[0]-1.5*T.r]:[H[H.length-1]+1.5*T.r,1/0]},A.dir,A.depth,T.r,.012)}},
// 8. Popliteal fascia: on the muscles bordering the popliteal fossa (back-to-front rays), left spanning the fossa where they are farther than 8 mm.
{id:"Popliteal fascia",r:4e-4,refs:P2_POP,run(T,R){let pr=(x,y,z,q)=>(q[0]=x,q[1]=y,q[2]=-z,q),dr=(x,y,z,o)=>(o[0]=0,o[1]=0,o[2]=-1,o),I=p1C("back",P2_POP.map(k=>R[k]),pr,dr);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let a=I(x,y,z);if(!a.length)return null;let t=p1Top(a);return d-t>.008?null:[t+P1_M,t+.0015]},dr,(x,y,z)=>-z,T.r,.01)}},
// 9. Deltoid fascia on the outer face of the deltoid (radial from the humerus); superficial temporal fascia on the outer face of temporalis.
{id:"Deltoid fascia",r:4e-4,refs:P2_DEL,run(T,R){return p2Out3(T,P2_DEL.map(k=>R[k]))}},
{id:"Superficial layer of temporal fascia",r:4e-4,refs:["Temporalis muscle","Temporoparietalis muscle"],run(T,R){let pr=(x,y,z,q)=>(q[0]=y,q[1]=z,q[2]=Math.abs(x),q),dr=(x,y,z,o)=>(o[0]=Math.sign(x)||1,o[1]=0,o[2]=0,o);return p2Out3(T,[R["Temporalis muscle"],R["Temporoparietalis muscle"]])}},
// 8. Small saphenous vein: superficial to the crural fascia in the calf, through the popliteal fascia halfway up it, deep to it above,
// to the popliteal vein (back-to-front rays; kept attached to the popliteal vein).
{id:"Small saphenous vein",refs:["Popliteal fascia","Crural fascia"],anchors:["Popliteal vein"],run(T,R,A){let pr=(x,y,z,q)=>(q[0]=x,q[1]=y,q[2]=-z,q),dr=(x,y,z,o)=>(o[0]=0,o[1]=0,o[2]=-1,o),pf=R["Popliteal fascia"],h=p1C("back",[pf,R["Crural fascia"]],pr,dr,2),y0=1/0,y1=-1/0;
for(let i=pf.v0;i<pf.v1;i++)y0=Math.min(y0,pf.pos[i*3+1]),y1=Math.max(y1,pf.pos[i*3+1]);let yp=(y0+y1)/2;
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let H=h(x,y,z);if(!H.length)return null;return y<yp?[H[H.length-1]+1.5*T.r,1/0]:[-1/0,H[0]-1.5*T.r]},dr,(x,y,z)=>-z,T.r,.012,[A["Popliteal vein"]].filter(Boolean))}},
// 3. Superficial veins of the forearm: over the antebrachial fascia, centre 1.5 radii out (radial from the radius and ulna).
...P2_VEINS.map(id=>({id,refs:["Radius","Ulna","Antebrachial fascia"],run(T,R){let A=p2Axis([R.Radius,R.Ulna]),h=A.ray([R["Antebrachial fascia"]],2);
return p1Push(T.pos,T.v0,T.v1,(x,y,z,d)=>{let H=h(x,y,z);return H.length?[H[H.length-1]+1.5*T.r,1/0]:null},A.dir,A.depth,T.r,.012)}}))];
// Procedural fascias (course: data/ syntheses). Each generator takes the loaded parts it is built on and returns {pos, idx} in world space
// (hiatus: also cut, the fascia lata triangles to open). Built from the real surfaces; no fixed coordinates.
// Vertex normals of a part (area-weighted, outward from its signed volume).
function p2Normals(p){let P=p.pos,I=p.idx,N=new Float32Array((p.v1-p.v0)*3),V=0;for(let t=p.i0;t<p.i1;t+=3){let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;V+=P[a]*((P[b+1]-P[a+1])*(P[c+2]-P[a+2])-(P[b+2]-P[a+2])*(P[c+1]-P[a+1]))+P[a+1]*((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]))+P[a+2]*((P[b]-P[a])*(P[c+1]-P[a+1])-(P[b+1]-P[a+1])*(P[c]-P[a]))}let sg=V<0?-1:1;
for(let t=p.i0;t<p.i1;t+=3){let a=I[t],b=I[t+1],c=I[t+2],ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],n=[(uy*vz-uz*vy)*sg,(uz*vx-ux*vz)*sg,(ux*vy-uy*vx)*sg];for(let v of[a,b,c])for(let k=0;k<3;k++)N[(v-p.v0)*3+k]+=n[k]}
for(let i=0;i<N.length;i+=3){let l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l,N[i+1]/=l,N[i+2]/=l}return N}
// Grid of (nu x nv) points f(u, v) -> [x, y, z] as a triangle mesh; skip(i, j) leaves a cell out (a hole).
function p2Grid(nu,nv,f,skip){let pos=new Float32Array(nu*nv*3),idx=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)pos.set(f(i/(nu-1),j/(nv-1)),(j*nu+i)*3);
for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){if(skip&&skip(i,j,pos))continue;let a=j*nu+i;idx.push(a,a+1,a+nu,a+1,a+nu+1,a+nu)}return{pos,idx:new Uint32Array(idx)}}
// Rectus sheath: the rectus abdominis surface offset outward, front layer whole (1.2 mm off), back layer (0.8 mm off) only above the
// arcuate line, at a quarter of the muscle's height from its lower end: below it only the transversalis fascia lies behind the muscle.
// The model's internal oblique already wraps the rectus (its aponeurosis forms the sheath), so the sheet is then kept out of the broad
// muscles, which leaves no coplanar faces for z-fighting.
function p2RectusSheath(R){let p=R["Rectus abdominis muscle"],N=p2Normals(p),P=p.pos,I=p.idx,y0=1/0,y1=-1/0;for(let i=p.v0;i<p.v1;i++)y0=Math.min(y0,P[i*3+1]),y1=Math.max(y1,P[i*3+1]);let ya=y0+(y1-y0)/4,pos=[],idx=[];
for(let[front,off]of[[1,.0012],[0,8e-4]]){let map=new Map;for(let t=p.i0;t<p.i1;t+=3){let v=[I[t],I[t+1],I[t+2]],nz=v.reduce((s,k)=>s+N[(k-p.v0)*3+2],0)/3,cy=v.reduce((s,k)=>s+P[k*3+1],0)/3;
if(front?nz<-.25:nz>=-.25||cy<ya)continue;for(let k of v)map.has(k)||(map.set(k,pos.length/3),pos.push(...[0,1,2].map(c=>P[k*3+c]+N[(k-p.v0)*3+c]*off)));idx.push(...v.map(k=>map.get(k)))}}
let g={pos:new Float32Array(pos),idx:new Uint32Array(idx),arc:ya};return p2Clear(g,["Internal abdominal oblique muscle","Transversus abdominis muscle","External abdominal oblique muscle"].map(k=>R[k]))}
// Axillary fascia: the floor of the axilla, a concave sheet (domed up into the axilla) between the lower border of pectoralis major in
// front, latissimus dorsi and teres major behind, the serratus anterior medially and the arm muscles laterally, at the height of the
// anterior axillary fold; then kept out of the muscles (vertical rays).
function p2Axillary(R){let pm=P1_PM.map(k=>R[k]),ld=[R[P1_LD],R[P1_TM]],sa=[R[P1_SA]],arm=[R[P1_CB],R["Short head of biceps brachii"],R["Long head of triceps brachii"]],each=(L,f)=>{for(let p of L)for(let i=p.v0;i<p.v1;i++)f(Math.abs(p.pos[i*3]),p.pos[i*3+1],p.pos[i*3+2],Math.sign(p.pos[i*3]))};
let sx=1;each(sa,(x,y,z,s)=>{sx=s});let yF=1/0;each(pm,(x,y)=>{x>.12&&x<.17&&(yF=Math.min(yF,y))});
// lateral wall (serratus) and arm, within 3 cm under the fold
let xm=0,xa=1/0,zA=1/0,zP=-1/0;each(sa,(x,y,z)=>{y<yF+.01&&y>yF-.03&&(xm=Math.max(xm,x))});each(arm,(x,y,z)=>{y<yF+.01&&y>yF-.04&&x>xm&&(xa=Math.min(xa,x))});
// front and back edges: the nearest pectoralis major and latissimus dorsi / teres major points over that span, the window widened
// (1 cm steps) until both are found.
for(let e=0;e<6&&!(zA<1/0&&zP>-1/0);e++){let g=.01*e;zA<1/0||each(pm,(x,y,z)=>{x>xm-g&&x<xa+g&&y<yF+.03+g&&(zA=Math.min(zA,z))});zP>-1/0||each(ld,(x,y,z)=>{x>xm-.01-g&&x<xa+g&&y<yF+.03+g&&(zP=Math.max(zP,z))})}
if(![xm,xa,zA,zP,yF].every(Number.isFinite)||!(xa>xm&&zA>zP))return null;
// at the level of the anterior axillary fold (the posterior muscles go much lower down the trunk, so their low point is not the fold),
// domed 30 % of the span up into the axilla; then kept out of the muscles
let w=Math.min(xa-xm,zA-zP),g=p2Grid(14,10,(u,v)=>[sx*(xm+(xa-xm)*u),yF+.3*w*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),zP+(zA-zP)*v]);return p2Clear(g,[...pm,...ld,...sa,...arm])}
// Keep a generated sheet out of the volumes L (3-axis exit, as for the loaded fascias).
function p2Clear(g,L){let T={pos:g.pos,idx:g.idx,v0:0,v1:g.pos.length/3,i0:0,i1:g.idx.length,r:4e-4};p2Out3(T,L.filter(Boolean));return g}
// Saphenous opening and cribriform fascia: where the great saphenous vein turns deep to join the femoral vein, an oval opening
// (3.5 x 2 cm, long axis vertical) is cut in the fascia lata and filled by a thin membrane 0.5 mm deeper, holed where the great
// saphenous vein and the anterior cutaneous branches of the femoral nerve pass.
function p2Hiatus(R){let G=R["Great saphenous vein"],V=R["Femoral vein"],FL=R["Fascia lata"],J=null,bd=1/0;for(let i=G.v0;i<G.v1;i++)for(let j=V.v0;j<V.v1;j+=2){let d=(G.pos[i*3]-V.pos[j*3])**2+(G.pos[i*3+1]-V.pos[j*3+1])**2+(G.pos[i*3+2]-V.pos[j*3+2])**2;d<bd&&(bd=d,J=[G.pos[i*3],G.pos[i*3+1],G.pos[i*3+2]])}
// centre: the fascia lata vertex nearest the junction; frame: x and y in the sheet (it faces forward there)
let C=null;bd=1/0;for(let i=FL.v0;i<FL.v1;i++){let d=(FL.pos[i*3]-J[0])**2+(FL.pos[i*3+1]-J[1])**2+(FL.pos[i*3+2]-J[2])**2;d<bd&&(bd=d,C=[FL.pos[i*3],FL.pos[i*3+1],FL.pos[i*3+2]])}if(bd>.03**2)return null;
// only the front of the sheet near the opening (the fascia lata wraps the whole thigh: its back face has the same x, y)
let ea=.0175,eb=.01,inE=(x,y,s,z)=>Math.abs(z-C[2])<.015&&((y-C[1])/(ea*s))**2+((x-C[0])/(eb*s))**2<1,cut=[];for(let t=FL.i0;t<FL.i1;t+=3){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++)cx+=FL.pos[FL.idx[t+k]*3]/3,cy+=FL.pos[FL.idx[t+k]*3+1]/3,cz+=FL.pos[FL.idx[t+k]*3+2]/3;inE(cx,cy,1,cz)&&cut.push(t)}
// membrane: z from the nearest fascia lata vertex outside the opening, 0.5 mm deeper; holes around the passing vessels and nerves
let rim=[];for(let i=FL.v0;i<FL.v1;i++){let x=FL.pos[i*3],y=FL.pos[i*3+1],z=FL.pos[i*3+2];!inE(x,y,1,z)&&inE(x,y,1.6,z)&&rim.push([x,y,z])}if(rim.length<6)return null;let zAt=(x,y)=>{let s=0,w=0;for(let r of rim){let d=1/((r[0]-x)**2+(r[1]-y)**2+1e-8);s+=d*r[2],w+=d}return s/w-5e-4};
let pass=[G,R["Anterior cutaneous branches of femoral nerve"]].filter(Boolean),hole=(x,y,z)=>pass.some(p=>{for(let i=p.v0;i<p.v1;i+=2)if((p.pos[i*3]-x)**2+(p.pos[i*3+1]-y)**2+(p.pos[i*3+2]-z)**2<.003**2)return!0}),n=16;
let g=p2Grid(n,n,(u,v)=>{let a=(u*2-1),b=(v*2-1),r=Math.max(Math.abs(a),Math.abs(b)),s=r?Math.hypot(a,b)/r:1,x=C[0]+a/s*eb*1.02,y=C[1]+b/s*ea*1.02;return[x,y,zAt(x,y)]},(i,j,P)=>{let k=(j*n+i)*3;return hole(P[k],P[k+1],P[k+2])});
return{...g,cut,centre:C}}
// Vastoadductor membrane: roof of the adductor canal, between vastus medialis and the adductors (longus, magnus), in front of the femoral
// vessels and deep to sartorius. Each slice through the canal (where sartorius lies over the femoral artery) gives a curve from the
// vastus point nearest the artery to the adductor point nearest it, as an arc around the artery on the sartorius side, never nearer
// than its radius + 4 mm.
function p2Vasto(R){let VM=R["Vastus medialis muscle"],AD=[R["Adductor longus"],R["Adductor magnus"]],SAR=R["Sartorius muscle"],FA=R["Femoral artery"],slice=(L,y)=>{let o=[];for(let p of L)for(let i=p.v0;i<p.v1;i++)Math.abs(p.pos[i*3+1]-y)<.004&&o.push([p.pos[i*3],p.pos[i*3+1],p.pos[i*3+2]]);return o},cen=a=>[0,1,2].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
let rows=[];for(let y=.5;y<.95;y+=.01){let fa=slice([FA],y),sr=slice([SAR],y),vm=slice([VM],y),ad=slice(AD,y);if(fa.length<3||sr.length<3||vm.length<3||ad.length<3)continue;let F=cen(fa),S=cen(sr);if(Math.hypot(F[0]-S[0],F[2]-S[2])>.025)continue;
let near=a=>a.reduce((b,p)=>Math.hypot(p[0]-F[0],p[2]-F[2])<Math.hypot(b[0]-F[0],b[2]-F[2])?p:b),A=near(vm),B=near(ad),d=[S[0]-F[0],S[2]-F[2]],l=Math.hypot(...d)||1,rf=Math.sqrt(fa.reduce((s,p)=>s+(p[0]-F[0])**2+(p[2]-F[2])**2,0)/fa.length),an=p=>Math.atan2(p[2]-F[2],p[0]-F[0]),tA=an(A),tB=an(B),tS=Math.atan2(d[1],d[0]),w=t=>((t-tA)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),dB=w(tB);
// sweep from A to B the way that passes the sartorius side
let sw=w(tS)<dB?dB:dB-2*Math.PI;rows.push([F,tA,sw,Math.hypot(A[0]-F[0],A[2]-F[2]),Math.hypot(B[0]-F[0],B[2]-F[2]),rf+.004,y])}
if(rows.length<4)return null;let nv=rows.length,g={...p2Grid(17,nv,(u,v)=>{let[F,t0,sw,rA,rB,rm,y]=rows[Math.round(v*(nv-1))],t=t0+sw*u,r=Math.max(rA+(rB-rA)*u,u>.1&&u<.9?rm:0);return[F[0]+r*Math.cos(t),y,F[2]+r*Math.sin(t)]}),span:[rows[0][6],rows[nv-1][6]]};
p2Clear(g,[VM,...AD,SAR,FA,R["Femoral vein"]]);
// refused (null: the membrane stays documented, not drawn) if it still cuts through the femoral artery: no artefact patch
return p2Cut({pos:g.pos,idx:g.idx,i0:0,i1:g.idx.length},[FA],0).length>.01*g.idx.length/3?null:g}
var p2Gen=[
{id:"Axillary fascia",refs:[...P1_PM,P1_LD,P1_TM,P1_SA,P1_CB,"Short head of biceps brachii","Long head of triceps brachii"],gen:p2Axillary},
{id:"Rectus sheath",refs:["Rectus abdominis muscle","Internal abdominal oblique muscle","Transversus abdominis muscle","External abdominal oblique muscle"],gen:p2RectusSheath},
{id:"Cribriform fascia",refs:["Fascia lata","Great saphenous vein","Femoral vein"],opt:["Anterior cutaneous branches of femoral nerve"],gen:p2Hiatus},
{id:"Vastoadductor membrane",refs:["Vastus medialis muscle","Adductor longus","Adductor magnus","Sartorius muscle","Femoral artery"],opt:["Femoral vein"],gen:p2Vasto}];
// Phase 2 pass, per side, from the phase-1 pass once the fascia layer is loaded. The muscles and veins they lean on are loaded with it
// (hidden), so the corrections and the generated fascias appear even if those layers stay off. Fixes and generators share the phase-1
// queue and ray cache. A generated fascia is merged like a loaded one (IS): selection, highlight, hiding and search work the same.
function applyPhase2FasciaFixes(sd,S,P){let fa=Re.find(s=>s.key==="fascia");if(!fa||fa.state!=="on")return;for(let k of["muscular","veins"]){let s=Re.find(x=>x.key===k);s&&s.state==="off"&&!s.promise&&Lm(s).catch(()=>{})}
let P2=k=>k.endsWith("*")?["l","r"].map(s=>p1Part(Em.get(k.slice(0,-1)+"."+s))).filter(Boolean):P(k),miss=k=>{let v=P2(k);return!v||Array.isArray(v)&&v.length<2};
p2Fix.forEach((F,fi)=>{let st=S(F.id),key="p2c"+fi;if(!st||!st.chunk||st[key]===st.chunk||F.refs.some(miss))return;st[key]=st.chunk;p1Q.push(()=>{if(st[key]!==st.chunk)return;let t=performance.now(),r=p1Run(F,S,P2);
if(F.cut){let R={};F.refs.forEach(k=>R[k]=P2(k));p2Open(st,F.cut(P(F.id),R))}p1Log.push({...r,id:st.id,ms:Math.round(performance.now()-t)})})});buildProceduralFascias(sd,S,P)}
// Open triangles (absolute offsets in the chunk's index) of a loaded structure: made degenerate, so they draw and pick nothing.
function p2Open(st,cut){let c=st.chunk,I=c.all;for(let t of cut)I[t+1]=I[t+2]=I[t];c.allAttr.needsUpdate=!0,c.sig=-1,c.dirty=!0,st.meshes[0].geometry.index.needsUpdate=!0,p1Done(st)}
function buildProceduralFascias(sd,S,P){for(let G of p2Gen){let st=S(G.id);if(!st||st.chunk||st.p2g||G.refs.some(k=>!P(k)))continue;st.p2g=1;p1Q.push(()=>{let R={},t=performance.now();for(let k of[...G.refs,...G.opt||[]])R[k]=P(k);let m=G.gen(R);if(!m){p1Log.push({id:st.id,gen:0});return}
m.cut&&p2Open(S("Fascia lata"),m.cut);let g=new De;g.setAttribute("position",new Xt(m.pos,3)),g.setIndex(new Xt(m.idx,1)),g.computeVertexNormals(),g.computeBoundingBox();let me=new ge(g,{color:new Mt(14866118),name:"p2"});me.updateMatrixWorld();
st.box=g.boundingBox.clone();IS([{st,parts:[me]}]);bvAdd(st.meshes);Nr=!0;p1Log.push({id:st.id,gen:m.idx.length/3,ms:Math.round(performance.now()-t)})})}}
// Fibre textures, drawn once on off-screen canvases: albedo and a normal map (height in the blue channel, z rebuilt in the shader) for flesh
// (1024) and fibrous tissue (512). All filaments run along v and wrap in both directions, so they tile without seams.
function fibTex(){let sd=12345,R=()=>{sd=sd+1831565813|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},
cv=n=>{let c=document.createElement("canvas");c.width=c.height=n;return c.getContext("2d",{willReadFrequently:!0})},
ln=(g,n,x,w,a,al,st)=>{let k=1+(R()*3|0),ph=R()*6.3;g.globalAlpha=al;g.strokeStyle=st;g.lineWidth=w;for(let o of[-n,0,n]){g.beginPath();for(let y=0;y<=n;y+=n/16){let X=x+o+a*Math.sin(k*6.2832*y/n+ph);y?g.lineTo(X,y):g.moveTo(X,y)}g.stroke()}},
rg=(a,b)=>a+R()*(b-a),
gray=v=>`rgb(${v},${v},${v})`,
mk=(n,base,fil,groove,peri,nf,np,pa)=>{let A=cv(n),H=cv(n),W=n/1024;A.fillStyle=base;A.fillRect(0,0,n,n);H.fillStyle=gray(128);H.fillRect(0,0,n,n);
for(let i=0;i<nf;i++){let x=(i+R()*.8)*n/nf,w=rg(1,4)*W,f=fil[R()*fil.length|0],a=rg(.3,1.2)*W;ln(A,n,x,w,a,rg(.55,.9),f);ln(H,n,x,w,a,.9,gray(150+R()*80|0));
if(R()<.7){ln(A,n,x+w*.6,Math.max(.8,W),a,rg(.5,.85),groove);ln(H,n,x+w*.6,Math.max(.8,W),a,.9,gray(40))}}
for(let i=0;i<np;i++){let x=(i+rg(.1,.9))*n/np+rg(-8,8),w=rg(1,2)*W,a=rg(.3,1)*W;ln(A,n,x,w,a,rg(pa[0],pa[1]),peri[R()*peri.length|0]);ln(H,n,x,w,a,.6,gray(70))}
{let N=cv(128),z=N.getImageData(0,0,128,128),p=z.data;for(let i=0;i<p.length;i+=4){p[i]=p[i+1]=p[i+2]=R()*255;p[i+3]=255}N.putImageData(z,0,0);A.globalAlpha=.05;A.globalCompositeOperation="overlay";A.fillStyle=A.createPattern(N.canvas,"repeat");A.fillRect(0,0,n,n);A.globalCompositeOperation="source-over";A.globalAlpha=1}
let hd=H.getImageData(0,0,n,n).data,h=new Uint8Array(n*n);for(let i=0;i<n*n;i++)h[i]=hd[i*4];let o=H.createImageData(n,n),q=o.data;
for(let y=0;y<n;y++){let u=(y+n-1)%n*n,m=y*n,w=(y+1)%n*n;for(let x=0;x<n;x++){let l=(x+n-1)%n,r=(x+1)%n,
dx=h[u+r]+2*h[m+r]+h[w+r]-h[u+l]-2*h[m+l]-h[w+l],dy=h[w+l]+2*h[w+x]+h[w+r]-h[u+l]-2*h[u+x]-h[u+r],nx=-dx/340,ny=dy/340,s=.5/Math.sqrt(nx*nx+ny*ny+1),i=(m+x)*4;q[i]=(nx*s+.5)*255;q[i+1]=(ny*s+.5)*255;q[i+2]=h[m+x];q[i+3]=255}}
H.putImageData(o,0,0);return[A.canvas,H.canvas]},
tx=(c,srgb)=>{let t=new He(c);t.wrapS=t.wrapT=1e3;t.anisotropy=Ei.capabilities.getMaxAnisotropy();srgb&&(t.colorSpace="srgb");t.needsUpdate=!0;return t},
m=mk(1024,"#b4483f",["#a33b33","#c0574d","#b4483f"],"#7b2620",["#dfa59b","#ebd0c8","#e6bcb2"],340,26,[.25,.45]),
e=mk(512,"#e3ddd4",["#cbc3b7","#efeae2","#e3ddd4"],"#cbc3b7",["#efeae2","#d6cec3"],230,10,[.4,.65]),
// Fascicles: the bundles of fibres that give a muscle its corded surface. The fibre textures above are flat streaks; without bundles a
// broad muscle (pectoralis major, gluteus maximus) reads as a painted shell. 18 bundles across the tile (8 cm: 0.6 to 8 mm wide, 4.4 mm
// on average), rounded tops and narrow V grooves. Along the tile (16 cm) the borders wander and each groove fades out and back, so
// bundles merge and split. R = slope across the fibres (normal x), G = tone of the bundle, B = height.
fas=n=>{let g=cv(n),o=g.createImageData(n,n),q=o.data,N=18,h=new Float32Array(n),tn=[],jt=[],ph=[],b=new Float32Array(N+1),d=new Float32Array(N+1);
for(let i=0;i<N;i++){tn.push(R());jt.push(rg(-.22,.22));ph.push([R()*6.3,R()*6.3,R()*6.3,1+(R()*3|0),1+(R()*3|0)])}
for(let y=0;y<n;y++){let a=6.2832*y/n;for(let i=0;i<N;i++){let p=ph[i];b[i]=(i+jt[i]+.15*Math.sin(p[3]*a+p[0])+.06*Math.sin(4*a+p[1]))*n/N;d[i]=Math.min(1,Math.max(0,.7+.65*Math.sin(p[4]*a+p[2])))}b[N]=b[0]+n;d[N]=d[0];
for(let x=0;x<n;x++){let X=x<b[0]?x+n:x,i=0;while(i<N-1&&b[i+1]<=X)i++;let l=.22*(b[i+1]-b[i])+.5,eL=Math.exp(-(X-b[i])/l),eR=Math.exp(-(b[i+1]-X)/l),t=tn[i];
h[x]=1-Math.max(d[i]*eL,d[i+1]*eR);t+=(tn[(i+N-1)%N]-t)*.5*eL*(1-d[i])+(tn[(i+1)%N]-t)*.5*eR*(1-d[i+1]);q[(y*n+x)*4+1]=t*255}
for(let x=0;x<n;x++){let k=(y*n+x)*4,sl=(h[(x+1)%n]-h[(x+n-1)%n])*.5;q[k]=Math.max(0,Math.min(255,(.5-sl*2.5)*255));q[k+2]=h[x]*255;q[k+3]=255}}
g.putImageData(o,0,0);return g.canvas};
return{a:tx(m[0],!0),n:tx(m[1]),ta:tx(e[0],!0),tn:tx(e[1]),f:tx(fas(512))}}
// Tendon weights (vApW in the shader). A tendon is a set of vertices flagged fibrous (c.fb: whole tendon meshes, or the tendon parts of a
// muscle mesh), and its meeting with the flesh is a triangle-sized jagged intersection. Both sides get a weight that meets in the middle:
// a flesh vertex within 14 mm of a tendon vertex rises to 0.7 at contact, a tendon vertex falls to 0.68 at contact with flesh (1 away from
// it). The weights are then Laplacian-smoothed over the triangle graph (4 passes), so even the coarse lite/ meshes never jump from 0 to 1
// on one triangle; the shader turns the weight into the glaze and the ivory. Runs per decoded file, over every muscular chunk loaded so far
// (a muscle and its tendon are often in different files), one structure per idle callback.
// ponytail: nearest tendon vertex, not nearest surface point; on coarse lite tendons the contact distance is off by a vertex spacing.
var twK=(x,y,z)=>(Math.floor(x/.014)+512)*1048576+(Math.floor(y/.014)+512)*1024+Math.floor(z/.014)+512,twG=new Map,twN=new Set,twP=[],twC=[],twI=[],twV=0,twQ=[],twBusy=!1,twSm=t=>t*t*(3-2*t);
// key(j), when given, welds the vertices that share a place: the tendon part of a muscle mesh has its own copy of the border vertices, and
// smoothing each side alone pulled them apart again (flesh 0.3, tendon 0.85 across one edge: the white teeth along the triangles).
function twSmooth(w,v0,I,i0,i1,k,key){let n=w.length,s=new Float32Array(n),c=new Float32Array(n),id=new Int32Array(n);
if(key){let m=new Map;for(let j=0;j<n;j++){let q=key(j),g=m.get(q);g===void 0?(m.set(q,j),id[j]=j):(id[j]=g,w[g]=Math.max(w[g],w[j]))}}else for(let j=0;j<n;j++)id[j]=j;
for(let p=0;p<k;p++){s.fill(0);c.fill(0);for(let t=i0;t<i1;t+=3){let a=id[I[t]-v0],b=id[I[t+1]-v0],d=id[I[t+2]-v0];s[a]+=w[b]+w[d];s[b]+=w[a]+w[d];s[d]+=w[a]+w[b];c[a]+=2;c[b]+=2;c[d]+=2}for(let j=0;j<n;j++)c[j]&&(w[j]=.4*w[j]+.6*s[j]/c[j])}
if(key)for(let j=0;j<n;j++)w[j]=w[id[j]]}
function applyTendonWeights(){let cs=Oc.filter(c=>c.fb),add=!1;
for(let c of cs){if(c.twT)continue;c.twT=1;c.twD=new Float32Array(c.fb.length).fill(1);for(let v=0;v<c.fb.length;v++){if(!c.fb[v])continue;add=!0;let x=c.pos[v*3],y=c.pos[v*3+1],z=c.pos[v*3+2],k=twK(x,y,z),l=twG.get(k);if(!l){twG.set(k,l=[]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++)twN.add(k+a*1048576+b*1024+d)}l.push(twP.length/3);twP.push(x,y,z);twC.push(c);twI.push(v)}}
add&&twV++;let R=.014,q=[];
for(let c of cs)for(let st of c.structs)if(st.twC!==c||st.twV!==twV)q.push([st,c]);
// Two rounds over the structures. First the flesh: each vertex finds its nearest tendon vertex and tells it how near the flesh is. Then,
// once every tendon knows that distance whatever the order of the structures, the tendon side, the smoothing and the writing. After the
// smoothing the flesh keeps at least, and the tendon at most, its distance ramp: the two sides meet on the contact even when the
// tendon is a structure of its own, which no smoothing can join to the muscle. Next to the tendon of another structure the flesh keeps
// three quarters of the ramp only: a belly lying under a tendon that is not its own (vastus lateralis under the iliotibial tract)
// must not turn white along it.
let ph1=([st,c])=>()=>{if(st.twC===c&&st.twV===twV)return;let n=st.v1-st.v0,w=st.twW=new Float32Array(n),X=st.twX=new Uint8Array(n),P=c.pos;
for(let j=0;j<n;j++){let v=st.v0+j;if(c.fb[v])continue;let x=P[v*3],y=P[v*3+1],z=P[v*3+2],k=twK(x,y,z);if(!twN.has(k))continue;let dm=R*R,bs=-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++){let l=twG.get(k+a*1048576+b*1024+d);if(l)for(let id of l){let d2=(twP[id*3]-x)**2+(twP[id*3+1]-y)**2+(twP[id*3+2]-z)**2;d2<dm&&(dm=d2,bs=id)}}
if(bs<0)continue;let d=Math.sqrt(dm);w[j]=.7*(1-twSm(d/R));let T=twC[bs],ti=twI[bs];d<T.twD[ti]&&(T.twD[ti]=d);X[j]=T!==c||ti<st.v0||ti>=st.v1?1:0}},
ph2=([st,c])=>()=>{let w=st.twW,X=st.twX;if(!w)return;st.twW=st.twX=null;let n=st.v1-st.v0,P=c.pos,A=c.geo.attributes.apw.array,any=!1;
let nf=0;for(let j=0;j<n;j++){let v=st.v0+j;c.fb[v]&&(nf++,w[j]=1-.32*(1-twSm(Math.min(c.twD[v],R)/R)));w[j]&&(any=!0)}
// Welded by position (a mesh with both flesh and tendon; key = the three coordinates in tenths of a millimetre), the 0.4 mm lift of the
// fibrous vertices (IS) taken back first; 6 passes: the ramp spans two rings of triangles on each side.
if(any){let w0=w.slice(),Nn=c.geo.attributes.normal.array,K=j=>{let q=(st.v0+j)*3,o=c.fb[st.v0+j]?4e-4/32767:0;return((Math.round((P[q]-Nn[q]*o)*1e4)+3e4)*65536+Math.round((P[q+1]-Nn[q+1]*o)*1e4)+3e4)*65536+Math.round((P[q+2]-Nn[q+2]*o)*1e4)+3e4};twSmooth(w,st.v0,c.all,st.i0,st.i1,6,nf&&nf<n?K:null);
for(let j=0;j<n;j++){let v=st.v0+j;A[v]=c.fb[v]?Math.min(w[j],w0[j]):Math.max(A[v],w[j],w0[j]*(X[j]?.75:1))}}
c.geo.attributes.apw.needsUpdate=!0;st.twC=c;st.twV=twV};
twQ=[...q.map(ph1),...q.map(ph2)];
if(twQ.length&&!twBusy){twBusy=!0;let step=()=>{let t=performance.now();try{do twQ.length&&twQ.shift()();while(twQ.length&&performance.now()-t<6)}catch(e){console.error("Tendon weights",e)}bn();twQ.length?bvI(step):twBusy=!1};bvI(step)}}
var bi=new C,pm=new Dt;function IS(i){let t=Re[i[0].st.sys],e=t.key==="muscular"||i[0].st.id==="Linea alba",n=0,s=0;for(let v of i)for(let x of v.parts)n+=x.geometry.attributes.position.count,s+=x.geometry.index.count;let r=new Float32Array(n*3),o=new Int16Array(n*3),a=new Uint8Array(n*3),c=e?new Float32Array(n*4):null,ap=e?new Float32Array(n):null,bo=t.key==="skeletal"?new Uint8Array(n*3):null,l=new Uint32Array(s),u=0,h=0,f=new Vt;for(let{st:v,parts:x}of i){v.v0=u,v.i0=h;for(let T of x){let w=T.geometry,E=w.attributes.position,P=w.attributes.normal,S=w.index,M=T.matrixWorld,R=M.determinant()<0,U=w.attributes._relief,K=/cartilage/i.test(T.material.name)?255:0;pm.getNormalMatrix(M);let L=FBR.test(v.id)&&!FBX.test(v.id)?FIV:CS(T.material,e);for(let D=0;D<E.count;D++){let N=(u+D)*3;bi.fromBufferAttribute(E,D).applyMatrix4(M),r[N]=bi.x,r[N+1]=bi.y,r[N+2]=bi.z,bi.fromBufferAttribute(P,D).applyMatrix3(pm).normalize(),o[N]=bi.x*32767,o[N+1]=bi.y*32767,o[N+2]=bi.z*32767,a[N]=L.r,a[N+1]=L.g,a[N+2]=L.b,bo&&(bo[N]=U?U.getX(D)*255:0,bo[N+1]=U?U.getY(D)*255:0,bo[N+2]=K),c&&(c[(u+D)*4+3]=L.amp,ap[u+D]=L.fb)}for(let D=0;D<S.count;D+=3)l[h++]=S.getX(D)+u,l[h++]=S.getX(D+(R?2:1))+u,l[h++]=S.getX(D+(R?1:2))+u;u+=E.count}v.v1=u,v.i1=h,nWeld(r,o,l,v.i0,v.i1),c&&(()=>{for(let k=v.v0;k<v.v1;k++)if(ap[k])for(let j=0;j<3;j++)r[k*3+j]+=o[k*3+j]/32767*4e-4})(),c&&PS(r,c,v.v0,v.v1,v.id),c&&/^(gluteus maximus|.*deltoid) muscle/i.test(v.id)&&(()=>{for(let k=v.v0;k<v.v1;k++)c[k*4+3]*=2})(),f.union(v.box)}let d={position:new Xt(r,3),normal:new Xt(o,3,!0),color:new Xt(a,3,!0)},g=new De;for(let v of Object.keys(d))g.setAttribute(v,d[v]);c&&(g.setAttribute("fib",new Xt(c,4)),g.setAttribute("apw",new Xt(ap,1)));bo&&g.setAttribute("bo",new Xt(bo,3,!0));let _=new Xt(l,1);g.setIndex(_),g.boundingBox=f,g.boundingSphere=f.getBoundingSphere(new Se);let m=e?fm.muscle:t.key==="skeletal"?fm.bone:t.key==="fascia"?fm.fascia:fm.plain,p=new ge(g,m);p.matrixAutoUpdate=!1,p.raycast=()=>{};let y={fb:ap&&Uint8Array.from(ap),sys:t.i,structs:i.map(v=>v.st),all:l,allAttr:_,draw:null,drawAttr:null,geo:g,mesh:p,mat:m,pos:r,dirty:!0,empty:!1,sig:0};for(let{st:v}of i){let x=new De;for(let w of Object.keys(d))x.setAttribute(w,d[w]);x.setIndex(new Xt(l.subarray(v.i0,v.i1),1)),x.boundingBox=v.box,x.boundingSphere=v.box.getBoundingSphere(new Se);let T=new ge(x,Ps);T.matrixAutoUpdate=!1,T.renderOrder=2,T.raycast=hS,T.userData.st=v,v.chunk=y,v.meshes=[T],t.meshes.push(T)}t.group.add(p),Oc.push(y)}var LS=new Vt;function DS(i){i.updateMatrixWorld(!0);let t=new Map;i.traverse(e=>{let n=Em.get(e.userData&&e.userData.zid);if(!n)return;let s=(e.isMesh?[e]:e.children.filter(o=>o.isMesh)).filter(o=>o.geometry.index&&o.geometry.attributes.normal);if(!s.length)return;n.box=new Vt;for(let o of s)o.geometry.boundingBox||o.geometry.computeBoundingBox(),n.box.union(LS.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));let r=n.sys+":"+ES(n.box.getCenter(bi))+(n.id==="Linea alba"?"f":"");t.has(r)||t.set(r,[]),t.get(r).push({st:n,parts:s})});for(let e of t.values())IS(e),bvAdd(e.map(x=>x.st.meshes[0]));try{applyPhase1AnatomicalFixes()}catch(e){console.error("Phase 1",e)}try{applyTendonWeights()}catch(e){console.error("Tendon weights",e)}Nr=!0,bn()}var bvQ=[],bvI=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(f,40);function bvRun(d){if(Dc||wzP||performance.now()-Zh<500)return void bvI(bvRun);let t=performance.now();do{let m=bvQ.pop();m&&!m.geometry.boundsTree&&cm.call(m.geometry)}while(bvQ.length&&(d&&!d.didTimeout?d.timeRemaining()>3:performance.now()-t<6));bvQ.length&&bvI(bvRun)}function bvAdd(m){let e=!bvQ.length;bvQ.push(...m);e&&bvI(bvRun)}var Rc={};function NS(i,t){if(!Rc[i]){let e=of&&gS.test(Po.files[i])?"lite/":"models/";Rc[i]=fetch(e+Po.files[i].replace(".glb",".json")).then(n=>{if(!n.ok)throw new Error("HTTP "+n.status);return n.json()}).then(n=>{let s=atob(n.glb),r=new Uint8Array(s.length);for(let o=0;o<s.length;o++)r[o]=s.charCodeAt(o);return t&&t({loaded:r.length}),vS.parseAsync(r.buffer,"")}).then(n=>DS(n.scene)).catch(n=>{throw delete Rc[i],n})}return Rc[i]}function Lm(i){if(i.state==="on")return Promise.resolve();if(i.promise)return i.promise;i.state="loading";let t=i.bytes.reduce((s,r)=>s+r,0),e=i.files.map(()=>0),n=s=>{i.bar.style.width=Math.min(100,s*100)+"%"};return n(.03),i.promise=Promise.all(i.files.map((s,r)=>NS(s,o=>{e[r]=o.loaded,n(e.reduce((a,c)=>a+c,0)/t*.9)}))).then(()=>{i.state="on",n(0),bn()}).catch(s=>{throw i.state="off",i.promise=null,i.on=!1,i.input.checked=!1,n(0),dn(`Le chargement de \xAB ${i.fr} \xBB a \xE9chou\xE9. V\xE9rifiez la connexion puis r\xE9essayez.`),s}),i.promise}async function Lc(i,t){i.on=t,i.input.checked=t,t&&await Lm(i),i.group.visible=i.on&&!qt.on,!i.on&&Ie&&Ie.sys===i.i&&Rs(),bn()}var FD=[];function Is(){for(let k;!ti&&(k=Nc.indexOf(FD))>=0;)Nc.splice(k,1);let i=Qn.reduce((e,n)=>e+(n.hidden&&(!brK||brK.has(n))?1:0),0),t=$("#hiddenChip");t.hidden=!i||Ct.on,t.textContent=`${i} masqu\xE9e${i>1?"s":""} \xB7 tout r\xE9afficher`,$("#tUndo").disabled=!Nc.length}function ef(i){let t=i.filter(e=>!e.hidden);if(t.length){for(let e of t)e.hidden=!0,hf(e);Nc.push(t),Ie&&Ie.hidden&&Rs(),Is(),bn()}}function Dm(i){for(let t of i)t.hidden=!1,hf(t);Is(),bn()}function US(){Dm(Qn.filter(i=>i.hidden)),Nc.length=0,Is()}function Rs(){Io=null,Xn.visible=!1,$("#mark").hidden=!0,Ai(null),$("#sheet").hidden=!0,bn()}async function Dr(i,t={}){brK&&!brK.has(i)&&brOff();let e=Re[i.sys];if(!e.on||e.state!=="on"){dn(`Chargement : ${e.fr}\u2026`,6e4);try{await Lc(e,!0)}finally{dn("")}}i.hidden&&(i.hidden=!1,Is()),Io=null,Xn.visible=!1,$("#mark").hidden=!0,Ai(i),hf(i),zS(i),i.sys===0&&rlfOs(i,t.hit,t.tch),t.focus&&(t.hit?Do(i,1.1,t.hit):Do(i))}// ---- Reliefs osseux (data/reliefs-geo.json, fait par outils/reliefs). Au clic sur un os, le relief le plus proche du point
// touché, à moins d'une demi-largeur de profil plus la tolérance (4 mm au doigt, 2 mm à la souris), s'affiche dans l'étiquette
// des repères ; une partie (fait_partie_de dans data/reliefs.json) s'ajoute au nom de son relief : « ligne âpre — lèvre médiale ».
// La fiche de l'os liste tous ses reliefs. Le côté droit est le miroir en x du côté gauche décrit dans le fichier.
// Un fichier par os (liste dans index.json). Un relief à "elements" (même relief sur plusieurs maillages) a une
// géométrie par élément ; un relief à "maillages" ne vaut que pour ceux-là ; un maillage décrit par deux os (vertèbre
// type et vertèbres thoraciques) reçoit les deux listes, et un os médian reçoit en miroir les reliefs d'un os pair.
var rlfP=null;function rlfLoad(){let J=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);return rlfP||(rlfP=J("data/reliefs-geo/index.json").then(ix=>Promise.all(((ix||{}).os||[]).map(k=>J(`data/reliefs-geo/${k}.json`)))).then(L=>{L.includes(null)&&(rlfP=null);let m=new Map;for(let o of L){if(!o)continue;for(let r of Object.values(o.reliefs)){r.el=(r.elements||[r]).map(e=>({...e,forme:e.forme||r.forme,largeur:e.largeur??r.largeur}));for(let e of r.el)e.forme==="courbe"&&(e.ech=rlfCR(e.points),e.en=e.normales&&rlfNL(e.points,e.normales))}for(let z of o.maillages){let R=m.get(z)||{reliefs:{}},mx=!/\.[lr]$/.test(z)&&/\.l$/.test(o.noeud);for(let[k,r]of Object.entries(o.reliefs)){if(!(r.maillages||o.maillages_os||o.maillages).includes(z))continue;R.reliefs[k]=r;if(mx||r.symetrique){let el=r.el.map(rlfX);for(let e of el)e.ech&&(e.ech=rlfCR(e.points),e.en=e.normales&&rlfNL(e.points,e.normales));R.reliefs[k+"~"]={...r,el,parent:r.parent&&r.parent+"~"}}}m.set(z,R)}}return m}))}
// Miroir x d'une géométrie (côté droit d'un relief d'os pair posé sur un os médian, ou d'un relief "symetrique").
var rlfX=e=>({...e,points:e.points&&e.points.map(p=>[-p[0],p[1],p[2]]),spheres:e.spheres&&e.spheres.map(s=>[-s[0],s[1],s[2],s[3]]),normales:e.normales&&e.normales.map(p=>[-p[0],p[1],p[2]])});
// normales des points de courbe, échantillonnées comme rlfCR (interpolation linéaire)
function rlfNL(p,q){let o=[];if(p.length<2)return q.flat();for(let i=0;i<p.length-1;i++){let b=p[i],c=p[i+1],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])/.001));for(let j=0;j<n;j++){let t=j/n;for(let k=0;k<3;k++)o.push(q[i][k]*(1-t)+q[i+1][k]*t)}}o.push(...q[q.length-1]);return o}
// Catmull-Rom uniforme, extrémités prolongées en miroir, un échantillon par millimètre (même courbe que geo.catmull_rom).
function rlfCR(p){let o=[];if(p.length<2)return p.flat();for(let i=0;i<p.length-1;i++){let b=p[i],c=p[i+1],a=i?p[i-1]:b.map((v,k)=>2*v-c[k]),d=i<p.length-2?p[i+2]:c.map((v,k)=>2*v-b[k]),n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])/.001));for(let j=0;j<n;j++){let t=j/n,t2=t*t,t3=t2*t;for(let k=0;k<3;k++)o.push(.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3))}}o.push(...p[p.length-1]);return o}
function rlfScore(r,p,tol,nf){return Math.min(...r.el.map(e=>rlfS1(e,p,tol,nf)))}
// nf : normale de la face touchée ; un point de relief dont la surface regarde à l'opposé (autre face d'une lame mince) ne compte pas
var rlfDos=(nf,v,j)=>nf&&v&&nf.x*v[j]+nf.y*v[j+1]+nf.z*v[j+2]<-.3;
function rlfS1(r,p,tol,nf){if(r.ech){let d=1/0,e=r.ech;for(let j=0;j<e.length;j+=3){if(rlfDos(nf,r.en,j))continue;let x=e[j]-p.x,y=e[j+1]-p.y,z=e[j+2]-p.z;d=Math.min(d,x*x+y*y+z*z)}return Math.sqrt(d)/(r.largeur/2+tol)}let s=1/0;for(let[i,q]of r.spheres.entries())rlfDos(nf,r.normales&&r.normales[i],0)||(s=Math.min(s,Math.hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z)/(q[3]+tol)));return s}
function rlfPick(o,p,tol,nf){let top=k=>{let vu=new Set([k]);for(let q;(q=o.reliefs[k].parent)&&o.reliefs[q]&&!vu.has(q);)vu.add(k=q);return k},G=new Map,best=null,sub=null;
for(let[k,r]of Object.entries(o.reliefs)){let t=top(k);G.has(t)||G.set(t,[]);G.get(t).push([k,r])}
for(let[t,L]of G){let s=1/0;for(let[k,r]of L)s=Math.min(s,rlfScore(r,p,k===t?tol:tol/2,nf));s<=1&&(!best||s<best.s)&&(best={t,L,s})}
if(!best)return null;for(let[k,r]of best.L){if(k===best.t)continue;let s=rlfScore(r,p,tol/2,nf);s<=1&&(!sub||s<sub.s)&&(sub={r,s})}let n=o.reliefs[best.t].nom;return sub?n+" — "+sub.r.nom:n}
// Point de vol du bouton de fiche : parmi tous les reliefs de ce nom (copie miroir « ~ » comprise), leurs
// éléments (vertèbres, côtes…) et leurs sphères, le point sur le maillage sélectionné, ou au plus près (distance
// à un échantillon de ses sommets, repère monde). Courbe : le point au 1/6 s'il est aussi sur l'os, sinon son
// point le plus proche. À une articulation (base d'une phalange contre la trochlée de la précédente), parmi les
// points à 3 mm près, le premier qui est plus près de cet os que des autres os portant ce relief. Renvoie le
// point (monde) et le relief.
// Échantillon (~1500) des sommets d'une structure, repère monde, et distance d'un point à cet échantillon.
function rlfE(s){let m=s.meshes[0],P=m.geometry.attributes.position,I=m.geometry.index.array,V=[],v=new C,k=Math.max(1,Math.floor(I.length/1500));m.updateMatrixWorld();for(let i=0;i<I.length;i+=k)V.push(v.fromBufferAttribute(P,I[i]).applyMatrix4(m.matrixWorld).toArray());return V}
function rlfD(p,V){let d=1/0;for(let q of V)d=Math.min(d,(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2);return Math.sqrt(d)}
// Un relief de ce nom a-t-il un point (échantillon de courbe, ou sphère moins son rayon) à moins de 8 mm de l'os ?
// Sans aucun point, on le garde. Boîte de l'échantillon élargie de 8 mm en préfiltre.
function rlfLa(o,nom,V,sx){let lo=[0,1,2].map(i=>Math.min(...V.map(q=>q[i]))-.008),hi=[0,1,2].map(i=>Math.max(...V.map(q=>q[i]))+.008),n=0,ok=(p,r)=>{n++;p=[p[0]*sx,p[1],p[2]];return p.every((x,i)=>x>=lo[i]-r&&x<=hi[i]+r)&&rlfD(p,V)-r<.008};
for(let r of Object.values(o.reliefs)){if(r.nom!==nom)continue;for(let e of r.el){if(e.ech){for(let j=0;j<e.ech.length;j+=3)if(ok(e.ech.slice(j,j+3),0))return!0}else for(let q of e.spheres||[])if(ok(q,q[3]||0))return!0}}return!n}
function rlfVol(o,nom,st,sx,mp){let E=rlfE,D=rlfD,V=E(st),W=p=>[p[0]*sx,p[1],p[2]],K=[];
for(let r of Object.values(o.reliefs)){if(r.nom!==nom)continue;for(let e of r.el){if(e.ech){let n=e.ech.length/3,s=Math.max(1,Math.floor(n/24)),L=[];for(let j=0;j<n;j+=s)L.push(W(e.ech.slice(j*3,j*3+3)));let f=W(e.ech.slice(Math.floor(n/6)*3,Math.floor(n/6)*3+3)),ds=L.map(p=>D(p,V)),i=ds.indexOf(Math.min(...ds)),d6=D(f,V);K.push(d6<=ds[i]+.002?{d:d6,p:f,r}:{d:ds[i],p:L[i],r})}else for(let q of e.spheres){let p=W(q);K.push({d:D(p,V),p,r})}}}
K.sort((a,b)=>a.d-b.d);let A=K.filter(c=>c.d<=K[0].d+.003);if(A.length>1){let O=Qn.filter(s=>s!==st&&s.meshes.length&&mp.get(s.id)&&Object.values(mp.get(s.id).reliefs).some(r=>r.nom===nom)).map(E);return A.find(c=>O.every(V=>c.d<=D(c.p,V)))||K[0]}return K[0]}
var rlfCap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function rlfShow(nom,p,go){Io={p},Xn.visible=!0,$("#mark").textContent=rlfCap(nom),$("#mark").hidden=!1,go&&Uc(new C().fromArray(p),.05),bn()}
async function rlfOs(st,hit,tch){let m=await rlfLoad(),o=m.get(st.id);if(!o||Ie!==st)return;let sx=/\.r$/.test(st.id)?-1:1;
if(hit){let nf=Um.nrm,n=rlfPick(o,{x:hit.x*sx,y:hit.y,z:hit.z},tch?.004:.002,nf&&{x:nf.x*sx,y:nf.y,z:nf.z});n&&rlfShow(n,hit.toArray(),!1)}
let V=rlfE(st),L=[...new Map(Object.values(o.reliefs).map(r=>[r.nom,r])).values()].filter(r=>rlfLa(o,r.nom,V,sx));$("#sheetBody").append(Tt("h3","",`Reliefs (${L.length})`));let d=Tt("div","links");for(let r of L){let b=Tt("button","link",rlfCap(r.nom));b.onclick=()=>{let f=rlfVol(o,r.nom,st,sx,m),q=f.r;rlfShow(q.parent&&o.reliefs[q.parent]?o.reliefs[q.parent].nom+" — "+q.nom:q.nom,f.p,!0)};d.append(b)}$("#sheetBody").append(d)}
function Nm(i){Io=i,Xn.visible=!0,$("#mark").textContent=Ti(i.n),$("#mark").hidden=!1,Uc(new C().fromArray(i.p),.06)}function OS(i,t){let e=Co.get(i);if(!e)return Tt("span","link",i);let n=e.find(r=>r.side===t)||e[0],s=Tt("button","link",Ti(n.n));return s.onclick=()=>Dr(n,{focus:!0}),s}function FS(i,t,e){for(let[n,s]of Object.entries(t)){if(s==null||s===""||Array.isArray(s)&&!s.length)continue;i.append(Tt("dt","",dS[n]||n));let r=Tt("dd");if(Array.isArray(s))if(s.every(a=>typeof a=="string"&&Co.has(a))||n==="nerves"||n==="arteries"||n==="branches"||n==="articulates"){r.className="links";for(let a of s)r.append(OS(String(a),e))}else r.textContent=s.join(" ; ");else r.textContent=String(s);i.append(r)}}var Kh={};function BS(i){return Kh[i]||(Kh[i]=fetch(`data/desc/${i}.json`).then(t=>t.ok?t.json():{}).catch(()=>({}))),Kh[i]}function zS(i){bn();let[t,e,n]=In[i.n],s=Re[i.sys];$("#sheet").hidden=!1,$("#sName").textContent=Im(i);let r=$("#sSub");r.textContent="",n&&r.append(Tt("i","",n)," \xB7 "),r.append(e?t:"Nom fran\xE7ais indisponible"),$("#aOther").hidden=!i.side,$("#aFade").setAttribute("aria-pressed",ti);let o=$("#sheetBody");o.textContent="";let a=Tt("span","chip"),c=Tt("span","dot");c.style.setProperty("--c",rf[s.key]),a.append(c,s.fr),o.append(a);let l=[];for(let d=i.grp,g=0;d>=0&&g<5;d=Po.groups[d][1],g++)l.unshift(Ti(Po.groups[d][0]));l.length&&o.append(Tt("p","crumbs",l.join(" \u203A ")));let u=[];Pr.muscles[t]&&u.push(Pr.muscles[t]);for(let d of Object.keys(Pr.rel))Pr.rel[d][t]&&u.push(Pr.rel[d][t]);if(u.length){o.append(Tt("h3","","Fiche"));let d=Tt("dl");for(let g of u)FS(d,g,i.side);o.append(d,Tt("p","en","Fiches r\xE9dig\xE9es en anglais dans les donn\xE9es sources."))}let h=Cc.get(i.i);if(h){o.append(Tt("h3","",`Rep\xE8res (${h.length})`));let d=Tt("div","links");for(let g of h){let _=Tt("button","link",Ti(g.n));_.onclick=()=>Nm(g),d.append(_)}o.append(d)}let f=Tt("div");o.append(f),BS(s.desc||s.key).then(d=>{if(Ie!==i)return;let g=d[t];if(!g)return;f.append(Tt("h3","","Description (Wikip\xE9dia, en anglais)"));let _=g.split(`
`).map(m=>m.trim()).filter(Boolean);_[0]&&_[0]===_[0].toUpperCase()&&_.shift();for(let m of _){let p=m.match(/^=+\s*(.+?)\s*=+$/);f.append(p?Tt("h4","",p[1]):Tt("p","",m))}})}var mm=new uo,gm=new pt,zfT=0;function zFocus(x,y,f){let n=performance.now(),o=f||n-zfT>350;if(zfT=n,!o)return;let ms=[];for(let a of Re)if(a.on&&a.state==="on"&&a.group.visible)for(let c of a.meshes)c.geometry.boundsTree&&bS(c.userData.st)&&!SS(c.userData.st)&&ms.push(c);if(!ms.length)return;_e.updateMatrixWorld();let r=sn.getBoundingClientRect();gm.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),mm.setFromCamera(gm,_e);let cp=Ei.clippingPlanes;mm.firstHitOnly=!cp.length;let h=mm.intersectObjects(ms,!1).find(q=>cp.every(p=>p.distanceToPoint(q.point)>=0));mm.firstHitOnly=!1;if(!h)return;let w=_e.getWorldDirection(new C),d=h.point.clone().sub(_e.position).dot(w);d>qn.minDistance*1.5&&qn.target.copy(_e.position).addScaledVector(w,d)}var zPtr=new Map;sn.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"&&(zPtr.set(e.pointerId,[e.clientX,e.clientY]),zPtr.size===2)){let[a,b]=[...zPtr.values()];zFocus((a[0]+b[0])/2,(a[1]+b[1])/2,!0)}});sn.addEventListener("pointermove",e=>{zPtr.has(e.pointerId)&&zPtr.set(e.pointerId,[e.clientX,e.clientY])});for(let k of["pointerup","pointercancel"])sn.addEventListener(k,e=>zPtr.delete(e.pointerId));function _m(i,t,e){let n=sn.getBoundingClientRect();gm.set((i-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),mm.setFromCamera(gm,_e);let s=mm.intersectObjects(e,!1);return s.length?s.find(r=>!SS(r.object.userData.st)&&!p2Thru(r.object.userData.st))||s.find(r=>!SS(r.object.userData.st))||s[0]:null}var xm=i=>pS.has(Re[i.object.userData.st.sys].key);function Um(i,t,e){let n=[];for(let a of Re)if(!(!a.on||a.state!=="on"))for(let c of a.meshes)bS(c.userData.st)&&n.push(c);let s=_m(i,t,n);if(s&&xm(s))return Um.hit=s.point.clone(),Um.nrm=umN(s),s.object.userData.st;let r=null;(e?[9,18]:[5,10]).forEach((a,c)=>{for(let l=0;l<8;l++){let u=l/8*Math.PI*2+c*.39,h=_m(i+Math.cos(u)*a,t+Math.sin(u)*a,n);if(!h)continue;let f=xm(h);if(s&&(!f||h.distance>s.distance+.004))continue;let d=(f?0:10)+c;(!r||d<r.score)&&(r={score:d,h})}});let o=r?r.h:s;return Um.hit=o?o.point.clone():null,Um.nrm=o?umN(o):null,o?o.object.userData.st:null}
// normale monde de la face touchée (test de face des reliefs)
var umN=h=>h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):null;function qThru(x,y){if(Ct.lock||!Ct.cur)return null;let n=sn.getBoundingClientRect();gm.set((x-n.left)/n.width*2-1,-((y-n.top)/n.height)*2+1),mm.setFromCamera(gm,_e);let h=mm.intersectObjects(Ct.cur.flatMap(s=>s.meshes),!1)[0];return h?h.object.userData.st:null}var As=null,Dc=0;sn.addEventListener("pointerdown",i=>{Dc++,As=Dc===1?{x:i.clientX,y:i.clientY,t:performance.now()}:null,Cs()});var Om=i=>{if(Dc=Math.max(0,Dc-1),!As||i.type!=="pointerup"){As=null;return}let t=Math.hypot(i.clientX-As.x,i.clientY-As.y),e=performance.now()-As.t<500;if(As=null,t>6||!e||qt.on)return;let n=Um(i.clientX,i.clientY,i.pointerType!=="mouse");if(Ct.on){Ct.mode==="find"&&HS(qThru(i.clientX,i.clientY)||n);return}if(Lr){n&&ef([n]);return}n?Dr(n,{focus:!0,hit:Um.hit,tch:i.pointerType!=="mouse"}):Rs()};sn.addEventListener("pointerup",Om);sn.addEventListener("pointercancel",Om);var ym;function dn(i,t=2600){let e=$("#toast");clearTimeout(ym),e.hidden=!i,e.textContent=i,i&&(ym=setTimeout(()=>{e.hidden=!0},t))}function Cs(i){for(let[t,e]of[["#layers","#btnLayers"],["#quizMenu","#btnQuiz"],["#results",null]])t!==i&&($(t).hidden=!0,e&&$(e).setAttribute("aria-expanded","false"))}function vm(i,t){let e=$(i).hidden;Cs(),$(i).hidden=!e,$(t).setAttribute("aria-expanded",e)}function kS(){let i=$("#layerList");for(let t of Re){let e=Tt("div","layer"),n=Tt("span","dot");n.style.setProperty("--c",rf[t.key]);let s=Tt("label","lname",t.fr),r=(t.bytes.reduce((c,l)=>c+l,0)/1e6).toFixed(1).replace(".",",");s.append(Tt("small","",`${t.n} structures \xB7 ${r} Mo${t.shared?" partag\xE9s entre art\xE8res, veines et c\u0153ur":""}`));let o=Tt("button","xr","Transparent");o.setAttribute("aria-pressed","false"),o.onclick=()=>{t.xray=!t.xray,o.setAttribute("aria-pressed",t.xray),Ur()};let a=Tt("input");a.type="checkbox",a.id="layer-"+t.key,s.htmlFor=a.id,a.onchange=()=>{let v=a.checked;v&&brOff(),Lc(t,v).catch(()=>{})},t.input=a,t.bar=Tt("span","bar"),e.append(n,s,o,a,t.bar),t.key==="fascia"&&p2Slider(e),i.append(e)}}var wo=-1;function Fm(){let i=$("#results"),t=Pc($("#q").value.trim());i.textContent="";let e=Tt("div");e.id="sysFilter";let n=(a,c,l)=>{let u=Tt("button","chip");if(l){let h=Tt("span","dot");h.style.setProperty("--c",l),u.append(h)}u.append(a),u.setAttribute("aria-pressed",wo===c),u.onclick=()=>{wo=c,Fm()},e.append(u)};n("Tout",-1);for(let a of Re)n(a.fr,a.i,rf[a.key]);if(i.append(e),!t&&wo<0){i.append(Tt("p","hint",`${Qn.length} structures et ${$h.length} rep\xE8res, en fran\xE7ais, latin ou anglais. Tapez un nom, ou choisissez un syst\xE8me pour parcourir sa liste.`));return}let s=t.split(/\s+/).filter(Boolean),r=[];for(let a of Ro){if(wo>=0&&a.sys!==wo||!s.every(l=>a.k.includes(l)))continue;let c=t?a.f.startsWith(t)?0:a.f.includes(" "+t)?1:2:0;r.push([c,a])}r.sort((a,c)=>a[0]-c[0]);let o=t?80:1e3;r.length||i.append(Tt("p","hint","Aucune structure ne correspond. Essayez le nom latin ou anglais."));for(let[,a]of r.slice(0,o)){let[c,l,u]=In[a.n],h=Tt("button","res"),f=Tt("span","",l||c);f.append(Tt("small","",u||(l?c:""))),h.append(f,Tt("span","tag",(a.lm?"rep\xE8re \xB7 ":"")+Re[a.sys].fr)),h.onclick=async()=>{Cs(),$("#q").blur(),$("#q").value="",a.lm?(await Dr(Qn[a.lm.t]),Nm(a.lm)):await Dr(a.sts[0],{focus:!0})},i.append(h)}r.length>o&&i.append(Tt("p","hint",`${r.length-o} autres r\xE9sultats, pr\xE9cisez la recherche.`))}function VS(){$("#btnLayers").onclick=()=>vm("#layers","#btnLayers"),$("#btnQuiz").onclick=()=>vm("#quizMenu","#btnQuiz");let i=$("#q"),t=()=>{Cs("#results"),$("#results").hidden=!1,Fm()};i.addEventListener("focus",t),i.addEventListener("input",t),i.addEventListener("keydown",e=>{e.key==="Escape"&&(Cs(),i.blur())}),$("#tDissect").onclick=()=>{Lr=!Lr,$("#tDissect").setAttribute("aria-pressed",Lr),Lr&&(Rs(),dn("Dissection : touchez une structure pour la retirer."))},$("#tBrain").onclick=brTog,$("#tUndo").onclick=()=>{let e=Nc.pop();e===FD?(ti=!1,$("#aFade").setAttribute("aria-pressed",!1),Ur(),Is()):e&&Dm(e)},$("#tReset").onclick=()=>brS?brFr():af(),$("#hiddenChip").onclick=US,$("#sClose").onclick=Rs,$("#sToggle").onclick=()=>{let e=$("#sheet").classList.toggle("mini");bn(),$("#sToggle").setAttribute("aria-expanded",!e),$("#sToggle").textContent=e?"Fiche":"R\xE9duire"},$("#aHide").onclick=()=>Ie&&ef([Ie]),$("#aIsolate").onclick=()=>{if(!Ie)return;let e=Ie;ef(Qn.filter(n=>n!==e&&n.meshes.length&&Re[n.sys].on)),Do(e)},$("#aFade").onclick=()=>{ti=!ti,ti&&Nc.push(FD),$("#aFade").setAttribute("aria-pressed",ti),Ur(),Is()},$("#aFocus").onclick=()=>Ie&&Do(Ie),$("#aOther").onclick=()=>{if(!Ie)return;let e=Qn.find(n=>n.n===Ie.n&&n.sys===Ie.sys&&n.side&&n.side!==Ie.side);e&&Dr(e,{focus:!0})};for(let e of document.querySelectorAll("#quality button"))e.setAttribute("aria-pressed",e.dataset.q===Ic),e.onclick=()=>{if(e.dataset.q!==Ic){try{localStorage.setItem("atlas-qualite",e.dataset.q)}catch{}location.hash=e.dataset.q,location.reload()}};for(let e of document.querySelectorAll("#quizMenu .opt"))e.onclick=()=>zmT(e.dataset.mode);$("#qQuit").onclick=ff,$("#qSkip").onclick=()=>{Ct.lock||Ct.total++,No()},$("#qReveal").onclick=()=>{Ct.lock||km()}}var Ct={on:!1,mode:"",cur:null,score:0,total:0,tries:0,lock:!1,timer:0};function Bm(){let i=new Map;for(let t of Re)if(!(!t.on||t.state!=="on"||t.xray))for(let e of t.structs)e.hidden||!e.meshes.length||Ct.th&&!Ct.th.has(e.n)||(i.has(e.n)||i.set(e.n,[]),i.get(e.n).push(e));return[...i.values()]}function zm(i){if(brOff(),Cs(),Bm().length<4){dn("Affichez au moins une couche pour lancer un quiz.");return}Rs(),Lr=!1,$("#tDissect").setAttribute("aria-pressed","false"),Object.assign(Ct,{on:!0,mode:i,score:0,total:0,cur:null}),$("#quiz").hidden=!1,$("#tools").hidden=!0,$("#bar").hidden=!0,$("#quizMode").textContent=i==="find"?"Localiser":i==="fiche"?"Fiches musculaires":"Nommer",$("#qReveal").hidden=i!=="find",Is(),No()}function ff(){clearTimeout(Ct.timer),Ct.on=!1,ti=!1,$("#quiz").hidden=!0,$("#tools").hidden=!1,$("#bar").hidden=!1,Ai(null),Ur(),Is(),qLay(),Ct.total&&dn(`Score : ${Ct.score} sur ${Ct.total}`,4e3)}function qLay(){let l=Ct.lay;Ct.lay=null,l&&Re.forEach((r,j)=>r.on!==l[j]&&Lc(r,l[j]).catch(()=>{}))}function No(){if(clearTimeout(Ct.timer),Ct.mode==="fiche")return fq();let i=Bm();if(i.length<4){ff();return}let t;do t=i[Math.floor(Math.random()*i.length)];while(Ct.cur&&t[0].n===Ct.cur[0].n);Object.assign(Ct,{cur:t,tries:0,lock:!1}),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`;let e=$("#quizPrompt"),n=$("#quizChoices");if(n.textContent="",e.textContent="",Ct.mode==="find"){ti=!1,Ai(null),Ur(),e.append("Touchez : "+Ti(t[0].n),Tt("small","",Re[t[0].sys].fr+(In[t[0].n][2]?" \xB7 "+In[t[0].n][2]:"")));return}let s=t[Math.floor(Math.random()*t.length)];ti=!0,Ai(s),e.textContent="Quelle est cette structure ?";let r=i.filter(u=>u[0].n!==s.n&&u[0].sys===s.sys),o=r.filter(u=>u[0].grp===s.grp),a=Ir(r.filter(u=>u[0].grp!==s.grp)),c=Ir(i.filter(u=>u[0].n!==s.n&&u[0].sys!==s.sys)),l=[...Ir(o),...a,...c].slice(0,3);for(let u of Ir([t,...l])){let h=Tt("button","btn",Ti(u[0].n));h.onclick=()=>{if(Ct.lock)return;Ct.lock=!0,Ct.total++;let f=u===t;f&&Ct.score++,h.classList.add(f?"ok":"bad"),f||[...n.children].find(d=>d.textContent===Ti(t[0].n)).classList.add("ok"),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`,Ct.timer=setTimeout(No,f?900:2200)},n.append(h)}ws=-1,cf(),Do(s,2.6)}function km(){Ct.lock=!0,Ct.total++,ti=!0,Ai(Ct.cur[0]),Do(Ct.cur[0],2.6),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`,Ct.timer=setTimeout(No,2600)}function HS(i){if(!(Ct.lock||!i)){if(i.n===Ct.cur[0].n){Ct.lock=!0,Ct.total++,Ct.tries||Ct.score++,Ai(i),dn(Ct.tries?"Trouv\xE9.":"Juste du premier coup.",1200),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`,Ct.timer=setTimeout(No,1100);return}Ct.tries++,dn(`Non, ceci est : ${Im(i)}`),Ct.tries>=3&&km()}}var Vm={ant:{fr:"ant\xE9rieure",dir:[0,0,-1]},post:{fr:"post\xE9rieure",dir:[0,0,1]},palm:{fr:"ant\xE9rieure (palmaire)",dir:[0,0,-1]},dorsm:{fr:"post\xE9rieure (dorsale)",dir:[0,0,1]},dors:{fr:"dorsale",dir:[0,-.85,-.53]},plant:{fr:"plantaire",dir:[0,.94,.34]}},nf=[{g:"Membre sup\xE9rieur",id:"cou",fr:"Cou",box:[-.1,.1,1.4,1.51,-.11,.09],views:["ant","post"],deep:!0},{g:"Membre sup\xE9rieur",id:"thorax",fr:"Thorax",box:[-.18,.18,1.06,1.42,-.14,.15],views:["ant","post"]},{g:"Membre sup\xE9rieur",id:"axillaire",fr:"Fosse axillaire",box:[.08,.22,1.2,1.41,-.09,.08],views:["ant","post"],deep:!0},{g:"Membre sup\xE9rieur",id:"bras",fr:"Bras",box:[.145,.28,1.08,1.43,-.1,.07],views:["ant","post"]},{g:"Membre sup\xE9rieur",id:"avant-bras",fr:"Avant-bras",box:[.17,.32,.85,1.12,-.09,.07],views:["ant","post"]},{g:"Membre sup\xE9rieur",id:"main",fr:"Main",box:[.2,.35,.67,.87,-.04,.14],views:["palm","dorsm"]},{g:"Membre inf\xE9rieur",id:"fesses",fr:"R\xE9gion glut\xE9ale (fesses)",box:[0,.2,.7,.99,-.15,0],views:["post"],deep:!0},{g:"Membre inf\xE9rieur",id:"femoral",fr:"Triangle f\xE9moral",box:[0,.15,.68,.96,-.02,.1],views:["ant"]},{g:"Membre inf\xE9rieur",id:"cuisse",fr:"Cuisse",box:[0,.19,.42,.9,-.12,.1],views:["ant","post"]},{g:"Membre inf\xE9rieur",id:"jambe",fr:"Jambe",box:[.01,.16,.09,.45,-.12,.05],views:["ant","post"]},{g:"Membre inf\xE9rieur",id:"pied",fr:"Pied",box:[.02,.15,-.01,.1,-.11,.15],views:["dors","plant"]}],GS=["skeletal","muscular","arteries","veins","nervous"],WS=/bursa|sheath|retinacul|capsule|ligament|pudend|penis|clitor|anal\b|analis|scrot|labial|testic|ovari|perine|rectal|vesical|uterin|vagin|coccyg|sphincter|prostat|duct|risorius|masseter|labii|anguli oris|mentalis|buccinator|pterygoid|lingual|gloss|alveolar|iliocostalis|longissimus/i,XS=10,Mm=new uo;function qS(i,t){let e=i.chunk.pos,n=Math.max(1,Math.floor((i.v1-i.v0)/t)),s=[];for(let r=i.v0;r<i.v1;r+=n)s.push(new C(e[r*3],e[r*3+1],e[r*3+2]));return s}function Sm(i,t,e,n,s){let r=[];for(let c of t)e.has(c)||r.push(...c.meshes);let o=n.clone().expandByScalar(-.004),a=new Map;for(let c of i){if(e.has(c))continue;let l=qS(c,60),u=l.filter(f=>o.containsPoint(f));if(u.length<3||u.length<l.length*.2)continue;let h=[];for(let f of u){Mm.set(f.clone().addScaledVector(s,-1),s);let d=Mm.intersectObjects(r,!1).find(g=>n.containsPoint(g.point));d&&d.object.userData.st===c&&h.push(d.point.clone())}h.length>=3&&h.length>=u.length*.12&&a.set(c,{vis:h,frac:h.length/u.length})}return a}var YS=new Set(["muscle","musculus","m","le","la","les","du","de","des","d","l","of","the","gauche","droit","droite"]),ZS={a:"artere",aa:"arteres",v:"veine",vv:"veines",n:"nerf",nn:"nerfs",art:"artere",lig:"ligament"};function bm(i){return Pc(i).replace(/[^a-z0-9]+/g," ").split(" ").map(t=>ZS[t]||t).filter(t=>t&&!YS.has(t))}function Tm(i,t){let e=Array.from({length:t.length+1},(n,s)=>s);for(let n=1;n<=i.length;n++){let s=e[0];e[0]=n;for(let r=1;r<=t.length;r++){let o=e[r];e[r]=Math.min(e[r]+1,e[r-1]+1,s+(i[n-1]===t[r-1]?0:1)),s=o}}return e[t.length]}function KS(i,t){let e=bm(i);if(!e.length)return!1;let n=e.join(" ");for(let s of In[t.n]){if(!s)continue;let r=bm(s),o=r.join(" ");if(n===o||Tm(n,o)<=Math.max(1,Math.floor(o.length*.15))||e.length===r.length&&e.every(a=>r.includes(a))||e.length>=2&&e.length>=r.length-1&&e.every(a=>r.some(c=>Tm(a,c)<=1)))return!0}return!1}async function df(){let i=nf.find(p=>p.id===$("#exRegion").value),t=Vm[$("#exView").value],e=$("#exPlan").value==="1";brOff(),Cs(),Ct.on&&ff(),Rs(),dn("Pr\xE9paration de la r\xE9gion, chargement des muscles, vaisseaux et nerfs\u2026",18e4);let ks=new Set(GS);if(i.ns)for(let q of Qn)i.ns.has(q.n)&&/^(joints|lymphoid)$/.test(Re[q.sys].key)&&ks.add(Re[q.sys].key);let n=[...ks].map(p=>Re.find(y=>y.key===p));try{await Promise.all(n.map(Lm))}catch{return}await new Promise(p=>setTimeout(p,40)),ji.updateMatrixWorld(!0);let s=i.box,r=new Vt(new C(s[0],s[2],s[4]),new C(s[1],s[3],s[5])),o=new C().fromArray(t.dir).normalize(),a=new Set,c=[];let inR=y=>{let P=y.chunk.pos,k=0,m=(y.v1-y.v0)*.02;for(let v=y.v0;v<y.v1;v++)if(r.containsPoint(bi.set(P[v*3],P[v*3+1],P[v*3+2]))&&++k>=m)return!0;return!1};for(let p of n)for(let y of p.structs){if(!y.meshes.length||(y.box||(y.box=Cm([y])),!y.box.intersectsBox(r)||!inR(y)))continue;let v=In[y.n][0];/bursa|sheath/i.test(v)||(a.add(y),(i.ns?i.ns.has(y.n):p.key!=="skeletal"&&!WS.test(v))&&c.push(y))}let l=Sm(c,a,new Set,r,o),u=l,h=new Set;if(e){for(let[p,y]of l)Re[p.sys].key==="muscular"&&y.frac>=.25&&h.add(p);u=Sm(c,a,h,r,o)}let f=Ir([...u.entries()]);e&&f.sort((p,y)=>l.has(p[0])-l.has(y[0]));let d=new Set,g=[];for(let[p,y]of f){if(d.has(p.n)||g.length>=XS)continue;d.add(p.n);let v=y.vis.reduce((T,w)=>T.add(w),new C).divideScalar(y.vis.length),x=y.vis.reduce((T,w)=>w.distanceToSquared(v)<T.distanceToSquared(v)?w:T);g.push({st:p,p:x.clone().addScaledVector(o,-.002),ans:"",ok:null})}if(dn(""),g.length<3){dn("Trop peu de structures visibles dans cette r\xE9gion avec ces r\xE9glages. Essayez un autre plan.",5e3);return}Ir(g);for(let p of h)a.delete(p);Object.assign(qt,{on:!0,done:!1,show:a,pins:g,cur:0,title:`${i.fr} \xB7 vue ${t.fr} \xB7 plan ${e?"profond":"superficiel"}`}),ti=!1;for(let p of Re)p.group.visible=n.includes(p);Ei.clippingPlanes=[new Ee(new C(1,0,0),-s[0]),new Ee(new C(-1,0,0),s[1]),new Ee(new C(0,1,0),-s[2]),new Ee(new C(0,-1,0),s[3]),new Ee(new C(0,0,1),-s[4]),new Ee(new C(0,0,-1),s[5])],Ur();let _=$("#pins");_.textContent="",g.forEach((p,y)=>{p.el=Tt("button","pin",String(y+1)),p.el.setAttribute("aria-label",`\xC9pingle ${y+1}`),p.el.onclick=()=>Es(y),_.append(p.el)}),$("#bar").hidden=!0,$("#tools").hidden=!0,$("#hiddenChip").hidden=!0,$("#exam").hidden=!1,$("#examAsk").hidden=!1,$("#examRes").hidden=!0,$("#examTitle").textContent=qt.title,ws=-1,cf();let m=r.getBoundingSphere(new Se);Uc(m.center,m.radius*.8,o.clone().negate()),Es(0,!0)}function Es(i,t){qt.cur=(i+qt.pins.length)%qt.pins.length;let e=qt.pins[qt.cur];if(qt.pins.forEach((s,r)=>s.el.classList.toggle("cur",r===qt.cur)),qt.done){Ai(e.st);for(let s of $("#examRes").querySelectorAll(".row"))s.classList.toggle("cur",+s.dataset.i===qt.cur);t||Uc(e.p,.09);return}let n=qt.pins.filter(s=>s.ans.trim()).length;$("#examCount").textContent=`\xC9pingle ${qt.cur+1} sur ${qt.pins.length} \xB7 ${n} r\xE9ponse${n>1?"s":""}`,$("#exAns").value=e.ans,bn()}function Am(){let i=qt.pins.filter(t=>t.ok).length;$("#examCount").textContent=`Note : ${i} / ${qt.pins.length}`}function Hm(){qt.done=!0,$("#exAns").blur(),$("#examAsk").hidden=!0;let i=$("#examRes");i.hidden=!1,i.textContent="",qt.pins.forEach((s,r)=>{s.ok=KS(s.ans,s.st);let[o,a,c]=In[s.st.n],l=Tt("div","row");l.dataset.i=r;let u=Tt("span","num",String(r+1)),h=Tt("button","what");h.append(Tt("b","",a||o),Tt("small","",[c,Re[s.st.sys].fr].filter(Boolean).join(" \xB7 ")),Tt("span","yours",s.ans.trim()?`Votre r\xE9ponse : ${s.ans.trim()}`:"Pas de r\xE9ponse")),h.onclick=()=>Es(r);let f=Tt("button","verdict"),d=()=>{l.classList.toggle("ok",s.ok),l.classList.toggle("bad",!s.ok),s.el.classList.toggle("ok",s.ok),s.el.classList.toggle("bad",!s.ok),f.textContent=s.ok?"Juste":"Faux",f.title="Changer la correction"};f.onclick=()=>{s.ok=!s.ok,d(),Am()},d(),l.append(u,h,f),i.append(l)});let t=Tt("div","endBtns"),e=Tt("button","btn","Nouvel examen, m\xEAme r\xE9gion");e.onclick=()=>{sf(!0),df()};let n=Tt("button","btn","Quitter");n.onclick=()=>sf(),t.append(e,n),i.append(Tt("p","en","La correction automatique tol\xE8re les fautes de frappe et les abr\xE9viations a., v., n. Touchez \xAB Juste \xBB ou \xAB Faux \xBB pour la rectifier, et une ligne pour voir la structure."),t),Am(),ws=-1,Es(0,!0)}function sf(i){qt.on=!1,qt.pins=[],Ei.clippingPlanes=[],$("#pins").textContent="",$("#exam").hidden=!0,$("#bar").hidden=!1,$("#tools").hidden=!1;for(let t of Re)t.group.visible=t.on&&t.state==="on";Ai(null),Ur(),Is(),ws=-1,i||af()}function $S(){let i=$("#exRegion"),t={};for(let n of nf){t[n.g]||(t[n.g]=Tt("optgroup"),t[n.g].label=n.g,i.append(t[n.g]));let s=Tt("option","",n.fr);s.value=n.id,t[n.g].append(s)}let e=()=>{let n=nf.find(r=>r.id===i.value),s=$("#exView");s.textContent="";for(let r of n.views){let o=Tt("option","","Vue "+Vm[r].fr);o.value=r,s.append(o)}$("#exPlan").value=n.deep?"1":"0"};i.onchange=e,i.value="bras",e(),$("#exStart").onclick=df,$("#exAns").addEventListener("input",n=>{qt.pins[qt.cur].ans=n.target.value,qt.pins[qt.cur].el.classList.toggle("filled",!!n.target.value.trim())}),$("#exAns").addEventListener("keydown",n=>{n.key==="Enter"&&Es(qt.cur+1)}),$("#exPrev").onclick=()=>Es(qt.cur-1),$("#exNext").onclick=()=>Es(qt.cur+1),$("#exEnd").onclick=Hm,$("#exQuit").onclick=()=>sf()}var cKc=null,cKf=[];
function cInit(c){if(!c)return;cKc=c;let by=new Map;In.forEach((x,k)=>by.has(x[0])||by.set(x[0],k));let id=e=>by.get(e),ok=k=>k!=null;
for(let[e,al]of Object.entries(c.alias)){let k=id(e);ok(k)&&In[k].push(...al)}
for(let t of c.themes)t.set=new Set(t.n.map(id).filter(ok));
for(let[e,f]of Object.entries(c.fiches)){let k=id(e);ok(k)&&cKf.push({k,...f})}
let sel=$("#qTheme"),og={};c.themes.forEach((t,j)=>{if(!t.set.size)return;og[t.g]||(og[t.g]=Tt("optgroup"),og[t.g].label=t.g,sel.append(og[t.g]));let o=Tt("option","",t.t);o.value=j,og[t.g].append(o)});
let R=c.exam.map(x=>({g:x.g,id:x.id,fr:x.t,box:x.box,views:x.views,deep:x.deep,ns:new Set(x.n.map(id).filter(ok))}));for(let r of nf)r.g="Autres r\xE9gions";nf.unshift(...R);
let rs=$("#exRegion");rs.textContent="",og={};for(let r of nf){og[r.g]||(og[r.g]=Tt("optgroup"),og[r.g].label=r.g,rs.append(og[r.g]));let o=Tt("option","",r.fr);o.value=r.id,og[r.g].append(o)}rs.value=R[0].id,rs.onchange()}
async function zmT(m){brOff();let j=$("#qTheme").value,t=cKc&&j!==""?cKc.themes[+j]:null;Ct.th=t?t.set:null;
if(m==="fiche"&&!cKf.length){dn("Fiches indisponibles.");return}
if(t||m==="fiche"){Cs();Ct.lay||(Ct.lay=Re.map(r=>r.on));let need=new Set;if(t)for(let s of Qn)t.set.has(s.n)&&need.add(s.sys);m==="fiche"&&need.add(Re.findIndex(r=>r.key==="muscular"));
for(let r of Re)/^(regions|reference|fascia|insertions)$/.test(r.key)&&need.delete(r.i);
if(!need.size){dn("Ce chapitre n'a pas de structure affichable en 3D.");return}
dn("Chargement des couches du chapitre…",6e4);try{await Promise.all(Re.map(r=>Lc(r,need.has(r.i))))}catch{dn(""),qLay();return}dn("")}
zm(m),Ct.on?t&&($("#quizMode").textContent+=" \xB7 "+t.t):qLay()}
function fq(){let P=cKf.filter(f=>!Ct.th||Ct.th.has(f.k));P.length<4&&(P=cKf);let f;do f=P[Math.random()*P.length|0];while(Ct.cur&&Ct.cur.k===f.k);
Object.assign(Ct,{cur:f,tries:0,lock:!1}),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`;
let T=[["n","Innervation"],["a","Action"],["o","Origine"],["i","Terminaison"],["w",""]][Math.random()*5|0],e=$("#quizPrompt"),n=$("#quizChoices");n.textContent="",e.textContent="";
let st=Qn.filter(s=>s.n===f.k&&s.meshes.length&&!s.hidden&&Re[s.sys].on);
// A whole muscle the atlas only has in heads or parts (biceps, deltoid, trapezius): show one of them; none: clear the last highlight.
if(!st.length){let b=" of "+In[f.k][0].replace(/ muscle$/,"").toLowerCase();st=Qn.filter(s=>Re[s.sys].key==="muscular"&&s.meshes.length&&!s.hidden&&!/bursa/i.test(s.id)&&In[s.n][0].toLowerCase().includes(b))}
let s0=st.find(s=>s.side!==2)||st[0],show=()=>{s0?(ti=!0,Ai(s0),Ur(),Do(s0,2.6)):(ti=!1,Ai(null),Ur())},opts;
if(T[0]==="w"){e.append("Quel muscle ?",Tt("small","","Origine : "+f.o+" \xB7 Terminaison : "+f.i)),ti=!1,Ai(null),Ur();let o=[],seen=new Set([Ti(f.k)]);for(let x of Ir([...P,...cKf]))!seen.has(Ti(x.k))&&o.length<3&&(seen.add(Ti(x.k)),o.push(x));opts=Ir([[Ti(f.k),!0],...o.map(x=>[Ti(x.k),!1])])}
else{e.append(T[1]+" : "+Ti(f.k)+" ?"),show();let o=[],seen=new Set([f[T[0]]]);for(let x of Ir([...P,...cKf]))!seen.has(x[T[0]])&&o.length<3&&(seen.add(x[T[0]]),o.push(x[T[0]]));opts=Ir([[f[T[0]],!0],...o.map(v=>[v,!1])])}
let right;for(let[v,good]of opts){let h=Tt("button","btn",v);good&&(right=h),h.onclick=()=>{if(Ct.lock)return;Ct.lock=!0,Ct.total++,good&&Ct.score++,h.classList.add(good?"ok":"bad"),right.classList.add("ok");
let dl=Tt("dl");for(let[k,l]of[["o","Origine"],["i","Terminaison"],["a","Action"],["n","Innervation"]])dl.append(Tt("dt","",l),Tt("dd","",f[k]));let nx=Tt("button","btn","Suivante");nx.onclick=No,n.append(Tt("b","",Ti(f.k)),dl,nx),show(),$("#quizScore").textContent=`${Ct.score} / ${Ct.total}`,nx.scrollIntoView({block:"nearest"})},n.append(h)}}
// ---- Cerveau (#tBrain) : seul l'encéphale reste (groupe Brain du système nerveux, sans méninges, nerfs, moelle ni organes des sens)
// et les autres couches s'éteignent. Le filtre passe par tf (brK), pas par hidden : dissection, Annuler et « tout réafficher » ne portent
// que sur ce que l'on fait dans le mode. Un second appui, un quiz ou un examen rendent l'état d'avant : couches, masquées, annulation,
// Estomper, caméra. Recentrer y recadre l'encéphale (brFr).
var brK=null,brS=null;
function brFr(){let b=Cm([...brK]);if(b.isEmpty())return;let s=b.getBoundingSphere(new Se);Uc(s.center,s.radius*.9,new C(1,.2,.5).normalize())}
async function brTog(){if(brS)return brOff();let nv=Re.find(r=>r.key==="nervous");if(!nv)return;
let G=Po.groups,b=G.findIndex(g=>In[g[0]][0]==="Brain"),st=brS={lay:Re.map(r=>r.on),hid:new Set(Qn.filter(s=>s.hidden)),nc:Nc.slice(),ti,t:qn.target.clone(),p:_e.position.clone()};
brK=new Set(nv.structs.filter(s=>{for(let g=s.grp;g>=0;g=G[g][1])if(g===b)return!0;return!1}));
$("#tBrain").setAttribute("aria-pressed",!0),Ie&&!brK.has(Ie)&&Rs();
for(let r of Re)r!==nv&&r.on&&Lc(r,!1);
Nc.length=0,Ur(),Is(),nv.state!=="on"&&dn(`Chargement : ${nv.fr}\u2026`,6e4);
try{await Lc(nv,!0)}catch{brS===st&&brOff();return}
brS===st&&(dn("Encéphale seul. Touchez de nouveau « Cerveau » pour revenir.",3500),brFr())}
function brOff(){let b=brS;if(!b)return;brS=brK=null,dn(""),$("#tBrain").setAttribute("aria-pressed",!1);
for(let s of Qn)s.hidden!==b.hid.has(s)&&(s.hidden=!s.hidden);
Nc.length=0,Nc.push(...b.nc),ti=b.ti,$("#aFade").setAttribute("aria-pressed",ti),Re.forEach((r,j)=>r.on!==b.lay[j]&&Lc(r,b.lay[j]).catch(()=>{})),Ie&&Ie.hidden&&Rs(),Ur(),Is(),camGo(b.t,b.p)}
async function JS(){VS(),$S(),Rm(),af(!0),requestAnimationFrame(Pm);let[i,,t,kc]=await Promise.all([fetch("data/index.json").then(n=>n.json()),fetch("data/attach.json").then(n=>n.json()).then(n=>{fAt=n}).catch(()=>{}),fetch("data/facts.json").then(n=>n.json()),fetch("data/cours.json").then(n=>n.json()).catch(()=>null)]);Po=i,Pr=t,In=i.names,cInit(kc),i.systems.forEach((n,s)=>{let r=new xn;r.visible=!1,ji.add(r),Re.push({...n,i:s,group:r,meshes:[],structs:[],state:"off",on:!1,xray:!1})}),i.structs.forEach(([n,s,r,o,a],c)=>{let l={i:c,id:n,n:s,side:r,sys:o,grp:a,meshes:[],node:null,hidden:!1};Qn.push(l),Re[o].structs.push(l),Em.set(n,l);let u=In[s][0];Co.has(u)||Co.set(u,[]),Co.get(u).push(l)});for(let[n,s,r,o,a]of i.landmarks){let c={n,t:s,p:[r,o,a]};$h.push(c),Cc.has(s)||Cc.set(s,[]),Cc.get(s).push(c)}let e=new Map;for(let n of Qn){let s=n.n+"|"+n.sys;if(e.has(s))e.get(s).sts.push(n);else{let r={n:n.n,sys:n.sys,sts:[n]};e.set(s,r),Ro.push(r)}}for(let n of $h)Ro.push({n:n.n,sys:Qn[n.t].sys,lm:n});for(let n of Ro)n.f=Pc(Ti(n.n)),n.k=Pc(In[n.n].join(" "));Ro.sort((n,s)=>n.f.localeCompare(s.f)),kS(),window.atlas={QUALITY:Ic,renderer:Ei,CHUNKS:Oc,S:Qn,SYS:Re,select:Dr,setSystem:Lc,startQuiz:zm,startExam:df,finishExam:Hm,exam:qt,camera:_e,controls:qn,pick:Um,p1:p1Log,get p1Busy(){return p1Busy||!!p1Q.length},p4:p4Move,fx:FX},dn("Chargement du squelette\u2026",6e4);try{await Lc(Re[0],!0),dn("Touchez une structure pour voir son nom.",3500)}catch{}}JS().catch(i=>{console.error(i),dn("Les donn\xE9es de l'atlas n'ont pas pu \xEAtre charg\xE9es. Rechargez la page.",6e4)});
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
