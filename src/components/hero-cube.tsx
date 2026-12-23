"use client";

import { useEffect, useRef } from "react";

/*
 * The hero's background: a large wireframe cube that turns slowly behind the headline and the "Today" board.
 * Its edges run through the brand gradient (blue, violet, pink); a smaller cube inside turns the other way,
 * and its corners glow softly. It sits under everything and catches no clicks.
 *
 * three.js loads after the page is visible, the canvas is capped in resolution, drawing pauses when the hero
 * is off screen or the tab is hidden, and with "reduce motion" on it draws one still frame.
 */

const BLUE = [0.231, 0.51, 0.965];
const VIOLET = [0.545, 0.361, 0.965];
const PINK = [0.925, 0.282, 0.6];

/** The gradient colour for a point of the cube, from its position along the diagonal. */
function gradientAt(x: number, y: number, z: number, half: number) {
  const t = Math.min(1, Math.max(0, ((x - y + z) / (3 * half) + 1) / 2));
  const [a, b, k] = t < 0.5 ? [BLUE, VIOLET, t * 2] : [VIOLET, PINK, (t - 0.5) * 2];
  return a.map((v, i) => v + (b[i] - v) * k);
}

export function HeroCube({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
      const [THREE, { LineSegments2 }, { LineSegmentsGeometry }, { LineMaterial }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/lines/LineSegments2.js"),
        import("three/examples/jsm/lines/LineSegmentsGeometry.js"),
        import("three/examples/jsm/lines/LineMaterial.js"),
      ]);
      if (disposed) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.matchMedia("(max-width: 768px)").matches;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0, 9.5);

      const materials: InstanceType<typeof LineMaterial>[] = [];
      const disposables: { dispose: () => void }[] = [];

      /** A cube drawn as its 12 edges, each edge shaded along the gradient. */
      const edgeCube = (size: number, width: number, opacity: number) => {
        const h = size / 2;
        const box = new THREE.BoxGeometry(size, size, size);
        const edges = new THREE.EdgesGeometry(box);
        const pos = edges.getAttribute("position");
        const colors: number[] = [];
        for (let i = 0; i < pos.count; i++) colors.push(...gradientAt(pos.getX(i), pos.getY(i), pos.getZ(i), h));
        const geo = new LineSegmentsGeometry();
        geo.setPositions(Array.from(pos.array as Float32Array));
        geo.setColors(colors);
        const mat = new LineMaterial({ linewidth: width, vertexColors: true, transparent: true, opacity, depthWrite: false });
        materials.push(mat);
        disposables.push(box, edges, geo, mat);
        return new LineSegments2(geo, mat);
      };

      /** Faint glass faces so the cube reads as a solid that light passes through. */
      const glass = (size: number) => {
        const geo = new THREE.BoxGeometry(size, size, size);
        const mat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.035, depthWrite: false, side: THREE.DoubleSide });
        disposables.push(geo, mat);
        return new THREE.Mesh(geo, mat);
      };

      /** A soft glowing dot on each corner. */
      const corners = (size: number) => {
        const h = size / 2;
        const pts: number[] = [];
        const cols: number[] = [];
        for (const x of [-h, h]) for (const y of [-h, h]) for (const z of [-h, h]) {
          pts.push(x, y, z);
          cols.push(...gradientAt(x, y, z, h));
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        const dot = document.createElement("canvas");
        dot.width = dot.height = 64;
        const g = dot.getContext("2d")!;
        const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(dot);
        const mat = new THREE.PointsMaterial({ size: 0.42, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        disposables.push(geo, tex, mat);
        return new THREE.Points(geo, mat);
      };

      const outer = new THREE.Group();
      outer.add(edgeCube(3.4, 2.2, 0.9), glass(3.4), corners(3.4));
      const inner = new THREE.Group();
      inner.add(edgeCube(1.7, 1.6, 0.7), glass(1.7));
      const shell = edgeCube(4.6, 1, 0.22);
      scene.add(outer, inner, shell);
      outer.rotation.set(0.55, 0.7, 0);
      inner.rotation.set(-0.3, 0.2, 0.4);
      shell.rotation.set(0.2, -0.4, 0.15);

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Keep the cube about the same size on narrow screens.
        camera.position.z = w < 640 ? 12.5 : 9.5;
        camera.updateProjectionMatrix();
        for (const m of materials) m.resolution.set(w, h);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let raf = 0;
      let visible = true;
      let last = performance.now();
      const frame = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        outer.rotation.y += dt * 0.16;
        outer.rotation.x += dt * 0.05;
        inner.rotation.y -= dt * 0.28;
        inner.rotation.z += dt * 0.09;
        shell.rotation.y += dt * 0.05;
        shell.rotation.x -= dt * 0.02;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      const play = () => {
        if (still || !visible || document.hidden || raf) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const pause = () => {
        cancelAnimationFrame(raf);
        raf = 0;
      };
      renderer.render(scene, camera);
      el.style.opacity = small ? "0.45" : "0.62";

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) play();
        else pause();
      });
      io.observe(el);
      const onVis = () => (document.hidden ? pause() : play());
      document.addEventListener("visibilitychange", onVis);
      play();

      cleanup = () => {
        pause();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        for (const d of disposables) d.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // Start after the page has painted, so the cube never slows the first view.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const timer = idle ? idle(() => void start()) : window.setTimeout(() => void start(), 200);
    return () => {
      disposed = true;
      if (!idle) window.clearTimeout(timer);
      cleanup();
    };
  }, []);

  return <div ref={host} aria-hidden className={className} style={{ opacity: 0, transition: "opacity 1.2s ease" }} />;
}
