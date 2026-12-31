import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  BuildPhase,
  GeneratedBuild,
  VoxelBlock,
  generateEnvironmentVoxels,
  getBlockDef,
  getEnvironmentPreset,
  resolveBlockWithPalette,
} from '../engine';
import { getBlockTexture } from '../engine/textures';

export type CameraPreset = 'iso' | 'front' | 'side' | 'top';

interface Viewport3DProps {
  build: GeneratedBuild;
  paletteId: string;
  currentPhase: BuildPhase;
  stepOnly: boolean;
  layerEnabled: boolean;
  maxLayer: number;
  isolateLayer: boolean;
  xray: boolean;
  ghostPreview: boolean;
  autoRotate: boolean;
  showGrid: boolean;
  environmentId: string; // 'none' or one of the 32 EnvironmentPreset IDs
  cameraPreset?: { mode: CameraPreset; seq: number };
  resetSignal: number;
  selectedBlock: VoxelBlock | null;
  onSelectBlock: (blk: VoxelBlock | null) => void;
  onHoverBlock: (blk: VoxelBlock | null) => void;
}

const fullGeo = new THREE.BoxGeometry(1, 1, 1);
const slabGeo = new THREE.BoxGeometry(1, 0.5, 1);
const carpetGeo = new THREE.BoxGeometry(1, 0.08, 1);
const waterGeo = new THREE.BoxGeometry(1, 0.85, 1);
const paneGeo = new THREE.BoxGeometry(1, 1, 0.14);
const doorGeo = new THREE.BoxGeometry(0.92, 1.92, 0.18);
const lanternGeo = new THREE.BoxGeometry(0.42, 0.52, 0.42);
const torchGeo = new THREE.BoxGeometry(0.16, 0.62, 0.16);
const chainGeo = new THREE.BoxGeometry(0.14, 1, 0.14);
const cropGeo = new THREE.BoxGeometry(0.76, 0.68, 0.76);
const flowerGeo = new THREE.BoxGeometry(0.32, 0.55, 0.32);
const bedGeo = new THREE.BoxGeometry(0.94, 0.52, 1.75);
const pillowGeo = new THREE.BoxGeometry(0.78, 0.18, 0.42);
const chestGeo = new THREE.BoxGeometry(0.86, 0.86, 0.86);
const enchantingGeo = new THREE.BoxGeometry(0.98, 0.75, 0.98);
const tableTopGeo = new THREE.BoxGeometry(0.96, 0.14, 0.96);
const tableLegGeo = new THREE.BoxGeometry(0.18, 0.84, 0.18);
const paintingGeo = new THREE.BoxGeometry(0.94, 0.94, 0.08);
const stairBaseGeo = new THREE.BoxGeometry(1, 0.5, 1);
const stairStepGeo = new THREE.BoxGeometry(1, 0.5, 0.5);
const fencePostGeo = new THREE.BoxGeometry(0.25, 1, 0.25);
const fenceRailXGeo = new THREE.BoxGeometry(0.52, 0.14, 0.12);
const fenceRailZGeo = new THREE.BoxGeometry(0.12, 0.14, 0.52);
const campfireLogGeo = new THREE.BoxGeometry(0.92, 0.22, 0.22);
const campfireEmberGeo = new THREE.BoxGeometry(0.46, 0.34, 0.46);
const edgeBoxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.03, 1.03, 1.03));

const highlightMat = new THREE.LineBasicMaterial({ color: 0xe76b42, transparent: true, opacity: 0.95 });
const selectMat = new THREE.LineBasicMaterial({ color: 0xf8f3e7, transparent: true, opacity: 1 });
const ghostEdgeMat = new THREE.LineBasicMaterial({ color: 0x7fa6c9, transparent: true, opacity: 0.36 });
const ghostFillMat = new THREE.MeshStandardMaterial({
  color: 0x93c5fd,
  transparent: true,
  opacity: 0.09,
  depthWrite: false,
});
const xrayMatCache = new Map<string, THREE.MeshStandardMaterial>();
const matCache = new Map<string, THREE.Material | THREE.Material[]>();

