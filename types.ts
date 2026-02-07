export interface Project {
  title: string;
  description: string;
  techStack: string[];
  impact: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface Experience {
  company: string;
  role: string;
  location: string;
  period: string;
  responsibilities: string[];
}

export interface SkillCategory {
  category: string;
  skills: string[];
  iconName: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year?: string;
  badgeColor?: string;
}