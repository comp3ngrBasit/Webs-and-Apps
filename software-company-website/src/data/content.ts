import {
  Layers,
  Boxes,
  Sparkles,
  FileCode2,
  Users,
  CalendarCheck,
  LifeBuoy,
  Search,
  ClipboardList,
  PenTool,
  Code,
  ShieldCheck,
  Rocket,
  Terminal,
  Monitor,
  Server,
  BrainCircuit,
  Workflow,
  Database,
  CloudCog,
  type LucideIcon,
} from "lucide-react";

/* ---------------- Technology stack ---------------- */
export type TechCategory = {
  name: string;
  icon: LucideIcon;
  items: { name: string; abbr: string; color: string }[];
};

export const techStack: TechCategory[] = [
  {
    name: "Programming",
    icon: Terminal,
    items: [
      { name: "Python", abbr: "Py", color: "#3B82F6" },
      { name: "JavaScript", abbr: "JS", color: "#EAB308" },
      { name: "TypeScript", abbr: "TS", color: "#3987FF" },
      { name: "C#", abbr: "C#", color: "#865DFF" },
      { name: "SQL", abbr: "SQL", color: "#39D5E8" },
    ],
  },
  {
    name: "Frontend",
    icon: Monitor,
    items: [
      { name: "React", abbr: "Re", color: "#39D5E8" },
      { name: "Next.js", abbr: "N", color: "#F5F7FC" },
      { name: "Tailwind CSS", abbr: "Tw", color: "#38BDF8" },
    ],
  },
  {
    name: "Backend",
    icon: Server,
    items: [
      { name: "FastAPI", abbr: "Fa", color: "#10B981" },
      { name: "Django", abbr: "Dj", color: "#22C55E" },
      { name: ".NET", abbr: ".N", color: "#865DFF" },
      { name: "Node.js", abbr: "No", color: "#84CC16" },
    ],
  },
  {
    name: "AI & ML",
    icon: BrainCircuit,
    items: [
      { name: "TensorFlow", abbr: "Tf", color: "#F97316" },
      { name: "PyTorch", abbr: "Pt", color: "#EF4444" },
      { name: "Scikit-learn", abbr: "Sk", color: "#F59E0B" },
      { name: "LangChain", abbr: "Lc", color: "#39D5E8" },
    ],
  },
  {
    name: "Automation",
    icon: Workflow,
    items: [
      { name: "n8n", abbr: "n8", color: "#F43F5E" },
      { name: "Make", abbr: "Mk", color: "#A855F7" },
      { name: "Zapier", abbr: "Zp", color: "#FB923C" },
    ],
  },
  {
    name: "Databases",
    icon: Database,
    items: [
      { name: "PostgreSQL", abbr: "Pg", color: "#3987FF" },
      { name: "MongoDB", abbr: "Mg", color: "#22C55E" },
      { name: "MySQL", abbr: "My", color: "#0EA5E9" },
    ],
  },
  {
    name: "Cloud & DevOps",
    icon: CloudCog,
    items: [
      { name: "Azure", abbr: "Az", color: "#3987FF" },
      { name: "AWS", abbr: "Aw", color: "#F59E0B" },
      { name: "Docker", abbr: "Dk", color: "#38BDF8" },
      { name: "GitHub Actions", abbr: "GA", color: "#A0AEC0" },
    ],
  },
];

/* ---------------- Why choose us ---------------- */
export const advantages: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Modern Technology Stack",
    description: "Proven, current tools chosen for longevity — never hype for its own sake.",
    icon: Layers,
  },
  {
    title: "Scalable Architecture",
    description: "Systems designed to grow from first user to millions without a rewrite.",
    icon: Boxes,
  },
  {
    title: "AI-Driven Innovation",
    description: "We look for where AI creates real leverage and apply it responsibly.",
    icon: Sparkles,
  },
  {
    title: "Clean, Maintainable Code",
    description: "Typed, tested and reviewed code your future team will thank you for.",
    icon: FileCode2,
  },
  {
    title: "Client-Focused Development",
    description: "Weekly demos, transparent progress and decisions made together.",
    icon: Users,
  },
  {
    title: "Reliable Delivery",
    description: "Clear milestones, honest estimates and predictable release cadence.",
    icon: CalendarCheck,
  },
  {
    title: "Long-Term Technical Support",
    description: "Maintenance, monitoring and iteration long after launch day.",
    icon: LifeBuoy,
  },
];

/* ---------------- Process ---------------- */
export const processSteps: { title: string; description: string; icon: LucideIcon; output: string }[] = [
  {
    title: "Discovery & Consultation",
    description: "We learn your business, users and goals, and identify where software creates the most value.",
    icon: Search,
    output: "Problem statement & opportunity map",
  },
  {
    title: "Requirements & Planning",
    description: "We define scope, architecture, milestones and success criteria — so everyone knows what “done” means.",
    icon: ClipboardList,
    output: "Technical plan & roadmap",
  },
  {
    title: "UI/UX Design",
    description: "Wireframes become high-fidelity, interactive prototypes validated with real users before a line of code.",
    icon: PenTool,
    output: "Clickable prototype & design system",
  },
  {
    title: "Development & Implementation",
    description: "Agile sprints with weekly demos. You see working software early and steer it continuously.",
    icon: Code,
    output: "Working increments every sprint",
  },
  {
    title: "Testing & Quality Assurance",
    description: "Automated and manual testing across devices, plus security and performance review.",
    icon: ShieldCheck,
    output: "QA report & release candidate",
  },
  {
    title: "Deployment & Ongoing Support",
    description: "Zero-downtime launch, monitoring and a support plan that keeps your product improving.",
    icon: Rocket,
    output: "Live product & support plan",
  },
];

/* ---------------- Testimonials ----------------
 * PLACEHOLDERS ONLY — replace with real, approved client feedback.
 * Set `placeholder: false` once a testimonial is real.
 */
export type Testimonial = {
  name: string;
  role: string;
  company: string;
  quote: string;
  placeholder: boolean;
};

export const testimonials: Testimonial[] = [
  {
    name: "Client Name",
    role: "Designation",
    company: "Company",
    quote:
      "This space is reserved for genuine feedback from a client. Replace this text with an approved testimonial describing their experience working with us.",
    placeholder: true,
  },
  {
    name: "Client Name",
    role: "Designation",
    company: "Company",
    quote:
      "Placeholder testimonial. Real client quotes will appear here once they are collected and approved for publication.",
    placeholder: true,
  },
  {
    name: "Client Name",
    role: "Designation",
    company: "Company",
    quote:
      "Placeholder testimonial. Edit src/data/content.ts to add the client's name, role, company and their words.",
    placeholder: true,
  },
];

/* ---------------- Contact options ---------------- */
export const projectTypes = [
  "Custom Software",
  "AI / Machine Learning",
  "AI Agents & Automation",
  "Web Application",
  "Data Science / BI",
  "Cloud & DevOps",
  "API & Integration",
  "Computer Vision",
  "Other",
] as const;

export const budgetRanges = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $50k",
  "$50k – $100k",
  "$100k+",
  "Not sure yet",
] as const;
