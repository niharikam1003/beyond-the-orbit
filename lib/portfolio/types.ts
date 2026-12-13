import type { OriginContent } from "../../app/cinematic/origin-content";
import type { NexusCategory } from "../../app/cinematic/nexus-content";
import type { InnovationProject } from "../../app/cinematic/innovation-content";
import type { CommandExperienceRecord } from "../../app/cinematic/command-content";

export type CertificationRecord = {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  category?: string;
  platform?: string;
  credentialId?: string;
  credentialLink: string;
  imageUrl?: string;
};

export type PortfolioContent = {
  about: OriginContent;
  education: Array<{ qualification: string; institution: string; period: string; detail: string }>;
  skills: NexusCategory[];
  projects: InnovationProject[];
  experience: CommandExperienceRecord[];
  certifications: CertificationRecord[];
  research: Array<{ id: string; title: string; summary: string; details: string; tools?: string; technologies?: string; status?: string }>;
};
