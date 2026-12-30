(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,61703,e=>{"use strict";var t=e.i(90072),i=e.i(8560);let o=`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`,l=`
uniform float uTime;
uniform float uMorph;
uniform float uSize;
uniform float uPixelRatio;
uniform float uVertical;
uniform float uHelixScale;
uniform float uHelixSpin;
uniform float uHelixOffset;
uniform float uCellRotY;
uniform float uCellRotX;

attribute vec3 aCell;
attribute vec3 aCloud;
attribute vec4 aRand;
attribute vec3 aColCell;
attribute vec3 aColHelix;

varying vec3 vColor;
varying float vAlpha;

${o}

mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

void main() {
  float delay = aRand.x * 0.42;
  float t1 = smoothstep(delay, delay + 0.58, clamp(uMorph, 0.0, 1.0));
  float t2 = smoothstep(delay, delay + 0.58, clamp(uMorph - 1.0, 0.0, 1.0));

  // Cell: a breathing, slowly turning membrane.
  vec3 cell = aCell;
  float n = snoise(cell * 1.35 + vec3(0.0, uTime * 0.22, uTime * 0.1));
  cell += normalize(cell + 1e-4) * n * 0.055;
  cell.yz *= rot(uCellRotX);
  cell.xz *= rot(uCellRotY);

  // Cloud: drifting, orbiting debris.
  vec3 cloud = aCloud;
  cloud.xz *= rot(uTime * 0.04 * (0.4 + aRand.y));
  cloud += 0.16 * vec3(
    sin(uTime * 0.55 + aRand.z * 6.2831),
    cos(uTime * 0.45 + aRand.w * 6.2831),
    sin(uTime * 0.35 + aRand.y * 6.2831)
  );

  // Helix: spins on its own axis; stands upright on portrait screens.
  vec3 helix = position * uHelixScale;
  helix.yz *= rot(uHelixSpin + uTime * 0.22);
  if (uVertical > 0.5) helix = vec3(helix.y, helix.x, helix.z);
  else helix.x += uHelixOffset;

  vec3 p = mix(cell, cloud, t1);
  p = mix(p, helix, t2);

  // A little vortex while particles are in flight.
  float flight = sin(3.14159 * t1) * (1.0 - t2) + sin(3.14159 * t2);
  p.xz *= rot(flight * (aRand.y - 0.5) * 1.4);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.35 + aRand.y * 0.95) * (1.0 + 0.25 * t1 * (1.0 - t2));
  gl_PointSize = size * uPixelRatio / -mv.z;

  vec3 mid = mix(aColCell, aColHelix, 0.5);
  vColor = mix(mix(aColCell, mid, t1), aColHelix, t2);
  float twinkle = 0.78 + 0.22 * sin(uTime * 1.7 + aRand.z * 40.0);
  vAlpha = twinkle * mix(1.0, 0.8, t1 * (1.0 - t2));
}`,a=`
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float glow = pow(smoothstep(0.5, 0.0, d), 1.7);
  gl_FragColor = vec4(vColor, glow * vAlpha * uOpacity);
}`,r=`
uniform float uTime; uniform float uPixelRatio;
attribute float aSeed;
varying float vA;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.15 + aSeed * 30.0) * 0.25;
  p.x += cos(uTime * 0.1 + aSeed * 20.0) * 0.25;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (6.0 + aSeed * 10.0) * uPixelRatio / -mv.z;
  vA = 0.25 + 0.35 * aSeed;
}`,n=`
uniform float uOpacity; varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
  gl_FragColor = vec4(vec3(0.75, 0.85, 1.0), smoothstep(0.5, 0.0, d) * vA * uOpacity); }`;function s(e){return()=>{e|=0;let t=Math.imul((e=e+0x6d2b79f5|0)^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/0x100000000}}let c=e=>new t.Es(e),u={teal:c("#5eead4"),sky:c("#38bdf8"),mint:c("#86efac"),violet:c("#a78bfa"),pink:c("#f472b6"),amber:c("#fcd34d"),dim:c("#7d8db3")};e.s(["CellScene",0,class{host;state;renderer;scene;camera;group;material;dustMaterial;clock;raf;visible;fit;pointer;resizeObserver;intersection;disposed;constructor(e,o){this.host=e,this.state=o,this.scene=new t.P6,this.camera=new t.zm(40,1,.1,100),this.group=new t.C9,this.clock=new t.mR,this.raf=0,this.visible=!0,this.fit=1,this.pointer={x:0,y:0,tx:0,ty:0},this.disposed=!1,this.onPointer=e=>{this.pointer.tx=e.clientX/window.innerWidth*2-1,this.pointer.ty=e.clientY/window.innerHeight*2-1},this.tick=()=>{if(this.disposed||(this.raf=requestAnimationFrame(this.tick),!this.visible))return;let e=this.clock.getElapsedTime(),t=this.state,i=this.material.uniforms;i.uTime.value=e,i.uMorph.value=Math.max(t.morph,1-t.assemble),i.uCellRotY.value=t.rotY+.12*e,i.uCellRotX.value=.22+.06*Math.sin(.3*e),i.uHelixSpin.value=t.spin,i.uOpacity.value=t.fade,this.dustMaterial.uniforms.uTime.value=e,this.dustMaterial.uniforms.uOpacity.value=.5+.5*t.fade,this.pointer.x+=(this.pointer.tx-this.pointer.x)*.04,this.pointer.y+=(this.pointer.ty-this.pointer.y)*.04,this.group.position.y=t.lift*(this.fit>1?1.25:1),this.group.rotation.y=.12*this.pointer.x,this.group.rotation.x=.08*this.pointer.y,this.camera.position.set(.15*this.pointer.x,-(.1*this.pointer.y),t.camZ*this.fit),this.camera.lookAt(0,0,0),this.renderer.render(this.scene,this.camera)},this.renderer=new i.f({antialias:!1,alpha:!0,powerPreference:"high-performance"}),this.renderer.setClearColor(0,0);let c=Math.min(window.devicePixelRatio||1,1.75);this.renderer.setPixelRatio(c),this.renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",e.appendChild(this.renderer.domElement);let h=700>Math.min(window.innerWidth,window.innerHeight);this.material=new t.Zg({vertexShader:l,fragmentShader:a,transparent:!0,depthWrite:!1,blending:t.tq,uniforms:{uTime:{value:0},uMorph:{value:1},uSize:{value:h?34:30},uPixelRatio:{value:c},uVertical:{value:0},uHelixScale:{value:1},uHelixSpin:{value:0},uHelixOffset:{value:0},uCellRotY:{value:0},uCellRotX:{value:.2},uOpacity:{value:1}}}),this.group.add(new t.sy(function(e){let i=s(0x13528f0),o=()=>Math.sqrt(-2*Math.log(1-i()))*Math.cos(2*Math.PI*i()),l=()=>new t.cE(o(),o(),o()).normalize(),a=new Float32Array(3*e),r=new Float32Array(3*e),n=new Float32Array(3*e),c=new Float32Array(4*e),h=new Float32Array(3*e),d=new Float32Array(3*e),v={c:new t.cE(0,0,0),r:new t.cE(1.05,1.32,1.05)},m={c:new t.cE(.78,1.18,.12),r:new t.cE(.52,.6,.52)},p=(e,t,i=1)=>e.clone().sub(t.c).divide(t.r).lengthSq()<i,x=new t.cE(-.22,-.32,0),f=Array.from({length:7},()=>new t.cE((i()-.5)*1.3,(i()-.5)*1.6,(i()-.5)*1.3)),y=new t.cE,w=new t.Es;for(let s=0;s<e;s++){let e,g=i();if(g<.54){do e=l().multiply(v.r).multiplyScalar(1+(i()-.5)*.05);while(p(e,m,.96))w.copy(u.teal).lerp(u.sky,.8*i())}else if(g<.69){do e=l().multiply(m.r).multiplyScalar(1+(i()-.5)*.06).add(m.c);while(p(e,v,.97))w.copy(u.teal).lerp(u.mint,.3+.5*i())}else if(g<.8)e=l().multiplyScalar(.4*Math.pow(i(),.25)).add(y.set(-.18,-.22,.2)),w.copy(u.violet).lerp(u.pink,.25*i());else if(g<.86)e=l().multiplyScalar(.42+(i()-.5)*.04).add(y.set(.28,.42,-.22)),w.copy(u.pink).lerp(u.violet,.3*i());else if(g<.9){let l=f[Math.floor(i()*f.length)];e=new t.cE(o(),2.2*o(),o()).multiplyScalar(.05).add(l),w.copy(u.amber)}else e=l().multiply(v.r).multiplyScalar(.92*Math.cbrt(i())),w.copy(u.dim);e.add(x),a.set([e.x,e.y,e.z],3*s),h.set([w.r,w.g,w.b],3*s);let b=e.clone().add(new t.cE(o(),o(),o()).multiplyScalar(.35)).normalize(),z=1.9+2.9*Math.pow(i(),.85);r.set([b.x*z*1.25,b.y*z*.72,b.z*z-.5],3*s);let C=i(),M=i(),S=(M-.5)*7.4,A=3.1*M*Math.PI*2;if(C<.78){let e=C>=.39,t=2.3*!!e;n.set([S+.02*o(),.82*Math.cos(A+t)+.05*o(),.82*Math.sin(A+t)+.05*o()],3*s),e?w.copy(u.violet).lerp(u.pink,.6*i()):w.copy(u.sky).lerp(u.teal,.6*i())}else{let e=(Math.floor(34*i())+.5)/34,l=(e-.5)*7.4,a=3.1*e*Math.PI*2,r=.12+.76*i(),c=.82*Math.cos(a),h=.82*Math.sin(a),d=.82*Math.cos(a+2.3),v=.82*Math.sin(a+2.3);n.set([l+.015*o(),c+(d-c)*r+.012*o(),h+(v-h)*r+.012*o()],3*s),w.copy(r<.5?u.amber:u.mint).lerp(new t.Es("#ffffff"),.25)}d.set([w.r,w.g,w.b],3*s),c.set([i(),i(),i(),i()],4*s)}let g=new t.ld;return g.setAttribute("position",new t.f5(n,3)),g.setAttribute("aCell",new t.f5(a,3)),g.setAttribute("aCloud",new t.f5(r,3)),g.setAttribute("aRand",new t.f5(c,4)),g.setAttribute("aColCell",new t.f5(h,3)),g.setAttribute("aColHelix",new t.f5(d,3)),g.boundingSphere=new t.L0(new t.cE,10),g}(h?8e3:15e3),this.material)),this.dustMaterial=new t.Zg({vertexShader:r,fragmentShader:n,transparent:!0,depthWrite:!1,blending:t.tq,uniforms:{uTime:{value:0},uPixelRatio:{value:c},uOpacity:{value:1}}}),this.scene.add(new t.sy(function(e){let i=s(7),o=new Float32Array(3*e),l=new Float32Array(e);for(let t=0;t<e;t++)o.set([(i()-.5)*26,(i()-.5)*16,-2-14*i()],3*t),l[t]=i();let a=new t.ld;return a.setAttribute("position",new t.f5(o,3)),a.setAttribute("aSeed",new t.f5(l,1)),a}(h?500:1100),this.dustMaterial)),this.scene.add(this.group),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e),this.resize(),this.intersection=new IntersectionObserver(([e])=>this.visible=e.isIntersecting,{rootMargin:"100px"}),this.intersection.observe(e),window.addEventListener("pointermove",this.onPointer,{passive:!0}),this.tick()}onPointer;resize(){let e=this.host.clientWidth||window.innerWidth,t=this.host.clientHeight||window.innerHeight,i=e/t;this.renderer.setSize(e,t,!1),this.camera.aspect=i,this.camera.updateProjectionMatrix(),this.fit=Math.max(1,.78/i);let o=i<.9;this.material.uniforms.uVertical.value=+!!o,this.material.uniforms.uHelixScale.value=o?.8:Math.min(.82,i/1.6),this.material.uniforms.uHelixOffset.value=o?0:Math.min(1.1,(i-1)*1.2)}tick;dispose(){this.disposed=!0,cancelAnimationFrame(this.raf),window.removeEventListener("pointermove",this.onPointer),this.resizeObserver.disconnect(),this.intersection.disconnect(),this.scene.traverse(e=>{e instanceof t.sy&&(e.geometry.dispose(),e.material.dispose())}),this.renderer.dispose(),this.renderer.forceContextLoss(),this.renderer.domElement.remove()}},"createHeroState",0,()=>({morph:0,assemble:0,camZ:8,rotY:0,spin:0,fade:1,lift:1}),"webglAvailable",0,function(){try{let e=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(e.getContext("webgl2")||e.getContext("webgl")))}catch{return!1}}])}]);