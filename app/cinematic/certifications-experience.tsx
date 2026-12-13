"use client";

import type { ReactNode } from "react";

import type { CertificationRecord } from "../../lib/portfolio/types";

export function CertificationsExperience({
  active,
  onReturn,
  companion,
  certifications,
}: {
  active: boolean;
  onReturn: () => void;
  companion?: ReactNode;
  certifications: CertificationRecord[];
}) {
  return (
    <section className={`certifications-experience ${active ? "is-active" : ""}`} aria-label="Certifications" aria-hidden={!active} inert={!active}>
      <div className="certifications-atmosphere" aria-hidden="true" />
      <header className="certifications-header">
        <a className="certifications-wordmark" href="#certifications-home"><span>C</span> CERTIFICATIONS / CREDENTIALS</a>
        {companion}
        <button className="certifications-return" type="button" onClick={onReturn}>← RETURN TO GALAXY</button>
      </header>
      <main className="certifications-main" id="certifications-home">
        <div className="certifications-intro">
          <p className="certifications-eyebrow"><i /> PROFESSIONAL DEVELOPMENT <b>05 / 05</b></p>
          <h1>CERTIFICATIONS</h1>
          <p>Previously earned credentials. Issue dates do not indicate current validity.</p>
        </div>
        {certifications.length ? (
          <div className="certification-grid">
            {certifications.map((certificate) => (
              <article className="certification-card" key={certificate.id}>
                {certificate.imageUrl && <img className="certification-image" src={certificate.imageUrl} alt={`${certificate.name} certificate`} loading="lazy" />}
                <div className="certification-card-content">
                  <span className="certification-card-label">{certificate.category || "CERTIFICATE"}</span>
                  <h2>{certificate.name}</h2>
                  <p className="certification-issuer">{certificate.issuer}</p>
                  {certificate.issueDate && <p className="certification-date">Issued {certificate.issueDate}</p>}
                  {certificate.platform && <p className="certification-date">Platform {certificate.platform}</p>}
                  {certificate.credentialId && <p className="certification-date">Credential ID {certificate.credentialId}</p>}
                  {certificate.credentialLink && <a className="certification-link" href={certificate.credentialLink} target="_blank" rel="noreferrer">VIEW CREDENTIAL <span aria-hidden="true">↗</span></a>}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="certifications-empty">Certifications will appear here as they are added.</p>}
      </main>
    </section>
  );
}
