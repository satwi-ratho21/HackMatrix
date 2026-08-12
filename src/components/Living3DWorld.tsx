import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CareerCategory } from '../types';

interface Living3DWorldProps {
  sceneMode: 'intro' | 'journey' | 'destination' | 'dashboard' | 'resume' | 'skill-gap' | 'roadmap' | 'projects' | 'opportunities' | 'mentor' | 'interview';
  introScene?: number;
  selectedCategory?: CareerCategory;
  hoveredCategory?: CareerCategory | null;
  targetCompany?: string;
  targetRole?: string;
  matchedSkills?: string[];
  missingSkills?: string[];
  isBridgeBuilding?: boolean;
  bridgeProgress?: number; // 0 to 1
  readinessScore?: number;
  isAiSpeaking?: boolean;
}

export const Living3DWorld: React.FC<Living3DWorldProps> = ({
  sceneMode,
  introScene = 1,
  selectedCategory,
  hoveredCategory,
  targetCompany = 'Microsoft',
  targetRole = 'AI Engineer',
  matchedSkills = ['Python', 'Data Structures', 'Git', 'Problem Solving', 'React'],
  missingSkills = ['System Design', 'Distributed Systems', 'Cloud Deployment', 'Docker', 'Machine Learning'],
  isBridgeBuilding = false,
  bridgeProgress = 0,
  readinessScore = 72,
  isAiSpeaking = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameIdRef = useRef<number | null>(null);

  // References to 3D object groups for dynamic manipulation
  const particlesMeshRef = useRef<THREE.Points | null>(null);
  const particleGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const bridgeGroupRef = useRef<THREE.Group | null>(null);
  const dnaGroupRef = useRef<THREE.Group | null>(null);
  const mentorEntityRef = useRef<THREE.Group | null>(null);
  const categoryWorldsGroupRef = useRef<THREE.Group | null>(null);

  // Mouse tracking
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x020208, 0.015);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 30);
    cameraRef.current = camera;

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0x1e1b4b, 1.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 4, 100);
    pointLight1.position.set(20, 20, 20);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b5cf6, 4, 100);
    pointLight2.position.set(-20, -20, 10);
    scene.add(pointLight2);

    const cyanLight = new THREE.PointLight(0x06b6d4, 3, 80);
    cyanLight.position.set(0, 10, -10);
    scene.add(cyanLight);

    // 5. Build Background Particle System (Living Constellation)
    const particleCount = 1200;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    const colorPalette = [
      new THREE.Color('#3b82f6'), // Blue
      new THREE.Color('#8b5cf6'), // Purple
      new THREE.Color('#06b6d4'), // Cyan
      new THREE.Color('#ec4899'), // Pink
      new THREE.Color('#38bdf8'), // Sky
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;

      const col = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      scales[i] = Math.random() * 2 + 0.5;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeoRef.current = particleGeo;

    // Create custom particle material
    const particleMat = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });

    const particlesMesh = new THREE.Points(particleGeo, particleMat);
    particlesMeshRef.current = particlesMesh;
    scene.add(particlesMesh);

    // 6. Build 3D Category Worlds (Portals)
    const categoryWorldsGroup = new THREE.Group();
    categoryWorldsGroupRef.current = categoryWorldsGroup;
    scene.add(categoryWorldsGroup);

    const categoryConfigs = [
      { id: 'STUDENT', pos: [-18, 5, 0], color: 0x3b82f6, label: 'STUDENT' },
      { id: 'GRADUATE', pos: [-6, 5, 0], color: 0x6366f1, label: 'GRADUATE' },
      { id: 'WORKING_PROFESSIONAL', pos: [6, 5, 0], color: 0x10b981, label: 'PRO' },
      { id: 'CAREER_SWITCHER', pos: [18, 5, 0], color: 0xf59e0b, label: 'SWITCHER' },
    ];

    categoryConfigs.forEach((cfg) => {
      const worldGroup = new THREE.Group();
      worldGroup.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

      // Outer Ring
      const ringGeo = new THREE.TorusGeometry(3.2, 0.08, 16, 100);
      const ringMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.8,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      worldGroup.add(ring);

      // Inner Core Icosahedron
      const coreGeo = new THREE.IcosahedronGeometry(1.8, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        wireframe: true,
        emissive: cfg.color,
        emissiveIntensity: 0.4,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.name = 'coreMesh';
      worldGroup.add(core);

      worldGroup.name = `world_${cfg.id}`;
      categoryWorldsGroup.add(worldGroup);
    });

    // 7. Build 3D Career DNA Constellation
    const dnaGroup = new THREE.Group();
    dnaGroup.position.set(0, 0, -5);
    dnaGroupRef.current = dnaGroup;
    scene.add(dnaGroup);

    // Build DNA Helix / Constellation Nodes
    const dnaNodeGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const dnaNodeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
    });

    for (let i = 0; i < 18; i++) {
      const angle = i * 0.5;
      const radius = 3.5;
      const nodeMesh = new THREE.Mesh(
        dnaNodeGeo,
        i % 2 === 0
          ? dnaNodeMat
          : new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x6d28d9, emissiveIntensity: 0.8 })
      );
      nodeMesh.position.set(Math.cos(angle) * radius, (i - 9) * 0.7, Math.sin(angle) * radius);
      dnaGroup.add(nodeMesh);
    }

    // 8. Build Signature 3D Physical Career Bridge
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(0, -6, -10);
    bridgeGroupRef.current = bridgeGroup;
    scene.add(bridgeGroup);

    // YOU ARE HERE Platform (Left)
    const platformGeo = new THREE.CylinderGeometry(4, 4.5, 0.8, 32);
    const platformMatLeft = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2,
    });
    const leftPlatform = new THREE.Mesh(platformGeo, platformMatLeft);
    leftPlatform.position.set(-22, 0, 0);
    bridgeGroup.add(leftPlatform);

    // DREAM ROLE Target Platform (Right)
    const platformMatRight = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    });
    const rightPlatform = new THREE.Mesh(platformGeo, platformMatRight);
    rightPlatform.position.set(22, 0, 0);
    bridgeGroup.add(rightPlatform);

    // Bridge Structural Segments (10 physical bridge blocks connecting Left to Right)
    const bridgeSegmentCount = 10;
    const bridgeSegmentWidth = 3.8;
    for (let i = 0; i < bridgeSegmentCount; i++) {
      const xPos = -17 + i * bridgeSegmentWidth;
      const segGeo = new THREE.BoxGeometry(3.5, 0.4, 3);
      const segMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.2,
        metalness: 0.9,
        roughness: 0.1,
      });
      const segMesh = new THREE.Mesh(segGeo, segMat);
      segMesh.position.set(xPos, 0, 0);
      segMesh.name = `bridge_seg_${i}`;
      bridgeGroup.add(segMesh);
    }

    // 9. Build AI Mentor 3D Entity (Luminous Orb + Rings)
    const mentorEntityGroup = new THREE.Group();
    mentorEntityGroup.position.set(0, 8, -5);
    mentorEntityRef.current = mentorEntityGroup;
    scene.add(mentorEntityGroup);

    const orbGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.2,
      roughness: 0.1,
    });
    const mentorOrb = new THREE.Mesh(orbGeo, orbMat);
    mentorOrb.name = 'mentorOrb';
    mentorEntityGroup.add(mentorOrb);

    // Orbiting Rings
    const ring1Geo = new THREE.TorusGeometry(2.2, 0.04, 16, 64);
    const ring1Mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 });
    const mentorRing1 = new THREE.Mesh(ring1Geo, ring1Mat);
    mentorRing1.name = 'mentorRing1';
    mentorRing1.rotation.x = Math.PI / 3;
    mentorEntityGroup.add(mentorRing1);

    const ring2Geo = new THREE.TorusGeometry(2.8, 0.03, 16, 64);
    const ring2Mat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xbe185d, emissiveIntensity: 0.8 });
    const mentorRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
    mentorRing2.name = 'mentorRing2';
    mentorRing2.rotation.y = Math.PI / 4;
    mentorEntityGroup.add(mentorRing2);

    // Mouse Move Event Handler
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse lerp
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // Rotate particle cloud gently
      if (particlesMeshRef.current) {
        particlesMeshRef.current.rotation.y = elapsedTime * 0.03 + mouseRef.current.x * 0.2;
        particlesMeshRef.current.rotation.x = mouseRef.current.y * 0.15;
      }

      // Animate Category Worlds
      if (categoryWorldsGroupRef.current) {
        categoryWorldsGroupRef.current.children.forEach((group) => {
          const core = group.getObjectByName('coreMesh');
          if (core) {
            core.rotation.y += 0.015;
            core.rotation.x += 0.01;
          }
        });
      }

      // Animate DNA Constellation
      if (dnaGroupRef.current) {
        dnaGroupRef.current.rotation.y = elapsedTime * 0.3;
      }

      // Animate AI Mentor Entity
      if (mentorEntityRef.current) {
        const ring1 = mentorEntityRef.current.getObjectByName('mentorRing1');
        const ring2 = mentorEntityRef.current.getObjectByName('mentorRing2');
        if (ring1) ring1.rotation.z += 0.02;
        if (ring2) ring2.rotation.x += 0.025;

        // Pulse mentor orb if speaking
        const orb = mentorEntityRef.current.getObjectByName('mentorOrb');
        if (orb) {
          const scale = isAiSpeaking ? 1 + Math.sin(elapsedTime * 12) * 0.2 : 1 + Math.sin(elapsedTime * 2) * 0.05;
          orb.scale.set(scale, scale, scale);
        }
      }

      // Animate Bridge Segments based on bridgeProgress
      if (bridgeGroupRef.current) {
        const segCount = 10;
        const visibleIndex = Math.floor(bridgeProgress * segCount);

        for (let i = 0; i < segCount; i++) {
          const seg = bridgeGroupRef.current.getObjectByName(`bridge_seg_${i}`) as THREE.Mesh;
          if (seg) {
            if (i <= visibleIndex) {
              seg.visible = true;
              const mat = seg.material as THREE.MeshStandardMaterial;
              mat.emissiveIntensity = 0.8 + Math.sin(elapsedTime * 4 + i) * 0.3;
            } else {
              seg.visible = false;
            }
          }
        }
      }

      // Camera Control Logic per Scene Mode
      if (cameraRef.current) {
        const cam = cameraRef.current;

        if (sceneMode === 'intro') {
          if (introScene === 1) {
            cam.position.set(0, 0, 80 - Math.min(elapsedTime * 10, 40));
          } else if (introScene === 2) {
            cam.position.set(0, 0, 35);
          } else if (introScene === 3) {
            // Chaos
            cam.position.set(Math.sin(elapsedTime * 3) * 5, Math.cos(elapsedTime * 3) * 3, 28);
          } else if (introScene === 4) {
            // Freeze & AI Activation
            cam.position.set(0, 0, 25);
          } else if (introScene === 5 || introScene === 6) {
            cam.position.set(0, 0, 22);
          }
        } else if (sceneMode === 'journey') {
          // Camera moves towards selected/hovered category world
          let targetX = 0;
          if (hoveredCategory === 'STUDENT') targetX = -18;
          else if (hoveredCategory === 'GRADUATE') targetX = -6;
          else if (hoveredCategory === 'WORKING_PROFESSIONAL') targetX = 6;
          else if (hoveredCategory === 'CAREER_SWITCHER') targetX = 18;

          cam.position.x += (targetX - cam.position.x) * 0.05;
          cam.position.y += (2 - cam.position.y) * 0.05;
          cam.position.z += (20 - cam.position.z) * 0.05;
        } else if (sceneMode === 'skill-gap') {
          // Focus on the Signature 3D Bridge
          cam.position.x += (0 - cam.position.x) * 0.05;
          cam.position.y += (-3 - cam.position.y) * 0.05;
          cam.position.z += (18 - cam.position.z) * 0.05;
        } else if (sceneMode === 'mentor') {
          // Focus on AI Mentor Entity
          cam.position.x += (0 - cam.position.x) * 0.05;
          cam.position.y += (6 - cam.position.y) * 0.05;
          cam.position.z += (15 - cam.position.z) * 0.05;
        } else {
          // Default Dashboard / General View
          cam.position.x += (mouseRef.current.x * 3 - cam.position.x) * 0.05;
          cam.position.y += (mouseRef.current.y * 2 - cam.position.y) * 0.05;
          cam.position.z += (30 - cam.position.z) * 0.05;
        }

        cam.lookAt(0, 0, 0);
      }

      rendererRef.current.render(scene, cameraRef.current);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [sceneMode, introScene, hoveredCategory, isAiSpeaking]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-90 transition-opacity duration-1000"
    />
  );
};
