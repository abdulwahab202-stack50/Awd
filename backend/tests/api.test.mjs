import test from "node:test";
import assert from "node:assert/strict";
import { computeMatchScores, evaluateVisaAudit, generateTailoredSop } from "../src/utils/scoring.js";
import { hashPassword, signToken, verifyPassword, verifyToken } from "../src/utils/auth.js";

test("computeMatchScores rewards strong CGPA and zero-tuition scholarship", () => {
  const student = {
    cgpa: 3.7,
    cgpa_scale: 4.0,
    ielts_score: 7.5,
    budget_pkr: 4000000,
    gap_years: 0,
    hec_equivalency_ready: true,
  };
  const uni = {
    country: "Germany",
    min_cgpa: 3.2,
    min_ielts: 6.5,
    tuition_usd_per_year: 0,
    scholarship_name: "DAAD",
    scholarship_coverage: "Full Tuition + Stipend",
    merit_tier: "Competitive",
  };
  const result = computeMatchScores(student, uni);
  assert.equal(result.eligibility_status, "Eligible");
  assert.ok(result.admission_probability >= 75);
  assert.ok(result.visa_probability >= 80);
});

test("evaluateVisaAudit flags missing FBR tax returns and insufficient funds", () => {
  const audit = evaluateVisaAudit({
    target_country: "UK",
    bank_closing_balance_pkr: 2500000,
    tax_returns_verified: false,
    home_ties_strength: "Weak",
    sponsorship_type: "Parents",
    gap_years: 3,
  });
  assert.ok(audit.readiness_score < 50);
  assert.match(audit.risk_flags, /Insufficient Closing Balance/);
  assert.match(audit.risk_flags, /Missing FBR Tax Returns/);
});

test("generateTailoredSop incorporates student highlights and university", () => {
  const sop = generateTailoredSop({
    student: {
      full_name: "Ayesha Tariq",
      current_degree: "BS CS",
      target_degree: "MS",
      field_of_study: "AI",
      cgpa: 3.68,
      cgpa_scale: 4.0,
      ielts_score: 7.5,
      academic_highlights: "built an Urdu NLP transformer",
    },
    university: {
      name: "TUM",
      country: "Germany",
      program_name: "MSc Informatics",
      scholarship_name: "DAAD",
    },
    tone: "Academic",
  });
  assert.match(sop.content, /Ayesha Tariq/);
  assert.match(sop.content, /Urdu NLP transformer/);
  assert.match(sop.content, /TUM/);
});

test("hashPassword and verifyPassword validate matching passwords and reject wrong ones", () => {
  const hash = hashPassword("ScholarPass123");
  assert.ok(hash.includes(":"));
  assert.equal(verifyPassword("ScholarPass123", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);
});

test("signToken and verifyToken round-trip payload and reject tampered tokens", () => {
  const token = signToken({ sub: "user-123", email: "test@nu.edu.pk", role: "student" });
  const decoded = verifyToken(token);
  assert.equal(decoded.sub, "user-123");
  assert.equal(decoded.email, "test@nu.edu.pk");
  assert.equal(decoded.role, "student");
  assert.equal(verifyToken(`${token}tampered`), null);
});
