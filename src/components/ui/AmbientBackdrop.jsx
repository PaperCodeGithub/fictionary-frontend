import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Reusable, battery-friendly Three.js ambient backdrop.
 * Renders subtle antique-gold/ember motes and a faint occult sigil ring.
 * Never blocks text or inputs; disposes GPU resources cleanly on unmount.
 */
const AmbientBackdrop = ({ className = '', showSigil = true }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      return undefined;
    }

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 12;

    // Ember motes
    const count = isMobile ? 48 : 96;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const gold = new THREE.Color('#c5a059');
    const ember = new THREE.Color('#a94850');
    const parchment = new THREE.Color('#ebe3d5');

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 14;
      positions[i3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = 0.004 + Math.random() * 0.008;

      const r = Math.random();
      const c = r < 0.58 ? gold : r < 0.85 ? ember : parchment;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const moteMat = new THREE.PointsMaterial({
      size: isMobile ? 0.09 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Subtle geometric sigil rings
    const sigilGroup = new THREE.Group();
    const ringMat = new THREE.LineBasicMaterial({
      color: 0xc5a059,
      transparent: true,
      opacity: 0.08,
    });
    const crimsonRingMat = new THREE.LineBasicMaterial({
      color: 0x8b1e24,
      transparent: true,
      opacity: 0.11,
    });

    const geometriesToDispose = [moteGeo];
    const materialsToDispose = [moteMat, ringMat, crimsonRingMat];

    if (showSigil) {
      const outerGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(4.35, 4.4, 64));
      const innerGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(3.2, 3.24, 48));
      const diamondGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(3.55, 3.58, 4));
      const diamond2Geo = new THREE.EdgesGeometry(new THREE.RingGeometry(3.55, 3.58, 4));
      geometriesToDispose.push(outerGeo, innerGeo, diamondGeo, diamond2Geo);

      const outer = new THREE.LineSegments(outerGeo, ringMat);
      const inner = new THREE.LineSegments(innerGeo, crimsonRingMat);
      const diamondA = new THREE.LineSegments(diamondGeo, ringMat);
      const diamondB = new THREE.LineSegments(diamond2Geo, ringMat);
      diamondB.rotation.z = Math.PI / 4;

      sigilGroup.add(outer, inner, diamondA, diamondB);
      sigilGroup.position.z = -3;
      scene.add(sigilGroup);
    }

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.6;
      pointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -0.4;
    };
    if (!isMobile) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    let rafId = null;
    let isActive = true;
    const posAttr = moteGeo.attributes.position;

    const tick = () => {
      if (!isActive) return;
      for (let i = 0; i < count; i += 1) {
        let y = posAttr.getY(i) + speeds[i];
        if (y > 7) y = -7;
        posAttr.setY(i, y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(y * 0.7 + i) * 0.0012);
      }
      posAttr.needsUpdate = true;

      if (showSigil) {
        sigilGroup.rotation.z += 0.00055;
      }

      camera.position.x += (pointer.x - camera.position.x) * 0.025;
      camera.position.y += (pointer.y - camera.position.y) * 0.025;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (isActive && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      isActive = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [showSigil]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    />
  );
};

export default AmbientBackdrop;
