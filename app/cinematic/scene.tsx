"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { destinations, planetPositionAt, PlanetaryField, type PlanetDestination } from "./planet-field";
import { OriginExperience } from "./origin-experience";
import { NexusExperience } from "./nexus-experience";
import { CommandExperience } from "./command-experience";
import { InnovationExperience } from "./innovation-experience";
import type { PortfolioContent } from "../../lib/portfolio/types";
import { CertificationsExperience } from "./certifications-experience";

type FlightProgress = {
  stars: number;
  galaxy: number;
  shipZ: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  focusX: number;
  focusY: number;
  focusZ: number;
  title: number;
  entered: number;
};

type OrbitState = {
  theta: number;
  phi: number;
  distance: number;
  focusX: number;
  focusY: number;
  focusZ: number;
  pointerId: number | null;
  lastX: number;
  lastY: number;
};

type PointLayerProps = {
  count: number;
  radius: number;
  size: number;
  progress: React.MutableRefObject<FlightProgress>;
  peakOpacity: number;
  color?: string;
};

function makeRandomPoints(count: number, radius: number) {
  const points = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    points[offset] = (Math.random() - 0.5) * radius * 2;
    points[offset + 1] = (Math.random() - 0.5) * radius * 1.4;
    points[offset + 2] = (Math.random() - 0.5) * radius * 2;
  }
  return points;
}

function StarLayer({ count, radius, size, progress, peakOpacity, color = "#ffffff" }: PointLayerProps) {
  const points = useMemo(() => makeRandomPoints(count, radius), [count, radius]);
  const geometry = useMemo(() => {
    const value = new THREE.BufferGeometry();
    value.setAttribute("position", new THREE.BufferAttribute(points, 3));
    return value;
  }, [points]);
  const material = useRef<THREE.PointsMaterial>(null);
  useFrame((_, delta) => {
    if (material.current) material.current.opacity = THREE.MathUtils.damp(material.current.opacity, progress.current.stars * peakOpacity, 1.7, delta);
  });

  return (
    <points geometry={geometry}>
      <pointsMaterial ref={material} color={color} size={size} sizeAttenuation transparent opacity={0} depthWrite={false} />
    </points>
  );
}

