"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import * as THREE from 'three';
import { serviceProfile, serviceHref } from '@/lib/service-profile';

// ─── Service data ─────────────────────────────────────────────────────────────

interface ServiceItem {
  id: string;
  number: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  link: string;
  color: string;
  steps: {
    iconPath: string;
    headingEn: string;
    headingAr: string;
    bodyEn: string;
    bodyAr: string;
  }[];
}

const icons = [
  "M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12z",
  "M9 3L5 6.99h3V14h2V6.99h3L9 3zm7 14.01V10h-2v7.01h-3L15 21l4-3.99h-3z",
  "M12 1L3 5v6c0 5.55 3.84 10.74 9 12c5.16-1.26 9-6.45 9-12V5l-9-4z",
];
const ORDERED_SERVICES: ServiceItem[] = serviceProfile.map((service, index) => ({
  id: service.id, number: String(index + 1).padStart(2, "0"),
  titleEn: service.name.en, titleAr: service.name.ar,
  descEn: service.summary.en, descAr: service.summary.ar,
  link: serviceHref(service.slug), color: service.color,
  steps: service.offerings.slice(0, 3).map((item, i) => ({
    iconPath: icons[i], headingEn: item.name.en, headingAr: item.name.ar,
    bodyEn: item.body.en, bodyAr: item.body.ar,
  })),
}));

// ─── Per-service 3D animations ────────────────────────────────────────────────

type SceneObjects = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
  animFn: (t: number) => void;
};

function buildAIScene(color: THREE.Color, scene: THREE.Scene) {
  // Neural network: interconnected icosahedron + floating nodes
  const coreGeo = new THREE.IcosahedronGeometry(0.8, 2);
  const coreMat = new THREE.MeshPhongMaterial({
    color, emissive: color, emissiveIntensity: 0.2,
    transparent: true, opacity: 0.15, wireframe: false,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  const wireMat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.3 });
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 2), wireMat);
  scene.add(wire);

  // Orbiting node ring
  const nodes: THREE.Mesh[] = [];
  const nGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const nMat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < 12; i++) {
    const n = new THREE.Mesh(nGeo, nMat);
    nodes.push(n);
    scene.add(n);
  }

  // Outer ring
  const ringGeo = new THREE.TorusGeometry(1.3, 0.008, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 3;
  scene.add(ring);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.005, 8, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2 }));
  ring2.rotation.x = -Math.PI / 5;
  ring2.rotation.y = Math.PI / 4;
  scene.add(ring2);

  return (t: number) => {
    core.rotation.y = t * 0.25;
    core.rotation.x = t * 0.1;
    wire.rotation.y = -t * 0.18;
    wire.rotation.z = t * 0.08;
    ring.rotation.z = t * 0.15;
    ring2.rotation.y = t * 0.12;
    nodes.forEach((n, i) => {
      const angle = (i / 12) * Math.PI * 2 + t * 0.4;
      n.position.set(Math.cos(angle) * 1.3, Math.sin(angle * 0.7) * 0.4, Math.sin(angle) * 1.3);
    });
    const pulse = 1 + 0.04 * Math.sin(t * 2.5);
    core.scale.setScalar(pulse);
  };
}

