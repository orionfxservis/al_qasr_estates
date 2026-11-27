import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Eye, RotateCw, Sun, Sunset, Moon } from 'lucide-react';
import type { Language, Property, TourPreset } from '../types';
import { translations } from '../i18n';

type RoomKey = 'majlis' | 'terrace' | 'dining' | 'master';
type LightingMood = 'morning' | 'golden' | 'twilight';

interface RoomView {
  key: RoomKey;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  markerPos: [number, number, number];
}

const ROOM_VIEWS: RoomView[] = [
  {
    key: 'majlis',
    cameraPos: [0.5, 2.35, 5.4],
    targetPos: [0, 1.45, -1.2],
    markerPos: [0, 0.04, 1.2],
  },
  {
    key: 'terrace',
    cameraPos: [0.8, 2.2, -5.8],
    targetPos: [0, 1.4, -12.5],
    markerPos: [0, 0.04, -7.2],
  },
  {
    key: 'dining',
    cameraPos: [-6.8, 2.3, 3.2],
    targetPos: [-4.2, 1.35, -1.6],
    markerPos: [-5.2, 0.04, 0.2],
  },
  {
    key: 'master',
    cameraPos: [6.8, 2.25, 3.4],
    targetPos: [5.4, 1.25, -1.8],
    markerPos: [5.6, 0.04, 0.5],
  },
];

interface PresetPalette {
  floorBase: string;
  floorVein: string;
  wallColor: number;
  woodColor: number;
  fabricColor: number;
  goldColor: number;
  waterColor: number;
  skylineTint: number;
}

const PRESET_PALETTES: Record<TourPreset, PresetPalette> = {
  palm_villa: {
    floorBase: '#EAE2D3',
    floorVein: '#C4B399',
    wallColor: 0xf4efe6,
    woodColor: 0x5c3e26,
    fabricColor: 0xd8cfc2,
    goldColor: 0xc9a45c,
    waterColor: 0x1a7f8e,
    skylineTint: 0x263244,
  },
  downtown_sky: {
    floorBase: '#F2EFEA',
    floorVein: '#B89B62',
    wallColor: 0xede8df,
    woodColor: 0x3f2a1d,
    fabricColor: 0xbfb5a6,
    goldColor: 0xd2ae66,
    waterColor: 0x185c75,
    skylineTint: 0x1d2536,
  },
  saadiyat_majlis: {
    floorBase: '#EFE9DE',
    floorVein: '#C7B69B',
    wallColor: 0xf7f3eb,
    woodColor: 0x6b4b32,
    fabricColor: 0xe0d6c6,
    goldColor: 0xb99149,
    waterColor: 0x168a91,
    skylineTint: 0x2e3b48,
  },
  marina_penthouse: {
    floorBase: '#E5DFD5',
    floorVein: '#9A8B75',
    wallColor: 0xebe5dc,
    woodColor: 0x2e2119,
    fabricColor: 0xc5bdb2,
    goldColor: 0xd4af64,
    waterColor: 0x144f6e,
    skylineTint: 0x182235,
  },
  emirates_estate: {
    floorBase: '#EDE5D7',
    floorVein: '#BFA988',
    wallColor: 0xf5f0e7,
    woodColor: 0x4f3522,
    fabricColor: 0xd4cab9,
    goldColor: 0xc89f52,
    waterColor: 0x1f7b7a,
    skylineTint: 0x27352c,
  },
};

function createMarbleTexture(baseHex: string, veinHex: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle honed travertine grain
  for (let i = 0; i < 160; i++) {
    ctx.strokeStyle = i % 3 === 0 ? veinHex : 'rgba(255,255,255,0.22)';
    ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y = (i * 19) % 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(160, y + ((i % 7) - 3) * 14, 340, y - ((i % 5) - 2) * 16, 512, y + 6);
    ctx.stroke();
  }

  // Tile seam grid
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#9C907E';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createMashrabiyaTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2B2114';
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#D4AF64';
  ctx.lineWidth = 3;
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 256; x += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;
      // 8-point Arabesque geometric star lattice
      ctx.beginPath();
      ctx.rect(cx - 18, cy - 18, 36, 36);
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createSilkRugTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#CFC5B4';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven border frame in champagne gold & warm charcoal
  ctx.strokeStyle = '#A8894B';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = '#8C7A63';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 428, 428);

  // Fine horizontal weave fibers
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#5B4D3B';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Reusable math helpers outside render loop (zero GC)
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _pointer = new THREE.Vector2();

