const USD_TO_PKR = 278;

export const COUNTRY_MIN_BANK_PKR = {
  Germany: 3600000,
  UK: 5200000,
  Australia: 6800000,
  USA: 7500000,
  Italy: 2200000,
  "EU / Multi-Country": 3200000,
};

export function normalizeCgpa(cgpa, scale) {
  if (!scale || scale <= 0) return 0;
  return Math.round((cgpa / scale) * 4.0 * 100) / 100;
}

export function computeMatchScores(student, university) {
  const normCgpa = normalizeCgpa(student.cgpa, student.cgpa_scale);
  const cgpaDelta = normCgpa - university.min_cgpa;
  const ieltsDelta = student.ielts_score - university.min_ielts;
  const tuitionPkr = university.tuition_usd_per_year * USD_TO_PKR;

  let admission = 58.0;
  admission += Math.max(-28.0, Math.min(28.0, cgpaDelta * 34.0));
  admission += Math.max(-15.0, Math.min(14.0, ieltsDelta * 10.0));
  admission += student.hec_equivalency_ready ? 4.0 : -12.0;
  if (student.gap_years > 2) {
    admission -= Math.min(12.0, (student.gap_years - 2) * 3.5);
  }
  if (university.merit_tier === "Highly Selective") admission -= 6.0;
  else if (university.merit_tier === "Accessible") admission += 5.0;

  const admission_probability = Math.round(Math.max(12.0, Math.min(97.0, admission)) * 10) / 10;

  let visa = 68.0;
  const requiredPkr = COUNTRY_MIN_BANK_PKR[university.country] ?? 4000000;
  if (university.scholarship_coverage && university.scholarship_coverage.includes("Full")) {
    visa += 16.0;
  } else if (student.budget_pkr >= Math.max(requiredPkr, tuitionPkr)) {
    visa += 12.0;
  } else if (student.budget_pkr >= requiredPkr * 0.75) {
    visa += 2.0;
  } else {
    visa -= 18.0;
  }

  if (student.ielts_score >= 6.5) visa += 5.0;
  else if (student.ielts_score < 6.0) visa -= 10.0;

  if (student.gap_years > 2) {
    visa -= Math.min(18.0, (student.gap_years - 1) * 4.5);
  }
  if (student.hec_equivalency_ready) visa += 4.0;

  const visa_probability = Math.round(Math.max(15.0, Math.min(96.0, visa)) * 10) / 10;

  let eligibility_status = "Reach";
  if (normCgpa >= university.min_cgpa && student.ielts_score >= university.min_ielts) {
    eligibility_status = "Eligible";
  } else if (normCgpa >= university.min_cgpa - 0.2 && student.ielts_score >= university.min_ielts - 0.5) {
    eligibility_status = "Borderline";
  }

  let scholarship_fit = "Needs Partial Scholarship";
  if (university.tuition_usd_per_year === 0) {
    scholarship_fit = `Zero-Tuition + ${university.scholarship_name || "Merit Aid"}`;
  } else if (university.scholarship_name) {
    scholarship_fit = `${university.scholarship_name} (${university.scholarship_coverage})`;
  } else if (student.budget_pkr >= tuitionPkr) {
    scholarship_fit = "Within PKR Budget";
  }

  return {
    admission_probability,
    visa_probability,
    eligibility_status,
    scholarship_fit,
  };
}