function Galaxy({ progress }: { progress: React.MutableRefObject<FlightProgress> }) {
  const points = useMemo(() => {
    const count = 7800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const arms = 5;
    for (let index = 0; index < count; index += 1) {
      const radius = Math.pow(Math.random(), 0.57) * 8.2;
      const arm = index % arms;
      const angle = (arm / arms) * Math.PI * 2 + radius * 0.49 + (Math.random() - 0.5) * 0.8;
      const spread = 0.12 + radius * 0.045;
      const offset = index * 3;
      positions[offset] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
      positions[offset + 1] = (Math.random() - 0.5) * spread * 1.8;
      positions[offset + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;
      const color = new THREE.Color().setHSL(0.72 + Math.random() * 0.1, 0.62 + Math.random() * 0.32, 0.38 + Math.random() * 0.5);
      colors[offset] = color.r;
      colors[offset + 1] = color.g;
      colors[offset + 2] = color.b;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geometry;
  }, []);
  const material = useRef<THREE.PointsMaterial>(null);
  const galaxy = useRef<THREE.Points>(null);
  const cloudMaterials = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame((_, delta) => {
    const reveal = progress.current.galaxy;
    if (material.current) material.current.opacity = THREE.MathUtils.damp(material.current.opacity, reveal * 0.82, 1.15, delta);
    cloudMaterials.current.forEach((cloud, index) => {
      cloud.opacity = THREE.MathUtils.damp(cloud.opacity, reveal * (index === 0 ? 0.035 : 0.07), 1.15, delta);
    });
    if (galaxy.current) galaxy.current.rotation.y += delta * 0.012;
  });

  return (
    <group ref={galaxy} position={[0, 0.7, -10]} rotation={[0.18, 0, -0.15]}>
      <points geometry={points}>
        <pointsMaterial ref={material} size={0.046} sizeAttenuation transparent opacity={0} vertexColors blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh scale={[4.3, 0.28, 1.4]} rotation={[0, 0, -0.15]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshBasicMaterial ref={(materialRef) => { if (materialRef) cloudMaterials.current[0] = materialRef; }} color="#743bc5" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh scale={[2.1, 0.2, 0.8]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial ref={(materialRef) => { if (materialRef) cloudMaterials.current[1] = materialRef; }} color="#c9a4ff" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function CockpitLight() {
  const pulse = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (pulse.current) {
      const material = pulse.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 1.3 + Math.sin(clock.elapsedTime * 2.1) * 0.38;
    }
  });
  return (
    <group position={[0, -0.39, 1.12]}>
      <mesh ref={pulse} position={[0, 0, 0]}>
        <boxGeometry args={[0.84, 0.07, 0.14]} />
        <meshStandardMaterial color="#7b4bc9" emissive="#9b58ff" emissiveIntensity={1.5} metalness={0.35} roughness={0.25} />
      </mesh>
      {[-0.28, -0.08, 0.12, 0.32].map((x, index) => (
        <mesh key={x} position={[x, 0.09, 0.04]}>
          <boxGeometry args={[0.08, 0.11 + (index % 2) * 0.05, 0.04]} />
          <meshBasicMaterial color={index % 2 ? "#a66bff" : "#66d5ff"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Temporary, procedural 3D astronaut. Replace with a rigged GLB when one is supplied. */
function AstronautPlaceholder({ progress }: { progress: React.MutableRefObject<FlightProgress> }) {
  const body = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (body.current) {
      body.current.position.y = 0.02 + Math.sin(clock.elapsedTime * 1.35) * 0.025;
      body.current.rotation.x = Math.sin(clock.elapsedTime * 0.8) * 0.012 - progress.current.entered * 0.055;
      body.current.rotation.z = Math.sin(clock.elapsedTime * 0.55) * 0.01 + progress.current.entered * 0.035;
    }
  });
  return (
    <group ref={body} position={[0, -0.04, 0.3]} scale={0.32}>
      <mesh position={[0, 0.23, -0.4]}>
        <boxGeometry args={[0.74, 0.22, 0.22]} />
        <meshStandardMaterial color="#665c76" metalness={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.48, -0.42]}>
        <sphereGeometry args={[0.36, 24, 18]} />
        <meshStandardMaterial color="#71677e" metalness={0.3} roughness={0.68} />
      </mesh>
      <mesh position={[0, -0.36, -0.37]}>
        <boxGeometry args={[0.68, 0.2, 0.3]} />
        <meshStandardMaterial color="#554b63" metalness={0.3} roughness={0.64} />
      </mesh>
      <mesh position={[0, -0.05, 0]} castShadow>
        <capsuleGeometry args={[0.33, 0.53, 5, 12]} />
        <meshStandardMaterial color="#e9e6f0" metalness={0.48} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.07, -0.29]}>
        <boxGeometry args={[0.46, 0.48, 0.24]} />
        <meshStandardMaterial color="#bdb8ca" metalness={0.6} roughness={0.37} />
      </mesh>
      <mesh position={[0, 0.48, 0.1]} castShadow>
        <sphereGeometry args={[0.43, 28, 20]} />
        <meshStandardMaterial color="#f7f4ff" metalness={0.24} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.47, 0.47]} scale={[0.34, 0.27, 0.11]}>
        <sphereGeometry args={[1, 28, 18]} />
        <meshPhysicalMaterial color="#4b247a" emissive="#32145b" emissiveIntensity={0.45} metalness={0.65} roughness={0.12} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.36, -0.23, 0.05]} rotation={[0, 0, side * -0.2]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.115, 0.38, 4, 8]} />
            <meshStandardMaterial color="#e7e3ed" metalness={0.34} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.03, 0.1]}>
            <boxGeometry args={[0.19, 0.12, 0.12]} />
            <meshStandardMaterial color="#9a72d6" metalness={0.35} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={`leg-${side}`} position={[side * 0.19, -0.48, 0.03]}>
          <mesh position={[0, -0.08, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.14, 0.34, 5, 12]} />
            <meshStandardMaterial color="#ddd9e4" metalness={0.3} roughness={0.44} />
          </mesh>
          <mesh position={[0, -0.31, 0.46]}>
            <capsuleGeometry args={[0.12, 0.28, 5, 12]} />
            <meshStandardMaterial color="#ded9e5" metalness={0.34} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.48, 0.52]}>
            <boxGeometry args={[0.23, 0.14, 0.31]} />
            <meshStandardMaterial color="#8f73b8" metalness={0.42} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`arm-rest-${side}`} position={[side * 0.47, -0.35, 0.25]}>
          <boxGeometry args={[0.22, 0.1, 0.42]} />
          <meshStandardMaterial color="#aaa3b5" metalness={0.58} roughness={0.36} />
        </mesh>
      ))}
      <mesh position={[0.25, -0.07, 0.25]}>
        <boxGeometry args={[0.09, 0.18, 0.035]} />
        <meshBasicMaterial color="#b889ff" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Spaceship({ progress }: { progress: React.MutableRefObject<FlightProgress> }) {
  const ship = useRef<THREE.Group>(null);
  const engines = useRef<THREE.Group>(null);
  const { size } = useThree();
  useFrame(({ clock }) => {
    if (ship.current) {
      const compact = size.width < 700;
      ship.current.position.z = progress.current.shipZ;
      ship.current.position.x = compact ? 1.18 : 2.05;
      ship.current.position.y = (compact ? 0.62 : -0.18) + Math.sin(clock.elapsedTime * 1.15) * 0.045;
      ship.current.scale.setScalar(compact ? 0.72 : 1.08);
      ship.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.012;
      ship.current.rotation.y = Math.sin(clock.elapsedTime * 0.42) * 0.035;
      ship.current.rotation.z = Math.sin(clock.elapsedTime * 0.35) * 0.018;
    }
    if (engines.current) engines.current.scale.setScalar(0.86 + (Math.sin(clock.elapsedTime * 7) + 1) * 0.08);
  });
  return (
    <group ref={ship} position={[2.05, -0.18, -25]} scale={1.08}>
      {/* Faceted silver hull, tapering forward through the glass cockpit. */}
      <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.7, 3.25, 12, 1]} />
        <meshStandardMaterial color="#aeb0bd" metalness={0.9} roughness={0.23} />
      </mesh>
      <mesh position={[0, 0.03, 0.78]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.78]}>
        <coneGeometry args={[0.31, 1.05, 12, 1]} />
        <meshStandardMaterial color="#d7d5e1" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Canopy frame and smoked violet glass reveal the compact pilot cabin. */}
      <mesh position={[0, 0.18, 0.43]} scale={[0.78, 0.59, 0.82]}>
        <sphereGeometry args={[0.72, 32, 22]} />
        <meshPhysicalMaterial color="#7652a7" emissive="#321853" emissiveIntensity={0.25} transparent opacity={0.42} roughness={0.1} metalness={0.42} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, 0.18, 0.43]} scale={[0.8, 0.61, 0.84]}>
        <torusGeometry args={[0.68, 0.052, 12, 48]} />
        <meshStandardMaterial color="#d9d8e2" metalness={0.96} roughness={0.18} emissive="#241936" />
      </mesh>
      <mesh position={[0, 0.09, 0.16]} rotation={[0.22, 0, 0]}>
        <boxGeometry args={[0.08, 0.52, 0.06]} />
        <meshStandardMaterial color="#dad9e4" metalness={0.94} roughness={0.19} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`hull-detail-${side}`}>
          <mesh position={[side * 0.49, 0.12, -0.46]} rotation={[0, 0, side * -0.22]}>
            <boxGeometry args={[0.075, 0.52, 1.28]} />
            <meshStandardMaterial color="#d8d6e0" metalness={0.96} roughness={0.2} />
          </mesh>
          <mesh position={[side * 0.78, 0.12, 0.38]} rotation={[0, 0, side * -0.22]}>
            <boxGeometry args={[0.07, 0.56, 0.68]} />
            <meshStandardMaterial color="#c5c1d0" metalness={0.94} roughness={0.22} />
          </mesh>
          <mesh position={[side * 0.52, 0.34, -1.12]} rotation={[0, 0, side * -0.2]}>
            <boxGeometry args={[0.36, 0.035, 0.055]} />
            <meshBasicMaterial color="#b68cff" toneMapped={false} />
          </mesh>
          <mesh position={[side * 0.68, -0.23, -0.83]} rotation={[0, 0, side * -0.2]}>
            <boxGeometry args={[0.16, 0.04, 0.46]} />
            <meshStandardMaterial color="#4b3a62" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[side * 0.24, -0.32, -0.42]}>
            <boxGeometry args={[0.16, 0.035, 0.7]} />
            <meshStandardMaterial color="#d6d2df" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[side * 0.84, 0.08, 0.13]} rotation={[0, 0, side * 0.26]}>
            <boxGeometry args={[0.045, 0.34, 0.82]} />
            <meshPhysicalMaterial color="#6d49a3" emissive="#6334a2" emissiveIntensity={1.15} metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.15, -1.3]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.18]} />
        <meshStandardMaterial color="#3c3449" metalness={0.87} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.08, 1.17]}>
        <sphereGeometry args={[0.13, 16, 12]} />
        <meshBasicMaterial color="#d7c3ff" toneMapped={false} />
      </mesh>
      <group position={[0, 0.05, 0.36]}>
        <mesh position={[0, -0.16, -0.1]}>
          <boxGeometry args={[0.34, 0.07, 0.42]} />
          <meshStandardMaterial color="#aaa6b5" metalness={0.85} roughness={0.27} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`console-${side}`} position={[side * 0.25, -0.13, 0.03]} rotation={[0.12, 0, side * -0.18]}>
            <boxGeometry args={[0.12, 0.04, 0.24]} />
            <meshBasicMaterial color={side < 0 ? "#b790ff" : "#83d8eb"} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <AstronautPlaceholder progress={progress} />
      <CockpitLight />
      <group ref={engines}>
      {[-1, 1].map((side) => (
        <group key={`engine-${side}`} position={[side * 0.42, -0.12, -1.66]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.29, 0.52, 20]} />
            <meshStandardMaterial color="#5b5865" metalness={0.94} roughness={0.22} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.22, 0.035, 10, 28]} />
            <meshStandardMaterial color="#d2cde0" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -0.19]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.19, 0.72, 20, 1]} />
            <meshBasicMaterial color="#9d5cff" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, -0.13]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.11, 0.56, 20, 1]} />
            <meshBasicMaterial color="#d7bdff" transparent opacity={0.56} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 0, -0.23]} color="#a663ff" intensity={2.4} distance={3.5} />
        </group>
      ))}
      </group>
    </group>
  );
}

