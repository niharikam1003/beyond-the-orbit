"use client";

import type { ReactNode } from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useRef, useState } from "react";
import { innovationProjects, type InnovationProject } from "./innovation-content";

function HoloPanel({ position, size, color = "#a979ff" }: { position: [number, number, number]; size: [number, number, number]; color?: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} metalness={0.48} roughness={0.28} transparent opacity={0.34} />
    </mesh>
  );
}

function ERPPreview() {
  return (
    <group>
      <mesh position={[0, -0.85, 0]}><boxGeometry args={[3.7, 0.12, 2.15]} /><meshStandardMaterial color="#8c68cb" emissive="#593a93" emissiveIntensity={0.32} metalness={0.76} roughness={0.26} /></mesh>
      <mesh position={[0, 0.15, 0]}><boxGeometry args={[3.1, 1.72, 0.12]} /><meshStandardMaterial color="#14101f" emissive="#211536" emissiveIntensity={0.45} metalness={0.44} roughness={0.3} transparent opacity={0.78} /></mesh>
      <mesh position={[0, 0.15, 0.08]}><boxGeometry args={[3.17, 1.8, 0.045]} /><meshBasicMaterial color="#c0a1ff" wireframe transparent opacity={0.5} /></mesh>
      <HoloPanel position={[-0.92, 0.52, 0.17]} size={[1.1, 0.55, 0.035]} color="#8457d4" />
      <HoloPanel position={[0.43, 0.52, 0.17]} size={[1.1, 0.55, 0.035]} color="#6da6d8" />
      <HoloPanel position={[0, -0.49, 0.17]} size={[2.7, 0.52, 0.035]} color="#9f78e8" />
      {[-1.18, -0.9, -0.62, -0.34, -0.06, 0.22, 0.5, 0.78, 1.06].map((x, index) => (
        <mesh key={x} position={[x, -0.56 + (index % 3) * 0.07, 0.205]}><boxGeometry args={[0.12, 0.13 + (index % 4) * 0.06, 0.035]} /><meshBasicMaterial color={index % 3 === 0 ? "#8de3df" : "#c19cff"} toneMapped={false} /></mesh>
      ))}
      {[0, 1, 2, 3].map((index) => <mesh key={index} position={[-1.26 + index * 0.25, 0.62, 0.2]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color={index === 0 ? "#b894ff" : "#75d8cf"} toneMapped={false} /></mesh>)}
      <mesh position={[0, 0.19, -0.42]}><boxGeometry args={[2.55, 1.22, 0.05]} /><meshBasicMaterial color="#6c56a1" wireframe transparent opacity={0.2} /></mesh>
    </group>
  );
}

function TravelPreview() {
  return (
    <group>
      <mesh><sphereGeometry args={[0.92, 32, 24]} /><meshStandardMaterial color="#355a85" emissive="#163a68" emissiveIntensity={0.62} metalness={0.4} roughness={0.35} /></mesh>
      <mesh scale={1.012}><sphereGeometry args={[0.92, 20, 16]} /><meshBasicMaterial color="#a68aff" wireframe transparent opacity={0.42} /></mesh>
      <mesh rotation={[0.8, 0.2, 0.35]}><torusGeometry args={[1.22, 0.012, 5, 96]} /><meshBasicMaterial color="#a882ff" transparent opacity={0.64} /></mesh>
      <mesh rotation={[1.15, -0.4, -0.22]}><torusGeometry args={[1.43, 0.008, 5, 96]} /><meshBasicMaterial color="#70d6ec" transparent opacity={0.42} /></mesh>
      {[[-0.38,0.48,0.76],[0.53,0.25,0.78],[0.18,-0.46,0.82],[-0.68,-0.12,0.55]].map(([x,y,z], index) => (
        <group key={index} position={[x,y,z]}>
          <mesh><sphereGeometry args={[0.075, 12, 10]} /><meshBasicMaterial color={index % 2 ? "#82e5ed" : "#d5b4ff"} toneMapped={false} /></mesh>
          <mesh position={[0,-0.15,0]}><cylinderGeometry args={[0.009,0.009,0.19,6]} /><meshBasicMaterial color="#b49aff" transparent opacity={0.65} /></mesh>
        </group>
      ))}
      <group position={[1.45,0.18,-0.15]}>
        <mesh><boxGeometry args={[0.92,1.22,0.08]} /><meshStandardMaterial color="#171326" emissive="#311b53" emissiveIntensity={0.55} metalness={0.32} roughness={0.3} transparent opacity={0.88} /></mesh>
        <mesh position={[0,0,0.05]}><boxGeometry args={[0.98,1.28,0.025]} /><meshBasicMaterial color="#8b68d1" wireframe transparent opacity={0.4} /></mesh>
        {[0,1,2].map((row) => <mesh key={row} position={[0,0.34-row*0.32,0.07]}><boxGeometry args={[0.62,0.045,0.02]} /><meshBasicMaterial color={row===0 ? "#75d6e1" : "#9f7ce0"} transparent opacity={0.8} /></mesh>)}
      </group>
      <mesh position={[-1.3,1.15,0]}><sphereGeometry args={[0.15,16,12]} /><meshBasicMaterial color="#7addf1" transparent opacity={0.28} toneMapped={false} /></mesh>
    </group>
  );
}

function InventoryPreview() {
  const rackX = [-0.95, 0, 0.95];
  const boxes = [[-0.68,0.24,0.28],[-0.22,0.25,0.42],[0.15,0.25,0.28],[0.67,0.25,0.42],[-0.55,-0.37,0.42],[0.02,-0.37,0.28],[0.54,-0.37,0.4]] as const;
  return (
    <group>
      <mesh position={[-0.2,-0.82,0]}><boxGeometry args={[3.3,0.1,1.7]} /><meshStandardMaterial color="#9c78d5" emissive="#5b3e8f" emissiveIntensity={0.3} metalness={0.8} roughness={0.28} /></mesh>
      {rackX.map((x) => <group key={x}>
        {[-0.68,0.05,0.76].map((y) => <mesh key={y} position={[x,y,-0.05]}><boxGeometry args={[0.065,0.08,0.95]} /><meshStandardMaterial color="#bdafd2" metalness={0.84} roughness={0.26} /></mesh>)}
        {[-0.32,0.48].map((y) => <mesh key={y} position={[x,y,-0.05]}><boxGeometry args={[0.065,0.78,0.08]} /><meshStandardMaterial color="#8e75b0" metalness={0.78} roughness={0.3} /></mesh>)}
      </group>)}
      {boxes.map(([x,y,size], index) => <mesh key={index} position={[x,y,0.08]}><boxGeometry args={[size,0.3,size*0.8]} /><meshStandardMaterial color={index%2 ? "#7753b0" : "#6987aa"} emissive={index%2 ? "#45236f" : "#263c5e"} emissiveIntensity={0.45} metalness={0.52} roughness={0.34} /></mesh>)}
      <group position={[1.7,0.1,0.02]}>
        <mesh><boxGeometry args={[0.75,1.45,0.08]} /><meshStandardMaterial color="#14101d" emissive="#29183f" emissiveIntensity={0.42} metalness={0.35} roughness={0.3} transparent opacity={0.9} /></mesh>
        <mesh position={[0,0,0.05]}><boxGeometry args={[0.81,1.51,0.025]} /><meshBasicMaterial color="#b193e7" wireframe transparent opacity={0.38} /></mesh>
        {[0,1,2,3].map((index) => <mesh key={index} position={[0,0.42-index*0.25,0.07]}><boxGeometry args={[0.45,0.035,0.02]} /><meshBasicMaterial color={index===0 ? "#83e7ce" : "#9f87d1"} /></mesh>)}
        <mesh position={[0,-0.57,0.07]}><circleGeometry args={[0.12,20]} /><meshBasicMaterial color="#a883ff" transparent opacity={0.8} /></mesh>
      </group>
      {[-1,1].map((x) => <mesh key={x} position={[x*1.82,-0.68,0.05]}><sphereGeometry args={[0.055,12,8]} /><meshBasicMaterial color={x<0 ? "#81e0cf" : "#f2c67b"} toneMapped={false} /></mesh>)}
    </group>
  );
}

function PreviewScene({ projectId }: { projectId: string }) {
  const object = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (object.current) {
      object.current.rotation.y = Math.sin(clock.elapsedTime * 0.24) * 0.075;
      object.current.position.y = Math.sin(clock.elapsedTime * 0.65) * 0.045;
    }
  });
  return (
    <>
      <color attach="background" args={["#080612"]} />
      <ambientLight intensity={1.1} color="#c6b4ff" />
      <pointLight position={[3,4,5]} intensity={18} color="#b593ff" distance={16} />
      <pointLight position={[-4,-2,1]} intensity={10} color="#64c8e3" distance={13} />
      <group ref={object}>
        {projectId === "erp-order-to-cash" ? <ERPPreview /> : projectId === "travel-essential-app" ? <TravelPreview /> : <InventoryPreview />}
      </group>
      <OrbitControls enableDamping dampingFactor={0.08} enablePan={false} minDistance={4.5} maxDistance={10} rotateSpeed={0.65} />
    </>
  );
}

