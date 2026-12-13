import type { ReactNode } from "react";
import type { PortfolioContent } from "../../lib/portfolio/types";
import { studyFields } from "../../lib/portfolio/research";

// A decorative projection, independent of the published study data.
function NeuralProjection() {
  const nodes = Array.from({ length: 92 }, (_, i) => {
    const angle = i * 2.39996;
    const radius = Math.sqrt((i + .5) / 92);
    return [210 + 126 * radius * Math.cos(angle), 145 + 109 * radius * Math.sin(angle)];
  });
  return (
    <svg className="lab-projection" viewBox="0 0 420 290" aria-hidden="true">
      <defs>
        <radialGradient id="lab-core">
          <stop stopColor="#ddd3ff" stopOpacity=".82" />
          <stop offset=".25" stopColor="#8b5aff" stopOpacity=".43" />
          <stop offset=".83" stopColor="#40128e" stopOpacity=".12" />
          <stop offset="1" stopColor="#ad84ff" stopOpacity=".32" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#aa85ff">
        <ellipse cx="210" cy="145" rx="132" ry="116" fill="url(#lab-core)" strokeOpacity=".5" />
        <ellipse cx="210" cy="145" rx="143" ry="126" strokeDasharray="1 6" />
        {[-17, 21, 68].map(angle => <ellipse key={angle} cx="210" cy="145" rx={angle === 68 ? 134 : 197}
          ry="43" transform={`rotate(${angle} 210 145)`} strokeOpacity=".65" />)}
      </g>
      {nodes.map(([x,y], i) => (
        <g key={i}>
          {[5,8,13].map(offset => {
            const end = nodes[i + offset];
            return end && <line key={offset} x1={x} y1={y} x2={end[0]} y2={end[1]} stroke="#d7cbff" strokeWidth=".8" opacity=".42" />;
          })}
          <circle cx={x} cy={y} r={i % 4 ? 1.7 : 3} fill="#faf6ff" style={{ animationDelay: -(i % 11) * .4 + "s" }} />
        </g>
      ))}
    </svg>
  );
}

export function DiscoveryExperience({ active, onReturn, companion, research }: {
  active: boolean;
  onReturn: () => void;
  companion?: ReactNode;
  research: PortfolioContent["research"];
}) {
  return (
    <section className={`discovery-experience ${active ? "is-active" : ""}`} aria-label="Research and innovation" aria-hidden={!active} inert={!active}>
      <header className="lab-header">
        <span className="lab-brand"><i aria-hidden="true">D</i> DISCOVERY</span>
        {companion}
        <button className="discovery-return" type="button" onClick={onReturn}>&larr; RETURN TO GALAXY</button>
      </header>
      <main className="lab-main">
        <div className="lab-intro">
          <div>
            <p className="lab-label">06 / 06 &nbsp; &middot; &nbsp; RESEARCH ARCHIVE</p>
            <h1>RESEARCH <span>&amp;</span><br /> INNOVATION</h1>
          </div>
          <NeuralProjection />
        </div>
        {research.length === 0 && <p>No published research yet.</p>}
        {research.map((study, i) => {
          const record = studyFields(study);
          return (
            <article key={study.id} className="lab-card">
              <div className="lab-meta">
                <span className="lab-label">STUDY {String(i+1).padStart(2,"0")}</span>
                {record.status && <span className="lab-status">{record.status}</span>}
              </div>
              <h2>{record.title}</h2>
              {record.objective && <><h3>Objective</h3><p>{record.objective}</p></>}
              {(record.tools || record.technologies || record.details) && (
                <details>
                  <summary>Research details</summary>
                  {record.details && <p>{record.details}</p>}
                  {([["Tools used",record.tools],["Technologies",record.technologies]] as const).map(([label,value]) =>
                    value && <div className="lab-fields" key={label}><h3>{label}</h3>
                      <ul>{value.split(",").map(item=>item.trim()).filter(Boolean).map((item,index)=><li key={index}>{item}</li>)}</ul>
                    </div>)}
                </details>
              )}
            </article>
          );
        })}
      </main>
    </section>
  );
}
