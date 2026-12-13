"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { destinations, planetPositionAt, PlanetaryField, type PlanetDestination } from "./planet-field";
import { OriginExperience } from "./origin-experience";
import { NexusExperience } from "./nexus-experience";
import { CommandExperience } from "./command-experience";
import { InnovationExperience } from "./innovation-experience";
import type { PortfolioContent } from "../../lib/portfolio/types";
import { DiscoveryExperience } from "./discovery-experience";
import { CertificationsExperience } from "./certifications-experience";

import { AstronautFlight, PlanetCompanion } from "./astronaut-companion";
import { NebulaVoyager, type VoyagerFlight } from "./nebula-voyager";
import { astronautReducer, greetings, hostContext, initialHostState, landings, recordUniverseEntry, type HostState, type HostSpeech, type Planet, type Visit } from "./astronaut-controller";

type FlightProgress = VoyagerFlight & {
  orbitTime: number;
  cameraBlend: number;
  stars: number;
  galaxy: number;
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

function Scene({ progress, pointer, orbit, onSelect, onFocus, mode, lowQuality, reducedMotion, host, travel }: {
  travel: React.RefObject<{ approach: number }>;
  host: HostState;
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
  const ship = useRef<THREE.Group>(null);
  const introPosition = useRef(new THREE.Vector3());
  const introFocus = useRef(new THREE.Vector3());
  const desired = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    const p = progress.current;
    if (!reducedMotion) p.orbitTime += Math.min(delta,.05) * 1000 * p.entered * (1 - travel.current.approach);
    introPosition.current.set(p.cameraX + pointer.current.x * 0.48, p.cameraY - pointer.current.y * 0.32, p.cameraZ);
    introFocus.current.set(p.focusX, p.focusY, p.focusZ);
    if (mode === "explore") {
      const view = orbit.current;
      const sinPhi = Math.sin(view.phi);
      desired.current.set(
        view.focusX + view.distance * sinPhi * Math.sin(view.theta),
        view.focusY + view.distance * Math.cos(view.phi),
        view.focusZ + view.distance * sinPhi * Math.cos(view.theta),
      );
      lookAt.current.set(view.focusX, view.focusY, view.focusZ).lerp(introFocus.current, 1 - p.cameraBlend);
      desired.current.lerp(introPosition.current, 1 - p.cameraBlend);
    } else {
      desired.current.copy(introPosition.current);
      lookAt.current.copy(introFocus.current);
    }
    camera.position.lerp(desired.current, reducedMotion ? 1 : 1 - Math.exp(-delta * (mode === "explore" ? 10 : 6)));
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
      <NebulaVoyager flight={progress} anchor={ship} reducedMotion={reducedMotion} lowQuality={lowQuality} />
      <AstronautFlight ship={ship} flight={progress} travel={travel} host={host} pointer={pointer} reducedMotion={reducedMotion} />
      {mode === "explore" && <PlanetaryField progress={progress} onSelect={onSelect} onFocus={onFocus} lowQuality={lowQuality} reducedMotion={reducedMotion} />}
    </>
  );
}

export default function CinematicIntro({ portfolioContent }: { portfolioContent: PortfolioContent }) {
  const progress = useRef<FlightProgress>({ orbitTime: 0, stars: 0, galaxy: 0, shipZ: -25, cameraX: 0, cameraY: 0, cameraZ: 15, focusX: 1.1, focusY: 0.1, focusZ: 0.55, title: 0, entered: 0, ignition: 0, canopy: 0, launch: 0, cameraBlend: 0 });
  const travel = useRef({ approach: 0 });
  const flightTimeline = useRef<gsap.core.Timeline | null>(null);
  const planetTimeline = useRef<gsap.core.Timeline | null>(null);
  const orbit = useRef<OrbitState>({ theta: 0, phi: Math.PI / 2, distance: 28.5, focusX: 0, focusY: 0, focusZ: -6.1, pointerId: null, lastX: 0, lastY: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const [host, dispatchHost] = useReducer(astronautReducer, initialHostState);
  const visit = useRef<Visit | null>(null);
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const context = hostContext(host);
  const landing = context.phase === "planet-landing" ? landings[context.planet] : null;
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
  const [discoveryMounted, setDiscoveryMounted] = useState(false);
  const [discoveryActive, setDiscoveryActive] = useState(false);
  const planetExperienceActive = originExperienceActive || nexusExperienceActive ||
    commandExperienceActive || innovationExperienceActive || certificationsActive || discoveryActive;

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
    const updateMotion = () => setReducedMotion(media.matches);
    media.addEventListener("change", updateMotion);
    return () => {
      media.removeEventListener("change", updateMotion);
      sequence.kill();
      flightTimeline.current?.kill();
      planetTimeline.current?.kill();
      timeline.current = null;
    };
  }, []);

  const skipIntro = () => {
    timeline.current?.progress(1);
  };

  const enterUniverse = () => {
    if (transitioning || mode === "explore") return;
    const greeting = visit.current ? "returning" : recordUniverseEntry();
    visit.current = greeting;
    dispatchHost({ phase: "welcoming", visit: greeting });
    setWelcomeMessage(greetings[greeting]);
    setTransitioning(true);
    skipIntro();
    setSelected(null);
    setMode("explore");
    Object.assign(orbit.current, { theta: 0, phi: Math.PI / 2, distance: 11, focusX: 0, focusY: 0, focusZ: -6.1 });
    const launch = gsap.timeline({
      onComplete: () => {
        dispatchHost({ phase: "welcome-ended" });
        setTransitioning(false);
      },
    });
    flightTimeline.current = launch;
    launch
      .to(progress.current, { ignition: 1, duration: 0.65, ease: "power2.out" }, 0)
      .to(progress.current, { canopy: 1, duration: 0.95, ease: "sine.inOut" }, 0.35)
      .to(progress.current, { launch: 1, duration: 2.45, ease: "sine.inOut" }, 1.18)
      .to(progress.current, { cameraBlend: 1, entered: 1, shipZ: -14, duration: 2.65, ease: "sine.inOut" }, 1.95)
      .to(orbit.current, { distance: 28.5, duration: 2.8, ease: "sine.inOut" }, 1.8);
    if (reducedMotion) launch.progress(1);
  };

  const selectPlanet = (planet: PlanetDestination) => {
    if (selected || transitioning || planetExperienceActive || mode !== "explore") return;
    dispatchHost({ phase: "planet-landing", planet: planet.type });
    setWelcomeMessage("");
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
    const isDiscovery = planet.id === "discovery";
    if (isDiscovery) setDiscoveryMounted(true);
    const isCertifications = planet.id === "certifications";
    if (isCertifications) { setCertificationsMounted(true); setCertificationsActive(false); }
    planetTimeline.current?.kill();
    gsap.killTweensOf(orbit.current);
    const duration = reducedMotion ? 0.01 : 1.95;
    orbit.current.theta = Math.atan2(Math.sin(orbit.current.theta), Math.cos(orbit.current.theta));
    orbit.current.pointerId = null;
    const landingFlight = gsap.timeline();
    planetTimeline.current = landingFlight;
    landingFlight.to(travel.current, { approach: 1, duration, ease: "sine.inOut" }, 0);
    landingFlight.to(orbit.current, {
      theta: 0,
      phi: 1.36,
      distance: 4.6,
      focusX: planet.position[0],
      focusY: planet.position[1],
      focusZ: planet.position[2],
      duration,
      ease: "power1.inOut",
      onComplete: () => {
        if (isOrigin) setOriginExperienceActive(true);
        if (isNexus) setNexusExperienceActive(true);
        if (isCommand) setCommandExperienceActive(true);
        if (isInnovation) setInnovationExperienceActive(true);
        if (isDiscovery) setDiscoveryActive(true);
        if (isCertifications) setCertificationsActive(true);
      },
    }, 0);
  };

  const returnToGalaxy = () => {
    dispatchHost({ phase: "exploring" });
    setSelected(null);
    setHoveredPlanet(null);
    setOriginExperienceActive(false);
    setNexusExperienceActive(false);
    setCommandExperienceActive(false);
    setInnovationExperienceActive(false);
    setCertificationsActive(false);
    setDiscoveryActive(false);
    planetTimeline.current?.kill();
    gsap.killTweensOf(orbit.current);
    const duration = reducedMotion ? 0.01 : 1.45;
    const returnFlight = gsap.timeline();
    planetTimeline.current = returnFlight;
    returnFlight.to(travel.current, { approach: 0, duration, ease: "sine.inOut" }, 0);
    returnFlight.to(orbit.current, {
      theta: 0,
      phi: Math.PI / 2,
      distance: 28.5,
      focusX: 0,
      focusY: 0,
      focusZ: -6.1,
      duration,
      ease: "power1.inOut",
    }, 0);
  };

  const returnToIntro = () => {
    if (transitioning || planetExperienceActive) return;
    setTransitioning(true);
    dispatchHost({ phase: "idle" });
    setWelcomeMessage("");
    setSelected(null);
    setHoveredPlanet(null);
    planetTimeline.current?.kill();
    gsap.killTweensOf(orbit.current);
    const flight = gsap.timeline({ onComplete: () => { setMode("intro"); setTransitioning(false); } });
    flightTimeline.current = flight;
    flight
      .to(travel.current, { approach: 0, duration: 1.7 }, 0)
      .to(progress.current, { cameraBlend: 0, entered: 0, shipZ: 0.4, duration: 1.85, ease: "power2.inOut" }, 0)
      .to(progress.current, { launch: 0, duration: 1.95, ease: "power2.inOut" }, 0.15)
      .to(progress.current, { canopy: 0, ignition: 0, duration: 0.6, ease: "power2.inOut" }, 1.95);
    if (reducedMotion) flight.progress(1);
  };

  const onSpeech = (playback: HostSpeech, active: boolean) => {
    dispatchHost(active ? { phase: "speaking", context, playback } : { phase: "speech-ended", playback });
  };
  const companion = (planet: Planet, active: boolean) => active
    ? <PlanetCompanion key={planet} planet={planet} host={host} pointer={pointer} reducedMotion={reducedMotion} onSpeech={onSpeech} />
    : undefined;

  return (
    <main
      className={`cinematic-shell ${selected ? "has-destination" : ""} ${mode === "explore" ? "is-exploring" : ""} ${transitioning ? "is-transitioning" : ""}`}
      style={{ touchAction: mode === "explore" && !planetExperienceActive ? "none" : "auto" }}
      onPointerDown={(event) => {
        if (mode !== "explore" || transitioning || selected || !(event.target instanceof HTMLCanvasElement)) return;
        orbit.current.pointerId = event.pointerId;
        orbit.current.lastX = event.clientX;
        orbit.current.lastY = event.clientY;
      }}
      onPointerLeave={() => { pointer.current.x = 0; pointer.current.y = 0; }}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") {
          pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
          pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
        }
        if (mode === "explore" && orbit.current.pointerId === event.pointerId) {
          const deltaX = event.clientX - orbit.current.lastX;
          const deltaY = event.clientY - orbit.current.lastY;
          orbit.current.theta -= deltaX * 0.006;
          orbit.current.phi = THREE.MathUtils.clamp(orbit.current.phi - deltaY * 0.006, 0.32, Math.PI - 0.32);
          orbit.current.lastX = event.clientX;
          orbit.current.lastY = event.clientY;
        }
      }}
      onPointerUp={(event) => { if (orbit.current.pointerId === event.pointerId) orbit.current.pointerId = null; }}
      onPointerCancel={(event) => { if (orbit.current.pointerId === event.pointerId) orbit.current.pointerId = null; }}
      onWheel={(event) => {
        if (mode !== "explore" || transitioning || selected || planetTimeline.current?.isActive()) return;
        gsap.to(orbit.current, { distance: THREE.MathUtils.clamp(orbit.current.distance + event.deltaY * 0.012, 4, 28), duration: 0.22, ease: "power2.out" });
      }}
    >
      <Canvas
        className="cinematic-canvas"
        camera={{ position: [0, 0, 15], fov: 52, near: 0.1, far: 100 }}
        dpr={lowQuality ? 1 : [1, 1.5]}
        frameloop={planetExperienceActive ? "demand" : "always"}
        gl={{ antialias: !lowQuality, alpha: false, powerPreference: "high-performance" }}
        shadows={lowQuality ? false : "soft"}
        fallback={<div className="scene-fallback">3D view unavailable. Your portfolio can still be explored with the navigation panel.</div>}
      >
        <Suspense fallback={null}>
          <Scene progress={progress} travel={travel} pointer={pointer} orbit={orbit} onSelect={selectPlanet} onFocus={setHoveredPlanet} mode={mode} host={host} lowQuality={lowQuality} reducedMotion={reducedMotion} />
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
      <section className="exploration-hud" aria-label="Galaxy exploration" aria-hidden={mode !== "explore" || planetExperienceActive} inert={mode !== "explore" || transitioning || planetExperienceActive}>
        <div className="orbit-sidebar">
          <div className="exploration-heading">
            <p className="cinematic-kicker"><span /> GALAXY NAVIGATION</p>
            <p className="exploration-instruction">DRAG TO ORBIT <i /> SCROLL TO ZOOM</p>
          </div>
          <nav className="planet-navigation-tray" aria-label="Portfolio sections">
            <span className="planet-navigation-heading">EXPLORE MY UNIVERSE</span>
            {destinations.map((planet, index) => <button type="button" key={planet.id} className={selected?.id === planet.id ? "is-active" : ""} onClick={() => selectPlanet({ ...planet, position: planetPositionAt(planet, progress.current.orbitTime, window.innerWidth, window.innerHeight) })} aria-current={selected?.id === planet.id ? "page" : undefined}>
              <span className="planet-navigation-index">0{index + 1}</span><span className="planet-navigation-label">{planet.label}</span><span className="planet-navigation-planet">{planet.name}</span>
            </button>)}
          </nav>
          <div className="selected-destination" aria-live="polite">
            {selected ? <><span>DESTINATION LOCKED</span><b>{selected.label}</b><small>{selected.name}</small><p>{selected.description}</p></> : <><span>SCANNER ACTIVE</span><b>{hoveredPlanet ? destinations.find((planet) => planet.id === hoveredPlanet)?.label : "SELECT A PLANET"}</b><small>{hoveredPlanet ? destinations.find((planet) => planet.id === hoveredPlanet)?.name : "DRAG TO ORBIT · SCROLL TO ZOOM"}</small></>}
            {landing ? <p>{landing.greeting}</p> : welcomeMessage && <p>{welcomeMessage}</p>}
          </div>
        </div>
          {selected && <button className="return-button" type="button" onClick={returnToGalaxy}>RETURN TO GALAXY</button>}
          <button className="return-button return-to-intro" type="button" onClick={returnToIntro}>RETURN TO INTRO</button>
      </section>

      {mode === "intro" && !transitioning && (
        <button className="skip-button" type="button" onClick={skipIntro}>SKIP INTRO <span aria-hidden="true">↗</span></button>
      )}

      <footer className="cinematic-footer">
        <span>19°04′ N&nbsp; 72°52′ E</span>
        <span className="footer-center">DATA · TECHNOLOGY · CREATIVITY</span>
        <span>SCROLL TO EXPLORE <i /></span>
      </footer>

      {originExperienceMounted && <OriginExperience active={originExperienceActive} companion={companion("origin", originExperienceActive)} onReturn={returnToGalaxy} content={portfolioContent.about} education={portfolioContent.education} />}
      {nexusExperienceMounted && <NexusExperience active={nexusExperienceActive} companion={companion("nexus", nexusExperienceActive)} onReturn={returnToGalaxy} categories={portfolioContent.skills} />}
      {commandExperienceMounted && <CommandExperience active={commandExperienceActive} companion={companion("command", commandExperienceActive)} onReturn={returnToGalaxy} experiences={portfolioContent.experience} />}
      {innovationExperienceMounted && <InnovationExperience active={innovationExperienceActive} companion={companion("innovation", innovationExperienceActive)} onReturn={returnToGalaxy} projects={portfolioContent.projects} />}
      {discoveryMounted && <DiscoveryExperience active={discoveryActive} onReturn={returnToGalaxy} companion={companion("discovery", discoveryActive)} research={portfolioContent.research ?? []} />}
      {certificationsMounted && <CertificationsExperience active={certificationsActive} companion={companion("certifications", certificationsActive)} onReturn={returnToGalaxy} certifications={portfolioContent.certifications ?? []} />}
    </main>
  );
}
