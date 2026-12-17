export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  duration: string;
  type: string;
  location: string;
  description: string;
  responsibilities: string[];
  tech: string[];
  current: boolean;
}

/**
 * Field-related professional experience — single source of truth used by
 * the Experience section, llms.txt, agent profile JSON, and AI chat context.
 */
export const EXPERIENCES: ExperienceEntry[] = [
  {
    id: "drudots",
    role: "Frontend Developer",
    company: "Dru dots Technologies Limited",
    duration: "Jan 2025 — Present",
    type: "Full-time",
    location: "Lahore, Pakistan · On-site",
    description:
      "Building and maintaining production-ready React and Next.js applications, collaborating with design and backend teams to deliver scalable frontend solutions.",
    responsibilities: [
      "Developed production-ready user interfaces using React.js, Next.js, and TypeScript",
      "Implemented state management across features with Redux Toolkit to enhance application scalability",
      "Integrated REST APIs and built reusable component libraries following design system principles",
      "Optimized application performance, responsiveness, and load times across devices",
      "Collaborated in agile sprints with cross-functional teams",
    ],
    tech: [
      "React.js",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Redux Toolkit",
      "REST APIs",
      "Git",
    ],
    current: true,
  },
  // {
  //   id: "freelance",
  //   role: "Frontend Developer",
  //   company: "Freelance",
  //   duration: "Jul 2024 — Nov 2024",
  //   type: "Freelance",
  //   location: "Remote",
  //   description:
  //     "Delivered bespoke web applications and landing pages for clients across various industries, focusing on performance and user experience.",
  //   responsibilities: [
  //     "Designed and developed custom web interfaces from Figma designs",
  //     "Built responsive layouts with React.js, HTML, CSS, and JavaScript",
  //     "Delivered client projects on schedule with iterative feedback",
  //     "Managed client communications and technical requirements",
  //   ],
  //   tech: [
  //     "React.js",
  //     "JavaScript",
  //     "Tailwind CSS",
  //     "HTML",
  //     "CSS",
  //     "Responsive Design",
  //   ],
  //   current: false,
  // },
  {
    id: "stylee",
    role: "Frontend Web Developer",
    company: "stylee.pk",
    duration: "Dec 2022 — Jun 2024",
    type: "Full-time",
    location: "Faisalabad, Pakistan · On-site",
    description:
      "Developed application frontends in React and built fully functional, responsive web applications for live web products.",
    responsibilities: [
      "Developed application frontends using React.js and modern JavaScript",
      "Built responsive, fully functional web applications with Bootstrap and CSS",
      "Translated UI designs into clean, cross-browser compatible interfaces",
      "Collaborated on-site with engineering and product teams on feature delivery",
    ],
    tech: [
      "React.js",
      "JavaScript",
      "Bootstrap",
      "HTML",
      "CSS",
      "Front-End Development",
    ],
    current: false,
  },
  {
    id: "ntu",
    role: "Web Developer (Remote)",
    company: "National Textile University",
    duration: "Jul 2018 — Jun 2019",
    type: "Full-time",
    location: "Faisalabad, Pakistan · Remote",
    description:
      "Provided remote web development services for a dedicated project with the Department of Computer Science.",
    responsibilities: [
      "Developed and maintained web modules remotely for a dedicated Department of Computer Science project",
      "Applied structured programming logic and core web technologies to implement project features",
      "Collaborated remotely with project leads to deliver milestones on schedule",
    ],
    tech: ["Web Development", "HTML", "CSS", "JavaScript", "Programming Logic"],
    current: false,
  },
];