function Scene({ progress, pointer, orbit, onSelect, onFocus, mode, lowQuality, reducedMotion }: {
  progress: React.MutableRefObject<FlightProgress>;
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  orbit: React.MutableRefObject<OrbitState>;
  onSelect: (planet: PlanetDestination) => void;
  onFocus: (planetId: string | null) => void;
  mode: "intro" | "explore";
  lowQuality: boolean;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desired = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    const p = progress.current;
    if (mode === "explore") {
      const view = orbit.current;
      const sinPhi = Math.sin(view.phi);
      desired.current.set(
        view.focusX + view.distance * sinPhi * Math.sin(view.theta),
        view.focusY + view.distance * Math.cos(view.phi),
        view.focusZ + view.distance * sinPhi * Math.cos(view.theta),
      );
      lookAt.current.set(view.focusX, view.focusY, view.focusZ);
    } else {
      desired.current.set(p.cameraX + pointer.current.x * 0.48, p.cameraY - pointer.current.y * 0.32, p.cameraZ);
      lookAt.current.set(p.focusX, p.focusY, p.focusZ);
    }
    camera.position.lerp(desired.current, 1 - Math.exp(-delta * 4));
    camera.lookAt(lookAt.current);
  });
  return (
    <>
      <color attach="background" args={["#05040a"]} />
      <fog attach="fog" args={["#080512", 13, 62]} />
      <ambientLight intensity={0.95} />
      <pointLight position={[3, 5, 8]} intensity={32} color="#dfd4ff" distance={30} />
      <pointLight position={[-7, 1, -9]} intensity={56} color="#8c54ec" distance={32} />
      <pointLight position={[5, -4, -15]} intensity={38} color="#492394" distance={28} />
      <directionalLight position={[-9, 12, 14]} intensity={1.5} color="#e5d7ff" castShadow={!lowQuality} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-near={1} shadow-camera-far={50} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={18} shadow-camera-bottom={-18} />
      <StarLayer count={1900} radius={38} size={0.045} progress={progress} peakOpacity={0.9} />
      <StarLayer count={300} radius={22} size={0.025} progress={progress} peakOpacity={0.46} color="#b99bff" />
      <Galaxy progress={progress} />
      <Spaceship progress={progress} />
      {mode === "explore" && <PlanetaryField progress={progress} onSelect={onSelect} onFocus={onFocus} lowQuality={lowQuality} reducedMotion={reducedMotion} />}
    </>
  );
}

