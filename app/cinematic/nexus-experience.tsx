"use client";

import type { ReactNode } from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, useState } from "react";
import { nexusCategories } from "./nexus-content";
import type { NexusCategory } from "./nexus-content";

const technologyMarks: Record<string, string> = {
  Python: "Py", Java: "J", JavaScript: "JS", PHP: "PHP", SQL: "SQL", MySQL: "My",
  PostgreSQL: "PG", "Power BI": "BI", Excel: "X", Pandas: "Pd", Matplotlib: "M",
  HTML: "<> ", CSS: "#", Bootstrap: "B", React: "R", "Next.js": "N",
  "Machine Learning": "ML", "Decision Trees": "DT", "Data Analysis": "DA",
  Git: "Git", GitHub: "GH", "VS Code": "VS", XAMPP: "X", "Jupyter Notebook": "J",
};

function DataVisual() {
  const bars = [0.65, 1.18, 0.82, 1.55, 1.05, 1.78, 1.3];
  return (
    <group position={[-1.35, -0.8, 0]}>
      <mesh position={[1.35, 0, 0]}><boxGeometry args={[3.05, 0.035, 0.035]} /><meshBasicMaterial color="#9270da" transparent opacity={0.68} /></mesh>
      {bars.map((height, index) => <mesh key={index} position={[index * 0.42, height / 2, 0]}><boxGeometry args={[0.19, height, 0.22]} /><meshStandardMaterial color={index === 5 ? "#9fe1ed" : "#a883ee"} emissive={index === 5 ? "#398094" : "#6034a0"} emissiveIntensity={0.7} metalness={0.55} roughness={0.24} /></mesh>)}
      <mesh position={[1.25, 1.55, -0.16]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.68, 0.035, 8, 56, Math.PI * 1.64]} /><meshBasicMaterial color="#8be1ea" toneMapped={false} /></mesh>
      {[0, 1, 2].map((row) => <mesh key={row} position={[1.27, -0.25 - row * 0.22, -0.18]}><boxGeometry args={[2.7 - row * 0.35, 0.025, 0.02]} /><meshBasicMaterial color="#aa8bec" transparent opacity={0.3} /></mesh>)}
    </group>
  );
}

function WebVisual() {
  return (
    <group>
      <mesh><boxGeometry args={[3.35, 2.18, 0.12]} /><meshStandardMaterial color="#110d1c" emissive="#2a1945" emissiveIntensity={0.6} metalness={0.55} roughness={0.27} transparent opacity={0.88} /></mesh>
      <mesh position={[0, 0, 0.08]}><boxGeometry args={[3.45, 2.28, 0.035]} /><meshBasicMaterial color="#b49aff" wireframe transparent opacity={0.55} /></mesh>
      <mesh position={[0, 0.75, 0.13]}><boxGeometry args={[3.08, 0.035, 0.02]} /><meshBasicMaterial color="#91d8ed" /></mesh>
      {[-1.35, -1.16, -0.97].map((x, index) => <mesh key={x} position={[x, 0.91, 0.13]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color={index === 0 ? "#d0a7ff" : "#86dce6"} toneMapped={false} /></mesh>)}
      <mesh position={[-0.82, -0.08, 0.14]}><boxGeometry args={[0.9, 1.25, 0.025]} /><meshBasicMaterial color="#754fb1" wireframe transparent opacity={0.62} /></mesh>
      {[-0.37, -0.08, 0.21, 0.48].map((y, index) => <mesh key={y} position={[0.58, y, 0.15]}><boxGeometry args={[index === 0 ? 1.2 : 1.52 - (index % 2) * 0.38, 0.045, 0.02]} /><meshBasicMaterial color={index === 0 ? "#8de2e9" : "#b190ed"} transparent opacity={0.72} /></mesh>)}
      <mesh position={[0.95, -0.72, 0.15]}><boxGeometry args={[0.62, 0.23, 0.025]} /><meshBasicMaterial color="#9f77e2" transparent opacity={0.7} /></mesh>
    </group>
  );
}

function NetworkVisual() {
  const nodes: [number, number, number][] = [
    [-1.65, 0.68, 0], [-1.65, 0, 0.05], [-1.65, -0.68, 0], [-0.55, 0.94, 0.05], [-0.55, 0.32, -0.05], [-0.55, -0.32, 0.05], [-0.55, -0.94, -0.05], [0.55, 0.68, 0], [0.55, 0, 0.05], [0.55, -0.68, 0], [1.65, 0.32, -0.05], [1.65, -0.32, 0.05],
  ];
  const links = [[0,3],[0,4],[1,4],[1,5],[2,5],[2,6],[3,7],[3,8],[4,7],[4,8],[4,9],[5,7],[5,8],[5,9],[6,8],[6,9],[7,10],[8,10],[8,11],[9,11]];
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    links.forEach(([from, to]) => { points.push(new THREE.Vector3(...nodes[from]), new THREE.Vector3(...nodes[to])); });
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);
  return (
    <group>
      <lineSegments geometry={geometry}><lineBasicMaterial color="#9574d7" transparent opacity={0.62} /></lineSegments>
      {nodes.map((position, index) => <mesh key={index} position={position}><sphereGeometry args={[index === 8 ? 0.15 : 0.09, 14, 10]} /><meshStandardMaterial color={index === 8 ? "#c3a4ff" : "#88dfea"} emissive={index === 8 ? "#8e56e0" : "#348c9e"} emissiveIntensity={index === 8 ? 1.25 : 0.8} metalness={0.42} roughness={0.18} /></mesh>)}
      <mesh position={[0, 0, -0.28]}><torusGeometry args={[1.72, 0.012, 5, 80]} /><meshBasicMaterial color="#ba9bff" transparent opacity={0.42} /></mesh>
    </group>
  );
}

