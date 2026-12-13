"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";
import { savePortfolioContent } from "./actions";
import type { PortfolioContent } from "../../lib/portfolio/types";

type Section = "about" | "education" | "experience" | "projects" | "skills" | "certifications" | "research";
type Entry = Record<string, string>;
type ContactChannel = keyof PortfolioContent["about"]["contact"];
const contactFields: Array<{ key: ContactChannel; label: string; inputType: string }> = [
  { key: "email", label: "Email address", inputType: "email" },
  { key: "phone", label: "Phone number", inputType: "tel" },
  { key: "linkedin", label: "LinkedIn URL", inputType: "url" },
  { key: "github", label: "GitHub URL", inputType: "url" },
];
const sections: Array<{ key: Section; label: string }> = [
  { key: "about", label: "About Me" }, { key: "education", label: "Education" },
  { key: "experience", label: "Experience" }, { key: "projects", label: "Projects" },
  { key: "skills", label: "Skills" }, { key: "certifications", label: "Certifications" },
  { key: "research", label: "Research archive" },
];
const empty: Record<Exclude<Section, "about">, Entry> = {
  education: { degree: "", institution: "", startYear: "", endYear: "", status: "" },
  experience: { organization: "", designation: "", joiningDate: "", endDate: "", workMode: "", responsibilities: "" },
  projects: { name: "", description: "", technologies: "", projectLink: "", githubLink: "" },
  skills: { name: "", category: "", proficiency: "" },
  certifications: { name: "", issuer: "", issueDate: "", category: "", platform: "", credentialId: "", credentialLink: "", imageUrl: "" },
  research: { title: "", objective: "", tools: "", technologies: "", status: "" },
};
const split = (value: string) => value.split(/[,\n]/).map((part) => part.trim()).filter(Boolean);
const join = (value: unknown) => Array.isArray(value) ? value.join(", ") : typeof value === "string" ? value : "";
function asString(value: unknown) { return typeof value === "string" ? value : ""; }
function researchMeta(details: string, label: string) { return details.match(new RegExp(`(?:^|\\n)${label}:\\s*([^\\n]+)`, "i"))?.[1] ?? ""; }
function researchRemainder(details: string) { return details.split("\n").filter((line) => !/^(Tools|Technologies|Status):\s*/i.test(line)).join("\n").trim(); }
function readEntries(content: PortfolioContent, section: Exclude<Section, "about">): Entry[] {
  if (section === "education") return content.education.map((item) => {
    const years = item.period.match(/\d{4}/g) ?? [];
    return { __id: `education:${content.education.indexOf(item)}`, degree: item.qualification, institution: item.institution, startYear: years[0] ?? "", endYear: years[1] ?? "", status: item.detail };
  });
  if (section === "experience") return content.experience.map((item) => {
    const dates = item.date.split(/\s*[–—-]\s*/);
    return { __id: item.id, organization: item.organization ?? item.title, designation: item.role, joiningDate: dates[0] ?? "", endDate: dates[1] ?? "", workMode: item.mode ?? "", responsibilities: [item.summary, ...item.details].filter(Boolean).join("\n") };
  });
  if (section === "projects") return content.projects.map((item) => ({ __id: item.id, name: item.title, description: item.overview, technologies: join(item.technologies), projectLink: asString((item as unknown as Entry).projectLink), githubLink: asString((item as unknown as Entry).githubLink) }));
  if (section === "skills") return content.skills.flatMap((category) => category.skills.map((skill) => ({ __id: skill.id, name: skill.name, category: category.name, proficiency: asString((skill as unknown as Entry).proficiency) })));
  if (section === "certifications") return content.certifications.map((item) => ({ __id: item.id, name: item.name, issuer: item.issuer, issueDate: item.issueDate, category: item.category ?? "", platform: item.platform ?? "", credentialId: item.credentialId ?? "", credentialLink: item.credentialLink, imageUrl: item.imageUrl ?? "" }));
  return content.research.map((item) => ({ __id: item.id, title: item.title, objective: item.summary, tools: asString((item as unknown as Entry).tools) || researchMeta(item.details, "Tools"), technologies: asString((item as unknown as Entry).technologies) || researchMeta(item.details, "Technologies"), status: asString((item as unknown as Entry).status) || researchMeta(item.details, "Status") }));
}
function writeEntries(content: PortfolioContent, section: Exclude<Section, "about">, entries: Entry[]): PortfolioContent {
  if (section === "education") return { ...content, education: entries.map((entry) => ({ ...(content.education.find((item, i) => `education:${i}` === entry.__id) ?? {}), qualification: entry.degree, institution: entry.institution, period: [entry.startYear, entry.endYear].filter(Boolean).join(" – "), detail: entry.status })) };
  if (section === "experience") return { ...content, experience: entries.map((entry, i) => {
    const old = content.experience.find((item) => item.id === entry.__id); const lines = entry.responsibilities.split("\n").map((x) => x.trim()).filter(Boolean);
    return { ...(old ?? { id: crypto.randomUUID(), title: "", role: "", date: "", summary: "", details: [] }), organization: entry.organization, title: entry.organization, role: entry.designation, date: [entry.joiningDate, entry.endDate].filter(Boolean).join(" – "), mode: entry.workMode, summary: lines[0] ?? "", details: lines.slice(1) };
  }) };
  if (section === "projects") return { ...content, projects: entries.map((entry, i) => {
    const old = content.projects.find((item) => item.id === entry.__id); return { ...(old ?? { id: crypto.randomUUID(), number: String(i + 1).padStart(2, "0"), date: "", features: [], purpose: "", contribution: "", learning: "" }), title: entry.name, overview: entry.description, technologies: split(entry.technologies), projectLink: entry.projectLink, githubLink: entry.githubLink } as PortfolioContent["projects"][number];
  }) };
  if (section === "skills") {
    const groups = new Map<string, Entry[]>(); entries.forEach((entry) => groups.set(entry.category || "Other", [...(groups.get(entry.category || "Other") ?? []), entry]));
    return { ...content, skills: [...groups.entries()].map(([name, items]) => {
      const oldCategory = content.skills.find((category) => category.name === name);
      return { ...(oldCategory ?? { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), eyebrow: name.toUpperCase(), skills: [] }), name,
        skills: items.map((entry) => { const old = content.skills.flatMap((category) => category.skills).find((skill) => skill.id === entry.__id);
          return { ...(old ?? { id: `${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto.randomUUID().slice(0, 6)}`, summary: entry.name, details: entry.name, use: entry.name, relatedProjects: [] }), name: entry.name, proficiency: entry.proficiency } as typeof content.skills[number]["skills"][number]; }) };
    }) };
  }
  if (section === "certifications") return { ...content, certifications: entries.map((entry) => ({ id: entry.__id || crypto.randomUUID(), name: entry.name, issuer: entry.issuer, issueDate: entry.issueDate,
    ...(entry.category ? { category: entry.category } : {}),
    ...(entry.platform ? { platform: entry.platform } : {}),
    ...(entry.credentialId ? { credentialId: entry.credentialId } : {}),
    credentialLink: entry.credentialLink, ...(entry.imageUrl ? { imageUrl: entry.imageUrl } : {}) })) };
  return { ...content, research: entries.map((entry) => {
    const old = content.research.find((item) => item.id === entry.__id) ?? { id: crypto.randomUUID(), title: "", summary: "", details: "" };
    const extras = [entry.tools && `Tools: ${entry.tools}`, entry.technologies && `Technologies: ${entry.technologies}`, entry.status && `Status: ${entry.status}`].filter(Boolean).join("\n");
    return { ...old, title: entry.title, summary: entry.objective, details: [researchRemainder(old.details), extras].filter(Boolean).join("\n"), tools: entry.tools, technologies: entry.technologies, status: entry.status } as PortfolioContent["research"][number];
  }) };
}

