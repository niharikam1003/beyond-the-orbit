"use client";

import type { ReactNode } from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { originContent } from "./origin-content";
import type { PortfolioContent } from "../../lib/portfolio/types";

type ContactChannel = keyof PortfolioContent["about"]["contact"];

function ContactIcon({ type }: { type: ContactChannel }) {
  const shared = { width: 21, height: 21, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, focusable: false, "aria-hidden": true as const };
  if (type === "email") return <svg {...shared}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
  if (type === "phone") return <svg {...shared}><path d="M7 3h3l2 5-2 2a15 15 0 0 0 4 4l2-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 5 5a2 2 0 0 1 2-2Z" /></svg>;
  if (type === "linkedin") return <svg {...shared}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 10v7m0-10v.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></svg>;
  return <svg {...shared}><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.6 1.2 15 3a13.4 13.4 0 0 0-7 0C5.4 1.2 4.2 1.5 4.2 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 8 18v4" /></svg>;
}

function landShape(context: CanvasRenderingContext2D, points: Array<[number, number]>, width: number, height: number) {
  context.beginPath();
  points.forEach(([x, y], index) => {
    const px = x * width;
    const py = y * height;
    if (index === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  });
  context.closePath();
  context.fill();
  context.stroke();
}

function earthMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the Origin planet texture.");
  const { width, height } = canvas;
  const ocean = context.createLinearGradient(0, 0, width, height);
  ocean.addColorStop(0, "#152342");
  ocean.addColorStop(0.48, "#31547e");
  ocean.addColorStop(1, "#10152f");
  context.fillStyle = ocean;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(177, 205, 255, .12)";
  context.lineWidth = 2;
  for (let latitude = 0.1; latitude < 1; latitude += 0.1) {
    context.beginPath();
    context.ellipse(width / 2, latitude * height, width * 0.5, height * 0.08, 0, 0, Math.PI * 2);
    context.stroke();
  }
  for (let longitude = 0; longitude < 1; longitude += 0.125) {
    context.beginPath();
    context.ellipse(longitude * width, height / 2, width * 0.055, height / 2, 0, 0, Math.PI * 2);
    context.stroke();
  }

  const land = context.createLinearGradient(0, 0, width, height);
  land.addColorStop(0, "#91a5ae");
  land.addColorStop(0.45, "#677f91");
  land.addColorStop(1, "#415c76");
  context.fillStyle = land;
  context.strokeStyle = "rgba(205, 224, 237, .46)";
  context.lineWidth = 3;
  const continents: Array<Array<[number, number]>> = [
    [[.12,.19],[.16,.13],[.2,.15],[.22,.21],[.2,.27],[.23,.32],[.21,.4],[.19,.43],[.2,.5],[.17,.55],[.15,.49],[.14,.41],[.11,.36],[.1,.29]],
    [[.22,.52],[.26,.54],[.28,.6],[.27,.68],[.25,.77],[.23,.84],[.21,.78],[.22,.7],[.2,.63]],
    [[.43,.2],[.48,.16],[.53,.17],[.57,.2],[.58,.25],[.63,.24],[.66,.29],[.72,.28],[.77,.33],[.75,.39],[.7,.4],[.68,.46],[.62,.46],[.6,.52],[.56,.51],[.54,.46],[.49,.45],[.46,.4],[.42,.37],[.4,.3]],
    [[.54,.49],[.59,.5],[.62,.55],[.62,.63],[.6,.72],[.57,.8],[.54,.76],[.53,.67],[.51,.59]],
    [[.75,.58],[.8,.55],[.84,.58],[.86,.64],[.83,.71],[.79,.73],[.76,.68]],
    [[.4,.16],[.43,.13],[.46,.15],[.45,.19],[.42,.2]],
  ];
  continents.forEach((continent) => landShape(context, continent, width, height));
  context.fillStyle = "rgba(235, 242, 255, .7)";
  context.fillRect(0, 0, width, 28);
  context.fillRect(0, height - 30, width, 30);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function cloudMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the Origin cloud layer.");
  context.clearRect(0, 0, canvas.width, canvas.height);
  let seed = 179;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let index = 0; index < 260; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 7 + random() * 32;
    context.fillStyle = `rgba(233, 240, 255, ${0.035 + random() * 0.12})`;
    context.beginPath();
    context.ellipse(x, y, radius * (1.2 + random()), radius * 0.34, random() * 0.5, 0, Math.PI * 2);
    context.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

function stars() {
  let seed = 45;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const positions = new Float32Array(1250 * 3);
  for (let index = 0; index < 1250; index += 1) {
    const radius = 13 + random() * 27;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[index * 3 + 2] = radius * Math.cos(phi);
  }
  return positions;
}

function OriginWorld() {
  const planet = useRef<THREE.Group>(null);
  const earth = useMemo(earthMap, []);
  const clouds = useMemo(cloudMap, []);
  const starPositions = useMemo(stars, []);
  useFrame((_, delta) => {
    if (planet.current) planet.current.rotation.y += delta * 0.045;
  });

  return (
    <>
      <color attach="background" args={["#05040a"]} />
      <fog attach="fog" args={["#080512", 18, 56]} />
      <ambientLight intensity={0.8} color="#b6c9ff" />
      <directionalLight position={[-4, 5, 6]} intensity={2.5} color="#e7e4ff" />
      <pointLight position={[4, 1, -3]} intensity={30} color="#864cff" distance={22} />
      <pointLight position={[-5, -3, 2]} intensity={16} color="#5294ff" distance={18} />
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[starPositions, 3]} /></bufferGeometry>
        <pointsMaterial color="#d8d1ff" size={0.035} sizeAttenuation transparent opacity={0.82} depthWrite={false} />
      </points>
      <group ref={planet} position={[1.95, 0.15, -1.1]}>
        <mesh>
          <sphereGeometry args={[1.66, 96, 72]} />
          <meshStandardMaterial map={earth} roughness={0.76} metalness={0.12} emissive="#182743" emissiveIntensity={0.18} />
        </mesh>
        <mesh scale={1.008}>
          <sphereGeometry args={[1.66, 64, 48]} />
          <meshBasicMaterial map={clouds} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh scale={1.08}>
          <sphereGeometry args={[1.66, 64, 48]} />
          <meshBasicMaterial color="#9262ff" transparent opacity={0.075} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh scale={1.11}>
          <sphereGeometry args={[1.66, 64, 48]} />
          <meshBasicMaterial color="#6db5ff" transparent opacity={0.035} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <mesh position={[1.95, 0.15, -1.1]} rotation={[0.76, 0.1, -0.2]}>
        <torusGeometry args={[2.12, 0.008, 6, 144]} />
        <meshBasicMaterial color="#aa8aff" transparent opacity={0.42} />
      </mesh>
      <mesh position={[1.95, 0.15, -1.1]} rotation={[0.76, 0.1, -0.2]}>
        <torusGeometry args={[2.24, 0.003, 4, 144]} />
        <meshBasicMaterial color="#8ebeff" transparent opacity={0.24} />
      </mesh>
    </>
  );
}