function ToolsVisual() {
  return (
    <group>
      <mesh><torusGeometry args={[0.86, 0.16, 10, 12]} /><meshStandardMaterial color="#b9a3dc" emissive="#673da0" emissiveIntensity={0.65} metalness={0.78} roughness={0.24} /></mesh>
      <mesh><torusGeometry args={[0.48, 0.035, 7, 48]} /><meshBasicMaterial color="#90dce8" toneMapped={false} /></mesh>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.cos(index * Math.PI / 4) * 1.08, Math.sin(index * Math.PI / 4) * 1.08, 0]} rotation={[0, 0, index * Math.PI / 4]}><boxGeometry args={[0.2, 0.11, 0.2]} /><meshStandardMaterial color={index % 2 ? "#a88ae2" : "#92dce7"} emissive="#51377c" emissiveIntensity={0.48} metalness={0.72} roughness={0.23} /></mesh>)}
      {[[-1.65, 0.35, 0.1], [1.58, -0.55, -0.12], [1.1, 1.02, -0.18]].map((position, index) => <mesh key={index} position={position as [number, number, number]}><dodecahedronGeometry args={[0.23, 0]} /><meshStandardMaterial color="#b9a1e7" emissive="#643ca1" emissiveIntensity={0.48} metalness={0.64} roughness={0.26} /></mesh>)}
    </group>
  );
}

function ProgrammingVisual() {
  return (
    <group>
      <mesh><boxGeometry args={[2.25, 1.55, 0.13]} /><meshStandardMaterial color="#100d1a" emissive="#321c51" emissiveIntensity={0.55} metalness={0.58} roughness={0.25} transparent opacity={0.86} /></mesh>
      <mesh><boxGeometry args={[2.35, 1.65, 0.035]} /><meshBasicMaterial color="#b69aff" wireframe transparent opacity={0.58} /></mesh>
      <mesh position={[0, 0.48, 0.09]}><boxGeometry args={[2.04, 0.035, 0.02]} /><meshBasicMaterial color="#7fd7e4" /></mesh>
      {[-0.5, -0.2, 0.12, 0.42].map((y, index) => <group key={y} position={[-0.55 + (index % 2) * 0.14, y, 0.1]}><mesh><boxGeometry args={[1.2 - (index % 2) * 0.28, 0.045, 0.02]} /><meshBasicMaterial color={index === 0 ? "#d1a6ff" : "#8fe1e8"} transparent opacity={0.78} /></mesh><mesh position={[0.78, 0, 0]}><boxGeometry args={[0.32, 0.045, 0.02]} /><meshBasicMaterial color="#a382df" transparent opacity={0.58} /></mesh></group>)}
      <mesh position={[0, -0.96, -0.12]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.35, 0.018, 5, 72]} /><meshBasicMaterial color="#9471d9" transparent opacity={0.7} /></mesh>
    </group>
  );
}

