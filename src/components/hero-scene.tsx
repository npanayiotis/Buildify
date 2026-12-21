"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Hero 3D scene (three.js): a soft, iridescent glass form that slowly changes shape, lit in the brand colours,
 * with a few pearls on tilted orbits. It turns gently toward the pointer.
 *
 * Loaded after the page is visible (three.js is imported on demand), drawn at a capped resolution, paused when
 * off screen or when the tab is hidden, lighter on phones, and still for people who turn motion off.
 * If WebGL is not available, the soft gradient glow behind it is all that shows.
 */

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
uniform float uTime;
float shape(vec3 p){
  float n=snoise(p*0.68+vec3(0.0,uTime*0.15,0.0))*0.15;
  n+=snoise(p*1.6+vec3(uTime*0.1))*0.035;
  return n;
}
vec3 displaced(vec3 p,vec3 n){return p+n*shape(p);}
`;

export function HeroScene({ className, variant = "hero" }: { className?: string; variant?: "hero" | "cta" }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
      const THREE = await import("three");
      if (disposed) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.matchMedia("(max-width: 640px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;

      const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      // A small "studio" in the brand colours that the surface reflects: blue on the left, pink on the right,
      // violet above, deep night below, plus two soft white light strips for highlights.
      const studio = new THREE.Scene();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(10, 48, 32),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
          fragmentShader: `varying vec3 vDir;
            void main(){
              vec3 d = normalize(vDir);
              vec3 night = vec3(0.04,0.03,0.10);
              vec3 blue = vec3(0.15,0.38,0.98);
              vec3 pink = vec3(0.93,0.25,0.62);
              vec3 violet = vec3(0.52,0.33,0.98);
              vec3 c = mix(night, violet, smoothstep(-0.2, 0.9, d.y));
              c = mix(c, blue, smoothstep(0.1, 0.95, -d.x) * 0.85);
              c = mix(c, pink, smoothstep(0.1, 0.95, d.x) * 0.8);
              gl_FragColor = vec4(c, 1.0);
            }`,
        }),
      );
      studio.add(dome);
      for (const [x, y, z, w, h] of [[-3.5, 2.6, 2, 3.4, 0.5], [3.2, 1.2, 3.5, 0.6, 3.2]] as const) {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        strip.position.set(x, y, z);
        strip.lookAt(0, 0, 0);
        studio.add(strip);
      }
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(studio, 0.02).texture;
      scene.environment = env;

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, variant === "cta" ? 7.8 : 7.1);

      // Brand-coloured light: blue from the left, pink from the right, violet from behind.
      const lights: [number, number, [number, number, number]][] = [
        [0x3b82f6, 30, [-4, 1.5, 3]],
        [0xec4899, 28, [4, -1, 2.5]],
        [0x8b5cf6, 40, [0, 3, -3]],
      ];
      for (const [color, intensity, pos] of lights) {
        const l = new THREE.PointLight(color, intensity, 20, 1.6);
        l.position.set(...pos);
        scene.add(l);
      }
      scene.add(new THREE.AmbientLight(0x8b5cf6, 0.25));

      const group = new THREE.Group();
      scene.add(group);

      // The glass form.
      const uniforms = { uTime: { value: 0 } };
      const geometry = new THREE.IcosahedronGeometry(1.2, small ? 48 : 96);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.92,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        iridescence: 0.7,
        iridescenceIOR: 1.4,
        envMapIntensity: 1.15,
      });
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uniforms.uTime;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>\n${NOISE}`)
          .replace(
            "#include <beginnormal_vertex>",
            `#include <beginnormal_vertex>
            {
              vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
              vec3 bitangent = normalize(cross(normal, tangent));
              float e = 0.01;
              vec3 p0 = displaced(position, normal);
              vec3 p1 = displaced(position + tangent * e, normal);
              vec3 p2 = displaced(position + bitangent * e, normal);
              objectNormal = normalize(cross(p1 - p0, p2 - p0));
            }`,
          )
          .replace("#include <begin_vertex>", "vec3 transformed = displaced(position, normal);");
      };
      const blob = new THREE.Mesh(geometry, material);
      group.add(blob);

      // Pearls on tilted orbits.
      const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.6, clearcoat: 1, iridescence: 0.8, envMapIntensity: 1.2 });
      const pearls = [
        { r: 1.85, size: 0.095, speed: 0.32, tilt: 0.55, phase: 0 },
        { r: 2.05, size: 0.065, speed: -0.24, tilt: -0.85, phase: 2.1 },
        { r: 1.7, size: 0.05, speed: 0.42, tilt: 1.25, phase: 4.2 },
        { r: 2.15, size: 0.075, speed: 0.18, tilt: -0.25, phase: 1.1 },
      ].map((o) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(o.tilt, 0, o.tilt * 0.4);
        const m = new THREE.Mesh(new THREE.SphereGeometry(o.size, 32, 32), pearlMat);
        pivot.add(m);
        group.add(pivot);
        return { ...o, pivot, m };
      });

      // A hair-thin orbit line for the first pearl, for a sense of structure.
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.0035, 8, 220),
        new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.35 }),
      );
      ring.rotation.set(Math.PI / 2 + 0.55, 0, 0.22);
      group.add(ring);

      if (variant === "cta") group.scale.setScalar(0.8);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = el;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // Pointer: the scene leans a little toward the cursor, eased.
      let tx = 0, ty = 0;
      const onMove = (e: PointerEvent) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 0.6;
        ty = (e.clientY / window.innerHeight - 0.5) * 0.4;
      };
      if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf && !still) raf = requestAnimationFrame(tick);
      });
      io.observe(el);

      const timer = new THREE.Timer();
      let t = 0;
      let raf = 0;
      const draw = () => {
        uniforms.uTime.value = t;
        blob.rotation.y = t * 0.12;
        blob.rotation.x = Math.sin(t * 0.2) * 0.15;
        group.rotation.y += (tx - group.rotation.y) * 0.04;
        group.rotation.x += (ty - group.rotation.x) * 0.04;
        group.position.y = Math.sin(t * 0.6) * 0.06;
        for (const p of pearls) {
          const a = p.phase + t * p.speed;
          p.m.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r);
        }
        renderer.render(scene, camera);
      };
      const tick = () => {
        raf = 0;
        if (!visible || document.hidden) return;
        timer.update();
        t += Math.min(timer.getDelta(), 0.05);
        draw();
        raf = requestAnimationFrame(tick);
      };
      const onVisibility = () => {
        if (!document.hidden && visible && !raf && !still) {
          timer.update();
          raf = requestAnimationFrame(tick);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      t = 1.5;
      draw();
      setReady(true);
      if (!still) raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVisibility);
        geometry.dispose();
        material.dispose();
        pearlMat.dispose();
        env.dispose();
        dome.geometry.dispose();
        (dome.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // Start once the browser is idle, so the text and buttons come first.
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const handle = idle ? idle(() => void start(), { timeout: 900 }) : window.setTimeout(() => void start(), 200);
    return () => {
      disposed = true;
      if (!idle) clearTimeout(handle);
      cleanup();
    };
  }, [variant]);

  return (
    <div aria-hidden className={cn(!className?.includes("absolute") && "relative", className)}>
      {/* Soft glow that is there from the first paint (and stays if WebGL is missing). */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_40%_35%,rgb(167_139_250/.55),rgb(236_72_153/.25)_45%,transparent_70%)] blur-2xl" />
      <div ref={host} className={cn("absolute inset-0 transition-opacity duration-[1400ms] ease-out", ready ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
