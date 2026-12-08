import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function NetworkHub() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 320;
    let height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000);
    camera.position.z = 120;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const coreGroup = new THREE.Group();
    coreGroup.position.y = 4;
    scene.add(coreGroup);

    const outerGeo = new THREE.BoxGeometry(40, 40, 40);
    const edgesGeo = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });
    const outerCube = new THREE.LineSegments(edgesGeo, outerMat);
    coreGroup.add(outerCube);

    const innerGeo = new THREE.IcosahedronGeometry(15, 1);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const sphereGeo = new THREE.SphereGeometry(1.15, 16, 16);
    const corners = [
      [20, 20, 20],
      [-20, 20, 20],
      [20, -20, 20],
      [-20, -20, 20],
      [20, 20, -20],
      [-20, 20, -20],
      [20, -20, -20],
      [-20, -20, -20],
    ];
    corners.forEach((pos) => {
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.set(pos[0], pos[1], pos[2]);
      coreGroup.add(sphere);
    });

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 320;
      height = container.clientHeight || 320;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouseX = (e.clientX - rect.left - width / 2) * 0.05;
      mouseY = (e.clientY - rect.top - height / 2) * 0.05;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let frameId;
    const animateLoop = () => {
      frameId = requestAnimationFrame(animateLoop);
      coreGroup.rotation.y += 0.003;
      coreGroup.rotation.x += 0.002;
      innerMesh.rotation.y -= 0.005;

      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (-mouseY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    };
    animateLoop();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }
      cancelAnimationFrame(frameId);
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      outerGeo.dispose();
      edgesGeo.dispose();
      innerGeo.dispose();
      outerMat.dispose();
      innerMat.dispose();
      sphereMat.dispose();
      sphereGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full absolute inset-0 z-10 pointer-events-auto" />;
}
