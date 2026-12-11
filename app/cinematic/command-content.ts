export type CommandExperienceRecord = {
  id: string;
  organization?: string;
  title: string;
  role: string;
  date: string;
  mode?: string;
  summary: string;
  details: string[];
};

/** Editable professional experience supplied for the Command / Mission Control section. */
export const commandExperiences: CommandExperienceRecord[] = [
  {
    id: "edupyramids-internship",
    organization: "EDUPYRAMIDS · SINE IIT BOMBAY",
    title: "EduPyramids, SINE IIT Bombay",
    role: "Web Development Intern",
    date: "January 2026",
    mode: "Remote",
    summary: "Internship training and practical assignments in web development.",
    details: [
      "Completed internship training in Bootstrap, PHP, and MySQL under industry guidance.",
      "Developed foundational skills in web development, database connectivity, and responsive design.",
      "Worked on practical assignments involving frontend development and backend database operations.",
      "Strengthened problem-solving, technical, and collaborative skills through hands-on learning.",
    ],
  },
  {
    id: "hospitality-team-hod",
    title: "Hospitality Team",
    role: "HOD",
    date: "July 2024 – March 2025",
    summary: "Hospitality team leadership for departmental events.",
    details: [
      "Led the Hospitality Team for departmental events, managing guest coordination, logistics, and participant support.",
      "Contributed to the smooth planning and execution of cultural and departmental activities.",
    ],
  },
];
