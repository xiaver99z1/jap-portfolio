export const profile = {
  name: "John April P. Serafico",
  title: "Full Stack Web Developer",
  location: "Quezon City, NCR, Philippines",
  email: "xiaver99z1@gmail.com",
  phone: "+63 945 612 3691",
  summary:
    "Full stack developer with 10+ years shipping production systems end to end — from React, Next.js, and TanStack Start front ends to Java Spring Boot and Laravel APIs, backed by MySQL and PostgreSQL. Open to full-time roles, contracts, and custom business automation projects such as payroll and attendance systems.",
};

export type ExperienceEntry = {
  id: string;
  company: string;
  role: string;
  period: string;
  project: string;
  url?: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export const experience: ExperienceEntry[] = [
  {
    id: "eg-office-supply",
    company: "EG Office Supply",
    role: "Full Stack Developer (Freelance)",
    period: "Jan 2026 — Present",
    project: "Online E-Commerce Platform",
    summary:
      "Full-featured office supply e-commerce platform: browsing, order management, and secure online payments.",
    highlights: [
      "Built responsive UI and SSR-optimized pages with Next.js",
      "Designed PostgreSQL schemas with Prisma ORM; built REST APIs for products, orders, and accounts",
      "Integrated PayPal for secure transactions and implemented customer/admin auth",
      "Deployed and maintained infrastructure on AWS",
    ],
    stack: ["Next.js", "PostgreSQL", "Prisma ORM", "AWS", "PayPal API"],
  },
  {
    id: "jenny-staycation",
    company: "Jenny's Staycation Project",
    role: "Full Stack Developer (Freelance)",
    period: "Aug 2025 — Dec 2025 · Updated Nov 2026",
    project: "Online Room Booking Platform",
    url: "https://jennyswhitehaven.com",
    summary:
      "Room booking system for searching accommodations, making reservations, and completing online payments.",
    highlights: [
      "Built booking workflows and frontend components using TanStack Start and ReactJS",
      "Built REST APIs in Java Spring Boot for availability, reservations, and confirmations",
      "Integrated PayMaya and Stripe for payment processing",
      "Used React Query for server-state sync; deployed on AWS",
      "Managed database and media infrastructure with Neon (PostgreSQL), Cloudflare R2, and Cloudflare DNS, using Google Antigravity, CodeRabbit, and Docker Sandbox in development",
    ],
    stack: [
      "TanStack Start",
      "ReactJS",
      "Java Spring Boot",
      "React Query",
      "Neon (PostgreSQL)",
      "MYSQL",
      "Cloudflare R2",
      "Cloudflare DNS",
      "Docker Sandbox",
      "AWS",
      "PayMaya",
      "Stripe",
      "Google Antigravity",
      "CodeRabbit",
    ],
  },
  {
    id: "globalx-karera",
    company: "GlobalX Digital Corp.",
    role: "Full Stack Developer",
    period: "Mar 2024 — Jul 2025",
    project: "Karera.Live Betting Web Application",
    summary:
      "Real-time betting platform with live updates and secure payment processing for a zodiac-based game system.",
    highlights: [
      "Built responsive frontend in ReactJS with Context API and Reducer state management",
      "Built backend betting logic and transaction handling in Fastify (Node.js)",
      "Implemented real-time updates via WebSockets and SWR",
      "Integrated GCash (Stasher API) for payments; managed MySQL for bets, users, transactions",
    ],
    stack: [
      "ReactJS",
      "Next.js",
      "Fastify",
      "WebSockets",
      "SWR",
      "MySQL",
      "AWS",
      "GCash API",
    ],
  },
  {
    id: "solutions-resource",
    company: "Solutions Resource",
    role: "Software Developer Engineer II",
    period: "Jun 2023 — Dec 2023",
    project: "YouthWise & Yamaha PH Quality Engineer Web App",
    summary:
      "Mentoring app connecting mentors with youth, and a QE tool for Yamaha to track motorcycle issues and defects.",
    highlights: [
      "Built UI/UX ensuring consistent form rendering across web and mobile app",
      "Ensured seamless functionality of forms across diverse mobile devices",
      "Collaborated with designers and backend teams on REST API functionality",
    ],
    stack: ["ReactJS", "React Native", "Java Spring Boot", "AWS", "SWR"],
  },
  {
    id: "sunmoon",
    company: "SunMoonTechnologies Inc.",
    role: "Fullstack Web Developer",
    period: "Dec 2021 — Mar 2023",
    project: "Tulfo's Idols Ecommerce & Polland Hopia Web POS",
    summary:
      "Digital marketing company building websites, mobile apps, and corporate systems (POS, CMS, inventory, ERP).",
    highlights: [
      "Worked backend on an ecommerce platform built with Laravel 8",
      "Enhanced and bug-fixed a Web POS using Laravel 8 (backend) and ReactJS/TypeScript (frontend)",
      "Deployed websites to AWS Lightsail via Docker images",
    ],
    stack: ["Laravel 8", "ReactJS", "TypeScript", "AWS Lightsail", "Docker"],
  },
  {
    id: "ugroop",
    company: "uGroop Pty. Ltd.",
    role: "Fullstack Web Developer",
    period: "Oct 2019 — Sep 2021",
    project: "Educational Study Tours Platform",
    summary:
      "Web application for school educational study tours — built new UI features and maintained the platform.",
    highlights: [
      "Developed UI features with ReactJS (class-based and hooks)",
      "Built backend services with Loopback (Node.js) on PostgreSQL",
      "Worked within a full CI/testing pipeline: CircleCI, Jest, Enzyme, Jira, GitHub",
    ],
    stack: [
      "ReactJS",
      "Loopback (Node.js)",
      "PostgreSQL",
      "Docker",
      "CircleCI",
    ],
  },
  {
    id: "omniquest",
    company: "Omniquest Inc. (A Unilab Company)",
    role: "Software Developer",
    period: "Feb 2019 — Jul 2019",
    project: "MAS, Flexicare System, Health Metrics HL7",
    summary:
      "Healthcare systems: a medical assistance system, patient/claims records, and an HL7 file parser for lab machine data.",
    highlights: [
      "Built patient database records and claims processing modules",
      "Optimized and added modules to a medical assistance system for an HMO client",
      "Built a parser to read and display HL7 data from an ADVIA 360/560 machine",
    ],
    stack: [
      "CodeIgniter 3",
      "Laravel 5.8",
      "JavaScript",
      "jQuery",
      "Bootstrap 3",
    ],
  },
  {
    id: "innovate-strategic",
    company: "Innovate Strategic Resource Marketing Inc.",
    role: "Software Developer and Technical Staff",
    period: "Dec 2016 — Feb 2019",
    project: "Mentora, Attendance Tracker, ePayroll, PPP Ticketing",
    summary:
      "Employee sourcing and marketing company — built a mentor booking platform and internal HR/payroll tools.",
    highlights: [
      "Built Mentora, a mentor booking site with Paypal, Excel, and PDF export integrations",
      "Built an online attendance tracker integrated with the payroll system",
      "Upgraded and maintained an internal payroll computation system",
    ],
    stack: [
      "CodeIgniter 3",
      "JavaScript",
      "jQuery",
      "Bootstrap 3",
      "PayPal API",
    ],
  },
  {
    id: "magnalux",
    company: "Magnalux Digital Solutions Corp. Inc.",
    role: "Jr. Software Developer",
    period: "Sep 2015 — Dec 2016",
    project: "Refer-a-Friend & Aquaproof Payroll",
    summary:
      "Built and maintained a BPO referral points system and a client payroll web application.",
    highlights: [
      "Upgraded and maintained a referral points system for BPO companies",
      "Built frontend and later maintained backend for a client payroll application",
    ],
    stack: ["Native PHP", "JavaScript", "jQuery", "Bootstrap 3"],
  },
  {
    id: "sweda",
    company: "SWEDA Systems Philippines Inc.",
    role: "System Engineer and Quality Assurance",
    period: "May 2014 — 2015",
    project: "Jollibee POS Systems Support",
    summary:
      "On-site POS software and hardware support across store locations nationwide.",
    highlights: [
      "Troubleshot POS software and hardware on-site across the Philippines",
      "Set up LAN/WAN connections, handled data backup and restoration",
      "Monitored daily store sales reports and flagged discrepancies",
    ],
    stack: ["POS Systems", "Networking", "Hardware Support"],
  },
];

export const skills = {
  frontend: [
    "ReactJS",
    "Next.js",
    "TanStack Start",
    "TypeScript",
    "Material UI",
    "Redux Toolkit",
    "React Query",
    "SWR",
  ],
  backend: [
    "Node.js",
    "ExpressJS",
    "Fastify",
    "Java Spring Boot",
    "Laravel",
    "CodeIgniter",
    ".NET",
  ],
  database: ["MySQL", "PostgreSQL", "Neon (PostgreSQL)"],
  cloud_devops: [
    "AWS EC2",
    "AWS Lightsail",
    "AWS Amplify",
    "AWS Elastic Beanstalk",
    "Cloudflare R2",
    "Cloudflare DNS & Domains",
    "Docker",
    "Docker Sandbox",
    "CircleCI",
  ],
  integrations: [
    "PayPal API",
    "Stripe API",
    "GCash (Stasher API)",
    "SendGrid API",
    "Mapbox API",
    "Intercom API",
    "Google Firebase API",
    "ZOLOZ KYC",
  ],
  tools: [
    "Google Antigravity",
    "CodeRabbit",
    "Git",
    "GitKraken",
    "GitLab",
    "VSCode",
    "WebStorm",
    "Jira",
    "Slack",
    "Ubuntu",
  ],
};

export type SkillRow = {
  name: string;
  category: string;
  proficiency: number; // 1-5
  years: string | null;
  lastUsed: string | null;
};

// Years/Last Used are computed from the explicit job history above (first → most
// recent role that named the tech). Techs that only appear in the general skills
// list — never tied to a specific role — default to proficiency 3 with years/last
// used left blank, per the same convention used for the rest of this data.
export const skillsTable: SkillRow[] = [
  // frontend
  {
    name: "ReactJS",
    category: "frontend",
    proficiency: 4,
    years: "6.2 yrs",
    lastUsed: "Dec 2025",
  },
  {
    name: "Next.js",
    category: "frontend",
    proficiency: 3,
    years: "2 yrs",
    lastUsed: "Present",
  },
  {
    name: "TanStack Start",
    category: "frontend",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "TypeScript",
    category: "frontend",
    proficiency: 3,
    years: "2 yrs",
    lastUsed: "Present",
  },
  {
    name: "Material UI",
    category: "frontend",
    proficiency: 3,
    years: "5 yrs",
    lastUsed: "Present",
  },
  {
    name: "Redux Toolkit",
    category: "frontend",
    proficiency: 3,
    years: "3 yrs",
    lastUsed: "May 2025",
  },
  {
    name: "React Query",
    category: "frontend",
    proficiency: 3,
    years: "0.3 yrs",
    lastUsed: "Dec 2025",
  },
  {
    name: "SWR",
    category: "frontend",
    proficiency: 4,
    years: "2.1 yrs",
    lastUsed: "Jul 2025",
  },

  // backend
  {
    name: "Node.js",
    category: "backend",
    proficiency: 4,
    years: "5.8 yrs",
    lastUsed: "Jul 2025",
  },
  {
    name: "ExpressJS",
    category: "backend",
    proficiency: 3,
    years: "1 yr",
    lastUsed: "Jul 2025",
  },
  {
    name: "Fastify",
    category: "backend",
    proficiency: 4,
    years: "1.3 yrs",
    lastUsed: "Jul 2025",
  },
  {
    name: "Java Spring Boot",
    category: "backend",
    proficiency: 4,
    years: "2.5 yrs",
    lastUsed: "Dec 2025",
  },
  {
    name: "Laravel",
    category: "backend",
    proficiency: 4,
    years: "4.1 yrs",
    lastUsed: "Mar 2023",
  },
  {
    name: "CodeIgniter",
    category: "backend",
    proficiency: 4,
    years: "2.6 yrs",
    lastUsed: "Jul 2019",
  },
  {
    name: ".NET",
    category: "backend",
    proficiency: 3,
    years: "1 yr",
    lastUsed: "Jul 2019",
  },

  // database
  {
    name: "MySQL",
    category: "database",
    proficiency: 4,
    years: "9 yrs",
    lastUsed: "Jul 2025",
  },
  {
    name: "PostgreSQL",
    category: "database",
    proficiency: 4,
    years: "6.8 yrs",
    lastUsed: "Present",
  },
  {
    name: "Neon (PostgreSQL)",
    category: "database",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },

  // cloud & devops
  {
    name: "AWS EC2",
    category: "cloud & devops",
    proficiency: 4,
    years: "3.1 yrs",
    lastUsed: "Present",
  },
  {
    name: "AWS Lightsail",
    category: "cloud & devops",
    proficiency: 4,
    years: "1.3 yrs",
    lastUsed: "Mar 2023",
  },
  {
    name: "AWS Amplify",
    category: "cloud & devops",
    proficiency: 3,
    years: "1.3 yrs",
    lastUsed: "Mar 2023",
  },
  {
    name: "AWS Elastic Beanstalk",
    category: "cloud & devops",
    proficiency: 3,
    years: "1.3 yrs",
    lastUsed: "Mar 2023",
  },
  {
    name: "Cloudflare R2",
    category: "cloud & devops",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "Cloudflare DNS & Domains",
    category: "cloud & devops",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "Docker",
    category: "cloud & devops",
    proficiency: 4,
    years: "3.4 yrs",
    lastUsed: "Mar 2023",
  },
  {
    name: "Docker Sandbox",
    category: "cloud & devops",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "CircleCI",
    category: "cloud & devops",
    proficiency: 3,
    years: "1.9 yrs",
    lastUsed: "Sep 2021",
  },

  // integrations
  {
    name: "PayPal API",
    category: "integrations",
    proficiency: 4,
    years: "9.6 yrs",
    lastUsed: "Present",
  },
  {
    name: "Stripe API",
    category: "integrations",
    proficiency: 3,
    years: "2 yrs",
    lastUsed: "Dec 2025",
  },
  {
    name: "GCash (Stasher API)",
    category: "integrations",
    proficiency: 4,
    years: "1.3 yrs",
    lastUsed: "Jul 2025",
  },
  {
    name: "SendGrid API",
    category: "integrations",
    proficiency: 3,
    years: "2 yrs",
    lastUsed: "July 2025",
  },
  {
    name: "Mapbox API",
    category: "integrations",
    proficiency: 3,
    years: "1.3 yr",
    lastUsed: "March 2023",
  },
  {
    name: "Intercom API",
    category: "integrations",
    proficiency: 3,
    years: "1.11 yr",
    lastUsed: "Sept. 2021",
  },
  {
    name: "Google Firebase API",
    category: "integrations",
    proficiency: 3,
    years: "2 yrs",
    lastUsed: "March 2023",
  },
  {
    name: "ZOLOZ KYC",
    category: "integrations",
    proficiency: 3,
    years: "1.4 yr",
    lastUsed: "July 2025",
  },

  // tooling
  {
    name: "Google Antigravity",
    category: "tooling",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "CodeRabbit",
    category: "tooling",
    proficiency: 3,
    years: "0.1 yrs",
    lastUsed: "Nov 2026",
  },
  {
    name: "Git",
    category: "tooling",
    proficiency: 4,
    years: "7 yrs",
    lastUsed: "Present",
  },
  {
    name: "GitKraken",
    category: "tooling",
    proficiency: 3,
    years: "2.9 yrs",
    lastUsed: "July 2025",
  },
  {
    name: "GitLab",
    category: "tooling",
    proficiency: 3,
    years: "2.5 yrs",
    lastUsed: "July 2025",
  },
  {
    name: "VSCode",
    category: "tooling",
    proficiency: 3,
    years: "7 yrs",
    lastUsed: "Present",
  },
  {
    name: "WebStorm",
    category: "tooling",
    proficiency: 3,
    years: "1.9 yrs",
    lastUsed: "Sep 2021",
  },
  {
    name: "Jira",
    category: "tooling",
    proficiency: 3,
    years: "1.9 yrs",
    lastUsed: "July 2025",
  },
  {
    name: "Slack",
    category: "tooling",
    proficiency: 3,
    years: "3 yrs",
    lastUsed: "Present",
  },
  {
    name: "Ubuntu",
    category: "tooling",
    proficiency: 3,
    years: "1.9 yrs",
    lastUsed: "Sep 2021",
  },
];

export const education = {
  school: "AMA Computer University",
  degree: "Bachelor's Degree in Computer Science / Information Technology",
  location: "Quezon City, Philippines",
  year: "2013",
};

export type ServiceItem = {
  id: string;
  title: string;
  description: string;
  examples: string[];
};

export const services: ServiceItem[] = [
  {
    id: "business-automation",
    title: "Business & Payroll Automation",
    description:
      "Custom internal systems that replace manual spreadsheets and automate repetitive operations — tailored to your company rules and reporting needs.",
    examples: [
      "Payroll Systems",
      "Attendance & Time Tracking",
      "Invoicing & Exports",
      "Inventory & POS",
    ],
  },
  {
    id: "booking-ecommerce",
    title: "Booking & E-Commerce Platforms",
    description:
      "End-to-end reservation and online store web apps with real-time availability, order management, and secure payment integrations.",
    examples: [
      "Room & Service Booking",
      "Online Stores",
      "PayPal / Stripe / GCash / PayMaya",
    ],
  },
  {
    id: "fullstack-systems",
    title: "Full-Stack Web Apps & APIs",
    description:
      "Production web applications owned from database design to cloud deployment, as well as upgrades and maintenance for existing systems.",
    examples: [
      "React / Next.js / TanStack Start",
      "Spring Boot / Node.js / Laravel",
      "AWS Deployment",
    ],
  },
];

export type ProfileData = typeof profile;
export type EducationData = typeof education;

export type ContactSectionData = {
  heading: string;
  description: string;
};

export const contactSection: ContactSectionData = {
  heading: "Open to new opportunities",
  description:
    "Currently freelancing and open to full-time roles, contracts, and custom business automation projects (payroll systems, attendance tracking, booking platforms, and internal tools). Reach out directly — I usually reply within a day.",
};

export type PortfolioData = {
  profile: ProfileData;
  services: ServiceItem[];
  experience: ExperienceEntry[];
  skillsTable: SkillRow[];
  education: EducationData;
  contact: ContactSectionData;
};

export const defaultPortfolioData: PortfolioData = {
  profile,
  services,
  experience,
  skillsTable,
  education,
  contact: contactSection,
};
