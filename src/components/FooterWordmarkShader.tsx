import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Same laminar contour shader as HeroCanvas, tuned slightly brighter inside the KOVA letterforms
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
    float t = uTime * 0.2;

    float n1 = noise(p * 1.9 + vec2(t, -t * 0.6));
    float n2 = noise(p * 3.8 - vec2(t * 0.4, t * 0.8) + n1 * 0.8);
    float field = n1 * 0.62 + n2 * 0.38;

    float contour = abs(fract(field * 8.5 + p.x * 0.36 - t * 0.24) - 0.5);
    float line = smoothstep(0.044, 0.006, contour);

    float sweep = exp(-pow(length(p - vec2(sin(t * 0.4) * 0.35, 0.0) + (ptr * 0.14)), 2.0) * 1.15);
    float ptrGlow = exp(-distPtr * distPtr * 3.2);

    vec3 deepWine      = vec3(0.1137, 0.1137, 0.1137); // #1D1D1D
    vec3 plumWine      = vec3(0.3216, 0.0902, 0.1569); // #521728
    vec3 crimson       = vec3(0.5882, 0.1922, 0.2902); // #96314A
    vec3 brightCrimson = vec3(0.7843, 0.3333, 0.4510); // #C85573
    vec3 softRose      = vec3(0.9412, 0.6588, 0.7255); // #F0A8B9

    float warmMix = clamp((uv.x * 0.55 + uv.y * 0.45) + (field - 0.5) * 0.35, 0.0, 1.0);
    vec3 base = mix(deepWine, mix(plumWine, crimson, warmMix), clamp(field * 0.9 + 0.15, 0.0, 1.0));
    vec3 contourHue = mix(crimson, mix(brightCrimson, softRose, smoothstep(0.35, 0.95, warmMix)), warmMix);

    vec3 color = base;
    color += contourHue * line * (0.5 + sweep * 0.35 + ptrGlow * 0.25);
    color += mix(brightCrimson, softRose, 0.4) * sweep * 0.24;
    color += softRose * ptrGlow * 0.18;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function FooterWordmarkShader() {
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
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPointer.set(
        Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
        Math.min(1, Math.max(0, 1.0 - (e.clientY - rect.top) / rect.height)),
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
    let isVisible = false;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uPointer.value.lerp(targetPointer, 0.055);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && rafId === 0) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.02 },
    );

    observer.observe(container);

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

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{ aspectRatio: '840 / 230' }}
      aria-label="KOVA"
    >
      {/* Underlying live hero shader canvas (inset 1px to prevent subpixel edge seams) */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1px]"
        style={
          fallback
            ? {
                background:
                  'linear-gradient(120deg, #1D1D1D 0%, #521728 32%, #96314A 64%, #C85573 84%, #F0A8B9 100%)',
              }
            : undefined
        }
      />

      {/* Inverted SVG mask punched with KOVA letterforms */}
      <svg
        viewBox="0 0 840 230"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none relative z-10 block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <mask id="kova-wordmark-cutout">
            <rect width="840" height="230" fill="#ffffff" />
            <text
              x="0"
              y="200"
              fill="#000000"
              fontFamily="'Geist Variable', ui-sans-serif, system-ui, sans-serif"
              fontSize="248"
              fontWeight="700"
              letterSpacing="-0.045em"
            >
              KOVA
            </text>
          </mask>
        </defs>
        <rect
          width="840"
          height="230"
          fill="#141414"
          mask="url(#kova-wordmark-cutout)"
        />
        <text
          x="0"
          y="200"
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1.5"
          fontFamily="'Geist Variable', ui-sans-serif, system-ui, sans-serif"
          fontSize="248"
          fontWeight="700"
          letterSpacing="-0.045em"
        >
          KOVA
        </text>
      </svg>
    </div>
  );
}
