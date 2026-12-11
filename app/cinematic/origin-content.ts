/**
 * Editable copy for the Origin / About Me experience.
 * Keep personal details here so the visual experience stays separate from the content.
 */
export const originContent = {
  name: "Niharika Mishra",
  introduction: "A Universe of Ideas, Data & Possibilities.",
  location: "India",
  roles: ["Data Science Enthusiast", "Analytics Professional", "Developer"],
  careerInterests: ["Data science", "Analytics", "Software development"],
  education: [] as Array<{ qualification: string; institution: string; period: string; detail: string }>,
  technicalBackground: [] as string[],
  professionalGoals: [] as string[],
  contact: {
    email: { value: "niharikaknmishra@gmail.com", visible: true },
    phone: { value: "", visible: true },
    linkedin: { value: "", visible: true },
    github: { value: "", visible: true },
  },
};
export type OriginContent = typeof originContent;