function ProjectPreview({ project }: { project: InnovationProject }) {
  return (
    <div className="innovation-preview-stage">
      <Canvas camera={{ position: [4.1, 3.1, 7.2], fov: 42, near: 0.1, far: 40 }} dpr={[1,1.25]} gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}>
        <Suspense fallback={null}><PreviewScene projectId={project.id} /></Suspense>
      </Canvas>
      <div className="innovation-preview-tag"><span /> LIVE HOLOGRAPHIC MODEL</div>
      <p className="innovation-preview-instruction">DRAG TO ORBIT <i /> SCROLL TO ZOOM</p>
    </div>
  );
}

export function InnovationExperience({ active, onReturn, companion, projects = innovationProjects }: { active: boolean; onReturn: () => void; companion?: ReactNode; projects?: InnovationProject[] }) {
  const safeProjects = projects;
  const [selectedId, setSelectedId] = useState(safeProjects[0]?.id ?? "");
  const [caseStudyId, setCaseStudyId] = useState<string | null>(null);
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const selected = safeProjects.find((item) => item.id === selectedId) ?? safeProjects[0];
  const caseStudy = safeProjects.find((item) => item.id === caseStudyId) ?? null;

  useEffect(() => () => { if (closeTimer.current !== null) window.clearTimeout(closeTimer.current); }, []);
  useEffect(() => {
    if (!caseStudy || !caseStudyOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") closeCaseStudy(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [caseStudy, caseStudyOpen]);

  const selectProject = (projectId: string) => setSelectedId(projectId);
  const openCaseStudy = (projectId: string) => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setCaseStudyId(projectId);
    setSelectedId(projectId);
    setCaseStudyOpen(true);
  };
  const closeCaseStudy = () => {
    setCaseStudyOpen(false);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => { setCaseStudyId(null); closeTimer.current = null; }, 250);
  };
  const returnToGalaxy = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setCaseStudyId(null);
    setCaseStudyOpen(false);
    onReturn();
  };

  return (
    <section className={`innovation-experience ${active ? "is-active" : ""}`} aria-label="Innovation lab: Academic project showcase" aria-hidden={!active} inert={!active}>
      <div className="innovation-atmosphere" aria-hidden="true" />
      <header className="innovation-header">
        <a className="innovation-wordmark" href="#innovation-home" aria-label="Innovation lab home"><span>I</span> INNOVATION / PROJECT LAB</a>
        {companion}
        <button className="innovation-return" type="button" onClick={returnToGalaxy}><span aria-hidden="true">←</span> RETURN TO GALAXY</button>
      </header>

      <main className="innovation-main" id="innovation-home">
        <div className="innovation-intro">
          <p className="innovation-eyebrow"><i /> PROJECT ARCHIVE <b>04 / 05</b></p>
          <h1>PROJECTS</h1>
          <p>Selected project work, presented as interactive holographic models.</p>
        </div>

        {selected ? <>
        <div className="innovation-gallery">
          <section className="innovation-preview-column" aria-label={`${selected.title} three-dimensional preview`}>
            <ProjectPreview project={selected} />
            <div className="innovation-preview-caption">
              <span>PROJECT {selected.number} · {selected.date}</span>
              <h2>{selected.title}</h2>
              <p>{selected.overview}</p>
              <div className="innovation-tech-stack" aria-label="Technology stack">{selected.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
              <button className="innovation-case-study-button" type="button" onClick={() => openCaseStudy(selected.id)}>OPEN CASE STUDY <i aria-hidden="true">↗</i></button>
            </div>
          </section>

          <section className="innovation-project-list" aria-label="Select a project">
            <div className="innovation-list-heading"><span>PROJECT FILES</span><b>03 RECORDS</b></div>
            {safeProjects.map((project) => (
              <button key={project.id} type="button" aria-pressed={selected.id === project.id} className={`innovation-project-card ${selected.id === project.id ? "is-selected" : ""}`} onClick={() => selectProject(project.id)}>
                <span className="innovation-project-number">{project.number} <i /> {project.date}</span>
                <b>{project.title}</b>
                <small>{project.overview}</small>
                <span className="innovation-card-tech">{project.technologies.map((technology) => <em key={technology}>{technology}</em>)}</span>
                <span className="innovation-card-select">{selected.id === project.id ? "PREVIEW ACTIVE" : "SELECT PROJECT"} <i aria-hidden="true">↗</i></span>
              </button>
            ))}
          </section>
        </div>
        <p className="innovation-lab-note">3D MODELS ARE VISUAL INTERPRETATIONS OF THE PROJECTS.</p>
        </> : <p>No projects have been published yet.</p>}
      </main>

      {caseStudy && (
        <div className={`innovation-case-backdrop ${caseStudyOpen ? "is-open" : ""}`} aria-hidden={!caseStudyOpen} inert={!caseStudyOpen} onMouseDown={(event) => { if (event.target === event.currentTarget) closeCaseStudy(); }}>
          <article className="innovation-case-panel" role="dialog" aria-modal="true" aria-labelledby="innovation-case-title">
            <div className="innovation-case-topline"><span>CASE STUDY · PROJECT {caseStudy.number}</span><button type="button" aria-label="Close case study" onClick={closeCaseStudy}>×</button></div>
            <p className="innovation-case-date">{caseStudy.date} · ACADEMIC PROJECT</p>
            <h2 id="innovation-case-title">{caseStudy.title}</h2>
            <section><h3>01 / PROJECT OVERVIEW</h3><p>{caseStudy.overview}</p></section>
            <section><h3>02 / PROBLEM &amp; PURPOSE</h3><p className="innovation-placeholder">{caseStudy.purpose}</p></section>
            <section><h3>03 / TECHNOLOGIES USED</h3><div className="innovation-tech-stack">{caseStudy.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></section>
            <section><h3>04 / KEY FEATURES</h3><ul>{caseStudy.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
            <section><h3>05 / MY IMPLEMENTATION &amp; CONTRIBUTION</h3><p className="innovation-placeholder">{caseStudy.contribution}</p></section>
            <section><h3>06 / WHAT I LEARNED</h3><p className="innovation-placeholder">{caseStudy.learning}</p></section>
            <button className="innovation-close-case" type="button" onClick={closeCaseStudy}>BACK TO PROJECT GALLERY</button>
          </article>
        </div>
      )}
    </section>
  );
}
