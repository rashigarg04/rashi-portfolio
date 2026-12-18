import profileData from '../shared/profile.json';

export interface ExperienceItem {
  company: string;
  role: string;
  when: string;
  stack: string[];
  points: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  tag: string;
  cats: string[];
  stack: string[];
  summary: string;
  points: string[];
  hue: number;
  image: string;
  github?: string;
  demoUrl?: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date?: string;
  image?: string;
}

export interface SchoolingItem {
  institution: string;
  detail: string;
  period: string;
}

export interface ProfileData {
  name: string;
  email: string;
  linkedin: string;
  github: string;
  location: string;
  availability: string;
  roles: string[];
  headline: string;
  heroDescription: string;
  aboutParagraphs: string[];
  aboutHighlights: { label: string; value: string }[];
  stats: { value: string; label: string }[];
  education: {
    degree: string;
    institution: string;
    period: string;
    cgpa: string;
    schooling: SchoolingItem[];
  };
  journey: string[][];
  skills: Record<string, string[]>;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

export const profile = profileData as ProfileData;
