// ---------------------------------------------------------------------------
// Mock data for Job Fit Analyzer
// Replace these with real API responses when integrating into Neenja.
// ---------------------------------------------------------------------------

export const MOCK_JOB_DESCRIPTION = `Senior Frontend Engineer — Remote (Full-Time)

We are looking for a Senior Frontend Engineer to join our growing product team and help build the next generation of our SaaS platform. You will work closely with designers and backend engineers to deliver fast, accessible, and delightful user experiences.

Responsibilities:
- Build and maintain scalable React components using TypeScript.
- Collaborate with product managers and UX designers to translate wireframes into production-ready code.
- Optimize application performance through code-splitting, lazy loading, and caching strategies.
- Write unit and integration tests using Jest and React Testing Library.
- Participate in code reviews and mentor junior engineers.
- Contribute to our internal component library and design system.

Requirements:
- 4+ years of frontend development experience.
- Strong proficiency in React, TypeScript, and modern CSS (Tailwind preferred).
- Experience with Next.js and server-side rendering.
- Familiarity with REST APIs and GraphQL.
- Knowledge of accessibility standards (WCAG 2.1).
- Strong communication skills and ability to work in an async-first remote environment.

Nice to have:
- Experience with Node.js or Python for backend tasks.
- Familiarity with CI/CD pipelines (GitHub Actions).
- Prior experience at a startup or fast-growing SaaS company.`;

export const MOCK_CV = `Alex Johnson — Frontend Developer
alex.johnson@email.com | github.com/alexj | linkedin.com/in/alexj

SUMMARY
Frontend developer with 5 years of experience building React applications for B2B SaaS products. Passionate about performance, accessibility, and clean component architecture.

SKILLS
React, TypeScript, Next.js, Tailwind CSS, JavaScript (ES2022), HTML5, CSS3, Jest, React Testing Library, Git, REST APIs, Figma

EXPERIENCE
Frontend Engineer — TechFlow Inc. (2021 – Present)
- Led migration of legacy jQuery codebase to React + TypeScript, cutting page load times by 40%.
- Built a reusable component library used across 3 product teams.
- Implemented WCAG 2.1 AA compliance across the customer portal.

Junior Frontend Developer — WebCraft Studio (2019 – 2021)
- Developed responsive landing pages and dashboards for 10+ clients.
- Integrated REST APIs and handled state management with Redux.

EDUCATION
B.Sc. Computer Science — State University, 2019

CERTIFICATIONS
Meta Frontend Developer Certificate (2022)`;

// ---------------------------------------------------------------------------
// Shape of a fit analysis result — mirrors what the real API will return.
// ---------------------------------------------------------------------------
export interface FitResult {
  fit_score: number;
  match_level: string;
  matched_skills: string[];
  missing_skills: string[];
  experience_match: boolean;
  education_match: boolean;
  recommendation: string;
  breakdown: {
    technical: number;
    experience: number;
    education: number;
    soft_skills: number;
  };
}

export const MOCK_FIT_RESULT: FitResult = {
  fit_score: 72,
  match_level: "Good Match",
  matched_skills: [
    "React",
    "TypeScript",
    "Next.js",
    "Tailwind CSS",
    "Jest & React Testing Library",
    "Accessibility (WCAG 2.1)",
  ],
  missing_skills: [
    "GraphQL",
    "CI/CD (GitHub Actions)",
    "Node.js / Python backend",
    "Mentoring experience (documented)",
  ],
  experience_match: true,
  education_match: true,
  recommendation:
    "Alex is a strong candidate with solid React and TypeScript skills that directly align with the core requirements of this role. To improve the fit score, consider adding documented examples of GraphQL usage and any experience with CI/CD pipelines to your CV.",
  breakdown: {
    technical: 80,
    experience: 70,
    education: 75,
    soft_skills: 65,
  },
};