const fields: Record<Exclude<Section, "about">, Array<{ name: string; label: string; kind?: string; options?: string[] }>> = {
  education: [{ name: "degree", label: "Degree" }, { name: "institution", label: "Institution" }, { name: "startYear", label: "Start year" }, { name: "endYear", label: "End year" }, { name: "status", label: "Status", kind: "select", options: ["Completed", "In progress", "Planned"] }],
  experience: [{ name: "organization", label: "Organization name" }, { name: "designation", label: "Designation" }, { name: "joiningDate", label: "Joining date" }, { name: "endDate", label: "End date (optional)" }, { name: "workMode", label: "Work mode", kind: "select", options: ["On-site", "Hybrid", "Remote", ""] }, { name: "responsibilities", label: "Responsibilities / work description", kind: "textarea" }],
  projects: [{ name: "name", label: "Project name" }, { name: "description", label: "Short description", kind: "textarea" }, { name: "technologies", label: "Technologies used (comma separated)" }, { name: "projectLink", label: "Project link (optional)" }, { name: "githubLink", label: "GitHub link (optional)" }],
  skills: [{ name: "name", label: "Skill name" }, { name: "category", label: "Category" }, { name: "proficiency", label: "Proficiency (optional)" }],
  certifications: [{ name: "name", label: "Certificate name" }, { name: "issuer", label: "Issuing organization" }, { name: "issueDate", label: "Issue date" }, { name: "category", label: "Category" }, { name: "platform", label: "Platform" }, { name: "credentialId", label: "Credential ID" }, { name: "credentialLink", label: "Credential link" }, { name: "imageUrl", label: "Certificate image URL (optional)" }],
  research: [{ name: "title", label: "Research title" }, { name: "objective", label: "Objective", kind: "textarea" }, { name: "tools", label: "Tools used" }, { name: "technologies", label: "Technologies" }, { name: "status", label: "Project status", kind: "select", options: ["Planned", "In progress", "Completed", "Published"] }],
};

