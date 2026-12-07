export type ProgramCategory =
  | "AI & Data"
  | "Software Engineering"
  | "Cloud & Security";

export interface ProgramItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: ProgramCategory;
  summary: string;
  learningFocus: string[];
  practicalOutputs: string[];
  targetLearners: string;
  accentColor: "indigo" | "teal";
  // Future-ready optional fields (unpopulated until officially confirmed)
  duration?: string;
  deliveryFormat?: string;
  feeLabel?: string;
  eligibility?: string;
  curriculumModules?: string[];
  enrolmentOpen?: boolean;
}

export const programsData: ProgramItem[] = [
  {
    id: "ai-ml",
    slug: "artificial-intelligence-machine-learning",
    title: "Artificial Intelligence and Machine Learning",
    shortTitle: "AI & Machine Learning",
    category: "AI & Data",
    summary:
      "Build foundational and applied capability in machine learning workflows, model evaluation, and practical AI application engineering through guided assignments.",
    learningFocus: [
      "Supervised & unsupervised learning workflows",
      "Feature engineering and model evaluation",
      "Applied NLP and LLM integration fundamentals",
      "End-to-end mini project deployment",
    ],
    practicalOutputs: [
      "Documented ML experiments",
      "Reproducible GitHub repositories",
      "Guided capstone solution",
    ],
    targetLearners: "Engineering students, graduates & technical upskillers",
    accentColor: "indigo",
  },
  {
    id: "data-science",
    slug: "data-science",
    title: "Data Science",
    shortTitle: "Data Science",
    category: "AI & Data",
    summary:
      "Develop structured problem-solving skills across statistical thinking, Python-based data modelling, experimentation, and real-world analytical storytelling.",
    learningFocus: [
      "Exploratory data analysis & statistical foundations",
      "Data wrangling and predictive modelling",
      "Model validation and business interpretation",
      "Applied domain case projects",
    ],
    practicalOutputs: [
      "Clean analytical notebooks",
      "Predictive case-study portfolio",
      "Structured skill assessments",
    ],
    targetLearners: "Students, analysts & career switchers",
    accentColor: "teal",
  },
  {
    id: "full-stack",
    slug: "full-stack-development",
    title: "Full Stack Development",
    shortTitle: "Full Stack Development",
    category: "Software Engineering",
    summary:
      "Master modern web architecture from responsive user interfaces to backend APIs, relational databases, and production deployment workflows.",
    learningFocus: [
      "Component-driven frontend architecture",
      "RESTful APIs and server-side logic",
      "Database modelling and authentication patterns",
      "Version control, testing and deployment",
    ],
    practicalOutputs: [
      "Live full-stack web applications",
      "Clean API documentation",
      "Production-style Git workflow",
    ],
    targetLearners: "Aspiring software engineers & final-year students",
    accentColor: "indigo",
  },
  {
    id: "python",
    slug: "python-programming",
    title: "Python Programming",
    shortTitle: "Python Programming",
    category: "Software Engineering",
    summary:
      "Establish strong programming fundamentals in Python with emphasis on clean problem solving, automation scripts, data structures, and backend readiness.",
    learningFocus: [
      "Core Python syntax & object-oriented design",
      "Data structures and algorithmic thinking",
      "Scripting, file handling & API consumption",
      "Debugging and structured code reviews",
    ],
    practicalOutputs: [
      "Utility automation tools",
      "Modular Python packages",
      "Verified coding assessments",
    ],
    targetLearners: "Beginners, college students & foundation learners",
    accentColor: "teal",
  },
  {
    id: "cloud-computing",
    slug: "cloud-computing",
    title: "Cloud Computing",
    shortTitle: "Cloud Computing",
    category: "Cloud & Security",
    summary:
      "Understand cloud infrastructure, deployment architecture, containerisation, networking fundamentals, and reliable service operations.",
    learningFocus: [
      "Core compute, storage and cloud networking",
      "Identity, access boundaries and environment hygiene",
      "Containers and CI/CD pipeline basics",
      "Observability and cost-aware architecture",
    ],
    practicalOutputs: [
      "Cloud deployment architecture labs",
      "Containerised service setups",
      "Infrastructure walkthrough docs",
    ],
    targetLearners: "CS/IT students & aspiring DevOps/Cloud engineers",
    accentColor: "indigo",
  },
  {
    id: "cybersecurity",
    slug: "cybersecurity",
    title: "Cybersecurity",
    shortTitle: "Cybersecurity",
    category: "Cloud & Security",
    summary:
      "Build defensive security awareness, network and web application security fundamentals, threat analysis, and secure engineering habits.",
    learningFocus: [
      "Network & web security fundamentals",
      "Common vulnerability patterns (OWASP concepts)",
      "Security hygiene, logging & incident basics",
      "Guided defensive lab exercises",
    ],
    practicalOutputs: [
      "Vulnerability assessment reports",
      "Security hardening checklists",
      "Structured scenario evaluations",
    ],
    targetLearners: "Students interested in AppSec, SecOps & IT security",
    accentColor: "teal",
  },
  {
    id: "data-analytics",
    slug: "data-analytics",
    title: "Data Analytics",
    shortTitle: "Data Analytics",
    category: "AI & Data",
    summary:
      "Transform raw operational data into clear business insight using SQL, spreadsheet modelling, interactive dashboards, and structured KPI framing.",
    learningFocus: [
      "SQL querying and relational data preparation",
      "Data cleaning and spreadsheet modelling",
      "Dashboard design and decision storytelling",
      "Real-world business reporting assignments",
    ],
    practicalOutputs: [
      "Executive-ready analytical dashboards",
      "SQL case-study solutions",
      "Portfolio-ready insight briefs",
    ],
    targetLearners: "Graduates across technical and non-technical streams",
    accentColor: "indigo",
  },
];

export const programCategories: ProgramCategory[] = [
  "AI & Data",
  "Software Engineering",
  "Cloud & Security",
];