export default function CinematicIntro({ portfolioContent }: { portfolioContent: PortfolioContent }) {
  const progress = useRef<FlightProgress>({ stars: 0, galaxy: 0, shipZ: -25, cameraX: 0, cameraY: 0, cameraZ: 15, focusX: 1.1, focusY: 0.1, focusZ: 0.55, title: 0, entered: 0 });
  const orbit = useRef<OrbitState>({ theta: 0, phi: Math.PI / 2, distance: 28.5, focusX: 0, focusY: 0, focusZ: -6.1, pointerId: null, lastX: 0, lastY: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<"intro" | "explore">("intro");
  const [selected, setSelected] = useState<PlanetDestination | null>(null);
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowQuality, setLowQuality] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [originExperienceMounted, setOriginExperienceMounted] = useState(false);
  const [originExperienceActive, setOriginExperienceActive] = useState(false);
  const [nexusExperienceMounted, setNexusExperienceMounted] = useState(false);
  const [nexusExperienceActive, setNexusExperienceActive] = useState(false);
  const [commandExperienceMounted, setCommandExperienceMounted] = useState(false);
  const [commandExperienceActive, setCommandExperienceActive] = useState(false);
  const [innovationExperienceMounted, setInnovationExperienceMounted] = useState(false);
  const [innovationExperienceActive, setInnovationExperienceActive] = useState(false);
  const [certificationsMounted, setCertificationsMounted] = useState(false);
  const [certificationsActive, setCertificationsActive] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    setLowQuality(media.matches || window.innerWidth < 700 || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4));
    const identityLetters = titleRef.current?.querySelectorAll(".identity-letter") ?? [];
    const titleLetters = titleRef.current?.querySelectorAll(".title-letter") ?? [];
    const sequence = gsap.timeline({ paused: true });
    timeline.current = sequence;
    sequence
      .to(progress.current, { stars: 1, duration: 1.45, ease: "power2.out" }, 0)
      .to(progress.current, { galaxy: 1, duration: 2.2, ease: "power2.out" }, 0.8)
      .to(progress.current, { shipZ: 0.4, duration: 6.1, ease: "power2.inOut" }, 0.7)
      .to(progress.current, { cameraX: 1.35, cameraY: 0.38, cameraZ: 6.8, duration: 2.4, ease: "power2.inOut" }, 4.3)
      .to(progress.current, { title: 1, duration: 1.2, ease: "power3.out" }, 5.25)
      .fromTo(titleRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 5.2)
      .fromTo(identityLetters, { opacity: 0, y: 30, rotateX: -48, filter: "blur(7px)" }, { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)", duration: 0.85, stagger: 0.025, ease: "power3.out" }, 5.22)
      .fromTo(titleLetters, { opacity: 0, y: 28, rotateX: -48, filter: "blur(7px)" }, { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.025, ease: "power3.out" }, 5.58)
      .fromTo(subtitleRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 6.4)
      .fromTo(enterRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 6.8);
    sequence.play();
    if (media.matches) sequence.progress(1);
    return () => { sequence.kill(); timeline.current = null; };
  }, []);

  const skipIntro = () => {
    timeline.current?.progress(1);
  };

  const enterUniverse = () => {
    if (transitioning || mode === "explore") return;
    setTransitioning(true);
    gsap.killTweensOf(orbit.current);
    Object.assign(orbit.current, { theta: 0, phi: Math.PI / 2, distance: 6.3, focusX: 0, focusY: 0, focusZ: -6.1 });
    setSelected(null);
    setMode("explore");
    gsap.to(orbit.current, {
      distance: 28.5,
      duration: reducedMotion ? 0.01 : 3.6,
      ease: "power3.inOut",
    });
    gsap.to(progress.current, {
      entered: 1, shipZ: -14, stars: 1, galaxy: 1,
      duration: reducedMotion ? 0.01 : 3.6,
      ease: "power3.inOut",
      onComplete: () => setTransitioning(false),
    });
  };

  const selectPlanet = (planet: PlanetDestination) => {
    setSelected(planet);
    const isOrigin = planet.id === "origin";
    if (isOrigin) {
      setOriginExperienceMounted(true);
      setOriginExperienceActive(false);
    }
    const isNexus = planet.id === "nexus";
    if (isNexus) {
      setNexusExperienceMounted(true);
      setNexusExperienceActive(false);
    }
    const isCommand = planet.id === "command";
    if (isCommand) {
      setCommandExperienceMounted(true);
      setCommandExperienceActive(false);
    }
    const isInnovation = planet.id === "innovation";
    if (isInnovation) {
      setInnovationExperienceMounted(true);
      setInnovationExperienceActive(false);
    }
    const isCertifications = planet.id === "certifications";
    if (isCertifications) { setCertificationsMounted(true); setCertificationsActive(false); }
    gsap.killTweensOf(orbit.current);
    gsap.to(orbit.current, {
      theta: 0,
      phi: 1.36,
      distance: 4.6,
      focusX: planet.position[0],
      focusY: planet.position[1],
      focusZ: planet.position[2],
      duration: reducedMotion ? 0.01 : 1.8,
      ease: "power3.inOut",
      onComplete: () => {
        if (isOrigin) setOriginExperienceActive(true);
        if (isNexus) setNexusExperienceActive(true);
        if (isCommand) setCommandExperienceActive(true);
        if (isInnovation) setInnovationExperienceActive(true);
        if (isCertifications) setCertificationsActive(true);
      },
    });
  };

  const returnToGalaxy = () => {
    setSelected(null);
    setHoveredPlanet(null);
    setOriginExperienceActive(false);
    setNexusExperienceActive(false);
    setCommandExperienceActive(false);
    setInnovationExperienceActive(false);
    setCertificationsActive(false);
    gsap.killTweensOf(orbit.current);
    gsap.to(orbit.current, {
      theta: 0,
      phi: Math.PI / 2,
      distance: 28.5,
      focusX: 0,
      focusY: 0,
      focusZ: -6.1,
      duration: reducedMotion ? 0.01 : 1.45,
      ease: "power3.inOut",
    });
  };

  return (
    <main
      className={`cinematic-shell ${mode === "explore" ? "is-exploring" : ""} ${transitioning ? "is-transitioning" : ""}`}
      style={{ touchAction: mode === "explore" ? "none" : "auto" }}
      onPointerDown={(event) => {
        if (mode !== "explore" || !(event.target instanceof HTMLCanvasElement)) return;
        orbit.current.pointerId = event.pointerId;
        orbit.current.lastX = event.clientX;
        orbit.current.lastY = event.clientY;
      }}
      onPointerMove={(event) => {
        if (mode === "explore" && orbit.current.pointerId === event.pointerId) {
          const deltaX = event.clientX - orbit.current.lastX;
          const deltaY = event.clientY - orbit.current.lastY;
          orbit.current.theta -= deltaX * 0.006;
          orbit.current.phi = THREE.MathUtils.clamp(orbit.current.phi - deltaY * 0.006, 0.32, Math.PI - 0.32);
          orbit.current.lastX = event.clientX;
          orbit.current.lastY = event.clientY;
        } else if (mode === "intro") {
          pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
          pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
        }
      }}
      onPointerUp={(event) => { if (orbit.current.pointerId === event.pointerId) orbit.current.pointerId = null; }}
      onPointerCancel={(event) => { if (orbit.current.pointerId === event.pointerId) orbit.current.pointerId = null; }}
      onWheel={(event) => {
        if (mode !== "explore") return;
        gsap.to(orbit.current, { distance: THREE.MathUtils.clamp(orbit.current.distance + event.deltaY * 0.012, 4, 28), duration: 0.22, ease: "power2.out" });
      }}
    >
      <Canvas
        className="cinematic-canvas"
        camera={{ position: [0, 0, 15], fov: 52, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        shadows={lowQuality ? false : "soft"}
        fallback={<div className="scene-fallback">3D view unavailable. Your portfolio can still be explored with the navigation panel.</div>}
      >
        <Suspense fallback={null}>
          <Scene progress={progress} pointer={pointer} orbit={orbit} onSelect={selectPlanet} onFocus={setHoveredPlanet} mode={mode} lowQuality={lowQuality} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>

      <div className="cinematic-vignette" aria-hidden="true" />
      <div className="travel-streaks" aria-hidden="true" />
      <header className="cinematic-header">
        <a className="wordmark" href="/" aria-label="Back to the portfolio homepage">
          <span className="wordmark-mark">N</span><span>NIHARIKA MISHRA</span>
        </a>
        <div className="system-indicator"><span /> DEEP SPACE LINK <b>ESTABLISHED</b></div>
      </header>

      <section className="cinematic-copy" aria-labelledby="cinematic-name" aria-hidden={mode === "explore"} inert={mode === "explore" || transitioning}>
          <p className="cinematic-kicker"><span /> A PERSONAL EXPLORATION · 001</p>
          <div className="cinematic-title-wrap" ref={titleRef}>
            <h1 className="cinematic-name" id="cinematic-name" aria-label="Niharika Mishra">
              {Array.from("NIHARIKA MISHRA").map((letter, index) => <span className="identity-letter" aria-hidden="true" key={`${letter}-${index}`}>{letter === " " ? "\u00a0" : letter}</span>)}
            </h1>
            <h2 id="cinematic-title" className="cinematic-concept" aria-label="BEYOND THE ORBIT.">
              <span className="title-word">{Array.from("BEYOND").map((letter, index) => <span className="title-letter" aria-hidden="true" key={`${letter}-${index}`}>{letter}</span>)}</span>
              <span className="title-word title-second">{Array.from("THE ORBIT.").map((letter, index) => <span className="title-letter" aria-hidden="true" key={`${letter}-${index}`}>{letter === " " ? "\u00a0" : letter}</span>)}</span>
            </h2>
            <p className="cinematic-subtitle" ref={subtitleRef}>THE WORLD THROUGH MY EYES.</p>
          </div>
          <button className="enter-button" ref={enterRef} type="button" onClick={enterUniverse}>
            <span className="enter-button-icon" aria-hidden="true">↗</span>
            <span>ENTER MY UNIVERSE</span>
            <span className="enter-button-line" aria-hidden="true" />
          </button>
          <p className="cinematic-tagline">Explore my world of data, technology and creativity.</p>
          <p className="astronaut-note"><span /> FLIGHT SYSTEMS · ONLINE</p>
      </section>
      <section className="exploration-hud" aria-label="Galaxy exploration" aria-hidden={mode !== "explore"} inert={mode !== "explore" || transitioning}>
          <div className="exploration-heading">
            <p className="cinematic-kicker"><span /> GALAXY NAVIGATION</p>
            <p className="exploration-instruction">DRAG TO ORBIT <i /> SCROLL TO ZOOM</p>
          </div>
          <nav className="planet-navigation-tray" aria-label="Portfolio sections">
            <span className="planet-navigation-heading">EXPLORE MY UNIVERSE</span>
            {destinations.map((planet, index) => <button type="button" key={planet.id} className={selected?.id === planet.id ? "is-active" : ""} onClick={() => selectPlanet({ ...planet, position: planetPositionAt(planet) })} aria-current={selected?.id === planet.id ? "page" : undefined}>
              <span className="planet-navigation-index">0{index + 1}</span><span className="planet-navigation-label">{planet.label}</span><span className="planet-navigation-planet">{planet.name}</span>
            </button>)}
          </nav>
          <div className="selected-destination" aria-live="polite">
            {selected ? <><span>DESTINATION LOCKED</span><b>{selected.label}</b><small>{selected.name}</small><p>{selected.description}</p></> : <><span>SCANNER ACTIVE</span><b>{hoveredPlanet ? destinations.find((planet) => planet.id === hoveredPlanet)?.label : "SELECT A PLANET"}</b><small>{hoveredPlanet ? destinations.find((planet) => planet.id === hoveredPlanet)?.name : "DRAG TO ORBIT · SCROLL TO ZOOM"}</small></>}
          </div>
          {selected && <button className="return-button" type="button" onClick={returnToGalaxy}>RETURN TO GALAXY</button>}
          <button className="return-button return-to-intro" type="button" onClick={() => {
            if (transitioning) return;
            setTransitioning(true);
            setSelected(null);
            setHoveredPlanet(null);
            gsap.killTweensOf(orbit.current);
            gsap.to(orbit.current, { theta: 0.04, distance: 6.3, focusX: 1.1, focusY: 0.1, focusZ: 0.55, duration: reducedMotion ? 0.01 : 1.7, ease: "power2.inOut" });
            gsap.to(progress.current, { entered: 0, shipZ: 0.4, cameraX: 1.35, cameraY: 0.38, cameraZ: 6.8, focusX: 1.1, focusY: 0.1, focusZ: 0.55, duration: reducedMotion ? 0.01 : 1.7, ease: "power2.inOut", onComplete: () => { setMode("intro"); setTransitioning(false); } });
          }}>RETURN TO INTRO</button>
      </section>

      {mode === "intro" && !transitioning && (
        <button className="skip-button" type="button" onClick={skipIntro}>SKIP INTRO <span aria-hidden="true">↗</span></button>
      )}

      <footer className="cinematic-footer">
        <span>19°04′ N&nbsp; 72°52′ E</span>
        <span className="footer-center">DATA · TECHNOLOGY · CREATIVITY</span>
        <span>SCROLL TO EXPLORE <i /></span>
      </footer>

      {originExperienceMounted && <OriginExperience active={originExperienceActive} onReturn={returnToGalaxy} content={portfolioContent.about} education={portfolioContent.education} />}
      {nexusExperienceMounted && <NexusExperience active={nexusExperienceActive} onReturn={returnToGalaxy} categories={portfolioContent.skills} />}
      {commandExperienceMounted && <CommandExperience active={commandExperienceActive} onReturn={returnToGalaxy} experiences={portfolioContent.experience} />}
      {innovationExperienceMounted && <InnovationExperience active={innovationExperienceActive} onReturn={returnToGalaxy} projects={portfolioContent.projects} />}
      {certificationsMounted && <CertificationsExperience active={certificationsActive} onReturn={returnToGalaxy} certifications={portfolioContent.certifications ?? []} />}
    </main>
  );
}
