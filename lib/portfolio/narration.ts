import { studyFields } from "./research";
import type { PortfolioContent } from "./types";
import type { Planet } from "../../app/cinematic/astronaut-controller";

export const narrationPlanets = ["origin", "nexus", "command", "innovation", "certifications", "discovery"] as const satisfies readonly Planet[];
export type Narration = { version: string; segments: string[]; complete: string[]; generated: boolean; serverVoice: boolean };

const sentence = (...parts: (string | undefined)[]) => parts.flatMap((part) => {
  const text = part?.trim();
  return text ? [/[.!?]$/.test(text) ? text : text + "."] : [];
}).join(" ");
const list = (label: string, items: string[]) => items.length ? label + ": " + items.join(", ") : undefined;

function segments(text: string) {
  // Keep captions and browser utterances short while preserving the published wording.
  return text.split(/(?<=[.!?])\s+/).flatMap((part) => {
    const lines: string[] = [];
    let line = "";
    for (const word of part.trim().split(/\s+/)) {
      if (line && line.length + word.length > 260) {
        lines.push(line);
        line = "";
      }
      line += (line ? " " : "") + word;
    }
    if (line) lines.push(line);
    return lines;
  });
}

export function publishedNarration(content: PortfolioContent, planet: Planet) {
  const { about, education, skills, projects, experience, certifications } = content;
  const sections = {
    origin: () => [
      sentence(about.name, about.introduction, about.location, list("Roles", about.roles), list("Career interests", about.careerInterests)),
      ...education.map((item) => sentence(item.qualification, item.institution, item.period, item.detail)),
      sentence(list("Technical background", about.technicalBackground), list("Professional goals", about.professionalGoals)),
      sentence(list("Public contact links", [
        ["Email", about.contact.email], ["Phone", about.contact.phone],
        ["LinkedIn", about.contact.linkedin], ["GitHub", about.contact.github],
      ].flatMap(([label, item]) => typeof item !== "string" && item.visible && item.value.trim() ? [String(label)] : []))),
    ],
    nexus: () => skills.flatMap((category) => [
      sentence(category.name), ...category.skills.map((skill) => sentence(skill.name, skill.proficiency, skill.summary, skill.details, skill.use, list("Related projects", skill.relatedProjects))),
    ]),
    command: () => experience.map((item) => sentence(item.title, item.organization && item.organization !== item.title ? item.organization : undefined, item.role, item.date, item.mode, item.summary, ...item.details)),
    innovation: () => projects.map((project) => sentence(project.title, project.date, project.overview, list("Technologies", project.technologies), list("Features", project.features), project.purpose, project.contribution, project.learning)),
    discovery: () => (content.research ?? []).map(study => {
      const { title, objective, status, tools, technologies, details } = studyFields(study);
      return sentence(title, status && "Status: " + status, objective && "Objective: " + objective,
        details, tools && "Tools used: " + tools, technologies && "Technologies: " + technologies);
    }),
    certifications: () => certifications.map((item) => sentence(item.name, item.issuer,
      item.issueDate && "Issued " + item.issueDate, item.category,
      item.platform && "Platform " + item.platform, item.credentialId && "Credential ID " + item.credentialId)),
  };
  return sections[planet]().filter(Boolean).flatMap(segments);
}

export const splitNarration = segments;