function getMaterial(resolvedId: string, xrayed: boolean): THREE.Material | THREE.Material[] {
  const def = getBlockDef(resolvedId);
  if (xrayed) {
    let xm = xrayMatCache.get(resolvedId);
    if (!xm) {
      xm = new THREE.MeshStandardMaterial({
        color: def.color,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        roughness: 0.8,
      });
      xrayMatCache.set(resolvedId, xm);
    }
    return xm;
  }

  const cached = matCache.get(resolvedId);
  if (cached) return cached;

  const sideTex = getBlockTexture(def, 'side');
  const topTex = getBlockTexture(def, 'top');
  const isTransparent = Boolean(def.transparent);
  const opacity = def.opacity ?? 1;
  const emissive = def.emissive ? new THREE.Color(def.emissive) : undefined;
  const emissiveIntensity = def.emissiveIntensity ?? 0;

  if (def.topColor || def.sideColor || def.textureKind === 'grass' || def.textureKind === 'log' || def.textureKind === 'bookshelf' || def.textureKind === 'crafting' || def.textureKind === 'furnace') {
    const sideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: def.shape === 'glass_block' ? 0.15 : 0.82,
      metalness: def.id.includes('iron') || def.id.includes('gold') ? 0.35 : 0.04,
      transparent: isTransparent,
      opacity,
      emissive,
      emissiveIntensity,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.8,
      transparent: isTransparent,
      opacity,
      emissive,
      emissiveIntensity,
    });
    const arr = [sideMat, sideMat, topMat, topMat, sideMat, sideMat];
    matCache.set(resolvedId, arr);
    return arr;
  }

  const mat = new THREE.MeshStandardMaterial({
    map: sideTex,
    roughness: def.shape === 'water' || def.shape === 'glass_block' || def.shape === 'pane' ? 0.18 : 0.84,
    metalness: def.id.includes('iron') || def.id.includes('gold') ? 0.38 : 0.04,
    transparent: isTransparent,
    opacity,
    emissive,
    emissiveIntensity,
    depthWrite: !isTransparent || opacity > 0.8,
  });
  matCache.set(resolvedId, mat);
  return mat;
}

function facingToYaw(facing?: string): number {
  switch (facing) {
    case 'north': return Math.PI;
    case 'east': return Math.PI / 2;
    case 'west': return -Math.PI / 2;
    default: return 0; // south (+Z)
  }
}

