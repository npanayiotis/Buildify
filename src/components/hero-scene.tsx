"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Hero 3D scene (three.js): a clear glass cube with a small jewel inside, slowly turning, lit in the brand
 * colours, with thin lines of light orbiting around it. It leans gently toward the pointer.
 *
 * Loaded after the page is visible (three.js is imported on demand), drawn at a capped resolution, paused when
 * off screen or when the tab is hidden, lighter on phones, and still for people who turn motion off.
 * If WebGL is not available, the soft gradient glow behind it is all that shows.
 */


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
      const [THREE, { RoundedBoxGeometry }] = await Promise.all([import("three"), import("three/examples/jsm/geometries/RoundedBoxGeometry.js")]);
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

      // The glass cube: clear, rounded, with a soft rainbow at the edges where light splits.
      const disposables: { dispose: () => void }[] = [];
      const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);
      const cube = new THREE.Group();
      group.add(cube);
      const boxGeo = keep(new RoundedBoxGeometry(1.55, 1.55, 1.55, small ? 4 : 8, 0.16));
      // Back faces first, then front faces: thin clear glass that mostly shows reflections of the studio.
      for (const side of [THREE.BackSide, THREE.FrontSide]) {
        cube.add(new THREE.Mesh(boxGeo, keep(new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          metalness: 0.1,
          roughness: 0.03,
          transparent: true,
          opacity: side === THREE.BackSide ? 0.1 : 0.16,
          depthWrite: false,
          side,
          clearcoat: 1,
          clearcoatRoughness: 0.02,
          iridescence: 0.9,
          iridescenceIOR: 1.35,
          envMapIntensity: 2.2,
        }))));
      }
      // A glow at the glass edges (Fresnel): brighter where the surface turns away from the eye, blue to pink.
      cube.add(new THREE.Mesh(boxGeo, keep(new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
          void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
          void main(){
            float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4);
            vec3 c = mix(vec3(0.38,0.6,1.0), vec3(0.96,0.45,0.75), smoothstep(-0.8, 0.8, vP.x + vP.y * 0.4));
            gl_FragColor = vec4(c * f * 0.9, f);
          }`,
      }))));
      // Fine light along the cube's edges.
      const edges = new THREE.LineSegments(
        keep(new THREE.EdgesGeometry(keep(new THREE.BoxGeometry(1.5, 1.5, 1.5)))),
        keep(new THREE.LineBasicMaterial({ color: 0xe9e3ff, transparent: true, opacity: 0.22 })),
      );
      cube.add(edges);
      // Inside: a small iridescent jewel and a thin inner cube that turn the other way.
      const core = new THREE.Group();
      cube.add(core);
      const jewel = new THREE.Mesh(
        keep(new THREE.OctahedronGeometry(0.34, 0)),
        keep(new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.95, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, envMapIntensity: 1.5, flatShading: true })),
      );
      core.add(jewel);
      const inner = new THREE.LineSegments(
        keep(new THREE.EdgesGeometry(keep(new THREE.BoxGeometry(0.72, 0.72, 0.72)))),
        keep(new THREE.LineBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.55 })),
      );
      core.add(inner);

      // Lines of light that orbit the cube: a faint full ring, and a bright arc with a fading tail running along it.
      const arcMat = (hex: number) =>
        keep(new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uColor: { value: new THREE.Color(hex) } },
          vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
          fragmentShader: "uniform vec3 uColor; varying vec2 vUv; void main(){ float a = pow(vUv.x, 2.2); gl_FragColor = vec4(uColor * (0.35 + a * 1.4), a); }",
        }));
      const orbits = [
        { r: 1.62, color: 0x60a5fa, tilt: [1.15, 0.2, 0.35], speed: 0.55, arc: 2.2, spin: [0, 0, 1] },
        { r: 1.82, color: 0xa78bfa, tilt: [0.35, 0.9, -0.4], speed: -0.42, arc: 2.6, spin: [0, 0, 1] },
        { r: 2.02, color: 0xf472b6, tilt: [-0.7, -0.5, 0.9], speed: 0.33, arc: 1.9, spin: [0, 0, 1] },
      ].map((o) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(o.tilt[0], o.tilt[1], o.tilt[2]);
        group.add(pivot);
        const ring = new THREE.Mesh(
          keep(new THREE.TorusGeometry(o.r, 0.003, 6, 260)),
          keep(new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })),
        );
        pivot.add(ring);
        const runner = new THREE.Group();
        pivot.add(runner);
        runner.add(new THREE.Mesh(keep(new THREE.TorusGeometry(o.r, 0.009, 8, 160, o.arc)), arcMat(o.color)));
        const head = new THREE.Mesh(
          keep(new THREE.SphereGeometry(0.035, 16, 16)),
          keep(new THREE.MeshBasicMaterial({ color: 0xffffff })),
        );
        head.position.set(Math.cos(o.arc) * o.r, Math.sin(o.arc) * o.r, 0);
        runner.add(head);
        return { ...o, runner };
      });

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
        cube.rotation.y = t * 0.16;
        cube.rotation.x = 0.42 + Math.sin(t * 0.22) * 0.12;
        cube.rotation.z = Math.sin(t * 0.13) * 0.06;
        core.rotation.y = -t * 0.5;
        core.rotation.x = t * 0.3;
        group.rotation.y += (tx - group.rotation.y) * 0.04;
        group.rotation.x += (ty - group.rotation.x) * 0.04;
        group.position.y = Math.sin(t * 0.6) * 0.06;
        for (const o of orbits) o.runner.rotation.z = t * o.speed;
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
        for (const d of disposables) d.dispose();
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
