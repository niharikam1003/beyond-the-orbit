"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

export type PlanetProgress = { entered: number; orbitTime: number };

export type PlanetDestination = {
  id: string;
  name: string;
  label: string;
  description: string;
  type: "origin" | "nexus" | "innovation" | "command" | "certifications" | "discovery";
  color: string;
  position: [number, number, number];
  size: number;
  rotation: number;
  orbitSpeed: number;
  orbitInclination: number;
  orbitOffset: number;
  orbitShape: number;
  orbitRadius: number;
};

const ORBIT_CENTER_Z = -6.1;

export const destinations: PlanetDestination[] = [
  { id: "origin", name: "ORIGIN", label: "ABOUT ME", description: "The world that shaped my curiosity.", type: "origin", color: "#65a9ff", position: [0, -2.1, ORBIT_CENTER_Z], size: 1.58, rotation: 0.12, orbitSpeed: 0.035, orbitInclination: 1.45, orbitOffset: 3.15, orbitShape: 0.35, orbitRadius: 9 },
  { id: "nexus", name: "NEXUS", label: "SKILLS", description: "Tools and technologies in my orbit.", type: "nexus", color: "#bd84ff", position: [0, 3.7, ORBIT_CENTER_Z], size: 1.24, rotation: 0.16, orbitSpeed: -0.029, orbitInclination: -1.7, orbitOffset: 4.3, orbitShape: 0.72, orbitRadius: 12 },
  { id: "command", name: "COMMAND", label: "PROFESSIONAL JOURNEY", description: "Experience, responsibilities, and growth.", type: "command", color: "#f4c86a", position: [0, 5.1, ORBIT_CENTER_Z], size: 1.42, rotation: 0.085, orbitSpeed: -0.031, orbitInclination: 1.3, orbitOffset: 2.7, orbitShape: 0.68, orbitRadius: 18 },
  { id: "innovation", name: "INNOVATION", label: "PROJECTS", description: "Ideas shaped into practical work.", type: "innovation", color: "#ff875b", position: [0, -3.1, ORBIT_CENTER_Z], size: 1.34, rotation: 0.095, orbitSpeed: 0.026, orbitInclination: 1.1, orbitOffset: 5.5, orbitShape: 0.46, orbitRadius: 15 },
  { id: "certifications", name: "CERTIFICATIONS", label: "CERTIFICATIONS", description: "Credentials earned along the way.", type: "certifications", color: "#cbb9ed", position: [0, 0.7, ORBIT_CENTER_Z], size: 1.34, rotation: 0.09, orbitSpeed: 0.021, orbitInclination: 1.62, orbitOffset: 1.25, orbitShape: 0.63, orbitRadius: 21 },
  { id: "discovery", name: "DISCOVERY", label: "RESEARCH & INNOVATION", description: "Explore the academic research archive.", type: "discovery", color: "#ab76ff", position: [0, -6, ORBIT_CENTER_Z], size: 1.24, rotation: .105, orbitSpeed: .022, orbitInclination: .5, orbitOffset: .55, orbitShape: .4, orbitRadius: 14 },
];

// Use the same responsive orbit coordinates for the camera and the rendered planet.
// The left side stays clear for navigation and the lower right for the guide.
const framing = {
  origin:         [[-.23,-.16],[-.625,-.505]],
  nexus:          [[ .06, .34],[ .57, .58]],
  command:        [[-.26, .52],[ .57, .23]],
  innovation:     [[ .36,-.33],[-.035,-.71]],
  discovery:      [[ .055,-.49],[-.16,-.26]],
  certifications: [[ .56, .24],[ .47,-.47]],
} as const;