function buildRoboticsScene(color: THREE.Color, scene: THREE.Scene) {
  // Octahedron body with rotating arm rings
  const bodyGeo = new THREE.OctahedronGeometry(0.75, 1);
  const bodyMat = new THREE.MeshPhongMaterial({
    color, emissive: color, emissiveIntensity: 0.18,
    transparent: true, opacity: 0.18,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  scene.add(body);

  const wireMat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.35 });
  const wire = new THREE.Mesh(new THREE.OctahedronGeometry(0.77, 1), wireMat);
  scene.add(wire);

  // Three intersecting torus "arms"
  const arms: THREE.Mesh[] = [];
  const armAngles = [0, Math.PI / 3, (2 * Math.PI) / 3];
  armAngles.forEach((a, i) => {
    const t = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.012, 6, 60),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 - i * 0.1 })
    );
    t.rotation.x = a;
    t.rotation.y = a * 0.7;
    arms.push(t);
    scene.add(t);
  });

  // Particle dust
  const pCount = 80;
  const pos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 3.5;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color, size: 0.022, transparent: true, opacity: 0.5 }));
  scene.add(particles);

  return (t: number) => {
    body.rotation.y = t * 0.3;
    body.rotation.x = t * 0.15;
    wire.rotation.y = -t * 0.2;
    arms[0].rotation.z = t * 0.4;
    arms[1].rotation.z = -t * 0.35;
    arms[2].rotation.x = t * 0.3;
    particles.rotation.y = t * 0.06;
    body.scale.setScalar(1 + 0.035 * Math.sin(t * 2));
  };
}

function buildDataCentersScene(color: THREE.Color, scene: THREE.Scene) {
  // Box grid: server rack visual
  const boxGeo = new THREE.BoxGeometry(0.18, 0.08, 0.22);
  const boxes: THREE.Mesh[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      const m = new THREE.Mesh(
        boxGeo,
        new THREE.MeshPhongMaterial({
          color, emissive: color, emissiveIntensity: 0.1 + Math.random() * 0.25,
          transparent: true, opacity: 0.3 + Math.random() * 0.3,
        })
      );
      m.position.set(-0.35 + c * 0.25, -0.22 + r * 0.125, 0);
      boxes.push(m);
      scene.add(m);
    }
  }

  // Outer shell wireframe cube
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.2, 0.6),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.18 })
  );
  scene.add(shell);

  // Data stream lines (vertical)
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.4 });
  for (let i = 0; i < 8; i++) {
    const pts = [
      new THREE.Vector3(-0.7 + i * 0.22, -1.2, 0),
      new THREE.Vector3(-0.7 + i * 0.22, 1.2, 0),
    ];
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  }

  return (t: number) => {
    shell.rotation.y = t * 0.15;
    shell.rotation.x = Math.sin(t * 0.3) * 0.15;
    boxes.forEach((b, i) => {
      const mat = b.material as THREE.MeshPhongMaterial;
      mat.emissiveIntensity = 0.1 + 0.35 * Math.abs(Math.sin(t * 1.2 + i * 0.5));
    });
  };
}

function buildIndustrialScene(color: THREE.Color, scene: THREE.Scene) {
  // Gear-like: cylinder + torus stack
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.25, 32),
    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.2, transparent: true, opacity: 0.25 })
  );
  scene.add(cyl);

  const wireCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.27, 32),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.35 })
  );
  scene.add(wireCyl);

  // Orbiting torus gear rings
  const gears: THREE.Mesh[] = [];
  const radii = [0.85, 1.1, 1.38];
  radii.forEach((r, i) => {
    const g = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.04 - i * 0.008, 8, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 - i * 0.08 })
    );
    gears.push(g);
    scene.add(g);
  });

  // Floating spheres (bolts)
  const boltGeo = new THREE.SphereGeometry(0.04, 6, 6);
  const bolts: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color }));
    bolts.push(b);
    scene.add(b);
  }

  return (t: number) => {
    cyl.rotation.y = t * 0.4;
    wireCyl.rotation.y = -t * 0.4;
    gears[0].rotation.z = t * 0.5;
    gears[1].rotation.z = -t * 0.35;
    gears[2].rotation.x = t * 0.2;
    bolts.forEach((b, i) => {
      const a = (i / 10) * Math.PI * 2 + t * 0.3;
      b.position.set(Math.cos(a) * 1.1, Math.sin(t * 0.8 + i) * 0.3, Math.sin(a) * 1.1);
    });
    cyl.scale.setScalar(1 + 0.03 * Math.sin(t * 2));
  };
}

