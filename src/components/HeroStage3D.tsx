import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  BlueprintMeta,
  generateBlueprint,
  generateEnvironmentVoxels,
  getBlockDef,
  getEnvironmentPreset,
  pickAutoEnvironment,
} from '../engine';
import { getBlockTexture } from '../engine/textures';

interface HeroStage3DProps {
  meta: BlueprintMeta;
  envOverrideId?: string;
}

const fullGeo = new THREE.BoxGeometry(1, 1, 1);
const slabGeo = new THREE.BoxGeometry(1, 0.5, 1);
const waterGeo = new THREE.BoxGeometry(1, 0.85, 1);
const lanternGeo = new THREE.BoxGeometry(0.45, 0.55, 0.45);
const fenceGeo = new THREE.BoxGeometry(0.28, 1, 0.28);
const flowerGeo = new THREE.BoxGeometry(0.32, 0.55, 0.32);
const carpetGeo = new THREE.BoxGeometry(1, 0.1, 1);
const heroMatCache = new Map<string, THREE.Material | THREE.Material[]>();

function getHeroMat(blockId: string): THREE.Material | THREE.Material[] {
  const cached = heroMatCache.get(blockId);
  if (cached) return cached;
  const def = getBlockDef(blockId);
  const sideTex = getBlockTexture(def, 'side');
  const topTex = getBlockTexture(def, 'top');
  const transparent = Boolean(def.transparent);
  const opacity = def.opacity ?? 1;
  const emissive = def.emissive ? new THREE.Color(def.emissive) : undefined;
  const emissiveIntensity = def.emissiveIntensity ?? 0;

  if (def.topColor || def.sideColor || def.textureKind === 'grass' || def.textureKind === 'log') {
    const sMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.82,
      transparent,
      opacity,
      emissive,
      emissiveIntensity,
    });
    const tMat = new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.8,
      transparent,
      opacity,
      emissive,
      emissiveIntensity,
    });
    const arr = [sMat, sMat, tMat, tMat, sMat, sMat];
    heroMatCache.set(blockId, arr);
    return arr;
  }

  const mat = new THREE.MeshStandardMaterial({
    map: sideTex,
    roughness: def.shape === 'water' || def.shape === 'glass_block' || def.shape === 'pane' ? 0.18 : 0.84,
    metalness: def.id.includes('iron') || def.id.includes('gold') ? 0.35 : 0.04,
    transparent,
    opacity,
    emissive,
    emissiveIntensity,
    depthWrite: !transparent || opacity > 0.8,
  });
  heroMatCache.set(blockId, mat);
  return mat;
}

/**
 * Full-bleed, cinema-lit real-time interactive Three.js diorama for the Framer hero.
 * Uses instanced batching for both the house and its surrounding 3D world terrain,
 * orbits smoothly on its own, supports drag-to-spin, and leaves page scrolling untouched.
 */
