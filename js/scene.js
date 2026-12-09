import * as THREE from "three";

/* ---------------------------------------------------------------
   Simplex noise 3D (Ashima Arts / Stefan Gustavson, MIT)
---------------------------------------------------------------- */
const NOISE = /* glsl */ `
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
}`;

/* ---------------------------------------------------------------
   Blob iridescent (displaced sphere)
---------------------------------------------------------------- */
const blobVert = /* glsl */ `
uniform float uTime; uniform float uDistort; uniform float uFreq;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
${NOISE}
float field(vec3 p){
  return snoise(p*uFreq + uTime*0.22) + 0.18*snoise(p*uFreq*2.1 - uTime*0.17);
}
vec3 displace(vec3 p){
  vec3 n = normalize(p);
  return n * (1.0 + field(n)*uDistort);
}
void main(){
  vec3 n = normalize(position);
  vec3 t = normalize(cross(n, vec3(0.0, 1.0, 0.001)));
  vec3 b = normalize(cross(n, t));
  float e = 0.01;
  vec3 p0 = displace(position);
  vec3 p1 = displace(position + t*e);
  vec3 p2 = displace(position + b*e);
  vec3 dn = normalize(cross(p1 - p0, p2 - p0));
  if (dot(dn, n) < 0.0) dn = -dn;
  vNoise = field(n);
  vec4 mv = modelViewMatrix * vec4(p0, 1.0);
  vView = normalize(-mv.xyz);
  vNormal = normalize(normalMatrix * dn);
  gl_Position = projectionMatrix * mv;
}`;

const blobFrag = /* glsl */ `
uniform float uTime; uniform vec3 uAccent;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
void main(){
  float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
  vec3 irid = 0.5 + 0.5*cos(6.28318*(fres*0.9 + vNoise*0.35 + vec3(0.0, 0.33, 0.67)) + uTime*0.35);
  vec3 base = vec3(0.035, 0.035, 0.045);
  vec3 col = mix(base, irid, fres*0.95);
  vec3 L = normalize(vec3(0.6, 0.8, 0.5));
  float diff = max(dot(vNormal, L), 0.0);
  float spec = pow(max(dot(reflect(-L, vNormal), vView), 0.0), 40.0);
  col += uAccent * diff * 0.10 + spec * 0.9;
  col += uAccent * smoothstep(0.55, 1.0, vNoise) * 0.25;
  gl_FragColor = vec4(col, 1.0);
}`;

/* ---------------------------------------------------------------
   Foto: plane dengan distorsi mouse, RGB split & rim light
---------------------------------------------------------------- */
const photoVert = /* glsl */ `
uniform vec2 uMouse; uniform float uHover;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  float d = distance(uv, uMouse);
  p.z += exp(-d*d*18.0) * 0.12 * uHover;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const photoFrag = /* glsl */ `
