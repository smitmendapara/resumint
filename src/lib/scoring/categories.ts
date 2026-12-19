/**
 * Per-category evaluation logic (pure, deterministic). One exported analyzer per
 * scoring category; each is independently testable and owns its own issues so
 * the same problem is not counted twice across categories.
 */

import type { ParsedResume } from "@/types/analysis";
import type { CategoryEvaluation } from "@/lib/scoring/evaluation";
import { clamp01 } from "@/lib/scoring/evaluation";
import {
  startsWithActionVerb,
  hasQuantification,
  containsWeakPhrase,
  hasInconsistentDates,
  wordCount,
} from "@/lib/scoring/text-signals";

/* -------------------------------- contact (5) ------------------------------ */

export function evaluateContact(p: ParsedResume): CategoryEvaluation {
  const c = p.content.contact;
  const has = (v: { value: unknown }) => v.value != null;

  let normalized = 0;
  normalized += has(c.email) ? 0.35 : 0;
  normalized += has(c.phone) ? 0.25 : 0;
  normalized += has(c.linkedin) ? 0.2 : 0;
  normalized += has(c.location) ? 0.1 : 0;
  normalized += has(c.name) ? 0.1 : 0;

  const ev: CategoryEvaluation = {
    normalized: clamp01(normalized),
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (!has(c.email)) {
    ev.issues.push({
      severity: "critical",
      title: "No email address found",
      why: "Recruiters and ATS systems use your email as the primary way to contact you. Without it, you may be unreachable.",
    });
    ev.recommendations.push({
      issue: "Missing email address",
      why: "It's the main contact channel for recruiters and automated systems.",
      how: "Add a professional email near the top of your resume, ideally in the header.",
    });
  }
  if (!has(c.phone)) {
    ev.issues.push({
      severity: "warning",
      title: "No phone number found",
      why: "A phone number gives recruiters a fast, direct way to reach you.",
    });
  }
  if (!has(c.linkedin)) {
    ev.issues.push({
      severity: "suggestion",
      title: "No LinkedIn profile linked",
      why: "Most recruiters check LinkedIn; a link makes it easy and adds credibility.",
    });
    ev.recommendations.push({
      issue: "No LinkedIn profile",
      why: "Recruiters routinely look you up on LinkedIn.",
      how: "Add your LinkedIn URL to the header, e.g. linkedin.com/in/yourname.",
    });
  }
  if (!has(c.location)) {
    ev.issues.push({
      severity: "suggestion",
      title: "No location found",
      why: "A city/region helps with role matching and relocation expectations.",
    });
  }

  if (has(c.email) && has(c.phone)) {
    ev.strengths.push({
      title: "Clear contact information",
      detail: "Your email and phone are present and easy to find.",
    });
  }

  ev.explanation =
    normalized >= 0.9
      ? "All key contact details are present and easy to find."
      : normalized >= 0.6
        ? "Most contact details are present, but a few are missing."
        : "Important contact details are missing, which can make you hard to reach.";
  return ev;
}

/* ------------------------------- structure (10) ---------------------------- */

export function evaluateStructure(p: ParsedResume): CategoryEvaluation {
  const present = new Set(p.sections.map((s) => s.canonical));
  const core = ["experience", "skills", "education"] as const;
  const coreFound = core.filter((k) => present.has(k)).length;
  const hasSummary = present.has("summary");
  const hasProjects = present.has("projects");

  const words = p.meta.wordCount;
  const lengthOk = words >= 200 && words <= 1200;

  let normalized =
    (coreFound / core.length) * 0.6 +
    (hasSummary ? 0.15 : 0) +
    (hasProjects ? 0.1 : 0) +
    (lengthOk ? 0.15 : 0);
  normalized = clamp01(normalized);

  const ev: CategoryEvaluation = {
    normalized,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  for (const k of core) {
    if (!present.has(k)) {
      ev.issues.push({
        severity: k === "experience" ? "warning" : "suggestion",
        title: `No clearly labeled ${k} section`,
        why: "Standard, clearly labeled sections help both recruiters skim and ATS parsers categorize your resume.",
      });
    }
  }
  if (words < 200) {
    ev.issues.push({
      severity: "warning",
      title: "Resume looks too short",
      why: "Very short resumes often lack the detail recruiters need to assess fit.",
    });
  } else if (words > 1200) {
    ev.issues.push({
      severity: "suggestion",
      title: "Resume may be too long",
      why: "Overly long resumes bury your strongest points. Aim for concise, high-impact content.",
    });
  }
  if (coreFound === core.length) {
    ev.strengths.push({
      title: "Well-organized structure",
      detail: "Your resume uses standard, clearly labeled sections.",
    });
  }

  ev.explanation = lengthOk
    ? `Found ${coreFound} of ${core.length} core sections at an appropriate length.`
    : `Found ${coreFound} of ${core.length} core sections; overall length could be adjusted.`;
  return ev;
}

/* ----------------------------- ATS readability (15) ------------------------ */

export function evaluateAtsReadability(p: ParsedResume): CategoryEvaluation {
  const ats = p.ats;
  const dateStyles = [
    ...p.content.experience.flatMap((e) => [e.startDate, e.endDate]),
    ...p.content.education.flatMap((e) => [e.startDate, e.endDate]),
  ];
  const inconsistentDates = hasInconsistentDates(dateStyles);
  const contactVisible =
    p.content.contact.email.value != null ||
    p.content.contact.phone.value != null;

  let normalized = 1;
  if (!ats.textExtractable) normalized -= 0.5;
  if (ats.multiColumnRisk) normalized -= 0.25;
  if (ats.tableRisk) normalized -= 0.2;
  if (ats.standardHeadingCount < 3) normalized -= 0.2;
  if (inconsistentDates) normalized -= 0.15;
  if (!contactVisible) normalized -= 0.2;
  normalized = clamp01(normalized);

  const ev: CategoryEvaluation = {
    normalized,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (ats.multiColumnRisk) {
    ev.issues.push({
      severity: "warning",
      title: "Multi-column layout detected",
      why: "Many ATS parsers read left-to-right across the page and can scramble multi-column layouts, mixing up your content.",
    });
    ev.recommendations.push({
      issue: "Multi-column layout",
      why: "ATS parsers often misread columns, jumbling your experience and skills.",
      how: "Switch to a single-column layout so content is read in a predictable order.",
    });
  }
  if (ats.tableRisk) {
    ev.issues.push({
      severity: "warning",
      title: "Table-based layout detected",
      why: "Tables can be flattened unpredictably by ATS parsers, corrupting the reading order.",
    });
  }
  if (ats.standardHeadingCount < 3) {
    ev.issues.push({
      severity: "suggestion",
      title: "Few standard section headings",
      why: "ATS systems rely on conventional headings (Experience, Skills, Education) to categorize content.",
    });
  }
  if (inconsistentDates) {
    ev.issues.push({
      severity: "suggestion",
      title: "Inconsistent date formatting",
      why: "Mixed date formats look careless and can confuse automated date parsing.",
    });
    ev.recommendations.push({
      issue: "Inconsistent date formats",
      why: "Consistency reads as polish and parses more reliably.",
      how: "Pick one format and use it everywhere.",
      example: { before: "Jan 2020 – 2021, then 03/2022", after: "Jan 2020 – Mar 2021, Mar 2022 – Present" },
    });
  }
  if (!ats.multiColumnRisk && !ats.tableRisk && ats.standardHeadingCount >= 3) {
    ev.strengths.push({
      title: "ATS-friendly formatting",
      detail: "A single-column layout with standard headings parses cleanly.",
    });
  }

  ev.explanation =
    normalized >= 0.85
      ? "Your resume should parse cleanly through most ATS systems (heuristic check)."
      : "Some formatting choices may trip up ATS parsers (heuristic check).";
  return ev;
}

/* ------------------------------- summary (10) ------------------------------ */

export function evaluateSummary(p: ParsedResume): CategoryEvaluation {
  const summary = p.content.summary.value;
  const words = summary ? wordCount(summary) : 0;

  let normalized = 0;
  if (summary) {
    if (words >= 25 && words <= 90) normalized = 1;
    else if (words < 25) normalized = 0.5;
    else normalized = 0.7; // too long
  }

  const ev: CategoryEvaluation = {
    normalized,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (!summary) {
    ev.issues.push({
      severity: p.profile === "fresher" ? "suggestion" : "warning",
      title: "No professional summary",
      why: "A 2–3 sentence summary frames your value immediately and is often the first thing a recruiter reads.",
    });
    ev.recommendations.push({
      issue: "Missing professional summary",
      why: "It's prime real estate at the top of the resume that sets the narrative.",
      how: "Add 2–3 sentences covering your role, years of experience, and 1–2 signature strengths.",
      example: {
        before: "(no summary)",
        after: "Senior backend engineer with 6 years building high-throughput APIs. Cut infra costs 30% and led a 5-person platform team.",
      },
    });
  } else if (words < 25) {
    ev.issues.push({
      severity: "suggestion",
      title: "Professional summary is very short",
      why: "A one-liner rarely conveys enough about your strengths and focus.",
    });
  } else if (words > 90) {
    ev.issues.push({
      severity: "suggestion",
      title: "Professional summary is long",
      why: "Dense summaries lose the reader. Aim for 2–3 punchy sentences.",
    });
  } else {
    ev.strengths.push({
      title: "Strong professional summary",
      detail: "Your summary is a concise, well-sized introduction.",
    });
  }

  ev.explanation = summary
    ? `Your summary is ${words} words.`
    : "No professional summary was found.";
  return ev;
}

/* ----------------------------- experience (25) ----------------------------- */

export function evaluateExperience(p: ParsedResume): CategoryEvaluation {
  const roles = p.content.experience;
  const bullets = roles.flatMap((r) => r.bullets);
  const bulletCount = bullets.length;
  const actionVerbCount = bullets.filter(startsWithActionVerb).length;
  const quantifiedCount = bullets.filter(hasQuantification).length;
  const weakCount = bullets.filter(containsWeakPhrase).length;
  const actionRatio = bulletCount ? actionVerbCount / bulletCount : 0;
  const quantRatio = bulletCount ? quantifiedCount / bulletCount : 0;

  const ev: CategoryEvaluation = {
    normalized: 0,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  // Freshers are not penalized the same way for lacking professional roles.
  if (roles.length === 0) {
    if (p.profile === "fresher") {
      ev.normalized = 0.5;
      ev.explanation =
        "As an early-career candidate, limited professional experience is expected — projects and internships carry more weight.";
      ev.issues.push({
        severity: "suggestion",
        title: "No work experience listed",
        why: "Internships, part-time roles, or freelance work still demonstrate applied skills.",
      });
    } else {
      ev.normalized = 0;
      ev.explanation = "No work experience section was found.";
      ev.issues.push({
        severity: "critical",
        title: "No work experience found",
        why: "Work experience is the single biggest factor most recruiters evaluate.",
      });
    }
    return ev;
  }

  const presence = 1;
  const bulletsPerRole = bulletCount / roles.length;
  const bulletsQuality = clamp01(bulletsPerRole / 3);
  ev.normalized = clamp01(
    0.2 * presence + 0.25 * bulletsQuality + 0.2 * actionRatio + 0.35 * quantRatio,
  );

  if (quantRatio < 0.3) {
    ev.issues.push({
      severity: "warning",
      title: "Few measurable achievements",
      why: "Quantified results (%, $, counts) are far more persuasive than responsibilities and help you stand out.",
    });
    ev.recommendations.push({
      issue: "Experience lacks measurable results",
      why: "Numbers make impact concrete and credible.",
      how: "Rewrite duty-style bullets to include an outcome and a metric.",
      example: {
        before: "Responsible for improving the checkout flow.",
        after: "Redesigned the checkout flow, lifting conversion 18% and cutting drop-off 25%.",
      },
    });
  }
  if (actionRatio < 0.5) {
    ev.issues.push({
      severity: "suggestion",
      title: "Weak action verbs",
      why: "Bullets that open with strong verbs (Led, Built, Reduced) read as accomplishments, not tasks.",
    });
  }
  if (weakCount > 0) {
    ev.issues.push({
      severity: "suggestion",
      title: "Passive, duty-focused phrasing",
      why: "Phrases like 'responsible for' describe duties, not impact.",
    });
  }
  if (bulletsPerRole < 2) {
    ev.issues.push({
      severity: "suggestion",
      title: "Sparse role descriptions",
      why: "Aim for 3–5 impactful bullets per role so recruiters understand your contribution.",
    });
  }
  if (quantRatio >= 0.4) {
    ev.strengths.push({
      title: "Quantified achievements",
      detail: "Several bullets include measurable results, which recruiters value highly.",
    });
  }
  if (actionRatio >= 0.7) {
    ev.strengths.push({
      title: "Strong action verbs",
      detail: "Your bullets lead with impactful verbs.",
    });
  }

  ev.explanation = `Found ${roles.length} role(s) with ${bulletCount} bullet(s); ${Math.round(
    quantRatio * 100,
  )}% include measurable results.`;
  return ev;
}

/* -------------------------------- skills (15) ------------------------------ */

export function evaluateSkills(p: ParsedResume): CategoryEvaluation {
  const skills = p.content.skills;
  const count = skills.length;

  let normalized = 0;
  if (count >= 10) normalized = 1;
  else if (count > 0) normalized = clamp01(count / 10);

  const ev: CategoryEvaluation = {
    normalized,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (count === 0) {
    ev.issues.push({
      severity: "warning",
      title: "No skills section found",
      why: "A clear skills list helps recruiters and ATS keyword-match you to the role quickly.",
    });
    ev.recommendations.push({
      issue: "Missing skills section",
      why: "Skills are a primary ATS keyword-matching target.",
      how: "Add a Skills section grouping your core tools, languages, and frameworks.",
    });
  } else if (count < 6) {
    ev.issues.push({
      severity: "suggestion",
      title: "Short skills list",
      why: "Too few skills can cause you to miss keyword matches for relevant roles.",
    });
  } else {
    ev.strengths.push({
      title: "Well-stocked skills section",
      detail: `Listed ${count} skills for keyword matching.`,
    });
  }

  ev.explanation =
    count === 0 ? "No skills were detected." : `Detected ${count} skill(s).`;
  return ev;
}

/* ------------------------------- projects (10) ----------------------------- */

export function evaluateProjects(p: ParsedResume): CategoryEvaluation {
  const projects = p.content.projects;
  const count = projects.length;
  const described = projects.filter(
    (pr) => pr.bullets.length > 0 || (pr.description?.length ?? 0) > 0,
  ).length;

  const ev: CategoryEvaluation = {
    normalized: 0,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (count === 0) {
    // Experienced candidates aren't strongly penalized for omitting projects.
    ev.normalized = p.profile === "experienced" ? 0.6 : 0.2;
    ev.issues.push({
      severity: p.profile === "fresher" ? "warning" : "suggestion",
      title: "No projects listed",
      why:
        p.profile === "fresher"
          ? "For early-career candidates, projects are key evidence of applied, hands-on skills."
          : "Selected projects can showcase skills your day job doesn't highlight.",
    });
    if (p.profile === "fresher") {
      ev.recommendations.push({
        issue: "No projects to demonstrate hands-on skills",
        why: "Projects are the strongest signal of ability when you have little work history.",
        how: "Add 2–3 projects with a one-line description, your role, the tech used, and the outcome or a link.",
      });
    }
    ev.explanation = "No projects were detected.";
    return ev;
  }

  ev.normalized = clamp01(0.5 + 0.5 * (described / count));
  if (described < count) {
    ev.issues.push({
      severity: "suggestion",
      title: "Projects lack descriptions",
      why: "A project title alone doesn't convey what you built or the impact it had.",
    });
  } else {
    ev.strengths.push({
      title: "Well-described projects",
      detail: "Your projects explain what you built and your contribution.",
    });
  }
  ev.explanation = `Found ${count} project(s), ${described} with descriptions.`;
  return ev;
}

/* ------------------------------ education (5) ------------------------------ */

export function evaluateEducation(p: ParsedResume): CategoryEvaluation {
  const edu = p.content.education;

  const ev: CategoryEvaluation = {
    normalized: 0,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (edu.length === 0) {
    ev.normalized = 0.3;
    ev.issues.push({
      severity: "suggestion",
      title: "No education section found",
      why: "Most resumes include education; its absence can read as an omission.",
    });
    ev.explanation = "No education entries were detected.";
    return ev;
  }

  const withDegree = edu.filter((e) => e.degree).length;
  const withDates = edu.filter((e) => e.startDate || e.endDate).length;
  ev.normalized = clamp01(
    0.5 + 0.3 * (withDegree / edu.length) + 0.2 * (withDates / edu.length),
  );

  if (withDates < edu.length) {
    ev.issues.push({
      severity: "suggestion",
      title: "Missing graduation dates",
      why: "Dates help recruiters place your education on a timeline.",
    });
  }
  if (withDegree === edu.length) {
    ev.strengths.push({
      title: "Clear education details",
      detail: "Your degrees and institutions are clearly listed.",
    });
  }
  ev.explanation = `Found ${edu.length} education entr${edu.length === 1 ? "y" : "ies"}.`;
  return ev;
}

/* ---------------------------- achievements (5) ----------------------------- */

export function evaluateAchievements(p: ParsedResume): CategoryEvaluation {
  const certs = p.content.certifications;
  const hasAchievementsSection = p.sections.some(
    (s) => s.canonical === "achievements",
  );

  let normalized = 0;
  if (certs.length > 0) normalized += 0.6;
  if (hasAchievementsSection) normalized += 0.4;
  normalized = clamp01(normalized);

  const ev: CategoryEvaluation = {
    normalized,
    explanation: "",
    strengths: [],
    issues: [],
    recommendations: [],
  };

  if (certs.length === 0 && !hasAchievementsSection) {
    ev.issues.push({
      severity: "suggestion",
      title: "No certifications or achievements",
      why: "Certifications and awards provide third-party validation of your skills.",
    });
    ev.recommendations.push({
      issue: "No certifications or achievements listed",
      why: "They differentiate you and validate skills independently.",
      how: "Add relevant certifications, awards, or notable accomplishments with dates.",
    });
  } else {
    ev.strengths.push({
      title: "Credentials and achievements",
      detail: "You've included certifications or achievements that validate your skills.",
    });
  }

  ev.explanation =
    certs.length > 0
      ? `Found ${certs.length} certification(s)${hasAchievementsSection ? " and an achievements section" : ""}.`
      : hasAchievementsSection
        ? "Found an achievements section."
        : "No certifications or achievements were detected.";
  return ev;
}
