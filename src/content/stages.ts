export interface Stage {
  id: string;
  n: string;
  label: string;
  start: number;
  end: number;
  headline: string;
  body: string;
  shows: string[];
  side: "left" | "right";
}

/**
 * The master timeline. Scroll progress (0–1) across the story runway.
 * Adjusted from the suggested split so VENTURES has a full viewport of reading time.
 */
export const STAGES: Stage[] = [
  {
    id: "idea",
    n: "01",
    label: "Idea",
    start: 0,
    end: 0.12,
    headline: "Every meaningful product begins with a problem worth solving.",
    body: "We start with observation — research, customer notes, handwritten thoughts and rough sketches — until scattered ideas converge into one clear product concept.",
    shows: ["Opening notebook", "Research documents", "Customer observations", "Product sketches"],
    side: "left",
  },
  {
    id: "plan",
    n: "02",
    label: "Plan",
    start: 0.12,
    end: 0.25,
    headline: "A clear direction turns possibilities into a plan.",
    body: "Concepts become structure: prioritised features, user journeys, architecture diagrams and a roadmap the whole build can follow.",
    shows: ["Blueprints", "Feature prioritisation", "User journey maps", "Development roadmap"],
    side: "right",
  },
  {
    id: "design",
    n: "03",
    label: "Design",
    start: 0.25,
    end: 0.38,
    headline: "We design how people experience technology.",
    body: "Wireframes, typography, design systems and interface components assemble into screens — and screens into interactive prototypes.",
    shows: ["Wireframes", "Design system", "Typography", "Interactive prototype"],
    side: "left",
  },
  {
    id: "develop",
    n: "04",
    label: "Develop",
    start: 0.38,
    end: 0.52,
    headline: "Design becomes functionality. Ideas become software.",
    body: "Interfaces turn into working applications — front-end components, backend structures and application logic running across real devices.",
    shows: ["Frontend components", "Backend structure", "Application logic", "Devices"],
    side: "right",
  },
  {
    id: "integrate",
    n: "05",
    label: "Integrate",
    start: 0.52,
    end: 0.66,
    headline: "Individual systems work better when everything connects.",
    body: "APIs, databases and authentication link every screen and service into one system, with data moving only where it should.",
    shows: ["API connections", "Database architecture", "Authentication flows", "Connected devices"],
    side: "left",
  },
  {
    id: "test",
    n: "06",
    label: "Test & Refine",
    start: 0.66,
    end: 0.79,
    headline: "Good products are built. Great products are refined.",
    body: "Every flow is tested across devices. Bugs are found and fixed, interfaces are refined, and performance and usability are validated.",
    shows: ["Test documents", "Device testing", "Bug identification", "Interface refinement"],
    side: "right",
  },
  {
    id: "launch",
    n: "07",
    label: "Launch",
    start: 0.79,
    end: 0.9,
    headline: "Built with purpose. Ready for the world.",
    body: "The finished interfaces, deployment documents and production environment settle into one complete digital product ecosystem.",
    shows: ["Final interfaces", "Deployment", "Production environment", "Complete ecosystem"],
    side: "left",
  },
  {
    id: "ventures",
    n: "08",
    label: "Ventures",
    start: 0.9,
    end: 1,
    headline: "We don't stop at building products. We build what comes next.",
    body: "KAINOVATE is a technology-focused venture builder. Alongside product work, we develop our own digital ventures.",
    shows: ["KAINOVATE ventures", "ANBIZO — under development"],
    side: "left",
  },
];

export const stageAt = (p: number) => STAGES.find((s) => p >= s.start && p < s.end) ?? STAGES[STAGES.length - 1];
