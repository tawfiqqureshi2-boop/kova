import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Atmospheric laminar contours tuned to #141414 ground and #96314A wine-crimson accent
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

    float distPtr = length(p - ptr);
    float t = uTime * 0.06;

    float n1 = noise(p * 2.0 + vec2(t, -t * 0.6));
    float n2 = noise(p * 3.9 - vec2(t * 0.35, t * 0.8) + n1 * 0.8);
    float field = n1 * 0.65 + n2 * 0.35;

    float contour = abs(fract(field * 8.5 + p.x * 0.32 - t * 0.22) - 0.5);
    float line = smoothstep(0.032, 0.004, contour);

    float sweep = exp(-pow(length(p - vec2(0.0, 0.04) + (ptr * 0.16)), 2.0) * 1.45);
    float ptrGlow = exp(-distPtr * distPtr * 4.2);

    vec3 ground   = vec3(0.0784, 0.0784, 0.0784); // #141414
    vec3 deepWine = vec3(0.1255, 0.1059, 0.1137); // subtle charcoal-warm tone
    vec3 plumWine = vec3(0.3216, 0.0902, 0.1569); // #521728
    vec3 crimson  = vec3(0.5882, 0.1922, 0.2902); // #96314A
    vec3 softRose = vec3(0.7843, 0.3333, 0.4510); // #C85573

    vec3 contourHue = mix(plumWine, mix(crimson, softRose, smoothstep(0.35, 0.95, field)), field);

    vec3 color = ground;
    color += mix(deepWine, plumWine, field) * field * 0.17;
    color += contourHue * line * (0.06 + sweep * 0.12 + ptrGlow * 0.12);
    color += crimson * sweep * 0.065;
    color += mix(crimson, softRose, 0.28) * ptrGlow * 0.045;

    float vignette = smoothstep(1.25, 0.22, length(p * vec2(0.85, 1.05)));
    color = mix(ground, color, 0.32 + 0.68 * vignette);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const targetPointer = new THREE.Vector2(0.5, 0.5);

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1.0 - e.clientY / Math.max(window.innerHeight, 1),
      );
    };

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uPointer.value.lerp(targetPointer, 0.045);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && rafId === 0) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(container);
    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="bg-hero-fallback pointer-events-none absolute inset-0"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div ref={containerRef} className="absolute inset-0" />
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20, 20, 20, 0) 0%, #141414 100%)',
        }}
      />
    </div>
  );
}
