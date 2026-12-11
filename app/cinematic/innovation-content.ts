export type InnovationProject = {
  id: string;
  number: string;
  title: string;
  date: string;
  overview: string;
  technologies: string[];
  projectLink?: string;
  githubLink?: string;
  features: string[];
  purpose: string;
  contribution: string;
  learning: string;
};

const editablePlaceholder = "Editable placeholder: the supplied resume details do not specify this information. Replace this text with verified project details.";

/** Editable project copy; unsupported case-study fields are explicitly marked for later completion. */
export const innovationProjects: InnovationProject[] = [
  {
    id: "erp-order-to-cash",
    number: "01",
    title: "ERP-Based Order-to-Cash & Inventory Management System",
    date: "April 2026",
    overview: "An ERP-based order-to-cash and inventory management system with database-driven sales transaction workflows.",
    technologies: ["PHP", "MySQL"],
    features: [
      "Customer order processing",
      "Inventory tracking",
      "Invoice generation",
      "Dashboard reporting",
      "Database-driven workflows for sales transactions",
      "Stock updates and business operations inspired by SAP ERP systems",
    ],
    purpose: editablePlaceholder,
    contribution: editablePlaceholder,
    learning: editablePlaceholder,
  },
  {
    id: "travel-essential-app",
    number: "02",
    title: "Travel Essential App",
    date: "March 2026",
    overview: "A full-stack travel planning web application with destination exploration and travel insights.",
    technologies: ["PHP", "MySQL", "JavaScript", "Kotlin"],
    features: [
      "Budget tracking",
      "Destination exploration",
      "Weather API integration",
      "Google Maps integration",
      "Interactive dashboards for travel insights",
    ],
    purpose: editablePlaceholder,
    contribution: editablePlaceholder,
    learning: editablePlaceholder,
  },
  {
    id: "inventory-management-system",
    number: "03",
    title: "Inventory Management System",
    date: "April 2024",
    overview: "A desktop-based inventory management system for billing and stock management.",
    technologies: ["C#", "SQL Server"],
    features: [
      "Billing",
      "Stock management",
      "CRUD operations",
      "Real-time inventory updates",
      "Validations and automated workflows",
    ],
    purpose: editablePlaceholder,
    contribution: editablePlaceholder,
    learning: editablePlaceholder,
  },
];