export function planetPositionAt(planet: PlanetDestination, time: number, width: number, height: number) {
  const angle = planet.orbitOffset + time * .001 * planet.orbitSpeed;
  const compact = width <= 760 || width / height < 1.18;
  const [x,y] = framing[planet.type][compact ? 1 : 0];
  const z = Math.sin(angle) * planet.orbitRadius * planet.orbitShape * .42;
  const halfHeight = (28.5 - z) * Math.tan(THREE.MathUtils.degToRad(26));
  const drift = Math.cos(angle) - Math.cos(planet.orbitOffset);
  return [
    (x + drift * (compact ? .028 : .105)) * halfHeight * width / height,
    y * halfHeight + Math.sin(angle) * planet.orbitInclination * .25,
    ORBIT_CENTER_Z + z,
  ] as [number, number, number];
}

function OrbitalTrack({ planet, reducedMotion }: { planet: PlanetDestination; reducedMotion: boolean }) {
  const curve = useMemo(() => {
    const radius = planet.orbitRadius;
    const points = Array.from({ length: 128 }, (_, index) => {
      const angle = index / 128 * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * radius, planet.position[1] + Math.sin(angle) * planet.orbitInclination * 0.28, ORBIT_CENTER_Z + Math.sin(angle) * radius * planet.orbitShape);
    });
    const path = new THREE.CatmullRomCurve3(points, true, "centripetal");
    return new THREE.TubeGeometry(path, 128, 0.009, 4, true);
  }, [planet]);
  useEffect(() => () => curve.dispose(), [curve]);
  return <mesh geometry={curve}><meshBasicMaterial color={planet.color} transparent opacity={reducedMotion ? 0.09 : 0.14} depthWrite={false} /></mesh>;
}

type PlanetMaps = { color: THREE.CanvasTexture; bump: THREE.CanvasTexture; normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture; clouds?: THREE.CanvasTexture };

function seededRandom(seedText: string) {
  let seed = Array.from(seedText).reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 17);
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeCanvas(width = 512, height = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create a procedural planet texture.");
  return { canvas, context };
}

