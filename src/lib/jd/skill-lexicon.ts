/**
 * Curated skill lexicon for job-description matching (Phase 10).
 *
 * Matching against a lexicon (rather than treating every JD word as a keyword)
 * keeps results precise — we surface real skills, not noise like "team" or
 * "work". Each entry has a canonical `name` and optional `aliases`. Extend this
 * list to broaden coverage.
 */

export interface LexiconEntry {
  name: string;
  aliases?: string[];
}

export const SKILL_LEXICON: LexiconEntry[] = [
  // Languages
  { name: "JavaScript", aliases: ["js"] },
  { name: "TypeScript", aliases: ["ts"] },
  { name: "Python" },
  { name: "Java" },
  { name: "C++" },
  { name: "C#", aliases: ["c sharp"] },
  { name: "C" },
  { name: "Go", aliases: ["golang"] },
  { name: "Rust" },
  { name: "Ruby" },
  { name: "PHP" },
  { name: "Swift" },
  { name: "Kotlin" },
  { name: "Scala" },
  { name: "R" },
  { name: "SQL" },
  { name: "Bash", aliases: ["shell scripting", "shell"] },
  { name: "HTML" },
  { name: "CSS" },
  { name: "Dart" },
  { name: "Objective-C" },
  { name: "MATLAB" },

  // Frontend
  { name: "React", aliases: ["react.js", "reactjs"] },
  { name: "Next.js", aliases: ["nextjs"] },
  { name: "Vue", aliases: ["vue.js", "vuejs"] },
  { name: "Angular" },
  { name: "Svelte" },
  { name: "Redux" },
  { name: "Tailwind", aliases: ["tailwind css"] },
  { name: "jQuery" },
  { name: "Webpack" },
  { name: "Vite" },
  { name: "React Native" },

  // Backend / frameworks
  { name: "Node.js", aliases: ["node", "nodejs"] },
  { name: "Express", aliases: ["express.js"] },
  { name: "Django" },
  { name: "Flask" },
  { name: "FastAPI" },
  { name: "Spring", aliases: ["spring boot"] },
  { name: "Rails", aliases: ["ruby on rails"] },
  { name: "Laravel" },
  { name: ".NET", aliases: ["dotnet", "asp.net"] },
  { name: "GraphQL" },
  { name: "REST", aliases: ["rest api", "restful"] },
  { name: "gRPC" },
  { name: "Microservices" },

  // Data / ML
  { name: "PostgreSQL", aliases: ["postgres"] },
  { name: "MySQL" },
  { name: "MongoDB", aliases: ["mongo"] },
  { name: "Redis" },
  { name: "Elasticsearch", aliases: ["elastic search"] },
  { name: "Kafka" },
  { name: "Spark", aliases: ["apache spark"] },
  { name: "Hadoop" },
  { name: "Snowflake" },
  { name: "Airflow" },
  { name: "dbt" },
  { name: "Pandas" },
  { name: "NumPy" },
  { name: "PyTorch" },
  { name: "TensorFlow" },
  { name: "scikit-learn", aliases: ["sklearn"] },
  { name: "Machine Learning", aliases: ["ml"] },
  { name: "Deep Learning" },
  { name: "NLP", aliases: ["natural language processing"] },
  { name: "Data Analysis" },
  { name: "Data Engineering" },
  { name: "ETL" },
  { name: "Power BI", aliases: ["powerbi"] },
  { name: "Tableau" },
  { name: "Looker" },
  { name: "Excel" },

  // Cloud / DevOps
  { name: "AWS", aliases: ["amazon web services"] },
  { name: "Azure" },
  { name: "GCP", aliases: ["google cloud"] },
  { name: "Docker" },
  { name: "Kubernetes", aliases: ["k8s"] },
  { name: "Terraform" },
  { name: "Ansible" },
  { name: "Jenkins" },
  { name: "CI/CD", aliases: ["cicd", "continuous integration"] },
  { name: "GitHub Actions" },
  { name: "Git" },
  { name: "Linux" },
  { name: "Serverless" },
  { name: "Cloudflare" },
  { name: "Nginx" },
  { name: "Prometheus" },
  { name: "Grafana" },
  { name: "Datadog" },

  // Mobile
  { name: "iOS" },
  { name: "Android" },
  { name: "Flutter" },

  // Testing
  { name: "Jest" },
  { name: "Cypress" },
  { name: "Playwright" },
  { name: "Selenium" },
  { name: "Unit Testing" },
  { name: "TDD" },

  // Design
  { name: "Figma" },
  { name: "Sketch" },
  { name: "Adobe XD" },
  { name: "Photoshop" },
  { name: "Illustrator" },
  { name: "UI Design", aliases: ["ui"] },
  { name: "UX Design", aliases: ["ux", "user experience"] },
  { name: "Wireframing" },
  { name: "Prototyping" },

  // PM / process / general professional
  { name: "Agile" },
  { name: "Scrum" },
  { name: "Kanban" },
  { name: "Jira" },
  { name: "Confluence" },
  { name: "Product Management" },
  { name: "Project Management" },
  { name: "Roadmapping", aliases: ["roadmap"] },
  { name: "Stakeholder Management" },
  { name: "Leadership" },
  { name: "Mentoring", aliases: ["mentorship"] },
  { name: "Communication" },
  { name: "Problem Solving" },
  { name: "Collaboration" },

  // Marketing / business
  { name: "SEO" },
  { name: "SEM" },
  { name: "Google Analytics" },
  { name: "Content Marketing" },
  { name: "Salesforce" },
  { name: "HubSpot" },
  { name: "A/B Testing", aliases: ["ab testing"] },
  { name: "CRM" },
];
