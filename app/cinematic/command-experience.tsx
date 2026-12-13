"use client";

import type { ReactNode } from "react";

import { useEffect, useRef, useState } from "react";
import { commandExperiences } from "./command-content";
import type { CommandExperienceRecord } from "./command-content";

export function CommandExperience({ active, onReturn, companion, experiences = commandExperiences }: { active: boolean; onReturn: () => void; companion?: ReactNode; experiences?: CommandExperienceRecord[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const selected = experiences.find((item) => item.id === selectedId) ?? null;

  useEffect(() => () => { if (closeTimer.current !== null) window.clearTimeout(closeTimer.current); }, []);
  useEffect(() => {
    if (!selected || !detailOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") closeDetail(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected, detailOpen]);

  const openDetail = (id: string) => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setSelectedId(id);
    setDetailOpen(true);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => { setSelectedId(null); closeTimer.current = null; }, 240);
  };

  const returnToGalaxy = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setSelectedId(null);
    setDetailOpen(false);
    onReturn();
  };

  return (
    <section className={`command-experience ${active ? "is-active" : ""}`} aria-label="Command mission control: Professional experience" aria-hidden={!active} inert={!active}>
      <div className="command-atmosphere" aria-hidden="true" />
      <header className="command-header">
        <a className="command-wordmark" href="#command-home" aria-label="Command mission control home"><span>C</span> COMMAND / MISSION CONTROL</a>
        {companion}
        <button className="command-return" type="button" onClick={returnToGalaxy}><span aria-hidden="true">←</span> RETURN TO GALAXY</button>
      </header>

      <main className="command-main" id="command-home">
        <div className="command-intro">
          <p className="command-eyebrow"><i /> PROFESSIONAL JOURNEY <b>03 / 05</b></p>
          <h1>PROFESSIONAL <em>JOURNEY</em></h1>
          <p>Mission history, team leadership, and practical work.</p>
        </div>

        <div className="command-section-label"><span>EXPERIENCE TIMELINE</span><i /> <small>SELECT A MISSION FOR DETAILS</small></div>
        <section className="command-timeline" aria-label="Professional experience timeline">
          {experiences.map((experience, index) => (
            <button key={experience.id} type="button" className="command-mission-card" onClick={() => openDetail(experience.id)} aria-haspopup="dialog">
              <span className="command-timeline-node" aria-hidden="true"><i /></span>
              <span className="command-card-index">MISSION 0{index + 1}</span>
              <b className="command-card-title">{experience.title}</b>
              <span className="command-card-role">{experience.role}</span>
              <span className="command-card-date">{experience.date}</span>
              <span className="command-card-action">OPEN MISSION FILE <i aria-hidden="true">↗</i></span>
            </button>
          ))}
        </section>

        <div className="command-bottom-note"><span>COMMAND LOG</span><p>Professional experience and responsibilities, as provided.</p></div>
      </main>

      {selected && (
        <div className={`command-detail-backdrop ${detailOpen ? "is-open" : ""}`} aria-hidden={!detailOpen} inert={!detailOpen} onMouseDown={(event) => { if (event.target === event.currentTarget) closeDetail(); }}>
          <section className="command-detail-panel" role="dialog" aria-modal="true" aria-labelledby="command-detail-title">
            <div className="command-detail-topline"><span>MISSION FILE · {selected.id.toUpperCase()}</span><button type="button" aria-label="Close experience details" onClick={closeDetail}>×</button></div>
            {selected.organization && <p className="command-detail-org">{selected.organization}</p>}
            <h2 id="command-detail-title">{selected.title}</h2>
            <p className="command-detail-role">{selected.role}</p>
            <div className="command-detail-metadata">
              <span><small>DATE</small>{selected.date}</span>
              {selected.mode && <span><small>MODE</small>{selected.mode}</span>}
            </div>
            <p className="command-detail-summary">{selected.summary}</p>
            <div className="command-detail-rule" />
            <h3>RESPONSIBILITIES &amp; CONTRIBUTIONS</h3>
            <ul>{selected.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
            <button className="command-close-detail" type="button" onClick={closeDetail}>CLOSE MISSION FILE</button>
          </section>
        </div>
      )}
    </section>
  );
}