function polygon(context: CanvasRenderingContext2D, random: () => number, cx: number, cy: number, rx: number, ry: number, color: string, points = 22) {
  context.beginPath();
  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    const wobble = 0.76 + random() * 0.45;
    const x = cx + Math.cos(angle) * rx * wobble;
    const y = cy + Math.sin(angle) * ry * wobble;
    if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function textureMaps(planet: PlanetDestination): PlanetMaps | null {
  if (typeof document === "undefined") return null;
  const random = seededRandom(planet.id);
  const { canvas, context } = makeCanvas();
  const bump = makeCanvas().context;
  const roughness = makeCanvas().context;
  const base = context.createLinearGradient(0, 0, 0, canvas.height);
  const clouds = planet.type === "origin" ? makeCanvas() : null;

  if (planet.type === "origin") {
    base.addColorStop(0, "#123763"); base.addColorStop(0.48, "#0b1d39"); base.addColorStop(1, "#141b45");
    context.fillStyle = base; context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < 15; index += 1) {
      polygon(context, random, random() * canvas.width, random() * canvas.height, 20 + random() * 76, 14 + random() * 48, ["#287884", "#526a9d", "#6d5b98", "#317668"][index % 4]);
    }
    context.globalAlpha = 0.22;
    for (let index = 0; index < 1300; index += 1) {
      context.fillStyle = index % 2 ? "#abd4ff" : "#b99bff";
      context.fillRect(random() * canvas.width, random() * canvas.height, 1.4, 1.4);
    }
    context.globalAlpha = 1;
    if (clouds) {
      for (let index = 0; index < 86; index += 1) {
        const x = random() * canvas.width; const y = random() * canvas.height;
        clouds.context.save(); clouds.context.translate(x, y); clouds.context.rotate(random() * Math.PI);
        clouds.context.fillStyle = `rgba(218,224,255,${0.025 + random() * 0.07})`;
        clouds.context.beginPath(); clouds.context.ellipse(0, 0, 18 + random() * 45, 2 + random() * 5, 0, 0, Math.PI * 2); clouds.context.fill(); clouds.context.restore();
      }
    }
  } else if (planet.type === "nexus") {
    base.addColorStop(0, "#24133d"); base.addColorStop(0.55, "#120d25"); base.addColorStop(1, "#321752");
    context.fillStyle = base; context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < 145; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height; const radius = 8 + random() * 33;
      context.beginPath(); context.moveTo(x, y - radius); context.lineTo(x + radius * (random() - 0.2), y + radius); context.lineTo(x - radius * (random() + 0.1), y + radius * 0.35); context.closePath();
      context.fillStyle = ["#47215e", "#57327b", "#34214e", "#6b3c8b"][index % 4]; context.fill();
      if (index % 3 === 0) { context.strokeStyle = "rgba(215,154,255,.5)"; context.shadowColor = "#ac58ff"; context.shadowBlur = 7; context.stroke(); context.shadowBlur = 0; }
    }
    for (let index = 0; index < 36; index += 1) {
      context.strokeStyle = `rgba(208,112,255,${0.24 + random() * 0.48})`; context.lineWidth = 1 + random() * 2;
      context.beginPath(); const x = random() * canvas.width; const y = random() * canvas.height; context.moveTo(x, y); context.lineTo(x + (random() - 0.5) * 90, y + 20 + random() * 55); context.stroke();
    }
  } else if (planet.type === "innovation") {
    base.addColorStop(0, "#452626"); base.addColorStop(0.5, "#201b25"); base.addColorStop(1, "#381c26");
    context.fillStyle = base; context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < 190; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height; const radius = 6 + random() * 28;
      context.beginPath(); context.ellipse(x, y, radius, radius * (0.5 + random() * 0.6), random(), 0, Math.PI * 2);
      context.fillStyle = ["#171923", "#30262d", "#514044"][index % 3]; context.fill();
    }
    for (let index = 0; index < 25; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height;
      context.beginPath(); context.moveTo(x, y); context.bezierCurveTo(x + 55, y - 45, x - 38, y + 42, x + random() * 110, y + 15);
      context.strokeStyle = "#ff713d"; context.lineWidth = 2 + random() * 4; context.shadowColor = "#ff3b18"; context.shadowBlur = 12; context.stroke(); context.shadowBlur = 0;
      context.strokeStyle = "#ffd079"; context.lineWidth = 1; context.stroke();
    }
  } else if (planet.type === "discovery") {
    base.addColorStop(0, "#dde3ff"); base.addColorStop(.32, "#57429f");
    base.addColorStop(.58, "#201340"); base.addColorStop(1, "#c9c4ec");
    context.fillStyle = base;
    context.fillRect(0,0,canvas.width,canvas.height);
    const nodes = Array.from({length: 160}, () => [random()*canvas.width, random()*canvas.height]);
    context.shadowColor = "#9f50ff";
    context.shadowBlur = 10;
    for (const [i,[x,y]] of nodes.entries()) {
      for (const [a,b] of nodes.slice(i+1)) {
        if (Math.hypot(x-a,y-b) > canvas.width*.093) continue;
        context.beginPath(); context.moveTo(x,y); context.lineTo(a,b);
        context.lineWidth = 2; context.strokeStyle = "#b79aff"; context.stroke();
      }
      context.beginPath(); context.arc(x,y,i%4 ? 3 : 6,0,Math.PI*2);
      context.fillStyle = "#faf7ff"; context.fill();
    }
    context.shadowBlur = 0;
  } else if (planet.type === "certifications") {
    base.addColorStop(0, "#49405f"); base.addColorStop(0.48, "#282238"); base.addColorStop(1, "#635d79");
    context.fillStyle = base; context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < 130; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height; const radius = 6 + random() * 24;
      context.beginPath(); context.ellipse(x, y, radius, radius * (0.4 + random() * 0.5), random(), 0, Math.PI * 2);
      context.fillStyle = index % 3 === 0 ? "rgba(207,185,240,.42)" : "rgba(148,119,192,.24)"; context.fill();
      if (index % 4 === 0) { context.strokeStyle = "rgba(224,211,255,.54)"; context.lineWidth = 1; context.stroke(); }
    }
    for (let index = 0; index < 38; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height;
      const glow = context.createRadialGradient(x, y, 1, x, y, 26 + random() * 22);
      glow.addColorStop(0, "rgba(225,207,255,.58)"); glow.addColorStop(1, "rgba(171,125,236,0)");
      context.fillStyle = glow; context.beginPath(); context.arc(x, y, 48, 0, Math.PI * 2); context.fill();
    }
  } else {
    base.addColorStop(0, "#463f57"); base.addColorStop(0.5, "#252331"); base.addColorStop(1, "#635948");
    context.fillStyle = base; context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < 100; index += 1) {
      const x = random() * canvas.width; const y = random() * canvas.height; const radius = 8 + random() * 34;
      polygon(context, random, x, y, radius, radius * (0.35 + random() * 0.45), index % 5 === 0 ? "#786443" : ["#514c5c", "#3e3b49", "#706b7a"][index % 3], 6);
    }
    context.strokeStyle = "rgba(198,178,241,.42)"; context.lineWidth = 1;
    for (let y = 18; y < canvas.height; y += 30) { context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y + 14); context.stroke(); }
    for (let x = 24; x < canvas.width; x += 36) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x - 34, canvas.height); context.stroke(); }
    for (const [x, y, color] of [[canvas.width * 0.25, canvas.height * 0.38, "#dcaa4d"], [canvas.width * 0.71, canvas.height * 0.7, "#a65cff"]] as const) {
      const glow = context.createRadialGradient(x, y, 2, x, y, 52); glow.addColorStop(0, `${color}ee`); glow.addColorStop(1, `${color}00`);
      context.fillStyle = glow; context.beginPath(); context.arc(x, y, 52, 0, Math.PI * 2); context.fill();
    }
  }

  context.globalCompositeOperation = "source-atop";
  for (let index = 0; index < 2600; index += 1) {
    const shade = Math.floor(55 + random() * 150); context.fillStyle = `rgba(${shade},${shade},${shade},${random() * 0.15})`;
    context.fillRect(random() * canvas.width, random() * canvas.height, 1 + random() * 2, 1 + random() * 2);
  }
  context.globalCompositeOperation = "source-over";
  const colorPixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const bumpPixels = bump.createImageData(canvas.width, canvas.height);
  const roughPixels = roughness.createImageData(canvas.width, canvas.height);
  for (let index = 0; index < colorPixels.data.length; index += 4) {
    const height = Math.min(235, Math.max(25, colorPixels.data[index] * 0.24 + colorPixels.data[index + 1] * 0.66 + colorPixels.data[index + 2] * 0.1 + (random() - 0.5) * 18));
    bumpPixels.data[index] = height; bumpPixels.data[index + 1] = height; bumpPixels.data[index + 2] = height; bumpPixels.data[index + 3] = 255;
    const gloss = planet.type === "command" || planet.type === "certifications" ? 96 : 158;
    const rough = Math.min(235, Math.max(55, gloss + (height - 128) * 0.32 + (random() - 0.5) * 16));
    roughPixels.data[index] = rough; roughPixels.data[index + 1] = rough; roughPixels.data[index + 2] = rough; roughPixels.data[index + 3] = 255;
  }
  bump.putImageData(bumpPixels, 0, 0);
  roughness.putImageData(roughPixels, 0, 0);
  const normalSource = bump.getImageData(0, 0, canvas.width, canvas.height);
  const normalCanvas = makeCanvas(canvas.width, canvas.height);
  const normalPixels = normalCanvas.context.createImageData(canvas.width, canvas.height);
  for (let y = 1; y < canvas.height - 1; y += 1) {
    for (let x = 1; x < canvas.width - 1; x += 1) {
      const index = (y * canvas.width + x) * 4;
      const left = normalSource.data[index - 4]; const right = normalSource.data[index + 4];
      const up = normalSource.data[index - canvas.width * 4]; const down = normalSource.data[index + canvas.width * 4];
      normalPixels.data[index] = Math.min(255, Math.max(0, 128 - (right - left) * 0.7));
      normalPixels.data[index + 1] = Math.min(255, Math.max(0, 128 - (down - up) * 0.7));
      normalPixels.data[index + 2] = 252; normalPixels.data[index + 3] = 255;
    }
  }
  normalCanvas.context.putImageData(normalPixels, 0, 0);

  const makeTexture = (source: HTMLCanvasElement, colorSpace = false) => {
    const texture = new THREE.CanvasTexture(source);
    texture.wrapS = THREE.RepeatWrapping;
    texture.colorSpace = colorSpace ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.anisotropy = 4;
    return texture;
  };
  return {
    color: makeTexture(canvas, true),
    bump: makeTexture(bump.canvas),
    normal: makeTexture(normalCanvas.canvas),
    roughness: makeTexture(roughness.canvas),
    ...(clouds ? { clouds: makeTexture(clouds.canvas, true) } : {}),
  };
}

