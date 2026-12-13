import type { PortfolioContent } from "./types";

type Study = PortfolioContent["research"][number];

// Older archive entries stored metadata as labelled lines in details.
export function studyFields(study: Study) {
  const lines = (study.details ?? "").split(/\r?\n/);
  const field = (label: string) => lines.find(line => line.toLowerCase().startsWith(label + ":"))
    ?.slice(label.length + 1).trim() ?? "";
  return {
    title: study.title,
    objective: study.summary,
    tools: study.tools?.trim() || field("tools"),
    technologies: study.technologies?.trim() || field("technologies"),
    status: study.status?.trim() || field("status"),
    details: lines.filter(line => !/^(tools|technologies|status):/i.test(line)).join("\n").trim(),
  };
}