function makeCardinalSprite(label: string, sub: string, accent: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(16, 24, 34, 0.92)';
  ctx.strokeStyle = 'rgba(248, 243, 231, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(8, 8, 112, 48, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 22px "Manrope", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 44, 33);

  ctx.fillStyle = '#9FB4CC';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(sub, 86, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.4, 1.2, 1);
  return sprite;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({
  build,
  paletteId,
  currentPhase,
  stepOnly,
  layerEnabled,
  maxLayer,
  isolateLayer,
  xray,
  ghostPreview,
  autoRotate,
  showGrid,
  environmentId,
  cameraPreset,
  resetSignal,
  selectedBlock,
  onSelectBlock,
  onHoverBlock,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const envGroupRef = useRef<THREE.Group | null>(null);
  const gridGroupRef = useRef<THREE.Group | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hoverBoxRef = useRef<THREE.LineSegments | null>(null);
  const selectBoxRef = useRef<THREE.LineSegments | null>(null);
  const pickablesRef = useRef<THREE.Object3D[]>([]);
  const onSelectRef = useRef(onSelectBlock);
  const onHoverRef = useRef(onHoverBlock);
  onSelectRef.current = onSelectBlock;
  onHoverRef.current = onHoverBlock;

  // Initialize Three.js renderer once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#111923');
    scene.fog = new THREE.Fog('#111923', 52, 118);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / Math.max(1, el.clientHeight), 0.2, 200);
    camera.position.set(18, 15, 20);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4;
    controls.maxDistance = 88;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.autoRotateSpeed = 1.25;
    controlsRef.current = controls;

    // Crisp CAD Blueprint studio lighting rig
    const hemi = new THREE.HemisphereLight('#E6F0FA', '#1C2836', 0.96);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF7E8', 1.95);
    sun.position.set(22, 34, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 110;
    const d = 36;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0008;
    scene.add(sun);
    sunLightRef.current = sun;

    const rim = new THREE.DirectionalLight('#F2B355', 0.45);
    rim.position.set(-20, 14, -18);
    scene.add(rim);

    // Architectural Dark CAD Blueprint build-plate grid + N/S/E/W markers
    const gridGroup = new THREE.Group();
    const grid = new THREE.GridHelper(48, 48, '#27415C', '#1D3045');
    grid.position.y = -0.51;
    gridGroup.add(grid);

    const nSprite = makeCardinalSprite('N', '-Z', '#E76B42');
    nSprite.position.set(0, 1.4, -26);
    const sSprite = makeCardinalSprite('S', '+Z', '#F8F3E7');
    sSprite.position.set(0, 1.4, 26);
    const eSprite = makeCardinalSprite('E', '+X', '#C5D6E8');
    eSprite.position.set(26, 1.4, 0);
    const wSprite = makeCardinalSprite('W', '-X', '#C5D6E8');
    wSprite.position.set(-26, 1.4, 0);
    gridGroup.add(nSprite, sSprite, eSprite, wSprite);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.ShadowMaterial({ opacity: 0.28 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.52;
    shadowPlane.receiveShadow = true;
    gridGroup.add(shadowPlane);
    scene.add(gridGroup);
    gridGroupRef.current = gridGroup;

    // Container for surrounding 3D Minecraft environment (InstancedMesh batched)
    const envGroup = new THREE.Group();
    scene.add(envGroup);
    envGroupRef.current = envGroup;

    // Container for voxel build
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    // Hover & selection highlight cages
    const hoverBox = new THREE.LineSegments(edgeBoxGeo, highlightMat);
    hoverBox.visible = false;
    scene.add(hoverBox);
    hoverBoxRef.current = hoverBox;

    const selectBox = new THREE.LineSegments(edgeBoxGeo, selectMat);
    selectBox.visible = false;
    scene.add(selectBox);
    selectBoxRef.current = selectBox;

    // Raycasting pointer handlers
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const updateRay = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickablesRef.current, false);
      if (hits.length > 0) {
        const blk = hits[0].object.userData.voxel as VoxelBlock | undefined;
        return { blk: blk || null, obj: hits[0].object };
      }
      return { blk: null, obj: null };
    };

    const onMove = (e: PointerEvent) => {
      const { blk } = updateRay(e);
      if (blk && modelGroupRef.current) {
        hoverBox.visible = true;
        hoverBox.position.set(
          blk.x + modelGroupRef.current.position.x,
          blk.y,
          blk.z + modelGroupRef.current.position.z,
        );
        renderer.domElement.style.cursor = 'pointer';
        onHoverRef.current(blk);
      } else {
        hoverBox.visible = false;
        renderer.domElement.style.cursor = 'grab';
        onHoverRef.current(null);
      }
    };

    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const { blk } = updateRay(e);
      onSelectRef.current(blk);
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    // Resize observer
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
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.setAnimationLoop(null);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  // Auto-rotate and grid toggles
  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (gridGroupRef.current) gridGroupRef.current.visible = showGrid;
  }, [showGrid]);

  // Build & batch the selected surrounding 3D world environment using InstancedMesh (60 FPS)
  useEffect(() => {
    const envGroup = envGroupRef.current;
    const scene = sceneRef.current;
    const sun = sunLightRef.current;
    if (!envGroup || !scene) return;

    while (envGroup.children.length > 0) {
      const child = envGroup.children[0];
      envGroup.remove(child);
      if (child instanceof THREE.InstancedMesh) {
        child.dispose();
      }
    }

    const preset = environmentId !== 'none' ? getEnvironmentPreset(environmentId) : undefined;
    if (!preset) {
      scene.background = new THREE.Color('#111923');
      scene.fog = new THREE.Fog('#111923', 52, 118);
      if (sun) sun.color.set('#FFF7E8');
      return;
    }

    const cadEnvBg = new THREE.Color(preset.skyColor).lerp(new THREE.Color('#111923'), 0.48);
    scene.background = cadEnvBg;
    scene.fog = new THREE.Fog(cadEnvBg, 46, 112);
    if (sun) sun.color.set(preset.sunColor);

    const voxels = generateEnvironmentVoxels(preset, build.width, build.depth, build.meta.seed);
    const byBlock = new Map<string, { x: number; y: number; z: number }[]>();
    for (const v of voxels) {
      let arr = byBlock.get(v.blockId);
      if (!arr) {
        arr = [];
        byBlock.set(v.blockId, arr);
      }
      arr.push(v);
    }

    const dummy = new THREE.Object3D();
    for (const [blockId, list] of byBlock.entries()) {
      const def = getBlockDef(blockId);
      const mat = getMaterial(blockId, false);
      const geo =
        def.shape === 'water' || def.shape === 'lava'
          ? waterGeo
          : def.shape === 'flower' || def.shape === 'grass_tuft'
          ? flowerGeo
          : def.shape === 'crop'
          ? cropGeo
          : def.shape === 'lilypad'
          ? carpetGeo
          : def.shape === 'lantern'
          ? lanternGeo
          : def.shape === 'fence'
          ? fencePostGeo
          : fullGeo;

      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      mesh.receiveShadow = true;
      mesh.castShadow = !def.transparent && def.shape === 'full';
      const yOff =
        def.shape === 'water' || def.shape === 'lava'
          ? -0.075
          : def.shape === 'flower' || def.shape === 'grass_tuft'
          ? -0.22
          : def.shape === 'crop'
          ? -0.16
          : def.shape === 'lilypad'
          ? -0.46
          : def.shape === 'lantern'
          ? -0.22
          : 0;

      for (let i = 0; i < list.length; i++) {
        dummy.position.set(list[i].x, list[i].y + yOff, list[i].z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      envGroup.add(mesh);
    }
  }, [environmentId, build.meta.id, build.width, build.depth, build.meta.seed]);

  // Reframe camera when switching builds, pressing Reset, or selecting a Camera Preset
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const span = Math.max(build.width, build.depth, build.height * 1.15);
    const dist = Math.max(12, span * 1.55);
    const targetY = Math.max(1.5, build.height * 0.34);
    const mode = cameraPreset?.mode || 'iso';

    if (mode === 'front') {
      cam.position.set(0, targetY + dist * 0.18, dist * 1.28);
    } else if (mode === 'side') {
      cam.position.set(dist * 1.28, targetY + dist * 0.18, 0);
    } else if (mode === 'top') {
      cam.position.set(0, dist * 1.45, 0.01);
    } else {
      cam.position.set(dist * 0.85, dist * 0.68, dist * 0.92);
    }
    ctrl.target.set(0, targetY, 0);
    ctrl.update();
  }, [build.meta.id, build.width, build.height, build.depth, resetSignal, cameraPreset]);

  // Selected block cage
  useEffect(() => {
    const box = selectBoxRef.current;
    const group = modelGroupRef.current;
    if (!box || !group) return;
    if (!selectedBlock) {
      box.visible = false;
      return;
    }
    box.visible = true;
    box.position.set(
      selectedBlock.x + group.position.x,
      selectedBlock.y,
      selectedBlock.z + group.position.z,
    );
  }, [selectedBlock, build.meta.id]);

  // Rebuild voxel scene meshes whenever build, palette, phase, layer, xray, or ghost state changes
  useEffect(() => {
    const group = modelGroupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
    pickablesRef.current = [];

    // Center model horizontally on build plate
    const offsetX = -(build.width - 1) / 2;
    const offsetZ = -(build.depth - 1) / 2;
    group.position.set(offsetX, 0, offsetZ);

    let activeStepLights = 0;

    // Fast neighbor lookup for auto-connecting fences
    const occSet = new Set<string>();
    for (const b of build.blocks) {
      if (layerEnabled && ((isolateLayer && b.y !== maxLayer) || (!isolateLayer && b.y > maxLayer))) continue;
      if (stepOnly && b.phase !== currentPhase) continue;
      if (b.phase > currentPhase && !ghostPreview) continue;
      occSet.add(`${b.x},${b.y},${b.z}`);
    }
    const hasSolidAt = (x: number, y: number, z: number) => occSet.has(`${x},${y},${z}`);

    for (const blk of build.blocks) {
      // Y-layer slicing check
      if (layerEnabled) {
        if (isolateLayer && blk.y !== maxLayer) continue;
        if (!isolateLayer && blk.y > maxLayer) continue;
      }

      const isFuture = blk.phase > currentPhase;
      const isCurrent = blk.phase === currentPhase;
      const isPast = blk.phase < currentPhase;

      if (stepOnly && !isCurrent) continue;
      if (isFuture && !ghostPreview) continue;

      const resolvedId = resolveBlockWithPalette(blk, paletteId);
      const def = getBlockDef(resolvedId);
      const isXrayed = xray && Boolean(blk.exteriorWall) && !isCurrent;

      // Render ultra-light ghost block for future phases when Ghost Preview is active
      if (isFuture && ghostPreview) {
        const gMesh = new THREE.Mesh(fullGeo, ghostFillMat);
        gMesh.position.set(blk.x, blk.y, blk.z);
        gMesh.userData.voxel = blk;
        group.add(gMesh);
        if (isCurrent || blk.y === maxLayer) {
          const gEdge = new THREE.LineSegments(edgeBoxGeo, ghostEdgeMat);
          gEdge.position.set(blk.x, blk.y, blk.z);
          group.add(gEdge);
        }
        continue;
      }

      const mat = getMaterial(resolvedId, isXrayed);
      let node: THREE.Object3D;

      switch (def.shape) {
        case 'slab': {
          const m = new THREE.Mesh(slabGeo, mat);
          m.position.set(blk.x, blk.y + (blk.half === 'top' ? 0.25 : -0.25), blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'stair': {
          const sg = new THREE.Group();
          const base = new THREE.Mesh(stairBaseGeo, mat);
          base.position.y = blk.half === 'top' ? 0.25 : -0.25;
          base.userData.voxel = blk;
          const step = new THREE.Mesh(stairStepGeo, mat);
          step.position.set(0, blk.half === 'top' ? -0.25 : 0.25, 0.25);
          step.userData.voxel = blk;
          sg.add(base, step);
          sg.position.set(blk.x, blk.y, blk.z);
          sg.rotation.y = facingToYaw(blk.facing);
          sg.userData.voxel = blk;
          pickablesRef.current.push(base, step);
          node = sg;
          break;
        }
        case 'log': {
          const m = new THREE.Mesh(fullGeo, mat);
          m.position.set(blk.x, blk.y, blk.z);
          if (blk.axis === 'x') m.rotation.z = Math.PI / 2;
          else if (blk.axis === 'z') m.rotation.x = Math.PI / 2;
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'carpet':
        case 'redstone':
        case 'repeater':
        case 'lilypad': {
          const m = new THREE.Mesh(carpetGeo, mat);
          m.position.set(blk.x, blk.y - 0.46, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'water':
        case 'lava': {
          const m = new THREE.Mesh(waterGeo, mat);
          m.position.set(blk.x, blk.y - 0.075, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'fence': {
          const fg = new THREE.Group();
          const post = new THREE.Mesh(fencePostGeo, mat);
          post.userData.voxel = blk;
          fg.add(post);
          const connE = hasSolidAt(blk.x + 1, blk.y, blk.z);
          const connW = hasSolidAt(blk.x - 1, blk.y, blk.z);
          const connS = hasSolidAt(blk.x, blk.y, blk.z + 1);
          const connN = hasSolidAt(blk.x, blk.y, blk.z - 1);
          for (const ry of [0.22, -0.14]) {
            if (connE) { const r = new THREE.Mesh(fenceRailXGeo, mat); r.position.set(0.26, ry, 0); fg.add(r); }
            if (connW) { const r = new THREE.Mesh(fenceRailXGeo, mat); r.position.set(-0.26, ry, 0); fg.add(r); }
            if (connS) { const r = new THREE.Mesh(fenceRailZGeo, mat); r.position.set(0, ry, 0.26); fg.add(r); }
            if (connN) { const r = new THREE.Mesh(fenceRailZGeo, mat); r.position.set(0, ry, -0.26); fg.add(r); }
          }
          fg.position.set(blk.x, blk.y, blk.z);
          pickablesRef.current.push(post);
          node = fg;
          break;
        }
        case 'pane': {
          const m = new THREE.Mesh(paneGeo, mat);
          m.position.set(blk.x, blk.y, blk.z);
          m.rotation.y = facingToYaw(blk.facing);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'door': {
          const m = new THREE.Mesh(doorGeo, mat);
          m.position.set(blk.x, blk.y + 0.46, blk.z);
          m.rotation.y = facingToYaw(blk.facing);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'lantern': {
          const m = new THREE.Mesh(lanternGeo, mat);
          m.position.set(blk.x, blk.y + (blk.half === 'top' ? 0.15 : -0.22), blk.z);
          m.userData.voxel = blk;
          if (activeStepLights < 5 && !isXrayed) {
            const pt = new THREE.PointLight(def.emissive || '#F59E0B', 3.2, 6.5);
            pt.position.set(blk.x, blk.y, blk.z);
            group.add(pt);
            activeStepLights++;
          }
          node = m;
          break;
        }
        case 'torch': {
          const m = new THREE.Mesh(torchGeo, mat);
          m.position.set(blk.x, blk.y - 0.18, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'campfire': {
          const cg = new THREE.Group();
          const woodMat = getMaterial('dark_oak_planks', isXrayed);
          const l1 = new THREE.Mesh(campfireLogGeo, woodMat);
          l1.position.set(0, -0.36, 0.18);
          l1.userData.voxel = blk;
          const l2 = new THREE.Mesh(campfireLogGeo, woodMat);
          l2.position.set(0, -0.36, -0.18);
          l2.userData.voxel = blk;
          const l3 = new THREE.Mesh(campfireLogGeo, woodMat);
          l3.rotation.y = Math.PI / 2;
          l3.position.set(0.18, -0.2, 0);
          const l4 = new THREE.Mesh(campfireLogGeo, woodMat);
          l4.rotation.y = Math.PI / 2;
          l4.position.set(-0.18, -0.2, 0);
          const ember = new THREE.Mesh(campfireEmberGeo, mat);
          ember.position.set(0, -0.12, 0);
          ember.userData.voxel = blk;
          cg.add(l1, l2, l3, l4, ember);
          cg.position.set(blk.x, blk.y, blk.z);
          pickablesRef.current.push(ember, l1);
          node = cg;
          break;
        }
        case 'chain': {
          const m = new THREE.Mesh(chainGeo, mat);
          m.position.set(blk.x, blk.y, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'crop': {
          const m = new THREE.Mesh(cropGeo, mat);
          m.position.set(blk.x, blk.y - 0.16, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'flower':
        case 'grass_tuft': {
          const m = new THREE.Mesh(flowerGeo, mat);
          m.position.set(blk.x, blk.y - 0.22, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'bed': {
          const bg = new THREE.Group();
          const base = new THREE.Mesh(bedGeo, mat);
          base.position.set(0, -0.24, -0.35);
          base.userData.voxel = blk;
          const pillow = new THREE.Mesh(pillowGeo, getMaterial('white_concrete', false));
          pillow.position.set(0, 0.05, -0.92);
          bg.add(base, pillow);
          bg.position.set(blk.x, blk.y, blk.z);
          bg.rotation.y = facingToYaw(blk.facing);
          pickablesRef.current.push(base);
          node = bg;
          break;
        }
        case 'chest': {
          const m = new THREE.Mesh(chestGeo, mat);
          m.position.set(blk.x, blk.y - 0.07, blk.z);
          m.rotation.y = facingToYaw(blk.facing);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'enchanting': {
          const m = new THREE.Mesh(enchantingGeo, mat);
          m.position.set(blk.x, blk.y - 0.125, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'table': {
          const tg = new THREE.Group();
          const top = new THREE.Mesh(tableTopGeo, mat);
          top.position.y = 0.42;
          top.userData.voxel = blk;
          const leg = new THREE.Mesh(tableLegGeo, mat);
          leg.position.y = -0.06;
          tg.add(top, leg);
          tg.position.set(blk.x, blk.y, blk.z);
          pickablesRef.current.push(top);
          node = tg;
          break;
        }
        case 'chair': {
          const m = new THREE.Mesh(slabGeo, mat);
          m.position.set(blk.x, blk.y - 0.25, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        case 'painting':
        case 'banner': {
          const m = new THREE.Mesh(paintingGeo, mat);
          m.position.set(blk.x, blk.y, blk.z - 0.42);
          m.rotation.y = facingToYaw(blk.facing);
          m.userData.voxel = blk;
          node = m;
          break;
        }
        default: {
          const m = new THREE.Mesh(fullGeo, mat);
          m.position.set(blk.x, blk.y, blk.z);
          m.userData.voxel = blk;
          node = m;
          break;
        }
      }

      if (node instanceof THREE.Mesh) {
        node.castShadow = !def.transparent && !isXrayed;
        node.receiveShadow = !isXrayed;
        pickablesRef.current.push(node);
      }
      group.add(node);

      // Glowing emerald outline on current step's blocks when stepping forward (phases 1..5 or ghostPreview)
      if (isCurrent && (ghostPreview || currentPhase < 6 || stepOnly) && !isPast && !isXrayed && def.shape !== 'carpet') {
        const edge = new THREE.LineSegments(edgeBoxGeo, highlightMat);
        edge.position.set(blk.x, blk.y, blk.z);
        group.add(edge);
      }
    }
  }, [build, paletteId, currentPhase, stepOnly, layerEnabled, maxLayer, isolateLayer, xray, ghostPreview]);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden" />
  );
};
