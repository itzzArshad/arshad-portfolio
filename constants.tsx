import React from 'react';
import {
  Code2,
  Server,
  Database,
  Cloud,
  Wrench,
  Layout,
  Cpu,
  MessageSquare,
  Users
} from 'lucide-react';
import { Experience, Project, SkillCategory, Certification } from './types';

export const PERSONAL_DETAILS = {
  name: "Mohammed Arshad Arif",
  title: "Backend Java Developer",
  tagline: "Building scalable enterprise systems with Spring Boot & Microservices",
  email: "itzzzarshad@gmail.com",
  phone: "+91 8686626922",
  location: "Hyderabad, India",
  linkedin: "https://www.linkedin.com/in/mohammed-arshad-arif/", // Placeholder assumption
  github: "https://github.com/itzzArshad", // Placeholder assumption
  summary: "Backend Developer with 3+ years of experience in designing and implementing enterprise-grade applications. Specialized in Java, Spring Boot, Microservices, and REST API development within the Financial Crimes & AML domain. Proven track record of refactoring legacy systems, optimizing performance, and integrating complex third-party solutions like Actimize and Fircosoft."
};

export const SKILLS: SkillCategory[] = [
  {
    category: "Programming Languages",
    skills: ["Java (Core, 17+)", "OOP Principles", "Multithreading", "Java Streams", "SQL"],
    iconName: "Code2"
  },
  {
    category: "Backend Frameworks",
    skills: ["Spring Boot", "Spring Cloud", "Spring Security", "Microservices Architecture", "Spring MVC"],
    iconName: "Server"
  },
  {
    category: "APIs & Services",
    skills: ["REST API Design", "API Versioning", "Swagger/OpenAPI", "JSON/XML"],
    iconName: "Cpu"
  },
  {
    category: "Databases",
    skills: ["SQL Server", "MySQL", "PostgreSQL", "Oracle PL/SQL", "Hibernate / JPA"],
    iconName: "Database"
  },
  {
    category: "Cloud & DevOps",
    skills: ["AWS (EC2, S3)", "Docker", "Kubernetes", "CI/CD Pipelines", "Git"],
    iconName: "Cloud"
  },
  {
    category: "Messaging & Async",
    skills: ["Apache Kafka", "RabbitMQ", "Event-Driven Architecture"],
    iconName: "MessageSquare"
  },
  {
    category: "Tools & Testing",
    skills: ["IntelliJ IDEA", "Postman", "Maven", "Gradle", "JUnit", "Mockito", "Log4j"],
    iconName: "Wrench"
  },
  {
    category: "Frontend (Basic)",
    skills: ["React.js", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"],
    iconName: "Layout"
  },
  {
    category: "Soft Skills",
    skills: ["Agile/Scrum", "Problem Solving", "System Design", "Cross-functional Collaboration"],
    iconName: "Users"
  }
];

export const EXPERIENCE: Experience[] = [
  {
    company: "HCLTech",
    role: "Software Engineer (Backend Developer)",
    location: "Hyderabad, India",
    period: "September 2022 – Present",
    responsibilities: [
      "Domain: Anti-Money Laundering (AML) & Financial Crimes.",
      "Led the end-to-end refactoring of legacy APIs and UI components using Java, Spring Boot, and React.js, significantly improving system performance, scalability, and maintainability.",
      "Designed and developed business-critical backend APIs to replace the legacy Enigma screen with Fircosoft Trust and Continuity, ensuring seamless workflow migration and strict compliance adherence.",
      "Built and integrated APIs for Actimize Visual Modeler and Risk Case Manager, managing the complete alert lifecycle from generation to case escalation.",
      "Optimized case management workflows by enhancing APIs for alert creation, risk scoring, subject management, and investigation tracking using SQL Server."
    ]
  }
];

export const PROJECTS: Project[] = [
  {
    title: "AI Email Reply Generator",
    description: "A full-stack enterprise productivity tool that leverages Generative AI to draft contextual email responses automatically.",
    techStack: ["Java", "Spring Boot", "Spring AI", "Gemini API", "React", "Chrome Extension"],
    impact: [
      "Developed a Chrome extension integrated seamlessly into Gmail UI.",
      "Engineered a Spring Boot backend acting as an orchestration layer between the client and Google's Gemini API.",
      "Implemented prompt engineering techniques to ensure natural-sounding, context-aware responses.",
      "Reduced email composition time by automating draft generation."
    ],
    githubUrl: "https://github.com/itzzArshad/ai-email-writer",
    liveUrl: "#"
  },
  {
    title: "AI Research Summarizer",
    description: "An intelligent browser-based tool designed to condense large research articles and web content into concise summaries.",
    techStack: ["Java", "Spring Boot", "Spring AI", "Gemini API", "REST APIs", "JavaScript"],
    impact: [
      "Built a side-panel Chrome extension allowing users to highlight and summarize text on the fly.",
      "Architected a scalable backend to process text payloads and interface with LLMs via Spring AI.",
      "Optimized API response times for near real-time summarization of long-form content.",
      "Enhanced productivity for researchers by extracting key insights efficiently."
    ],
    githubUrl: "https://github.com/itzzArshad/ai-research-summariser",
    liveUrl: "#"
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    name: "AWS Cloud Practitioner",
    issuer: "Amazon Web Services",
    year: "2023"
  },
  {
    name: "Microsoft Azure AZ-900",
    issuer: "Microsoft",
    year: "2023"
  }
];