function FloatingTechnologyIcons({ count }: { count: number }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const positions: [number, number, number][] = [[-2.22, 0.98, 0.38], [-2.48, -0.77, 0.18], [2.2, 0.92, 0.12], [2.43, -0.75, 0.35], [0, -1.52, 0.65]];
  useFrame(({ clock }, delta) => refs.current.forEach((icon, index) => {
    if (!icon) return;
    icon.rotation.x += delta * (0.12 + index * 0.018);
    icon.rotation.y += delta * (0.22 + index * 0.025);
    icon.position.y = positions[index][1] + Math.sin(clock.elapsedTime * 0.72 + index) * 0.055;
  }));
  return <>{positions.slice(0, count).map((position, index) => <group key={index} ref={(value) => { refs.current[index] = value; }} position={position}>
    <mesh><octahedronGeometry args={[0.17 + (index % 2) * 0.025, 0]} /><meshStandardMaterial color={index % 2 ? "#c0a0f4" : "#8ce0e9"} emissive={index % 2 ? "#7844ba" : "#347e90"} emissiveIntensity={0.95} metalness={0.58} roughness={0.2} /></mesh>
    <mesh><torusGeometry args={[0.27, 0.012, 5, 28]} /><meshBasicMaterial color="#cfb3ff" transparent opacity={0.78} toneMapped={false} /></mesh>
    <mesh scale={1.45}><sphereGeometry args={[0.18, 12, 10]} /><meshBasicMaterial color="#a178e3" transparent opacity={0.075} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
  </group>)}</>;
}

function NexusScene({ categoryId }: { categoryId: string }) {
  const model = useRef<THREE.Group>(null);
  const stars = useMemo(() => {
    const values = new Float32Array(84 * 3);
    for (let index = 0; index < 84; index += 1) {
      const angle = index * 2.399;
      const radius = 2.7 + (index % 7) * 0.31;
      values[index * 3] = Math.cos(angle) * radius;
      values[index * 3 + 1] = Math.sin(angle * 1.37) * 1.8;
      values[index * 3 + 2] = -1.2 - (index % 5) * 0.17;
    }
    return values;
  }, []);
  useFrame(({ clock }, delta) => {
    if (!model.current) return;
    model.current.rotation.y += delta * 0.095;
    model.current.position.y = Math.sin(clock.elapsedTime * 0.58) * 0.055;
  });
  return (
    <>
      <ambientLight intensity={1.25} color="#c9b8ff" />
      <pointLight position={[2.8, 3.2, 4]} intensity={20} color="#aa7aff" distance={12} />
      <pointLight position={[-3, -2, 2]} intensity={10} color="#65d1e5" distance={10} />
      <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry><pointsMaterial color="#cbb4ff" size={0.028} sizeAttenuation transparent opacity={0.75} depthWrite={false} /></points>
      <FloatingTechnologyIcons count={5} />
      <group ref={model}>
        {categoryId === "programming" && <ProgrammingVisual />}
        {categoryId === "analytics" && <DataVisual />}
        {categoryId === "web-development" && <WebVisual />}
        {categoryId === "ai-ml" && <NetworkVisual />}
        {categoryId === "tools" && <ToolsVisual />}
      </group>
      <OrbitControls enableDamping dampingFactor={0.09} enablePan={false} enableZoom={false} rotateSpeed={0.5} minPolarAngle={Math.PI * 0.3} maxPolarAngle={Math.PI * 0.7} />
    </>
  );
}