function Atmosphere({ color, strength = 0.72 }: { color: string; strength?: number }) {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } }), [color, strength]);
  return (
    <mesh scale={1.075}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={`varying vec3 vNormal; varying vec3 vView; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=-mvPosition.xyz; gl_Position=projectionMatrix*mvPosition; }`}
        fragmentShader={`uniform vec3 uColor; uniform float uStrength; varying vec3 vNormal; varying vec3 vView; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),3.2); gl_FragColor=vec4(uColor,rim*uStrength); }`}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function CrystallineFragments({ reducedMotion }: { reducedMotion: boolean }) {
  const fragments = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (fragments.current && !reducedMotion) fragments.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.08; });
  return (
    <group ref={fragments}>
      {Array.from({ length: 13 }, (_, index) => {
        const angle = index * 2.399;
        const radius = 1.12 + (index % 4) * 0.12;
        return <mesh key={index} position={[Math.cos(angle) * radius, Math.sin(angle * 1.7) * 0.85, Math.sin(angle) * radius]} rotation={[angle, angle * 0.4, angle * 0.2]}>
          <octahedronGeometry args={[0.055 + (index % 3) * 0.025, 0]} />
          <meshStandardMaterial color={index % 2 ? "#c99aff" : "#7742b8"} emissive="#7135b7" emissiveIntensity={0.6} metalness={0.55} roughness={0.22} />
        </mesh>;
      })}
    </group>
  );
}