function buildCybersecScene(color: THREE.Color, scene: THREE.Scene) {
  // Shield shape: icosahedron + rotating hexagonal layers
  const shieldGeo = new THREE.IcosahedronGeometry(0.72, 1);
  const shieldMat = new THREE.MeshPhongMaterial({
    color, emissive: color, emissiveIntensity: 0.25,
    transparent: true, opacity: 0.2,
  });
  const shield = new THREE.Mesh(shieldGeo, shieldMat);
  scene.add(shield);

  const wireShield = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.74, 1),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.4 })
  );
  scene.add(wireShield);

  // Scanning rings
  const scanRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.82 + i * 0.2, 0.006, 6, 60),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 - i * 0.1 })
    );
    r.rotation.x = Math.PI / 2;
    scanRings.push(r);
    scene.add(r);
  }

  // Binary-style floating dots
  const dotGeo = new THREE.SphereGeometry(0.02, 4, 4);
  const dots: { mesh: THREE.Mesh; speed: number; offset: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }));
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.2 + Math.random() * 0.5;
    d.userData = { angle, radius, y: (Math.random() - 0.5) * 2 };
    dots.push({ mesh: d, speed: 0.3 + Math.random() * 0.5, offset: Math.random() * Math.PI * 2 });
    scene.add(d);
  }

  return (t: number) => {
    shield.rotation.y = t * 0.22;
    wireShield.rotation.y = -t * 0.18;
    wireShield.rotation.z = t * 0.06;
    scanRings.forEach((r, i) => {
      r.rotation.z = t * (0.3 + i * 0.1) * (i % 2 === 0 ? 1 : -1);
    });
    dots.forEach(({ mesh, speed, offset }) => {
      const a = mesh.userData.angle + t * speed;
      mesh.position.set(
        Math.cos(a) * mesh.userData.radius,
        mesh.userData.y + 0.15 * Math.sin(t * 1.5 + offset),
        Math.sin(a) * mesh.userData.radius
      );
    });
    shield.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
  };
}

function buildManagedScene(color: THREE.Color, scene: THREE.Scene) {
  // Network sphere: many interconnected nodes
  const nodeCount = 18;
  const nodeGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const nodeMat = new THREE.MeshBasicMaterial({ color });
  const nodePositions: THREE.Vector3[] = [];
  const nodes: THREE.Mesh[] = [];

  for (let i = 0; i < nodeCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / nodeCount);
    const theta = Math.sqrt(nodeCount * Math.PI) * phi;
    const r = 0.9;
    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );
    nodePositions.push(pos);
    const n = new THREE.Mesh(nodeGeo, nodeMat.clone());
    n.position.copy(pos);
    nodes.push(n);
    scene.add(n);
  }

  // Edges connecting close nodes
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.25 });
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      if (nodePositions[i].distanceTo(nodePositions[j]) < 0.85) {
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([nodePositions[i], nodePositions[j]]),
          lineMat
        );
        scene.add(line);
      }
    }
  }

  // Core sphere
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 32, 32),
    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.3, transparent: true, opacity: 0.35 })
  );
  scene.add(core);

  // Outer wire globe
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 16),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.12 })
  );
  scene.add(globe);

  const pivot = new THREE.Object3D();
  nodes.forEach(n => pivot.add(n));
  scene.add(pivot);
  nodes.forEach(n => scene.remove(n)); // re-add via pivot

  return (t: number) => {
    pivot.rotation.y = t * 0.2;
    pivot.rotation.x = t * 0.08;
    globe.rotation.y = -t * 0.1;
    core.scale.setScalar(1 + 0.05 * Math.sin(t * 2.5));
  };
}

// ─── Three.js Canvas ──────────────────────────────────────────────────────────