export function PortfolioEditor({ initialContent, email }: { initialContent: PortfolioContent; email: string }) {
  const router = useRouter(); const [content, setContent] = useState(initialContent); const [section, setSection] = useState<Section>("about");
  const [editing, setEditing] = useState<number | null>(null); const [entry, setEntry] = useState<Entry>({}); const [about, setAbout] = useState({ name: initialContent.about.name, introduction: initialContent.about.introduction, location: initialContent.about.location, careerInterests: join(initialContent.about.careerInterests), contact: Object.fromEntries(contactFields.map(({ key }) => [key, { ...initialContent.about.contact[key] }])) as PortfolioContent["about"]["contact"] });
  const [message, setMessage] = useState(""); const [error, setError] = useState(false); const [busy, setBusy] = useState(false);
  const entries = section === "about" ? [] : readEntries(content, section);
  function choose(next: Section) { setSection(next); setEditing(null); setEntry({}); setMessage(""); }
  function startEdit(index?: number) { setEditing(index ?? -1); setEntry(index === undefined ? { ...empty[section as Exclude<Section, "about">] } : { ...entries[index] }); setMessage(""); }
  function setValue(key: string, value: string) { setEntry((current) => ({ ...current, [key]: value })); }
  function setContactValue(key: ContactChannel, value: string) { setAbout((current) => ({ ...current, contact: { ...current.contact, [key]: { ...current.contact[key], value } } })); }
  function setContactVisibility(key: ContactChannel, visible: boolean) { setAbout((current) => ({ ...current, contact: { ...current.contact, [key]: { ...current.contact[key], visible } } })); }
  function commitEntry() {
    if (section === "certifications") {
      const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
      if (entries.some((item, index) => index !== editing && normalize(item.issuer) === normalize(entry.issuer) &&
        ((normalize(item.name) === normalize(entry.name) && normalize(item.issueDate) === normalize(entry.issueDate)) ||
          (normalize(entry.credentialId) && normalize(item.credentialId) === normalize(entry.credentialId))))) {
        setError(true);
        setMessage("This credential is already listed. Edit the existing entry instead.");
        return;
      }
    }
    const next = entries.slice(); if (editing === -1) next.push({ ...entry, __id: crypto.randomUUID() }); else if (editing !== null) next[editing] = entry;
    setContent(writeEntries(content, section as Exclude<Section, "about">, next)); setEditing(null); setEntry({}); setMessage("Entry added to this draft. Save changes to publish it."); setError(false);
  }
  function deleteEntry(index: number) { setContent(writeEntries(content, section as Exclude<Section, "about">, entries.filter((_, i) => i !== index))); setEditing(null); setMessage("Entry removed from this draft. Save changes to publish it."); setError(false); }
  async function save() {
    setBusy(true); setMessage(""); setError(false);
    const next = { ...content, about: { ...content.about, ...about, careerInterests: split(about.careerInterests) } };
    try {
      const result = await savePortfolioContent(next);
      if (result.error) { setError(true); setMessage(result.error); return; }
      setContent(next); setMessage("Changes saved successfully."); router.refresh();
    } catch {
      setError(true); setMessage("Could not reach the database. Your changes are still here; please try saving again.");
    } finally { setBusy(false); }
  }
  async function signOut() { await createSupabaseBrowserClient().auth.signOut(); router.replace("/admin/login"); router.refresh(); }
  return <main className="admin-shell"><header className="admin-top"><a href="/">BEYOND THE ORBIT</a><span>{email}</span><button type="button" onClick={signOut}>Sign out</button></header>
    <section className="admin-dashboard"><p className="admin-eyebrow">PORTFOLIO CONTROL</p><h1>Edit <em>Portfolio</em></h1><p className="admin-intro">Manage your portfolio with simple forms. Saved changes appear on the public site.</p>
      <nav className="admin-tabs" aria-label="Portfolio sections">{sections.map((item) => <button key={item.key} type="button" className={section === item.key ? "active" : ""} onClick={() => choose(item.key)}>{item.label}</button>)}</nav>
      <div className="admin-editor"><h2>{sections.find((item) => item.key === section)?.label}</h2>
        {section === "about" ? <><div className="admin-form-grid">{(["name", "introduction", "location", "careerInterests"] as const).map((key) => <label key={key}>{({ name: "Name", introduction: "Introduction", location: "Location", careerInterests: "Career interests (comma separated)" })[key]}{key === "introduction" ? <textarea value={about[key]} onChange={(e) => setAbout({ ...about, [key]: e.target.value })} /> : <input value={about[key]} onChange={(e) => setAbout({ ...about, [key]: e.target.value })} />}</label>)}</div>
          <section className="admin-contact-fields"><h3>Contact Me</h3><p>These contact details are stored with About Me. Toggle each one independently to show or hide it on the public Origin page.</p>{contactFields.map(({ key, label, inputType }) => <div className="admin-contact-field" key={key}><label>{label}<input type={inputType} value={about.contact[key].value} onChange={(event) => setContactValue(key, event.target.value)} placeholder={key === "github" ? "Add your GitHub URL when ready" : ""} /></label><label className="admin-contact-visibility"><input type="checkbox" checked={about.contact[key].visible} onChange={(event) => setContactVisibility(key, event.target.checked)} /> Show on public portfolio</label></div>)}</section>
        </>
        : <><div className="admin-entry-tools"><button type="button" className="admin-secondary" onClick={() => startEdit()}>Add Entry</button><span>{entries.length} entries</span></div>
          {entries.map((item, index) => <article className="admin-entry-card" key={index}><strong>{item.name || item.degree || item.organization || item.title || "Untitled entry"}</strong><p>{item.issuer || item.category || item.institution || item.designation || item.description || item.objective || ""}{item.issueDate ? ` · ${item.issueDate}` : ""}</p><button type="button" className="admin-secondary" onClick={() => startEdit(index)}>Edit</button><button type="button" className="admin-delete" onClick={() => deleteEntry(index)}>Delete</button></article>)}
          {editing !== null && <div className="admin-form-grid admin-entry-form"><h3>{editing === -1 ? "Add entry" : "Edit entry"}</h3>{fields[section as Exclude<Section, "about">].map((field) => <label key={field.name}>{field.label}{field.kind === "textarea" ? <textarea value={entry[field.name] ?? ""} onChange={(e) => setValue(field.name, e.target.value)} /> : field.kind === "select" ? <select value={entry[field.name] ?? ""} onChange={(e) => setValue(field.name, e.target.value)}>{field.options?.map((option) => <option key={option} value={option}>{option || "Select (optional)"}</option>)}</select> : <input value={entry[field.name] ?? ""} onChange={(e) => setValue(field.name, e.target.value)} />}</label>)}<div className="admin-actions"><button type="button" onClick={commitEntry}>Save Entry</button><button type="button" className="admin-secondary" onClick={() => setEditing(null)}>Cancel</button></div></div>}
        </>}
        <div className="admin-actions admin-save"><button type="button" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>{message && <p className={error ? "admin-error" : "admin-status"} role="status">{message}</p>}
      </div>
    </section>
  </main>;
}
