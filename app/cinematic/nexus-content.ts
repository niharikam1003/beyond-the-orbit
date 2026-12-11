export type NexusSkill = {
  id: string;
  name: string;
  proficiency?: string;
  summary: string;
  details: string;
  use: string;
  relatedProjects: string[];
};

export type NexusCategory = {
  id: string;
  name: string;
  eyebrow: string;
  skills: NexusSkill[];
};

/** Editable skill copy. No ratings or project links are included until verified details are supplied. */
export const nexusCategories: NexusCategory[] = [
  {
    id: "programming",
    name: "Programming",
    eyebrow: "LANGUAGES",
    skills: [
      { id: "python", name: "Python", summary: "A general-purpose language used for data work and software.", details: "Python provides a readable language and a broad ecosystem for scripting, data analysis, and application development.", use: "Commonly used to automate tasks, transform data, build analysis workflows, and develop software.", relatedProjects: [] },
      { id: "java", name: "Java", summary: "A general-purpose, object-oriented programming language.", details: "Java runs on the Java Virtual Machine and is used to build applications across a range of environments.", use: "Useful for object-oriented programming, application logic, and programs that run across supported platforms.", relatedProjects: [] },
      { id: "javascript", name: "JavaScript", summary: "The programming language that brings behavior to the web.", details: "JavaScript runs in browsers and server environments, enabling interactive interfaces and application behavior.", use: "Used to respond to user actions, update page content, and build web application features.", relatedProjects: [] },
      { id: "php", name: "PHP", summary: "A server-side language often used in web development.", details: "PHP executes on a web server and can generate pages, process requests, and connect applications to data stores.", use: "Used to handle server-side page logic, form submissions, and database-backed web features.", relatedProjects: [] },
    ],
  },
  {
    id: "analytics",
    name: "Data Analytics",
    eyebrow: "DATA & INSIGHT",
    skills: [
      { id: "sql", name: "SQL", summary: "A language for querying and managing relational data.", details: "SQL describes operations on structured tables, including filtering, joining, grouping, and updating records.", use: "Used to retrieve and shape data for reporting, analysis, and application workflows.", relatedProjects: [] },
      { id: "mysql", name: "MySQL", summary: "A relational database management system.", details: "MySQL stores structured data in related tables and supports SQL queries and transactional workloads.", use: "Used to persist application data and query it through SQL.", relatedProjects: [] },
      { id: "postgresql", name: "PostgreSQL", summary: "An open-source relational database system.", details: "PostgreSQL combines relational storage and SQL with support for advanced data types and extensibility.", use: "Used to store structured application data and perform reliable queries and data operations.", relatedProjects: [] },
      { id: "power-bi", name: "Power BI", summary: "A business intelligence and reporting platform.", details: "Power BI connects to data sources, shapes information, and presents it through reports and dashboards.", use: "Used to explore metrics and communicate patterns through interactive visual reports.", relatedProjects: [] },
      { id: "excel", name: "Excel", summary: "A spreadsheet tool for organizing and analyzing data.", details: "Excel provides tables, formulas, pivot tables, and charts for working with structured information.", use: "Used for data cleaning, calculations, quick analysis, and report preparation.", relatedProjects: [] },
      { id: "pandas", name: "Pandas", summary: "A Python library for working with tabular data.", details: "Pandas provides Series and DataFrame structures for filtering, joining, aggregating, and reshaping data.", use: "Used in Python analysis workflows to prepare datasets and calculate useful summaries.", relatedProjects: [] },
      { id: "matplotlib", name: "Matplotlib", summary: "A Python library for creating data visualizations.", details: "Matplotlib offers flexible plotting tools for charts ranging from quick exploratory plots to customized figures.", use: "Used to visualize distributions, comparisons, and trends during analysis.", relatedProjects: [] },
    ],
  },
  {
    id: "web-development",
    name: "Web Development",
    eyebrow: "DIGITAL EXPERIENCES",
    skills: [
      { id: "html", name: "HTML", summary: "The markup language that structures web pages.", details: "HTML describes page content and its semantic structure, such as headings, navigation, forms, and sections.", use: "Used to create accessible, meaningful structure for websites and web applications.", relatedProjects: [] },
      { id: "css", name: "CSS", summary: "The language used to style and lay out web pages.", details: "CSS controls typography, color, spacing, responsive layouts, and interface states.", use: "Used to create visual design systems and adapt interfaces to different screen sizes.", relatedProjects: [] },
      { id: "bootstrap", name: "Bootstrap", summary: "A front-end toolkit for responsive interfaces.", details: "Bootstrap provides layout primitives and reusable interface styles that can speed up responsive page construction.", use: "Used to build consistent layouts and common interface patterns across viewport sizes.", relatedProjects: [] },
      { id: "react", name: "React", summary: "A library for building component-based user interfaces.", details: "React organizes interfaces into reusable components and updates rendered output as application state changes.", use: "Used to create interactive interfaces from focused, reusable pieces.", relatedProjects: [] },
      { id: "nextjs", name: "Next.js", summary: "A React framework for full-stack web applications.", details: "Next.js adds routing, rendering options, and application conventions around React.", use: "Used to structure and deliver React websites and web applications.", relatedProjects: [] },
    ],
  },
  {
    id: "ai-ml",
    name: "AI & Machine Learning",
    eyebrow: "MODELS & METHODS",
    skills: [
      { id: "machine-learning", name: "Machine Learning", summary: "Methods that learn patterns from data.", details: "Machine learning uses data and algorithms to build models that can make predictions or identify structure.", use: "Used to explore predictive tasks, compare model behavior, and support data-informed decisions.", relatedProjects: [] },
      { id: "decision-trees", name: "Decision Trees", summary: "A model that makes predictions through branching rules.", details: "A decision tree splits data into increasingly focused groups using feature-based conditions.", use: "Used for classification or regression tasks where a sequence of decision rules can be inspected.", relatedProjects: [] },
      { id: "data-analysis", name: "Data Analysis", summary: "A process for examining data and answering questions.", details: "Data analysis combines data preparation, exploration, interpretation, and communication to turn raw information into findings.", use: "Used to investigate patterns, validate assumptions, and explain results.", relatedProjects: [] },
    ],
  },
  {
    id: "tools",
    name: "Tools & Platforms",
    eyebrow: "WORKFLOW",
    skills: [
      { id: "git", name: "Git", summary: "A version control system for tracking code changes.", details: "Git records project history and supports branches for working on changes independently.", use: "Used to review changes, keep a history, and coordinate development work.", relatedProjects: [] },
      { id: "github", name: "GitHub", summary: "A platform for hosting and collaborating on Git repositories.", details: "GitHub adds remote repositories and collaboration features around Git projects.", use: "Used to store code remotely, review changes, and collaborate on software.", relatedProjects: [] },
      { id: "vscode", name: "VS Code", summary: "A source code editor with a flexible extension ecosystem.", details: "Visual Studio Code includes editing, navigation, debugging, and integrated terminal tools.", use: "Used to edit and navigate code and run development workflows.", relatedProjects: [] },
      { id: "xampp", name: "XAMPP", summary: "A local package for running a web development stack.", details: "XAMPP bundles services such as Apache and MariaDB with tools for local development.", use: "Used to run and test server-backed web projects on a local machine.", relatedProjects: [] },
      { id: "jupyter", name: "Jupyter Notebook", summary: "An interactive environment for code, notes, and results.", details: "Jupyter notebooks combine executable cells with text and visual output in a single document.", use: "Used for exploratory analysis, experiments, and documenting a data workflow.", relatedProjects: [] },
    ],
  },
];