function VolcanicRidges() {
  return (
    <group>
      {[[0.25, 0.23, 0.91], [-0.48, 0.05, 0.82], [0.05, -0.56, 0.78]].map((position, index) => (
        <group key={index} position={position as [number, number, number]}>
          <mesh rotation={[0.2 * index, 0.2, 0]}>
            <torusGeometry args={[0.13 + index * 0.025, 0.027, 6, 24]} />
            <meshStandardMaterial color="#4b3034" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, -0.012]}>
            <circleGeometry args={[0.105 + index * 0.02, 20]} />
            <meshBasicMaterial color="#ff592c" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DiscoveryRings({ reducedMotion }: { reducedMotion: boolean }) {
  const particles = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const random = seededRandom("discovery-dust");
    const xyz = new Float32Array(96 * 3);
    for (let i=0; i<xyz.length; i+=3) {
      const radius = 1.18 + random() * .57;
      const angle = random() * Math.PI * 2;
      xyz.set([radius*Math.cos(angle), radius*Math.sin(angle), (random()-.5)*.36], i);
    }
    return xyz;
  }, []);
  useFrame((_,delta) => {
    if (particles.current && !reducedMotion) particles.current.rotation.z += delta*.115;
  });
  return (
    <group rotation={[1.23, -.18, .3]}>
      {[1.26,1.48].map((radius,i) => <mesh key={radius}>
        <torusGeometry args={[radius,i ? .017 : .032,8,96]} />
        <meshBasicMaterial color={i ? "#e9dbff" : "#a35aff"} toneMapped={false} />
      </mesh>)}
      <mesh>
        <ringGeometry args={[1.19,1.52,96]} />
        <meshBasicMaterial color="#8330ff" transparent opacity={.32} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <points ref={particles}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]} /></bufferGeometry>
        <pointsMaterial color="#d5baff" size={.055} transparent opacity={.88} depthWrite={false} />
      </points>
    </group>
  );
}

