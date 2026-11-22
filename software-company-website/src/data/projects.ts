/**
 * Portfolio entries.
 *
 * These are clearly-labelled DEMO concepts that illustrate the kind of work we do.
 * They are not client engagements and contain no real client names or metrics.
 * To add real work: append an object, set `demo: false`, and pick a `mockup`
 * variant (or add a new one in components/graphics/ProjectMockup.tsx).
 */
export type Project = {
  slug: string;
  title: string;
  category: string;
  overview: string;
  problem: string;
  functionality: string[];
  technologies: string[];
  mockup: "documents" | "agents" | "analytics" | "vision";
  accent: "blue" | "violet" | "cyan";
  demo: boolean;
};

export const projects: Project[] = [
  {
    slug: "docuflow-ai",
    title: "DocuFlow AI",
    category: "AI & Machine Learning",
    overview:
      "An intelligent document-processing platform that reads invoices, contracts and forms, extracts structured data and routes it into business systems.",
    problem:
      "Teams spend hours manually re-typing information from PDFs and scans, which is slow, error-prone and impossible to scale.",
    functionality: [
      "OCR + LLM field extraction with confidence scores",
      "Human-in-the-loop review queue",
      "Natural-language search across all documents",
      "Export to ERP / accounting via API",
    ],
    technologies: ["Python", "FastAPI", "LangChain", "PostgreSQL", "Next.js"],
    mockup: "documents",
    accent: "violet",
    demo: true,
  },
  {
    slug: "agentdesk",
    title: "AgentDesk",
    category: "AI Agents & Automation",
    overview:
      "A multi-agent operations assistant that triages inbound requests, qualifies leads, updates the CRM and drafts replies for approval.",
    problem:
      "Growing businesses drown in repetitive inbox and CRM work that delays responses and hides high-value opportunities.",
    functionality: [
      "Tool-using agents with role-based guardrails",
      "Visual workflow builder powered by n8n",
      "Approval steps before any external action",
      "Full audit trail of every agent decision",
    ],
    technologies: ["TypeScript", "LangChain", "n8n", "Node.js", "Docker"],
    mockup: "agents",
    accent: "cyan",
    demo: true,
  },
  {
    slug: "insightboard",
    title: "InsightBoard",
    category: "Data Science & BI",
    overview:
      "A real-time business intelligence dashboard unifying sales, operations and marketing data with forecasting built in.",
    problem:
      "Leadership relied on stale spreadsheets assembled by hand, making it hard to spot trends or act quickly.",
    functionality: [
      "Automated data pipelines from multiple sources",
      "Interactive KPI dashboards with drill-down",
      "ML-based demand forecasting",
      "Scheduled email & Slack reporting",
    ],
    technologies: ["Python", "SQL", "Scikit-learn", "React", "Azure"],
    mockup: "analytics",
    accent: "blue",
    demo: true,
  },
  {
    slug: "visionqc",
    title: "VisionQC",
    category: "Computer Vision",
    overview:
      "An automated visual inspection system that detects product defects on a production line using camera feeds and deep learning.",
    problem:
      "Manual inspection is inconsistent, fatiguing and can't keep pace with high-speed production.",
    functionality: [
      "Real-time defect detection & classification",
      "Edge deployment on line-side hardware",
      "Operator dashboard with defect heatmaps",
      "Continuous model improvement from feedback",
    ],
    technologies: ["PyTorch", "OpenCV", "FastAPI", "Docker", "AWS"],
    mockup: "vision",
    accent: "violet",
    demo: true,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