interface VirtualTour3DProps {
  property: Property;
  lang: Language;
}

export const VirtualTour3D: React.FC<VirtualTour3DProps> = ({ property, lang }) => {
  const t = translations[lang].detail;
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [activeRoom, setActiveRoom] = useState<RoomKey>('majlis');
  const [lightingMood, setLightingMood] = useState<LightingMood>('golden');
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [hudExpanded, setHudExpanded] = useState(true);

  const roomActionRef = useRef<((room: RoomKey) => void) | null>(null);
  const lightingActionRef = useRef<((mood: LightingMood) => void) | null>(null);
  const orbitToggleRef = useRef<((enabled: boolean) => void) | null>(null);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const palette = PRESET_PALETTES[property.tourPreset] || PRESET_PALETTES.palm_villa;

    // Software WebGL guard (exact pattern from Three.js skill)
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6c8a2);
    scene.fog = new THREE.FogExp2(0xe6c8a2, 0.016);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 160);
    camera.position.set(0.5, 2.35, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared procedural textures
    const marbleTex = createMarbleTexture(palette.floorBase, palette.floorVein, maxAniso);
    const mashrabiyaTex = createMashrabiyaTexture(maxAniso);
    const rugTex = createSilkRugTexture(maxAniso);

    // PBR Materials with distinct roughness/metalness contrast
    const floorMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.24,
      metalness: 0.05,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      color: palette.wallColor,
      roughness: 0.82,
      metalness: 0.02,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: palette.goldColor,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.3,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      color: palette.woodColor,
      roughness: 0.48,
      metalness: 0.06,
    });
    const fabricMat = new THREE.MeshStandardMaterial({
      color: palette.fabricColor,
      roughness: 0.9,
      metalness: 0.0,
    });
    const darkMarbleMat = new THREE.MeshStandardMaterial({
      color: 0x262320,
      roughness: 0.18,
      metalness: 0.1,
    });
    const mashrabiyaMat = new THREE.MeshStandardMaterial({
      map: mashrabiyaTex,
      roughness: 0.35,
      metalness: 0.72,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff2f5,
      roughness: 0.08,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 1,
      depthWrite: false,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: palette.waterColor,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 0.9,
    });
    const warmGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d4,
      emissive: 0xffcf77,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      marbleTex,
      mashrabiyaTex,
      rugTex,
      floorMat,
      wallMat,
      brassMat,
      walnutMat,
      fabricMat,
      darkMarbleMat,
      mashrabiyaMat,
      glassMat,
      waterMat,
      warmGlowMat,
    ];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };

    // -------------------------------------------------------------------------
    // Architectural Shell (Main Gallery + Dining Wing + Master Wing + Terrace)
    // -------------------------------------------------------------------------
    const archGroup = new THREE.Group();
    scene.add(archGroup);

    // Interior Travertine Floor (18m x 12m)
    const mainFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 0.2, 12)), floorMat);
    mainFloor.position.set(0, -0.1, 1);
    mainFloor.receiveShadow = true;
    archGroup.add(mainFloor);

    // Coffered Ceiling with gold perimeter reveal
    const ceiling = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18.2, 0.25, 12.2)), wallMat);
    ceiling.position.set(0, 4.35, 1);
    archGroup.add(ceiling);

    const ceilingGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.6, 0.06, 8.6)), brassMat);
    ceilingGoldTrim.position.set(0, 4.2, 1);
    archGroup.add(ceilingGoldTrim);

    // Back & Side Structural Walls
    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 4.4, 0.3)), wallMat);
    backWall.position.set(0, 2.2, 7.0);
    backWall.receiveShadow = true;
    archGroup.add(backWall);

    const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 4.4, 12)), wallMat);
    leftWall.position.set(-9, 2.2, 1);
    archGroup.add(leftWall);

    const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 4.4, 12)), wallMat);
    rightWall.position.set(9, 2.2, 1);
    archGroup.add(rightWall);

    // Partial Room Partition Columns with Mashrabiya Gold Lattice Panels
    const partitionPositions = [-3.3, 3.3];
    partitionPositions.forEach((px) => {
      const dividerGroup = new THREE.Group();
      const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 4.2, 3.4)), walnutMat);
      frame.position.set(0, 2.1, 0);
      frame.castShadow = true;
      dividerGroup.add(frame);

      const lattice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 3.7, 2.9)), mashrabiyaMat);
      lattice.position.set(0, 2.1, 0);
      dividerGroup.add(lattice);

      const brassCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.08, 3.5)), brassMat);
      brassCap.position.set(0, 0.04, 0);
      dividerGroup.add(brassCap);

      dividerGroup.position.set(px, 0, 2.4);
      archGroup.add(dividerGroup);
    });

    // Floor-to-Ceiling Panoramic Glass Facade facing Terrace & Pool (-Z)
    const glassMullionXs = [-8.8, -5.8, -2.9, 2.9, 5.8, 8.8];
    glassMullionXs.forEach((mx) => {
      const mullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 4.25, 0.16)), brassMat);
      mullion.position.set(mx, 2.12, -4.95);
      archGroup.add(mullion);
    });
    // Left & right glass panels (center sliding opening leads out to infinity pool terrace)
    [-5.85, 5.85].forEach((gx) => {
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.9, 4.2)), glassMat);
      pane.position.set(gx, 2.1, -4.95);
      pane.renderOrder = 2;
      archGroup.add(pane);
    });

    // -------------------------------------------------------------------------
    // Room 1: Grand Emirati Majlis & Living Gallery (Center)
    // -------------------------------------------------------------------------
    const majlisGroup = new THREE.Group();
    scene.add(majlisGroup);

    // Silk Rug (elevated slightly to prevent Z-fighting)
    const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94 });
    disposables.push(rugMat);
    const rug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.03, 3.8)), rugMat);
    rug.position.set(0, 0.025, 0.6);
    rug.receiveShadow = true;
    majlisGroup.add(rug);

    // Composite L-Shape Majlis Sofa (6 parts)
    const buildSofa = (w: number, d: number, x: number, z: number, rotY = 0) => {
      const sofa = new THREE.Group();
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.16, d)), walnutMat);
      plinth.position.y = 0.08;
      plinth.castShadow = true;
      sofa.add(plinth);

      const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02)), brassMat);
      trim.position.y = 0.03;
      sofa.add(trim);

      const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.06, 0.28, d - 0.06)), fabricMat);
      seat.position.y = 0.3;
      seat.castShadow = true;
      seat.receiveShadow = true;
      sofa.add(seat);

      const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.06, 0.44, 0.24)), fabricMat);
      back.position.set(0, 0.62, d / 2 - 0.16);
      back.castShadow = true;
      sofa.add(back);

      // Gold accent pillows
      const pillowMat = new THREE.MeshStandardMaterial({ color: 0xa68245, roughness: 0.78 });
      disposables.push(pillowMat);
      [-w * 0.3, w * 0.3].forEach((px) => {
        const pillow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.34, 0.12)), pillowMat);
        pillow.position.set(px, 0.56, d / 2 - 0.34);
        pillow.rotation.x = -0.18;
        sofa.add(pillow);
      });

      sofa.position.set(x, 0, z);
      sofa.rotation.y = rotY;
      return sofa;
    };

    majlisGroup.add(buildSofa(3.4, 1.0, 0, 2.25, 0));
    majlisGroup.add(buildSofa(2.4, 0.95, -2.05, 0.45, Math.PI / 2));
    majlisGroup.add(buildSofa(2.4, 0.95, 2.05, 0.45, -Math.PI / 2));

    // Book-Matched Marble Coffee Table + Brass Frame + Oud Incense Centerpiece
    const tableGroup = new THREE.Group();
    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.14, 1.25)), darkMarbleMat);
    tableTop.position.y = 0.38;
    tableTop.castShadow = true;
    tableGroup.add(tableTop);

    const tableBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.31, 0.95)), brassMat);
    tableBase.position.y = 0.155;
    tableGroup.add(tableBase);

    const mabkharaBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 0.18, 8)), brassMat);
    mabkharaBase.position.set(0, 0.54, 0);
    tableGroup.add(mabkharaBase);

    const mabkharaTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.08, 0.12, 8)), brassMat);
    mabkharaTop.position.set(0, 0.68, 0);
    tableGroup.add(mabkharaTop);

    tableGroup.position.set(0, 0, 0.45);
    majlisGroup.add(tableGroup);

    // Sculptural Champagne Brass Chandelier
    const chandelier = new THREE.Group();
    const canopy = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 24)), brassMat);
    canopy.position.y = 4.2;
    chandelier.add(canopy);

    [
      { r: 0.95, y: 3.35 },
      { r: 0.62, y: 2.95 },
    ].forEach((tier) => {
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(tier.r, 0.028, 12, 40)), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = tier.y;
      chandelier.add(ring);

      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const bulb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 10)), warmGlowMat);
        bulb.position.set(Math.cos(ang) * tier.r, tier.y - 0.06, Math.sin(ang) * tier.r);
        chandelier.add(bulb);
      }
    });
    chandelier.position.set(0, 0, 0.5);
    majlisGroup.add(chandelier);

    // -------------------------------------------------------------------------
    // Room 2: Dining Gallery & Marble Show Kitchen (Left Wing)
    // -------------------------------------------------------------------------
    const diningGroup = new THREE.Group();
    diningGroup.position.set(-6.1, 0, 0.2);
    scene.add(diningGroup);

    const diningTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.1, 1.15)), walnutMat);
    diningTable.position.set(0, 0.78, -0.5);
    diningTable.castShadow = true;
    diningGroup.add(diningTable);

    [-0.95, 0.95].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.74, 0.78)), brassMat);
      leg.position.set(lx, 0.37, -0.5);
      diningGroup.add(leg);
    });

    // 6 Dining Chairs
    [-0.8, 0, 0.8].forEach((cx) => {
      [-1.32, 0.32].forEach((cz) => {
        const chair = new THREE.Group();
        const cSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.08, 0.46)), fabricMat);
        cSeat.position.y = 0.46;
        chair.add(cSeat);
        const cBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.42, 0.07)), fabricMat);
        cBack.position.set(0, 0.7, cz < -0.5 ? -0.2 : 0.2);
        chair.add(cBack);
        const cLegs = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 8)), brassMat);
        cLegs.position.y = 0.22;
        chair.add(cLegs);
        chair.position.set(cx, 0, cz);
        diningGroup.add(chair);
      });
    });

    // Waterfall Marble Kitchen Island along Back Wall
    const island = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.96, 1.05)), darkMarbleMat);
    island.position.set(0, 0.48, 3.2);
    island.castShadow = true;
    diningGroup.add(island);

    const kitchenCabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 3.4, 0.65)), walnutMat);
    kitchenCabinet.position.set(0, 1.7, 5.4);
    diningGroup.add(kitchenCabinet);

    const linearPendant = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.05, 0.08)), warmGlowMat);
    linearPendant.position.set(0, 2.75, -0.5);
    diningGroup.add(linearPendant);

    // -------------------------------------------------------------------------
    // Room 3: Master Suite Wing (Right Wing)
    // -------------------------------------------------------------------------
    const masterGroup = new THREE.Group();
    masterGroup.position.set(6.1, 0, 0.2);
    scene.add(masterGroup);

    const bedFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.32, 2.35)), walnutMat);
    bedFrame.position.set(0.3, 0.16, 1.6);
    bedFrame.castShadow = true;
    masterGroup.add(bedFrame);

    const mattress = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.34, 2.15)), fabricMat);
    mattress.position.set(0.3, 0.48, 1.55);
    masterGroup.add(mattress);

    const headboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 2.3, 0.18)), walnutMat);
    headboard.position.set(0.3, 1.15, 2.8);
    masterGroup.add(headboard);

    const headboardBrass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.64, 0.05, 0.22)), brassMat);
    headboardBrass.position.set(0.3, 2.32, 2.8);
    masterGroup.add(headboardBrass);

    [-1.2, 1.8].forEach((nx) => {
      const nightstand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.52, 0.48)), darkMarbleMat);
      nightstand.position.set(nx, 0.26, 2.45);
      masterGroup.add(nightstand);
      const lamp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 12)), warmGlowMat);
      lamp.position.set(nx, 0.72, 2.45);
      masterGroup.add(lamp);
    });

    // -------------------------------------------------------------------------
    // Room 4: Panoramic Infinity Terrace, Pool & Emirates Horizon (-Z Exterior)
    // -------------------------------------------------------------------------
    const terraceDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.2, 9)), floorMat);
    terraceDeck.position.set(0, -0.12, -9.4);
    terraceDeck.receiveShadow = true;
    archGroup.add(terraceDeck);

    // Infinity Pool Basin & Water
    const poolCoping = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.16, 4.4)), darkMarbleMat);
    poolCoping.position.set(0, 0.02, -10.8);
    archGroup.add(poolCoping);

    const poolWater = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.0, 0.12, 3.8)), waterMat);
    poolWater.position.set(0, 0.06, -10.8);
    archGroup.add(poolWater);

    // Glass Balustrade along Terrace Edge
    const balustrade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.6, 1.1, 0.06)), glassMat);
    balustrade.position.set(0, 0.55, -13.85);
    balustrade.renderOrder = 3;
    archGroup.add(balustrade);

    // Sun Loungers
    [-7.0, 7.0].forEach((lx) => {
      const lounger = new THREE.Group();
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.22, 2.1)), walnutMat);
      base.position.y = 0.11;
      lounger.add(base);
      const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.12, 2.0)), fabricMat);
      pad.position.y = 0.28;
      lounger.add(pad);
      lounger.position.set(lx, 0, -9.5);
      archGroup.add(lounger);
    });

    // Arabian Gulf Sea Horizon & Stylized Dubai/Abu Dhabi Skyline Silhouettes
    const seaPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(240, 140)), waterMat);
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.set(0, -2.8, -82);
    scene.add(seaPlane);

    const skylineMat = new THREE.MeshStandardMaterial({
      color: palette.skylineTint,
      roughness: 0.45,
      metalness: 0.65,
    });
    disposables.push(skylineMat);
    const towerSpecs: Array<[number, number, number, number]> = [
      [-32, 16, 4, -58],
      [-24, 24, 3.5, -62],
      [-16, 19, 4.2, -55],
      [-7, 31, 3.6, -64],
      [2, 46, 2.8, -68], // Spire landmark
      [11, 26, 3.8, -60],
      [21, 20, 4.0, -56],
      [30, 15, 4.5, -59],
    ];
    towerSpecs.forEach(([x, h, w, z]) => {
      const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, w)), skylineMat);
      tower.position.set(x, h / 2 - 2.8, z);
      scene.add(tower);
    });

    // -------------------------------------------------------------------------
    // Raycastable Golden Floor Teleport Waypoints (Dedicated Layer 1)
    // -------------------------------------------------------------------------
    const waypointMeshes: THREE.Object3D[] = [];
    const waypointMat = new THREE.MeshStandardMaterial({
      color: 0xd4af64,
      emissive: 0xb88e3e,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.85,
    });
    disposables.push(waypointMat);

    ROOM_VIEWS.forEach((rv) => {
      const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.26, 0.38, 32)), waypointMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(rv.markerPos[0], rv.markerPos[1], rv.markerPos[2]);
      ring.layers.enable(1);
      ring.userData = { roomKey: rv.key };
      scene.add(ring);
      waypointMeshes.push(ring);
    });

    // -------------------------------------------------------------------------
    // 3-Point Warm/Cool Studio Lighting Rig
    // -------------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xcbe4ff, 0x7b6548, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcf92, 2.4);
    sunLight.position.set(12, 16, -20);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -14;
    sunLight.shadow.camera.right = 14;
    sunLight.shadow.camera.top = 14;
    sunLight.shadow.camera.bottom = -14;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const interiorWarmLight = new THREE.PointLight(0xffd79e, 3.2, 18, 1.5);
    interiorWarmLight.position.set(0, 3.1, 0.5);
    scene.add(interiorWarmLight);

    const diningLight = new THREE.PointLight(0xffe0b2, 1.8, 12, 1.5);
    diningLight.position.set(-6.1, 2.8, 0.2);
    scene.add(diningLight);

    const masterLight = new THREE.PointLight(0xffe0b2, 1.8, 12, 1.5);
    masterLight.position.set(6.1, 2.8, 0.8);
    scene.add(masterLight);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.45, -1.2);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.minDistance = 1.4;
    controls.maxDistance = 14;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.7;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // -------------------------------------------------------------------------
    // On-Demand Render Loop with Software-WebGL Fence Sync + Smooth Transitions
    // -------------------------------------------------------------------------
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitioning = false;
    let autoOrbitActive = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (transitioning) {
          if (isSoftwareGl) {
            camera.position.copy(_targetCam);
            controls.target.copy(_targetLook);
            transitioning = false;
          } else {
            const lambda = 5.5;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, lambda, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, lambda, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, lambda, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);

            if (
              camera.position.distanceToSquared(_targetCam) < 0.002 &&
              controls.target.distanceToSquared(_targetLook) < 0.002
            ) {
              camera.position.copy(_targetCam);
              controls.target.copy(_targetLook);
              transitioning = false;
            } else {
              renderDirty = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        if (autoOrbitActive && !isSoftwareGl) {
          renderDirty = true;
        }

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('start', () => {
      transitioning = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    // Raycast floor waypoint clicking
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(waypointMeshes, false);
      if (hits.length > 0) {
        const key = hits[0].object.userData.roomKey as RoomKey | undefined;
        if (key) {
          setActiveRoom(key);
          roomActionRef.current?.(key);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Exposed React actions
    roomActionRef.current = (roomKey: RoomKey) => {
      const view = ROOM_VIEWS.find((v) => v.key === roomKey) || ROOM_VIEWS[0];
      _targetCam.set(...view.cameraPos);
      _targetLook.set(...view.targetPos);
      transitioning = true;
      lastTime = performance.now();
      requestRender();
    };

    lightingActionRef.current = (mood: LightingMood) => {
      if (mood === 'morning') {
        scene.background = new THREE.Color(0xdbeaf4);
        scene.fog = new THREE.FogExp2(0xdbeaf4, 0.012);
        sunLight.color.setHex(0xfff5e4);
        sunLight.intensity = 2.6;
        sunLight.position.set(-10, 22, -16);
        hemiLight.intensity = 1.1;
        interiorWarmLight.intensity = 1.6;
      } else if (mood === 'golden') {
        scene.background = new THREE.Color(0xe6c8a2);
        scene.fog = new THREE.FogExp2(0xe6c8a2, 0.016);
        sunLight.color.setHex(0xffcf92);
        sunLight.intensity = 2.4;
        sunLight.position.set(12, 16, -20);
        hemiLight.intensity = 0.9;
        interiorWarmLight.intensity = 3.2;
      } else {
        scene.background = new THREE.Color(0x131b2b);
        scene.fog = new THREE.FogExp2(0x131b2b, 0.019);
        sunLight.color.setHex(0x6d8cc9);
        sunLight.intensity = 0.85;
        sunLight.position.set(6, 12, -18);
        hemiLight.intensity = 0.45;
        interiorWarmLight.intensity = 5.0;
      }
      requestRender();
    };

    orbitToggleRef.current = (enabled: boolean) => {
      autoOrbitActive = enabled;
      controls.autoRotate = enabled && !isSoftwareGl;
      requestRender();
    };

    // Initial render
    requestRender();

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [property.tourPreset]);

  const handleRoomSelect = (room: RoomKey) => {
    setActiveRoom(room);
    roomActionRef.current?.(room);
  };

  const handleLightingSelect = (mood: LightingMood) => {
    setLightingMood(mood);
    lightingActionRef.current?.(mood);
  };

  const handleToggleOrbit = () => {
    const next = !autoOrbit;
    setAutoOrbit(next);
    orbitToggleRef.current?.(next);
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] bg-[#0F1115] rounded-xl overflow-hidden border border-[#2A2D36] select-none">
      {/* Isolated WebGL canvas mount — sibling HUD sits outside this node */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Tour Spec Header (Solid opaque surface, no backdrop-blur over WebGL) */}
      <div className="absolute top-4 start-4 z-10 pointer-events-none max-w-[80%]">
        <div className="bg-[#0F1115]/90 border border-[#C5A059]/35 rounded-lg px-3.5 py-2 text-[#F9F7F3]">
          <div className="flex items-center gap-2 text-xs text-[#C5A059] font-medium">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{t.rooms[activeRoom]}</span>
          </div>
          <p className="text-[11px] text-[#B8B4AC] mt-0.5 hidden sm:block">
            {t.tourHint}
          </p>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock (Zero Center Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-[820px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudExpanded((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0F1115]/92 border border-[#2E323D] text-[11px] font-medium text-[#D8D3C8] hover:text-[#C5A059] transition-colors cursor-pointer whitespace-nowrap"
        >
          {hudExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              {t.hideControls}
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              {t.showControls}
            </>
          )}
        </button>

        {hudExpanded && (
          <div className="w-full bg-[#0F1115]/95 border border-[#2D313C] rounded-xl p-2.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 shadow-xl">
            {/* Room Switcher */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 md:pb-0">
              {ROOM_VIEWS.map((rv) => {
                const isActive = activeRoom === rv.key;
                return (
                  <button
                    key={rv.key}
                    type="button"
                    onClick={() => handleRoomSelect(rv.key)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#C5A059] text-[#0F1115]'
                        : 'text-[#D8D3C8] hover:bg-[#1E222B] hover:text-white'
                    }`}
                  >
                    {t.rooms[rv.key]}
                  </button>
                );
              })}
            </div>

            {/* Lighting & Auto-Orbit Controls */}
            <div className="flex items-center justify-between md:justify-end gap-1.5 border-t md:border-t-0 md:border-s border-[#262A34] pt-2 md:pt-0 md:ps-2.5 shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleLightingSelect('morning')}
                  title={t.tourLighting.morning}
                  className={`p-2 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    lightingMood === 'morning'
                      ? 'bg-[#252A36] text-[#C5A059]'
                      : 'text-[#9A968E] hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleLightingSelect('golden')}
                  title={t.tourLighting.golden}
                  className={`p-2 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    lightingMood === 'golden'
                      ? 'bg-[#252A36] text-[#C5A059]'
                      : 'text-[#9A968E] hover:text-white'
                  }`}
                >
                  <Sunset className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleLightingSelect('twilight')}
                  title={t.tourLighting.twilight}
                  className={`p-2 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    lightingMood === 'twilight'
                      ? 'bg-[#252A36] text-[#C5A059]'
                      : 'text-[#9A968E] hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleOrbit}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  autoOrbit
                    ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40'
                    : 'text-[#B8B4AC] hover:text-white hover:bg-[#1E222B]'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{t.autoOrbit}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle 3D Ready Accessibility Label */}
      <span className="sr-only">
        <Eye className="w-4 h-4" /> Interactive 3D Virtual Tour
      </span>
    </div>
  );
};