export function NexusExperience({ active, onReturn, companion, categories = nexusCategories }: { active: boolean; onReturn: () => void; companion?: ReactNode; categories?: NexusCategory[] }) {
  const safeCategories = useMemo(() => categories.filter((item) => item.skills.length), [categories]);
  const [categoryId, setCategoryId] = useState(safeCategories[0]?.id ?? "");
  const [skillId, setSkillId] = useState(safeCategories[0]?.skills[0]?.id ?? "");
  const category = useMemo(() => safeCategories.find((item) => item.id === categoryId) ?? safeCategories[0], [safeCategories, categoryId]);
  const skill = category?.skills.find((item) => item.id === skillId) ?? category?.skills[0];

  const chooseCategory = (nextCategoryId: string) => {
    const nextCategory = safeCategories.find((item) => item.id === nextCategoryId);
    if (!nextCategory) return;
    setCategoryId(nextCategory.id);
    setSkillId(nextCategory.skills[0].id);
  };

  return (
    <section className={`nexus-experience ${active ? "is-active" : ""}`} aria-label="Nexus planet: Skills and Technology" aria-hidden={!active} inert={!active}>
      <div className="nexus-atmosphere" aria-hidden="true" />
      <header className="nexus-header">
        <a className="nexus-wordmark" href="#nexus-home" aria-label="Nexus skills home"><span>N</span> NEXUS / SKILLS</a>
        {companion}
        <button className="nexus-return" type="button" onClick={onReturn}><span aria-hidden="true">←</span> RETURN TO GALAXY</button>
      </header>

      <main className="nexus-main" id="nexus-home">
        <div className="nexus-intro">
          <p className="nexus-eyebrow"><i /> KNOWLEDGE SYSTEM <b>02 / 06</b></p>
          <h1>SKILLS <em>&amp; TECHNOLOGY</em></h1>
          <p>Tools, languages, and methods across my technology orbit.</p>
        </div>

        {category && skill ? <>
        <nav className="nexus-categories" aria-label="Skill categories">
          {safeCategories.map((item) => (
            <button key={item.id} type="button" aria-pressed={category.id === item.id} className={category.id === item.id ? "is-selected" : ""} onClick={() => chooseCategory(item.id)}>
              <span>{item.eyebrow}</span>{item.name}
            </button>
          ))}
        </nav>

        <div className="nexus-workspace">
          <section className="nexus-skill-browser" aria-label={`${category.name} skills`}>
            <div className="nexus-hologram" aria-label={`${category.name} three-dimensional technology visualization`}>
              {active && (
                <Canvas camera={{ position: [0, 0, 7.2], fov: 37, near: 0.1, far: 30 }} dpr={[1, 1.2]} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}>
                  <NexusScene categoryId={category.id} />
                </Canvas>
              )}
              <div className="nexus-hologram-readout" aria-live="polite">
                <span className="nexus-hologram-status"><i /> LIVE KNOWLEDGE FIELD</span>
                <b>{skill.name}</b>
                <small>{category.eyebrow} / HOLOGRAPHIC MODEL</small>
              </div>
              <div className="nexus-floating-technologies" aria-label={`${category.name} technology shortcuts`}>
                {category.skills.slice(0, 5).map((item, index) => (
                  <button key={item.id} type="button" title={`Open ${item.name}`} aria-pressed={skill.id === item.id} className={`nexus-tech-chip nexus-tech-chip-${index + 1} ${skill.id === item.id ? "is-selected" : ""}`} onClick={() => setSkillId(item.id)}>
                    <i>{technologyMarks[item.name] ?? item.name.slice(0, 2)}</i><span>{item.name}</span>
                  </button>
                ))}
              </div>
              <span className="nexus-hologram-instruction">DRAG TO ROTATE <i /> {String(category.skills.length).padStart(2, "0")} TECHNOLOGIES</span>
            </div>
            <div className="nexus-section-heading"><span>{category.eyebrow}</span><b>{String(category.skills.length).padStart(2, "0")} TECHNOLOGIES</b></div>
            <div className="nexus-skill-grid">
              {category.skills.map((item, index) => (
                <button key={item.id} type="button" aria-pressed={skill.id === item.id} className={`nexus-skill-card ${skill.id === item.id ? "is-selected" : ""}`} onClick={() => setSkillId(item.id)}>
                  <span className="nexus-skill-index">{String(index + 1).padStart(2, "0")}</span>
                  <b>{item.name}</b>
                  <small>{item.summary}</small>
                  <i aria-hidden="true">↗</i>
                </button>
              ))}
            </div>
          </section>

          <aside key={skill.id} className="nexus-detail-panel" aria-live="polite" aria-labelledby="nexus-skill-title">
            <p className="nexus-eyebrow"><i /> SKILL PROFILE <b>{category.name.toUpperCase()}</b></p>
            <h2 id="nexus-skill-title">{skill.name}</h2>
            <p className="nexus-skill-summary">{skill.summary}</p>
            <div className="nexus-detail-rule" />
            <h3>OVERVIEW</h3>
            <p>{skill.details}</p>
            <h3>HOW IT IS USED</h3>
            <p>{skill.use}</p>
            {skill.relatedProjects.length > 0 && (
              <div className="nexus-project-links">
                <h3>RELATED PROJECTS</h3>
                {skill.relatedProjects.map((project) => <span key={project}>{project}</span>)}
              </div>
            )}
            <span className="nexus-detail-coordinate">NEXUS ARCHIVE · {skill.id.toUpperCase()}</span>
          </aside>
        </div>
        </> : <p>No skills have been published yet.</p>}
      </main>
    </section>
  );
}