export const HeroStage3D: React.FC<HeroStage3DProps> = ({ meta, envOverrideId }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#151922');
    scene.fog = new THREE.Fog('#151922', 44, 98);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      38,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.2,
      200,
    );
    camera.position.set(24, 18, 26);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false; // never hijack vertical page scrolling!
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.85;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.46;
    controlsRef.current = controls;

    // Warm Atelier museum studio 3-point lighting
    const hemi = new THREE.HemisphereLight('#F8F3E7', '#1C222D', 0.96);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF7E8', 2.1);
    sun.position.set(24, 36, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 104;
    const d = 34;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0008;
    scene.add(sun);
    sunRef.current = sun;

    const rim = new THREE.DirectionalLight('#E76B42', 0.45);
    rim.position.set(-22, 14, -20);
    scene.add(rim);

    const contentGroup = new THREE.Group();
    scene.add(contentGroup);
    contentGroupRef.current = contentGroup;

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(el);

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      ro.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const group = contentGroupRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const sun = sunRef.current;
    if (!group || !scene || !cam || !ctrl) return;

    while (group.children.length > 0) {
      const c = group.children[0];
      group.remove(c);
      if (c instanceof THREE.InstancedMesh) c.dispose();
    }

    const build = generateBlueprint(meta);
    const envId = envOverrideId || pickAutoEnvironment(meta.biome, meta.category, meta.style);
    const preset = getEnvironmentPreset(envId);

    if (preset) {
      // Keep deep slate readability inside the warm Atelier hero mat
      const bg = new THREE.Color(preset.skyColor).lerp(new THREE.Color('#151922'), 0.45);
      scene.background = bg;
      scene.fog = new THREE.Fog(bg, 44, 102);
      if (sun) sun.color.set(preset.sunColor);
    } else {
      scene.background = new THREE.Color('#151922');
      scene.fog = new THREE.Fog('#151922', 44, 102);
    }

    // Batch both house blocks and surrounding world voxels by blockId into InstancedMesh!
    const offsetX = -(build.width - 1) / 2;
    const offsetZ = -(build.depth - 1) / 2;
    const byBlock = new Map<string, { x: number; y: number; z: number; half?: string }[]>();

    const push = (blockId: string, x: number, y: number, z: number, half?: string) => {
      let arr = byBlock.get(blockId);
      if (!arr) {
        arr = [];
        byBlock.set(blockId, arr);
      }
      arr.push({ x, y, z, half });
    };

    for (const blk of build.blocks) {
      push(blk.blockId, blk.x + offsetX, blk.y, blk.z + offsetZ, blk.half);
    }

    if (preset) {
      const envVoxels = generateEnvironmentVoxels(preset, build.width, build.depth, meta.seed);
      for (const v of envVoxels) {
        push(v.blockId, v.x, v.y, v.z);
      }
    }

    const dummy = new THREE.Object3D();
    for (const [blockId, list] of byBlock.entries()) {
      const def = getBlockDef(blockId);
      const mat = getHeroMat(blockId);
      const geo =
        def.shape === 'slab'
          ? slabGeo
          : def.shape === 'water' || def.shape === 'lava'
          ? waterGeo
          : def.shape === 'lantern' || def.shape === 'torch' || def.shape === 'campfire'
          ? lanternGeo
          : def.shape === 'fence' || def.shape === 'chain'
          ? fenceGeo
          : def.shape === 'flower' || def.shape === 'grass_tuft' || def.shape === 'crop'
          ? flowerGeo
          : def.shape === 'carpet' || def.shape === 'lilypad'
          ? carpetGeo
          : fullGeo;

      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      mesh.castShadow = !def.transparent && def.shape === 'full';
      mesh.receiveShadow = true;

      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        let yOff = 0;
        if (def.shape === 'slab') yOff = it.half === 'top' ? 0.25 : -0.25;
        else if (def.shape === 'water' || def.shape === 'lava') yOff = -0.075;
        else if (def.shape === 'carpet' || def.shape === 'lilypad') yOff = -0.45;
        else if (def.shape === 'flower' || def.shape === 'grass_tuft' || def.shape === 'crop') yOff = -0.22;
        else if (def.shape === 'lantern' || def.shape === 'torch') yOff = -0.2;

        dummy.position.set(it.x, it.y + yOff, it.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      group.add(mesh);
    }

    // Frame camera cinematically around the build + surrounding terrain
    const span = Math.max(build.width, build.depth, build.height * 1.15);
    const dist = Math.max(20, span * 1.52);
    cam.position.set(dist * 0.84, dist * 0.62, dist * 0.94);
    ctrl.target.set(0, Math.max(2.5, build.height * 0.3), 0);
    ctrl.update();
  }, [meta, envOverrideId]);

  return (
    <div
      ref={hostRef}
      className="h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label={`Interactive live 3D showcase of ${meta.name}`}
    />
  );
};