export function OriginExperience({ active, onReturn, companion, content = originContent, education = originContent.education }: { active: boolean; onReturn: () => void; companion?: ReactNode; content?: PortfolioContent["about"]; education?: PortfolioContent["education"] }) {
  const originContent = { ...content, education };
  const safeProfileUrl = (value: string) => /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`;
  const contactLinks: Array<{ key: ContactChannel; label: string; value: string; href: string; visible: boolean }> = [
    { key: "email", label: "Email", value: originContent.contact.email.value.trim(), href: `mailto:${originContent.contact.email.value.trim()}`, visible: originContent.contact.email.visible },
    { key: "phone", label: "Phone", value: originContent.contact.phone.value.trim(), href: `tel:${originContent.contact.phone.value.trim().replace(/[^+\d]/g, "")}`, visible: originContent.contact.phone.visible },
    { key: "linkedin", label: "LinkedIn", value: originContent.contact.linkedin.value.trim(), href: safeProfileUrl(originContent.contact.linkedin.value), visible: originContent.contact.linkedin.visible },
    { key: "github", label: "GitHub", value: originContent.contact.github.value.trim(), href: safeProfileUrl(originContent.contact.github.value), visible: originContent.contact.github.visible },
  ];
  return (
    <section className={`origin-experience ${active ? "is-active" : ""}`} aria-label="Origin planet: About Me" aria-hidden={!active} inert={!active}>
      <Canvas className="origin-canvas" camera={{ position: [0, 0, 6.7], fov: 42, near: 0.1, far: 100 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }} fallback={<div className="origin-render-fallback">ORIGIN WORLD · 3D VIEW UNAVAILABLE</div>}>
        <OriginWorld />
      </Canvas>
      <div className="origin-canvas-veil" aria-hidden="true" />
      <div className="origin-scroll">
        <header className="origin-header">
          <a className="origin-wordmark" href="#origin-home" aria-label="Origin home"><span>N</span> ORIGIN / ABOUT ME</a>
          {companion}
          <button className="origin-return" type="button" onClick={onReturn}><span aria-hidden="true">←</span> RETURN TO GALAXY</button>
        </header>

        <main className="origin-content" id="origin-home">
          <section className="origin-hero" aria-labelledby="origin-title">
            <p className="origin-eyebrow"><i /> ABOUT ME <b>01 / 06</b></p>
            <h1 id="origin-title"><span className="origin-section-title">ABOUT ME</span><br /><em>{originContent.name.toUpperCase()}.</em></h1>
            <p className="origin-intro-line">{originContent.introduction}</p>
            <div className="origin-role-list">{originContent.roles.map((role) => <span key={role}>{role}</span>)}</div>
            <a className="origin-scroll-cue" href="#origin-story">EXPLORE MY STORY <span aria-hidden="true">↓</span></a>
            <div className="origin-coordinate" aria-hidden="true"><span>HOMEWORLD · {originContent.location.toUpperCase()}</span><i /></div>
          </section>

          <div className="origin-story-heading" id="origin-story">
            <div><p className="origin-eyebrow"><i /> A PERSONAL FIELD GUIDE</p><h2>THE STORY SO FAR<span>.</span></h2></div>
            <p>Every orbit begins somewhere. Here are the interests, foundations, and ambitions that define mine.</p>
          </div>

          <div className="origin-card-grid">
            <article className="origin-card origin-card-education" id="origin-education">
              <div className="origin-card-heading"><span>01</span><div><p>FOUNDATIONS</p><h3>Education</h3></div><b aria-hidden="true">✳</b></div>
              {originContent.education.length ? (
                <div className="origin-timeline">{originContent.education.map((item, index) => <div className="origin-timeline-item" key={`${item.qualification}-${index}`}><i /><small>{item.period}</small><h4>{item.qualification}</h4><p>{item.institution}</p>{item.detail && <p className="origin-card-detail">{item.detail}</p>}</div>)}</div>
              ) : <p className="origin-empty-state">Add your qualifications, institution, and dates in <code>app/cinematic/origin-content.ts</code>.</p>}
            </article>

            <article className="origin-card" id="origin-interests">
              <div className="origin-card-heading"><span>02</span><div><p>AREAS OF CURIOSITY</p><h3>Career Interests</h3></div><b aria-hidden="true">↗</b></div>
              <div className="origin-interest-list">{originContent.careerInterests.map((interest, index) => <div key={interest}><span>0{index + 1}</span>{interest}<i aria-hidden="true">↗</i></div>)}</div>
            </article>

            <article className="origin-card" id="origin-technical">
              <div className="origin-card-heading"><span>03</span><div><p>TOOLS & METHODS</p><h3>Technical Background</h3></div><b aria-hidden="true">⌘</b></div>
              {originContent.technicalBackground.length ? <div className="origin-tech-list">{originContent.technicalBackground.map((item) => <span key={item}>{item}</span>)}</div> : <p className="origin-empty-state">Add the languages, tools, and methods you use in <code>app/cinematic/origin-content.ts</code>.</p>}
            </article>

            <article className="origin-card origin-card-goals" id="origin-goals">
              <div className="origin-card-heading"><span>04</span><div><p>WHAT LIES AHEAD</p><h3>Professional Goals</h3></div><b aria-hidden="true">◎</b></div>
              {originContent.professionalGoals.length ? <ul>{originContent.professionalGoals.map((goal) => <li key={goal}>{goal}</li>)}</ul> : <p className="origin-empty-state">This space is ready for the next destination you want to work toward. Add your goals in <code>app/cinematic/origin-content.ts</code>.</p>}
            </article>
          </div>

          <section className="origin-contact" aria-labelledby="origin-contact-title">
            <div className="origin-card-heading"><span>05</span><div><p>OPEN CHANNELS</p><h2 id="origin-contact-title">CONTACT ME</h2></div><b aria-hidden="true">↗</b></div>
            {contactLinks.some((link) => link.visible && link.value) ? <div className="origin-contact-links">{contactLinks.filter((link) => link.visible && link.value).map(({ key, label, value, href }) => <a className="origin-contact-link" key={key} href={href} aria-label={`${label}: ${value}`} target={key === "linkedin" || key === "github" ? "_blank" : undefined} rel={key === "linkedin" || key === "github" ? "noreferrer" : undefined}><ContactIcon type={key} /><span>{label}</span><b>{value}</b><i aria-hidden="true">↗</i></a>)}</div> : <p className="origin-empty-state">Contact links will appear here when they are added.</p>}
          </section>

          <footer className="origin-footer"><span>END OF ORIGIN TRANSMISSION</span><a href="#origin-home">BACK TO THE SURFACE ↑</a><span>NIHARIKA MISHRA · {originContent.location.toUpperCase()}</span></footer>
        </main>
      </div>
    </section>
  );
}
