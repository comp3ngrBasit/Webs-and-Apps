import {
  Code2,
  BrainCircuit,
  Bot,
  AppWindow,
  BarChart3,
  Cloud,
  Network,
  ScanEye,
  type LucideIcon,
} from "lucide-react";

export type Service = {
  slug: string;
  title: string;
  icon: LucideIcon;
  /** accent used for the card glow + icon tint */
  accent: "blue" | "violet" | "cyan";
  short: string;
  description: string;
  technologies: string[];
  deliverables: string[];
  useCases: string[];
};

export const services: Service[] = [
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    icon: Code2,
    accent: "blue",
    short:
      "Tailor-made platforms built around your workflows, not the other way around.",
    description:
      "We design and engineer bespoke software that fits the way your business actually operates — from internal tools and portals to complex multi-tenant platforms. Every system is built with a clean architecture, automated tests and documentation, so it stays easy to extend as you grow.",
    technologies: ["TypeScript", "Python", "C# / .NET", "PostgreSQL"],
    deliverables: [
      "Product discovery & technical architecture",
      "Full-stack implementation with automated tests",
      "Admin dashboards, roles & permissions",
      "Documentation and handover",
    ],
    useCases: ["Internal operations platforms", "Client portals", "Legacy system modernisation"],
  },
  {
    slug: "ai-machine-learning",
    title: "AI & Machine Learning Solutions",
    icon: BrainCircuit,
    accent: "violet",
    short:
      "Predictive models and LLM-powered features that turn data into decisions.",
    description:
      "From classical ML to large language models, we build AI features that solve measurable business problems: forecasting, classification, recommendation, semantic search and retrieval-augmented generation. We take models from notebook to monitored production service.",
    technologies: ["PyTorch", "TensorFlow", "Scikit-learn", "LangChain"],
    deliverables: [
      "Data audit & feasibility assessment",
      "Model development and evaluation",
      "RAG pipelines & LLM integration",
      "Model serving, monitoring & retraining",
    ],
    useCases: ["Demand forecasting", "Document understanding", "Semantic search & knowledge assistants"],
  },
  {
    slug: "ai-agents-automation",
    title: "AI Agent Development & Automation",
    icon: Bot,
    accent: "cyan",
    short:
      "Autonomous agents and workflows that handle repetitive work around the clock.",
    description:
      "We build AI agents that reason, use tools and act across your systems — triaging email, qualifying leads, updating CRMs and generating reports — with humans kept in the loop where it matters. For simpler flows we connect your stack with robust no-code and low-code automation.",
    technologies: ["LangChain", "n8n", "Make", "Zapier"],
    deliverables: [
      "Process mapping & automation opportunities",
      "Tool-using AI agents with guardrails",
      "Workflow automation across your apps",
      "Logging, alerting & human approval steps",
    ],
    useCases: ["Lead qualification", "Support ticket triage", "Automated reporting"],
  },
  {
    slug: "web-application-development",
    title: "Web Application Development",
    icon: AppWindow,
    accent: "blue",
    short:
      "Fast, accessible, beautifully crafted web apps your users will enjoy.",
    description:
      "We build modern web applications with server-rendered performance, polished interfaces and accessibility built in. From SaaS products to dashboards and marketing sites, we obsess over Core Web Vitals and the details that make software feel premium.",
    technologies: ["React", "Next.js", "Tailwind CSS", "Node.js"],
    deliverables: [
      "UX flows, UI design & design systems",
      "Responsive front-end engineering",
      "Authentication, payments & integrations",
      "SEO and performance optimisation",
    ],
    useCases: ["SaaS products", "Customer dashboards", "Marketplaces"],
  },
  {
    slug: "data-science-business-intelligence",
    title: "Data Science & Business Intelligence",
    icon: BarChart3,
    accent: "violet",
    short:
      "Pipelines, dashboards and analysis that make your numbers tell the story.",
    description:
      "We consolidate scattered data into reliable pipelines and turn it into dashboards and analyses your team can act on. Statistical modelling, cohort analysis and KPI design help you understand what is happening — and why.",
    technologies: ["Python", "SQL", "PostgreSQL", "Pandas"],
    deliverables: [
      "Data pipelines & warehouse modelling",
      "KPI frameworks and interactive dashboards",
      "Exploratory & statistical analysis",
      "Automated reporting",
    ],
    useCases: ["Executive dashboards", "Customer analytics", "Operational reporting"],
  },
  {
    slug: "cloud-devops",
    title: "Cloud & DevOps Solutions",
    icon: Cloud,
    accent: "cyan",
    short:
      "Secure, automated infrastructure that ships faster and scales with demand.",
    description:
      "We architect cloud infrastructure on Azure and AWS, containerise applications and automate delivery with CI/CD pipelines. The result: reproducible environments, faster releases, lower costs and observability from day one.",
    technologies: ["Azure", "AWS", "Docker", "GitHub Actions"],
    deliverables: [
      "Cloud architecture & migration",
      "Infrastructure as code",
      "CI/CD pipelines & containerisation",
      "Monitoring, logging & cost optimisation",
    ],
    useCases: ["Cloud migration", "Release automation", "Scalable hosting"],
  },
  {
    slug: "api-development-integration",
    title: "API Development & Integration",
    icon: Network,
    accent: "blue",
    short:
      "Well-documented APIs that connect your systems, partners and products.",
    description:
      "We design secure, versioned REST and GraphQL APIs and integrate third-party platforms — payments, CRMs, ERPs and AI providers — so data flows reliably between every part of your business.",
    technologies: ["FastAPI", "Django", ".NET", "Node.js"],
    deliverables: [
      "API design with OpenAPI documentation",
      "Authentication, rate limiting & security",
      "Third-party integrations & webhooks",
      "Automated contract & load testing",
    ],
    useCases: ["Partner integrations", "Mobile app back-ends", "System interoperability"],
  },
  {
    slug: "computer-vision",
    title: "Computer Vision Solutions",
    icon: ScanEye,
    accent: "violet",
    short:
      "Systems that see — detection, recognition and inspection from images and video.",
    description:
      "We build computer vision pipelines for object detection, image classification, OCR and video analytics, optimised to run in the cloud or at the edge. Ideal for quality inspection, document digitisation and visual monitoring.",
    technologies: ["PyTorch", "OpenCV", "TensorFlow", "FastAPI"],
    deliverables: [
      "Dataset strategy & annotation workflow",
      "Model training and benchmarking",
      "Edge or cloud deployment",
      "Integration with existing systems",
    ],
    useCases: ["Visual quality inspection", "OCR & document capture", "Video analytics"],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
