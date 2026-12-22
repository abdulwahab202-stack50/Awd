import { AgentLog } from "../models/AgentLog.js";
import { Application } from "../models/Application.js";
import { SOPDocument } from "../models/SOPDocument.js";
import { Student } from "../models/Student.js";
import { University } from "../models/University.js";
import { VisaAudit } from "../models/VisaAudit.js";
import { computeMatchScores, evaluateVisaAudit, generateTailoredSop } from "./scoring.js";

export async function seedDatabase() {
  const existingUnis = await University.countDocuments();
  if (existingUnis > 0) return;

  const universities = await University.insertMany([
    {
      name: "Technical University of Munich (TUM)",
      country: "Germany",
      city: "Munich",
      program_name: "MSc Informatics (Computer Science)",
      degree_level: "MS",
      min_cgpa: 3.2,
      min_ielts: 6.5,
      tuition_usd_per_year: 0,
      scholarship_name: "DAAD EPOS / Deutschlandstipendium",
      scholarship_coverage: "Zero Tuition + Monthly Stipend",
      deadline: "2027-05-31",
      portal_url: "https://campus.tum.de",
      is_commission_free: true,
      merit_tier: "Highly Selective",
    },
    {
      name: "RWTH Aachen University",
      country: "Germany",
      city: "Aachen",
      program_name: "MSc Data Science",
      degree_level: "MS",
      min_cgpa: 3.0,
      min_ielts: 6.5,
      tuition_usd_per_year: 0,
      scholarship_name: "DAAD Study Scholarships",
      scholarship_coverage: "Zero Tuition + EUR 934/mo",
      deadline: "2027-03-01",
      portal_url: "https://online.rwth-aachen.de",
      is_commission_free: true,
      merit_tier: "Competitive",
    },
    {
      name: "University of Manchester",
      country: "UK",
      city: "Manchester",
      program_name: "MSc Advanced Computer Science",
      degree_level: "MS",
      min_cgpa: 3.3,
      min_ielts: 6.5,
      tuition_usd_per_year: 41000,
      scholarship_name: "Chevening / Global Futures Scholarship",
      scholarship_coverage: "Full / Partial Tuition + Living",
      deadline: "2027-02-15",
      portal_url: "https://www.manchester.ac.uk/apply",
      is_commission_free: true,
      merit_tier: "Highly Selective",
    },
    {
      name: "University of Glasgow",
      country: "UK",
      city: "Glasgow",
      program_name: "MSc Data Analytics",
      degree_level: "MS",
      min_cgpa: 3.0,
      min_ielts: 6.5,
      tuition_usd_per_year: 34500,
      scholarship_name: "GREAT Scholarships Pakistan",
      scholarship_coverage: "GBP 10,000 Tuition Waiver",
      deadline: "2027-04-30",
      portal_url: "https://www.gla.ac.uk/postgraduate/apply",
      is_commission_free: true,
      merit_tier: "Competitive",
    },
    {
      name: "Politecnico di Milano",
      country: "Italy",
      city: "Milan",
      program_name: "MSc Computer Science and Engineering",
      degree_level: "MS",
      min_cgpa: 2.9,
      min_ielts: 6.0,
      tuition_usd_per_year: 4200,
      scholarship_name: "DSU Lombardia / Invest Your Talent in Italy",
      scholarship_coverage: "Full Fee Waiver + EUR 7,000/yr",
      deadline: "2027-03-06",
      portal_url: "https://www.polimi.it/en/prospective-students",
      is_commission_free: true,
      merit_tier: "Competitive",
    },
    {
      name: "University of Bologna",
      country: "Italy",
      city: "Bologna",
      program_name: "MSc Artificial Intelligence",
      degree_level: "MS",
      min_cgpa: 2.8,
      min_ielts: 6.0,
      tuition_usd_per_year: 3200,
      scholarship_name: "ER.GO Regional Scholarship",
      scholarship_coverage: "Tuition Waiver + Accommodation",
      deadline: "2027-04-10",
      portal_url: "https://studenti.unibo.it",
      is_commission_free: true,
      merit_tier: "Accessible",
    },
    {
      name: "Georgia Institute of Technology",
      country: "USA",
      city: "Atlanta",
      program_name: "MS Computer Science (Machine Learning)",
      degree_level: "MS",
      min_cgpa: 3.5,
      min_ielts: 7.0,
      tuition_usd_per_year: 32000,
      scholarship_name: "Fulbright Pakistan (USEFP)",
      scholarship_coverage: "Full Tuition + Airfare + Stipend",
      deadline: "2027-05-01",
      portal_url: "https://grad.gatech.edu/apply",
      is_commission_free: true,
      merit_tier: "Highly Selective",
    },
    {
      name: "Arizona State University",
      country: "USA",
      city: "Tempe",
      program_name: "MS Software Engineering",
      degree_level: "MS",
      min_cgpa: 3.0,
      min_ielts: 6.5,
      tuition_usd_per_year: 28500,
      scholarship_name: "Fulton Schools Merit Fellowship",
      scholarship_coverage: "USD 8,000–12,000 Waiver",
      deadline: "2027-04-01",
      portal_url: "https://admission.asu.edu/graduate",
      is_commission_free: true,
      merit_tier: "Accessible",
    },
    {
      name: "UNSW Sydney",
      country: "Australia",
      city: "Sydney",
      program_name: "Master of Information Technology (AI)",
      degree_level: "MS",
      min_cgpa: 3.1,
      min_ielts: 6.5,
      tuition_usd_per_year: 36000,
      scholarship_name: "Australia Awards / UNSW International Scientia",
      scholarship_coverage: "25%–100% Tuition + Stipend",
      deadline: "2027-03-20",
      portal_url: "https://applyonline.unsw.edu.au",
      is_commission_free: true,
      merit_tier: "Competitive",
    },
    {
      name: "Erasmus Mundus EMJM Consortium",
      country: "EU / Multi-Country",
      city: "Multiple EU Cities",
      program_name: "MSc Big Data Management & Analytics (BDMA)",
      degree_level: "MS",
      min_cgpa: 3.3,
      min_ielts: 6.5,
      tuition_usd_per_year: 0,
      scholarship_name: "Erasmus Mundus Joint Master Scholarship",
      scholarship_coverage: "Full Tuition + EUR 1,400/mo Stipend",
      deadline: "2027-02-28",
      portal_url: "https://erasmus-plus.ec.europa.eu",
      is_commission_free: true,
      merit_tier: "Highly Selective",
    },
  ]);

  const students = await Student.insertMany([
    {
      full_name: "Ayesha Tariq",
      email: "ayesha.tariq@nu.edu.pk",
      phone: "+92-300-5551024",
      current_degree: "BS Computer Science",
      target_degree: "MS",
      field_of_study: "Artificial Intelligence & NLP",
      cgpa: 3.68,
      cgpa_scale: 4.0,
      ielts_score: 7.5,
      pte_score: 76,
      budget_pkr: 3800000,
      gap_years: 0,
      target_countries: "Germany, Italy, EU / Multi-Country",
      hec_equivalency_ready: true,
      academic_highlights:
        "Published an IEEE conference paper on Urdu sentiment analysis, led a 4-member FYP on low-resource ASR, and interned 6 months as an ML Engineer.",
    },
    {
      full_name: "Hamza Raza",
      email: "hamza.raza@comsats.edu.pk",
      phone: "+92-321-5558842",
      current_degree: "BS Software Engineering",
      target_degree: "MS",
      field_of_study: "Data Science & Cloud Systems",
      cgpa: 3.18,
      cgpa_scale: 4.0,
      ielts_score: 6.5,
      pte_score: 62,
      budget_pkr: 5500000,
      gap_years: 2,
      target_countries: "Germany, UK, Australia",
      hec_equivalency_ready: true,
      academic_highlights:
        "2 years full-stack backend engineering experience in Islamabad building microservice APIs and MongoDB analytics pipelines.",
    },
    {
      full_name: "Fatima Noor",
      email: "fatima.noor@nust.edu.pk",
      phone: "+92-333-5552190",
      current_degree: "BE Electrical Engineering",
      target_degree: "MS",
      field_of_study: "Machine Learning & Robotics",
      cgpa: 3.84,
      cgpa_scale: 4.0,
      ielts_score: 8.0,
      pte_score: 82,
      budget_pkr: 4200000,
      gap_years: 1,
      target_countries: "USA, Germany, UK",
      hec_equivalency_ready: true,
      academic_highlights:
        "NUST Rector's Gold Medalist, 1 year Research Assistant in autonomous drone navigation using PyTorch and ROS2.",
    },
  ]);

  const [ayesha, hamza] = students;

  const appDocs = [];
  for (const uni of [universities[0], universities[4], universities[9]]) {
    const scores = computeMatchScores(ayesha, uni);
    appDocs.push({
      student_id: ayesha._id,
      university_id: uni._id,
      ...scores,
      stage: uni === universities[0] ? "SOP Ready" : "Shortlisted",
      notes: "Commission-free merit match verified against HEC 4-year BS equivalency.",
    });
  }
  for (const uni of [universities[1], universities[3], universities[8]]) {
    const scores = computeMatchScores(hamza, uni);
    appDocs.push({
      student_id: hamza._id,
      university_id: uni._id,
      ...scores,
      stage: "Shortlisted",
      notes: "2-year industry experience strengthens profile; attach FBR salary tax trail.",
    });
  }
  await Application.insertMany(appDocs);

  const generatedSop = generateTailoredSop({
    student: ayesha,
    university: universities[0],
    targetProgram: universities[0].program_name,
    tone: "Academic & Research-Focused",
  });
  await SOPDocument.create({
    student_id: ayesha._id,
    university_id: universities[0]._id,
    title: generatedSop.title,
    target_program: generatedSop.target_program,
    tone: "Academic & Research-Focused",
    content: generatedSop.content,
    word_count: generatedSop.content.split(/\s+/).length,
    plagiarism_safe_score: 97,
    version: 1,
  });

  const auditAyesha = evaluateVisaAudit({
    target_country: "Germany",
    bank_closing_balance_pkr: 3900000,
    tax_returns_verified: true,
    home_ties_strength: "Strong",
    sponsorship_type: "Parents / Blocked Account + DAAD",
    gap_years: 0,
  });
  const auditHamza = evaluateVisaAudit({
    target_country: "UK",
    bank_closing_balance_pkr: 4300000,
    tax_returns_verified: false,
    home_ties_strength: "Moderate",
    sponsorship_type: "Parents / Family",
    gap_years: 2,
  });

  await VisaAudit.insertMany([
    {
      student_id: ayesha._id,
      target_country: "Germany",
      bank_closing_balance_pkr: 3900000,
      tax_returns_verified: true,
      home_ties_strength: "Strong",
      sponsorship_type: "Parents / Blocked Account + DAAD",
      mock_interview_qna:
        "Q: Why Germany over Pakistan? A: TUM offers zero-tuition Informatics research labs aligned with my IEEE NLP paper.",
      ...auditAyesha,
    },
    {
      student_id: hamza._id,
      target_country: "UK",
      bank_closing_balance_pkr: 4300000,
      tax_returns_verified: false,
      home_ties_strength: "Moderate",
      sponsorship_type: "Parents / Family",
      mock_interview_qna:
        "Q: Explain your 2-year gap after BSSE. A: Worked full-time as backend engineer; need to attach FBR tax proof.",
      ...auditHamza,
    },
  ]);

  await AgentLog.insertMany([
    {
      student_id: ayesha._id,
      agent_name: "Counselor Agent",
      action: "Profile & HEC Equivalency Intake",
      summary: "Validated BS Computer Science (CGPA 3.68/4.0, IELTS 7.5, HEC ready) and PKR 3.8M budget.",
      status: "Completed",
    },
    {
      student_id: ayesha._id,
      agent_name: "University & Scholarship Hunter",
      action: "Merit-Based Matching",
      summary: "Matched 3 commission-free targets: TUM (DAAD), Politecnico di Milano (DSU), Erasmus Mundus BDMA.",
      status: "Completed",
    },
    {
      student_id: ayesha._id,
      agent_name: "Document & SOP Crafter",
      action: "Tailored SOP v1 Generated",
      summary: "Drafted plagiarism-safe SOP referencing IEEE Urdu NLP publication and TUM curriculum.",
      status: "Completed",
    },
    {
      student_id: ayesha._id,
      agent_name: "Visa & Mock-Interview Auditor",
      action: "Blocked Account & FBR Audit",
      summary: `Germany Visa Readiness scored ${auditAyesha.readiness_score}/100 with verified FBR trail.`,
      status: "Completed",
    },
  ]);
}