export function generateTailoredSop({
  student,
  university,
  targetProgram,
  tone,
  extraInstructions = "",
}) {
  const uniName = university ? university.name : "the Admissions Committee";
  const country = university ? university.country : "Global Higher Education";
  const program =
    targetProgram ||
    (university ? university.program_name : `${student.target_degree} in ${student.field_of_study}`);

  const scholarshipLine =
    university && university.scholarship_name
      ? `Furthermore, applying through ${university.scholarship_name} aligns directly with my commitment to high-impact academic work without financial barriers.`
      : "I am eager to contribute meaningfully to laboratory research, peer collaboration, and applied engineering initiatives.";

  const highlights =
    (student.academic_highlights || "").trim() ||
    `completed applied coursework and capstone projects in ${student.field_of_study}, building reproducible software and analytical pipelines`;

  const title = `SOP — ${program} (${uniName})`;
  const extraBlock = extraInstructions.trim()
    ? `\n\nSpecific Alignment Note: ${extraInstructions.trim()}`
    : "";

  const content = `Statement of Purpose
Applicant: ${student.full_name} | Background: ${student.current_degree} (CGPA ${student.cgpa}/${student.cgpa_scale}, IELTS ${student.ielts_score})
Target Program: ${program} — ${uniName} (${country})
Drafting Tone: ${tone}

1. Academic Motivation & Technical Foundation
Growing up in Pakistan's rapidly evolving technology ecosystem, I witnessed firsthand how reliable computing systems can bridge gaps in education, public infrastructure, and data-driven decision-making. During my ${student.current_degree}, where I maintained a CGPA of ${student.cgpa}/${student.cgpa_scale}, I gravitated toward ${student.field_of_study} because it transforms theoretical rigor into measurable real-world impact.

2. Key Projects, Research & Practical Evidence
Beyond classroom theory, I ${highlights}. Working through real engineering constraints taught me how to evaluate trade-offs systematically, validate assumptions with empirical metrics, and document reproducible architectures. These experiences solidified my readiness for graduate-level inquiry in ${student.target_degree} ${student.field_of_study}.

3. Why ${uniName} (${country})?
The ${program} at ${uniName} stands out for its rigorous curriculum, interdisciplinary research culture, and emphasis on scalable systems. Studying in ${country} will allow me to collaborate with diverse research cohorts and deepen my expertise in advanced methods. ${scholarshipLine}${extraBlock}

4. Career Trajectory & Return Impact
Following completion of my ${student.target_degree}, I intend to apply these advanced engineering and research methodologies to build transparent, high-reliability technology solutions and mentor emerging graduates in Pakistan's academic and software sector. I am confident that my academic discipline, verified HEC credentials, and project track record make me a strong candidate for ${uniName}.`;

  return { title, target_program: program, content };
}

export function evaluateVisaAudit({
  target_country,
  bank_closing_balance_pkr,
  tax_returns_verified,
  home_ties_strength,
  sponsorship_type,
  gap_years = 0,
}) {
  const minRequired = COUNTRY_MIN_BANK_PKR[target_country] ?? 4000000;
  let score = 52;
  const flags = [];
  const tips = [];

  if (bank_closing_balance_pkr >= minRequired) {
    score += 22;
    tips.push(
      `Closing balance (PKR ${bank_closing_balance_pkr.toLocaleString()}) meets ${target_country} baseline (~PKR ${minRequired.toLocaleString()}).`
    );
  } else if (bank_closing_balance_pkr >= Math.floor(minRequired * 0.75)) {
    score += 10;
    flags.push(
      `Borderline Bank Balance: PKR ${bank_closing_balance_pkr.toLocaleString()} is below recommended PKR ${minRequired.toLocaleString()}.`
    );
    tips.push("Maintain seasoned funds (28–90 days) or attach an official scholarship award letter.");
  } else {
    score -= 12;
    flags.push(
      `Insufficient Closing Balance: PKR ${bank_closing_balance_pkr.toLocaleString()} vs required ~PKR ${minRequired.toLocaleString()}.`
    );
    tips.push("Increase liquid sponsor balance or prioritize tuition-free/fully funded scholarships.");
  }

  if (tax_returns_verified) {
    score += 14;
    tips.push("FBR tax returns verified — strong proof of legitimate source of funds.");
  } else {
    score -= 10;
    flags.push("Missing FBR Tax Returns / NTN Proof.");
    tips.push("Attach sponsor's last 2–3 years FBR tax returns, salary slips, or business income trail.");
  }

  const tiesMap = { Strong: 12, Moderate: 5, Weak: -10 };
  score += tiesMap[home_ties_strength] ?? 0;
  if (home_ties_strength === "Weak") {
    flags.push("Weak Home-Ties Documentation.");
    tips.push("Prepare property/family ties, post-study career plan in Pakistan, or study-leave letter.");
  }

  if (sponsorship_type && sponsorship_type.includes("Scholarship")) {
    score += 8;
  }
  if (gap_years > 2) {
    score -= Math.min(14, (gap_years - 2) * 4);
    flags.push(`Study Gap (${gap_years} yrs) requires continuous employment/experience letters.`);
    tips.push("Bring attested experience certificates and bank salary credits covering every gap year.");
  }

  score = Math.max(15, Math.min(98, score));
  return {
    readiness_score: score,
    risk_flags: flags.length ? flags.join(" | ") : "No critical refusal flags detected.",
    auditor_feedback: tips.join(" "),
  };
}
