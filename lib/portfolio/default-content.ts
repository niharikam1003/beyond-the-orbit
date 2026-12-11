import { originContent } from "../../app/cinematic/origin-content";
import { nexusCategories } from "../../app/cinematic/nexus-content";
import { innovationProjects } from "../../app/cinematic/innovation-content";
import { commandExperiences } from "../../app/cinematic/command-content";
import type { PortfolioContent } from "./types";

export const defaultPortfolioContent: PortfolioContent = {
  about: originContent,
  education: originContent.education,
  skills: nexusCategories,
  projects: innovationProjects,
  experience: commandExperiences,
  certifications: [],
  research: [],
};