function OrbitalBodies({ type, reducedMotion }: { type: PlanetDestination["type"]; reducedMotion: boolean }) {
  const orbit = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (orbit.current && !reducedMotion) orbit.current.rotation.y += delta * 0.18; });
  if (type !== "command") return null;
  return (
    <group ref={orbit}>
      {[0, 1, 2].map((index) => (
        <group key={index} position={[0, 0, 0]} rotation={[0.3 + index * 0.45, 0.5 + index * 0.7, 0.2]}>
          <mesh position={[1.68 + index * 0.18, 0, 0]}>
            <boxGeometry args={[0.18, 0.08, 0.28]} />
            <meshStandardMaterial color="#bcb6ca" metalness={0.9} roughness={0.25} emissive="#473360" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[1.55 + index * 0.18, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 8]} />
            <meshBasicMaterial color={index === 0 ? "#ffd073" : "#c08aff"} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AsteroidBelt({ lowQuality, reducedMotion }: { lowQuality: boolean; reducedMotion: boolean }) {
  const geometry = useMemo(() => {
    const count = lowQuality ? 130 : 260; const positions = new Float32Array(count * 3); const random = seededRandom("asteroid-belt");
    for (let index = 0; index < count; index += 1) {
      const angle = random() * Math.PI * 2; const radius = 7.2 + random() * 1.35; const offset = index * 3;
      positions[offset] = Math.cos(angle) * radius;
      positions[offset + 1] = (random() - 0.5) * 0.5;
      positions[offset + 2] = -17.5 + Math.sin(angle) * radius * 0.5;
    }
    const value = new THREE.BufferGeometry(); value.setAttribute("position", new THREE.BufferAttribute(positions, 3)); return value;
  }, [lowQuality]);
  const belt = useRef<THREE.Points>(null);
  useFrame((_, delta) => { if (belt.current && !reducedMotion) belt.current.rotation.y += delta * 0.006; });
  return <points ref={belt} geometry={geometry}><pointsMaterial color="#b9a6d3" size={0.03} transparent opacity={0.18} sizeAttenuation depthWrite={false} /></points>;
}

function Planet({
  planet,
  progress,
  onSelect,
  onHover,
  hovered,
  lowQuality,
  reducedMotion,
}: {
  planet: PlanetDestination;
  progress: React.MutableRefObject<PlanetProgress>;
  onSelect: (planet: PlanetDestination) => void;
  onHover: (id: string | null) => void;
  hovered: boolean;
  lowQuality: boolean;
  reducedMotion: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const surface = useRef<THREE.Mesh>(null);
  const cloudLayer = useRef<THREE.Mesh>(null);
  const maps = useMemo(() => textureMaps(planet), [planet]);
  useEffect(() => () => { maps?.color.dispose(); maps?.bump.dispose(); maps?.normal.dispose(); maps?.roughness.dispose(); maps?.clouds?.dispose(); }, [maps]);
  useFrame(({ size }, delta) => {
    if (!reducedMotion && surface.current) surface.current.rotation.y += delta * planet.rotation;
    if (!reducedMotion && cloudLayer.current) cloudLayer.current.rotation.y -= delta * (planet.type === "origin" ? 0.19 : 0.035);
    if (root.current) {
      root.current.position.fromArray(planetPositionAt(planet, progress.current.orbitTime, size.width, size.height));
      const reveal = THREE.MathUtils.smoothstep(progress.current.entered, 0.08, 0.8);
      const targetScale = reveal * planet.size * (hovered ? 1.09 : 1);
      root.current.scale.setScalar(reducedMotion ? targetScale : THREE.MathUtils.damp(root.current.scale.x, targetScale, hovered ? 8 : 3.5, delta));
    }
  });
  return (
    <group
      ref={root}
      position={planet.position}
      scale={0}
      onPointerOver={(event) => { event.stopPropagation(); onHover(planet.id); }}
      onPointerOut={(event) => { event.stopPropagation(); onHover(null); }}
      onClick={(event) => { event.stopPropagation(); onSelect({ ...planet, position: [root.current?.position.x ?? planet.position[0], root.current?.position.y ?? planet.position[1], root.current?.position.z ?? planet.position[2]] }); }}
    >
      <group ref={surface}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1, lowQuality ? 32 : 48, lowQuality ? 22 : 32]} />
          {planet.type === "discovery" ?
            <meshStandardMaterial map={maps?.color} emissiveMap={maps?.color} emissive="#c094ff" emissiveIntensity={.92} metalness={.72} roughness={.29} /> :
            <meshStandardMaterial map={maps?.color} bumpMap={maps?.bump} bumpScale={planet.type === "origin" ? 0.04 : 0.065} normalMap={maps?.normal} normalScale={[0.55, 0.55]} roughnessMap={maps?.roughness} roughness={planet.type === "certifications" ? 0.4 : 0.67} metalness={planet.type === "command" || planet.type === "certifications" ? 0.62 : 0.18} />}
        </mesh>
        {maps?.clouds && <mesh ref={cloudLayer} scale={1.014}><sphereGeometry args={[1, 40, 28]} /><meshStandardMaterial map={maps.clouds} color="#cbdcff" transparent opacity={0.58} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>}
        {planet.type === "innovation" && <VolcanicRidges />}
        {planet.type === "nexus" && <CrystallineFragments reducedMotion={reducedMotion} />}
        {planet.type === "command" && (
          <>
            <mesh position={[0.18, 0.2, 0.91]}>
              <sphereGeometry args={[0.13, 20, 14]} />
              <meshBasicMaterial color="#ffd06c" toneMapped={false} />
            </mesh>
            <mesh position={[0.18, 0.2, 0.91]} scale={1.45}>
              <sphereGeometry args={[0.13, 20, 14]} />
              <meshBasicMaterial color="#a36bff" transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </>
        )}
      </group>
      {planet.type === "discovery" && <DiscoveryRings reducedMotion={reducedMotion} />}
      <Atmosphere color={planet.color} strength={hovered ? 1.12 : 0.67} />
      <OrbitalBodies type={planet.type} reducedMotion={reducedMotion} />
      <Html position={[0, -1.36, 0]} center style={{ pointerEvents: "none" }}>
        <span className={`planet-label ${hovered ? "is-hovered" : ""}`}>
          <b>{planet.type === "discovery" ? planet.name : planet.label}</b>{planet.type !== "discovery" && planet.label !== planet.name && <small>{planet.name}</small>}
          {hovered && <em>{planet.description}</em>}
        </span>
      </Html>
    </group>
  );
}

export function PlanetaryField({
  progress,
  onSelect,
  onFocus,
  lowQuality,
  reducedMotion,
}: {
  progress: React.MutableRefObject<PlanetProgress>;
  onSelect: (planet: PlanetDestination) => void;
  onFocus: (planetId: string | null) => void;
  lowQuality: boolean;
  reducedMotion: boolean;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <group>
      <AsteroidBelt lowQuality={lowQuality} reducedMotion={reducedMotion} />
      {destinations.map((planet) => (
        <Planet key={planet.id} planet={planet} progress={progress} hovered={hovered === planet.id} onHover={(id) => { setHovered(id); onFocus(id); }} onSelect={onSelect} lowQuality={lowQuality} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}