uniform sampler2D uTex; uniform vec2 uMouse; uniform float uHover; uniform float uVel;
uniform float uTime; uniform float uReveal; uniform float uOpacity; uniform vec3 uAccent;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vUv;
  float d = distance(uv, uMouse);
  float m = smoothstep(0.28, 0.0, d) * uHover;
  uv.x += sin(uv.y*28.0 + uTime*3.0) * 0.004 * m;
  uv.y += cos(uv.x*24.0 + uTime*2.0) * 0.003 * m;

  float shift = 0.004*m + uVel*0.012;
  vec4 c  = texture2D(uTex, uv);
  float r = texture2D(uTex, uv + vec2(shift, 0.0)).r;
  float b = texture2D(uTex, uv - vec2(shift, 0.0)).b;
  vec3 col = vec3(r, c.g, b);

  // rim light (aksen lime) di tepi kiri subjek
  float aOff = texture2D(uTex, uv + vec2(0.012, -0.004)).a;
  float rim = clamp(c.a - aOff, 0.0, 1.0);
  col += uAccent * rim * 0.9;

  // reveal dari bawah ke atas dengan tepi bernoise + garis cahaya
  float edge = uReveal*1.2 - 0.1 + snoise(vec3(vUv*6.0, uTime*0.4))*0.04;
  float visible = smoothstep(edge, edge - 0.015, vUv.y);
  float glow = smoothstep(0.035, 0.0, abs(vUv.y - edge)) * (1.0 - step(1.0, uReveal));
  col += uAccent * glow * 1.5;
  float alpha = c.a * uOpacity * visible;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}`;

/* ---------------------------------------------------------------
   Scene
---------------------------------------------------------------- */
export function createScene({ canvas, photoUrl, accent = "#d4ff3f", onProgress, onLoad }) {
  const gl = (() => {
    try {
      return new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch { return null; }
  })();
  if (!gl) return null;

  const renderer = gl;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const accentColor = new THREE.Color(accent);
  const isMobile = () => window.innerWidth < 640;

  /* ---- state yang dianimasikan oleh GSAP dari luar ---- */
  const state = {
    photoY: 0, photoOpacity: 1, reveal: 0,
    blobX: 0.27, blobY: 0.08, blobScale: 1.05, blobDistort: 0.22, photoX: 0.27,
  };

  /* ---- Blob ---- */
  const blobMat = new THREE.ShaderMaterial({
    vertexShader: blobVert, fragmentShader: blobFrag,
    uniforms: {
      uTime: { value: 0 }, uDistort: { value: state.blobDistort },
      uFreq: { value: 0.85 }, uAccent: { value: accentColor },
    },
  });
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, isMobile() ? 48 : 96), blobMat);
  blob.position.z = -3;
  scene.add(blob);

  /* ---- Partikel ---- */
  const COUNT = isMobile() ? 600 : 1600;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 4;
    seed[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uAccent: { value: accentColor } },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uScroll; uniform float uPR; attribute float aSeed; varying float vSeed;
      void main(){
        vSeed = aSeed;
        vec3 p = position;
        p.y += mod(uTime*0.15*(0.3+aSeed) + uScroll*4.0*(0.5+aSeed) + 15.0, 30.0) - 15.0;
        p.x += sin(uTime*0.3 + aSeed*20.0)*0.3;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = (2.0 + aSeed*3.0) * uPR * (10.0 / -mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent; varying float vSeed;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 col = mix(vec3(0.9), uAccent, step(0.85, vSeed));
        gl_FragColor = vec4(col, a*0.55);
      }`,
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  /* ---- Foto ---- */
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, loaded, total) => onProgress?.(loaded / total);
  manager.onLoad = () => onLoad?.();

  const photoMat = new THREE.ShaderMaterial({
    vertexShader: photoVert, fragmentShader: photoFrag,
    transparent: true, depthWrite: false,
    uniforms: {
      uTex: { value: null }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 }, uVel: { value: 0 }, uTime: { value: 0 },
      uReveal: { value: 0 }, uOpacity: { value: 1 }, uAccent: { value: accentColor },
    },
  });
  let photoAspect = 814 / 1443;
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 48, 48), photoMat);
  photo.renderOrder = 2;
  scene.add(photo);

  new THREE.TextureLoader(manager).load(photoUrl, (tex) => {
    tex.colorSpace = THREE.NoColorSpace;   // tampilkan warna apa adanya
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    photoAspect = tex.image.width / tex.image.height;
    photoMat.uniforms.uTex.value = tex;
    layout();
  });

  /* ---- Layout responsif dalam world units ---- */
  let viewW = 1, viewH = 1, baseCamZ = 10;
  const photoBase = new THREE.Vector3();
  function layout() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * baseCamZ;
    viewW = viewH * camera.aspect;

    // Layar lebar: foto di kanan (nama di kiri terbaca utuh).
    // Layar potret (HP/tablet): foto di tengah bawah, nama di atasnya.
    const portrait = w / h < 0.9;
    const ph = viewH * (isMobile() ? 0.72 : portrait ? 0.66 : 0.9);
    const pw = ph * photoAspect;
    photo.scale.set(pw, ph, 1);
    const x = portrait ? 0 : Math.min(viewW * 0.27, viewW / 2 - pw / 2 - viewW * 0.03);
    photoBase.set(x, -viewH / 2 + ph / 2, 0);
    state.photoX = x / viewW;
  }
  layout();
  state.blobX = state.photoX;   // di hero, blob jadi "halo" di belakang foto
  window.addEventListener("resize", layout);

  /* ---- Input ---- */
  const mouse = new THREE.Vector2();       // -1..1
  const mouseSmooth = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let hoverTarget = 0, lastX = 0, lastY = 0, vel = 0;
  window.addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    vel = Math.min(Math.hypot(e.clientX - lastX, e.clientY - lastY) / 60, 1);
    lastX = e.clientX; lastY = e.clientY;
  });

  /* ---- Loop ---- */
  const clock = new THREE.Clock();
  let scrollVel = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function tick() {
    const t = reduced ? 0 : clock.getElapsedTime();
    mouseSmooth.lerp(mouse, 0.06);

    // kamera parallax
    camera.position.x = mouseSmooth.x * 0.35;
    camera.position.y = mouseSmooth.y * 0.25;
    camera.lookAt(0, 0, 0);

    // blob
    const k = 0.08;
    blob.position.x += (state.blobX * viewW - blob.position.x) * k;
    blob.position.y += (state.blobY * viewH - blob.position.y) * k;
    const s = (isMobile() ? 0.75 : 1.15) * state.blobScale * (viewH / 8);
    blob.scale.setScalar(blob.scale.x + (s - blob.scale.x) * k);
    blob.rotation.y = t * 0.08 + mouseSmooth.x * 0.4;
    blob.rotation.x = mouseSmooth.y * 0.3;
    blobMat.uniforms.uTime.value = t;
    blobMat.uniforms.uDistort.value += (state.blobDistort + scrollVel * 0.15 - blobMat.uniforms.uDistort.value) * 0.05;

    // foto
    photo.position.set(photoBase.x, photoBase.y + state.photoY * viewH, 0);
    photo.rotation.y = mouseSmooth.x * 0.12;
    photo.rotation.x = -mouseSmooth.y * 0.05;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObject(photo)[0];
    hoverTarget = hit ? 1 : 0;
    if (hit) photoMat.uniforms.uMouse.value.lerp(hit.uv, 0.2);
    const u = photoMat.uniforms;
    u.uHover.value += (hoverTarget - u.uHover.value) * 0.08;
    vel *= 0.92;
    u.uVel.value += (vel - u.uVel.value) * 0.1;
    u.uTime.value = t;
    u.uReveal.value = state.reveal;
    u.uOpacity.value = state.photoOpacity;
    photo.visible = state.photoOpacity > 0.01;

    // partikel
    pMat.uniforms.uTime.value = t;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    state,
    setScroll(progress, velocity) {
      pMat.uniforms.uScroll.value = progress;
      scrollVel = Math.min(Math.abs(velocity) / 40, 1.5);
    },
  };
}