function ServiceCanvas({ serviceId, color }: { serviceId: string; color: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>(0);
  const sceneRef = useRef<SceneObjects | null>(null);
  const serviceIdRef = useRef(serviceId);
  const [opacity, setOpacity] = useState(1);

  // Build or rebuild the Three.js scene
  const buildScene = useCallback((id: string, col: string) => {
    const el = mountRef.current;
    if (!el) return;

    // Tear down existing
    if (sceneRef.current) {
      cancelAnimationFrame(frameRef.current);
      sceneRef.current.renderer.dispose();
      if (el.contains(sceneRef.current.renderer.domElement))
        el.removeChild(sceneRef.current.renderer.domElement);
      sceneRef.current = null;
    }

    const W = el.clientWidth || 380;
    const H = el.clientHeight || 380;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 100);
    camera.position.z = 3.5;
    const threeCol = new THREE.Color(col);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(threeCol, 1.4);
    dir.position.set(2, 3, 2);
    scene.add(dir);

    const clock = new THREE.Clock();
    let animFn: (t: number) => void;
    switch (id) {
      case "managed-services": animFn = buildManagedScene(threeCol, scene); break;
      case "data-centers": animFn = buildDataCentersScene(threeCol, scene); break;
      case "industrial": animFn = buildIndustrialScene(threeCol, scene); break;
      case "cybersecurity": animFn = buildCybersecScene(threeCol, scene); break;
      case "smart-infra": animFn = buildAIScene(threeCol, scene); break;
      default: animFn = buildAIScene(threeCol, scene);
    }

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      animFn(clock.getElapsedTime());
      renderer.render(scene, camera);
    };
    animate();
    sceneRef.current = { renderer, scene, camera, clock, animFn };
  }, []);

  // Initial mount
  useEffect(() => {
    buildScene(serviceId, color);
    return () => {
      cancelAnimationFrame(frameRef.current);
      const el = mountRef.current;
      if (sceneRef.current) {
        sceneRef.current.renderer.dispose();
        if (el && el.contains(sceneRef.current.renderer.domElement))
          el.removeChild(sceneRef.current.renderer.domElement);
        sceneRef.current = null;
      }
    };
  }, []);

  // Crossfade on service change
  useEffect(() => {
    if (serviceIdRef.current === serviceId) return;
    serviceIdRef.current = serviceId;
    // Fade out → rebuild → fade in
    setOpacity(0);
    const t = setTimeout(() => {
      buildScene(serviceId, color);
      setOpacity(1);
    }, 220);
    return () => clearTimeout(t);
  }, [serviceId, color, buildScene]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full"
      style={{ transition: 'opacity 0.22s ease', opacity }}
    />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ServicesCarousel() {
  const { lang } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
  const isAr = lang === 'ar';
  const services = ORDERED_SERVICES;

  // Refs
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const scrollZoneRef = useRef<HTMLDivElement>(null);

  // ── Active index via scroll position (works with Lenis) ──────────────────
  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (section) {
        const sectionRect = section.getBoundingClientRect();
        // Stabilize edge states so last item doesn't snap when next section appears.
        if (sectionRect.bottom <= window.innerHeight * 0.55) {
          setActiveIdx(services.length - 1);
          return;
        }
        if (sectionRect.top >= window.innerHeight * 0.55) {
          setActiveIdx(0);
          return;
        }
      }

      const mid = window.innerHeight * 0.5;
      let closest = 0;
      let closestDist = Infinity;
      rowRefs.current.forEach((el, i) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top + rect.height / 2 - mid);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });
      setActiveIdx(closest);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ── Left panel: fade in/out on service change ────────────────────────────
  const [panelVisible, setPanelVisible] = useState(true);
  const prevActiveIdxRef = useRef(activeIdx);

  useEffect(() => {
    if (prevActiveIdxRef.current === activeIdx) return;
    prevActiveIdxRef.current = activeIdx;
    setPanelVisible(false);
    const timer = setTimeout(() => setPanelVisible(true), 200);
    return () => clearTimeout(timer);
  }, [activeIdx]);

  const active = services[activeIdx];

  return (
    <section
      id="services"
      ref={sectionRef}
      className="bg-white relative z-[2] pb-14 md:pb-20 lg:pb-40"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Soft white fades so sticky transitions do not feel clipped at bounds */}
      <div
        className="pointer-events-none absolute left-0 right-0 top-0 h-24 lg:h-32 z-[18]"
        style={{ background: "linear-gradient(to bottom, rgba(255,255,255,1) 18%, rgba(255,255,255,0) 100%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-0 right-0 bottom-0 h-24 lg:h-32 z-[18]"
        style={{ background: "linear-gradient(to top, rgba(255,255,255,1) 18%, rgba(255,255,255,0) 100%)" }}
        aria-hidden
      />

      {/* ── Section Header (stack above sticky left panel) ──────── */}
      <div className="container mx-auto px-5 sm:px-8 max-w-[1440px] pt-12 pb-8 sm:pt-16 sm:pb-10 lg:pt-[120px] lg:pb-[80px] relative z-20">
        <div className={`flex items-center gap-3 mb-4 ${isAr ? 'flex-row-reverse' : ''}`}>
          <div className="w-2 h-2 bg-[#229388] flex-shrink-0" />
          <span className="uppercase tracking-[0.18em] text-[11px] text-[#229388] font-semibold">
            {isAr ? 'خدماتنا وقدراتنا' : 'Our Services & Capabilities'}
          </span>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-[#229388] via-[#3ec8ba] to-transparent mb-5 opacity-60" />
        <h2 className={`text-[32px] sm:text-[40px] md:text-[52px] lg:text-[60px] font-semibold leading-[1.05] tracking-[-0.02em] text-foreground max-w-[800px] ${isAr ? 'text-right' : ''}`}>
          {isAr ? (
            <>تقنيات <span className="text-[#229388]">تُشكّل</span> المستقبل</>
          ) : (
            <>Technologies that <span className="text-[#229388]">shape</span> the future</>
          )}
        </h2>
        <p className={`mt-4 text-[16px] sm:text-[18px] text-gray-500 max-w-[680px] leading-[1.65] ${isAr ? 'text-right' : ''}`}>
          {isAr
            ? 'خمس قدرات متكاملة، من الاستشارة والتصميم إلى التنفيذ والتشغيل والدعم.'
            : 'Five connected capabilities, from advice and design to build, operation and support.'}
        </p>
      </div>

      {/* ── Timeline Split Layout — columns synced; left sticky + vertically centred ───────── */}
      <div className="container mx-auto px-5 sm:px-8 max-w-[1440px] lg:[zoom:85%] lg:[transform-origin:top_center]">
        <div ref={scrollZoneRef} className="flex gap-6 md:gap-10 xl:gap-20 flex-col lg:flex-row lg:items-stretch overflow-visible">

          {/* ══════════════════════════════════════════════════════
              LEFT PANEL — wrapper for layout; inner div is sticky + centred
          ══════════════════════════════════════════════════════ */}
          <div className="hidden lg:block lg:w-[42%] xl:w-[44%] lg:flex-shrink-0 lg:pt-[280px] lg:pb-[60px]">
            <div
              ref={leftPanelRef}
              className="z-10 w-full"
              style={{
                position: "sticky",
                top: "50%",
                transform: panelVisible ? "translateY(-50%)" : "translateY(calc(-50% + 10px))",
                opacity: panelVisible ? 1 : 0,
                transition: "opacity 0.35s ease, transform 0.35s ease",
                visibility: 'visible',
              }}
            >
            {/* 3-D Canvas */}
            <div
              className="relative w-full mb-8 rounded-2xl overflow-hidden"
              style={{ height: '340px', background: 'linear-gradient(135deg,#f7fffe 0%,#edfbf9 100%)' }}
            >
              <ServiceCanvas serviceId={active.id} color={active.color} />

              {/* Number watermark */}
              <div
                className={`absolute bottom-4 font-bold leading-none select-none pointer-events-none ${isAr ? 'left-6' : 'right-6'}`}
                style={{ fontSize: '72px', color: active.color, opacity: 0.12 }}
              >
                {active.number}
              </div>

              {/* Service nav dots — inside canvas bottom bar */}
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 pointer-events-auto">
                {services.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveIdx(i);
                      rowRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className="transition-all duration-300"
                    aria-label={s.titleEn}
                  >
                    <div
                      className="rounded-full transition-all duration-300"
                      style={{
                        width: activeIdx === i ? '20px' : '6px',
                        height: '6px',
                        background: activeIdx === i ? active.color : '#d1d5db',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Service info — transitions smoothly as activeIdx changes, synced with right column */}
            <div
              key={active.id}
              className={`animate-fadeIn ${isAr ? 'text-right' : ''}`}
              style={{ animation: 'fadeSlideIn 0.45s ease forwards' }}
            >
              {/* Eyebrow */}
              <div className={`flex items-center gap-2.5 mb-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                <div className="w-2 h-2 flex-shrink-0" style={{ background: active.color }} />
                <span
                  className="text-[11px] uppercase tracking-[0.18em] font-semibold"
                  style={{ color: active.color }}
                >
                  {active.number} / {String(services.length).padStart(2, "0")}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-[28px] lg:text-[34px] xl:text-[38px] font-semibold text-foreground leading-[1.1] mb-4">
                {isAr ? active.titleAr : active.titleEn}
              </h3>

              {/* Desc */}
              <p className="text-[15px] leading-[1.7] text-gray-500 mb-8 max-w-[440px]">
                {isAr ? active.descAr : active.descEn}
              </p>

              {/* CTA */}
              <Link
                href={active.link}
                className="group inline-flex items-center gap-3 text-white rounded-full px-7 py-3 text-[14px] font-medium transition-all duration-300"
                style={{
                  background: active.color,
                  boxShadow: `0 0 0 0 ${active.color}66`,
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 0 22px 4px ${active.color}44`;
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 0 ${active.color}66`;
                }}
              >
                <span>{isAr ? 'اكتشف المزيد' : 'Explore Service'}</span>
                <svg
                  className={`w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 ${isAr ? 'rotate-180' : ''}`}
                  viewBox="0 0 21 16" fill="none"
                >
                  <path d="M12.8078 0L20.202 7.39706V8.58824L12.8078 16L11.3554 14.5441L16.8277 9.05882H0V6.92647H16.8277L11.3554 1.44118L12.8078 0Z" fill="white" />
                </svg>
              </Link>
            </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════
              CENTER SPINE (desktop only)
          ══════════════════════════════════════════════════════ */}
          <div className="hidden lg:flex flex-col items-center flex-shrink-0 w-px self-stretch relative" style={{ minHeight: '100%' }}>
            <div className="absolute inset-0 w-full" style={{ background: '#e5e7eb' }} />
            {/* Filled portion */}
            <div
              className="absolute top-0 left-0 w-full transition-all duration-500"
              style={{
                height: `${(activeIdx / (services.length - 1)) * 100}%`,
                background: `linear-gradient(to bottom, #229388, #3ec8ba)`,
              }}
            />
            {/* Dot markers evenly spaced */}
            <div className="absolute inset-0 flex flex-col justify-between py-12">
                {services.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setActiveIdx(i);
                    rowRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="relative flex items-center justify-center w-5 h-5 -ml-2"
                  aria-label={s.titleEn}
                >
                  <div
                    className="rounded-full border-2 transition-all duration-300"
                    style={{
                      width: activeIdx === i ? '14px' : '8px',
                      height: activeIdx === i ? '14px' : '8px',
                      background: activeIdx === i ? active.color : '#fff',
                      borderColor: activeIdx === i ? active.color : '#d1d5db',
                    }}
                  />
                  {/* Label on hover */}
                  <span className={`absolute ${isAr ? 'right-6' : 'left-6'} text-[11px] font-semibold whitespace-nowrap transition-all duration-200 ${activeIdx === i ? 'opacity-100' : 'opacity-0'}`}
                    style={{ color: active.color }}>
                    {s.number}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════
              RIGHT PANEL — scrollable service blocks (synced with left via activeIdx)
          ══════════════════════════════════════════════════════ */}
          <div className="w-full lg:w-[52%] xl:w-[50%] pb-6 md:pb-10 lg:pb-24 overflow-visible">

            {/* Mobile: show 3D canvas + info inline above each block */}
            {services.map((service, sIdx) => (
              <div
                key={service.id}
                ref={el => { rowRefs.current[sIdx] = el; }}
                className="mb-12 md:mb-16 lg:mb-32 last:mb-0"
              >
                {/* ── Mobile canvas (hidden on desktop) ── */}
                <div className="lg:hidden mb-4">
                  <div
                    className="w-full rounded-2xl overflow-hidden mb-5"
                    style={{ height: '240px', background: 'linear-gradient(135deg,#f7fffe 0%,#edfbf9 100%)' }}
                  >
                    <ServiceCanvas serviceId={service.id} color={service.color} />
                  </div>
                  <p className="text-[14px] leading-[1.7] text-gray-500">
                    {isAr ? service.descAr : service.descEn}
                  </p>
                </div>

                {/* ── Service header ── */}
                <div className={`flex items-center gap-4 mb-5 md:mb-8 ${isAr ? 'flex-row-reverse' : ''}`}>
                  <span
                    className="text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors duration-300"
                    style={{ color: sIdx === activeIdx ? service.color : '#d1d5db' }}
                  >
                    {service.number}
                  </span>
                  <div
                    className="flex-1 h-px transition-all duration-500"
                    style={{
                      background: sIdx === activeIdx
                        ? `linear-gradient(to right, ${service.color}, #3ec8ba)`
                        : '#f3f4f6',
                    }}
                  />
                  <h4
                    className="text-[18px] lg:text-[22px] xl:text-[24px] font-semibold transition-colors duration-300"
                    style={{ color: sIdx === activeIdx ? 'var(--foreground)' : '#d1d5db' }}
                  >
                    {isAr ? service.titleAr : service.titleEn}
                  </h4>
                </div>

                {/* ── Step cards ── */}
                <div className="flex flex-col gap-5 md:gap-7 pb-2 md:pb-4 overflow-visible">
                  {service.steps.map((step, stIdx) => (
                    <StepCard
                      key={stIdx}
                      step={step}
                      isAr={isAr}
                      isActive={sIdx === activeIdx}
                      accent={service.color}
                    />
                  ))}
                </div>
              </div>
            ))}

          </div>
        </div>
      </div>

      {/* Keyframe injection */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}

// ─── Step Card ────────────────────────────────────────────────────────────────

function StepCard({
  step,
  isAr,
  isActive,
  accent,
}: {
  step: ServiceItem['steps'][0];
  isAr: boolean;
  isActive: boolean;
  accent: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`flex gap-5 transition-all duration-500 ${isAr ? 'flex-row-reverse text-right' : ''} ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
    >
      {/* Icon circle */}
      <div className="flex-shrink-0 mt-0.5">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-400"
          style={{
            background: isActive ? `${accent}14` : '#f9fafb',
            border: `2px solid ${isActive ? accent : '#e5e7eb'}`,
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-[18px] h-[18px]" style={{ color: isActive ? accent : '#c4c4c4' }}>
            <path d={step.iconPath} />
          </svg>
        </div>
      </div>

      {/* Text */}
      <div className="flex-1 pt-1">
        <h5
          className="text-[15px] font-semibold mb-1.5 transition-colors duration-300"
          style={{ color: isActive ? 'var(--foreground)' : '#c4c4c4' }}
        >
          {isAr ? step.headingAr : step.headingEn}
        </h5>
        <p
          className="text-[13.5px] leading-[1.72] transition-colors duration-300 overflow-visible"
          style={{ color: isActive ? '#6b7280' : '#d4d4d4' }}
        >
          {isAr ? step.bodyAr : step.bodyEn}
        </p>
      </div>
    </div>
  );
}
