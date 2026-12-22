import assert from "node:assert/strict";
import http from "node:http";
import { connectDB } from "../src/config/db.js";
import { createApp } from "../src/app.js";
import { seedDatabase } from "../src/utils/seed.js";

const conn = await connectDB();
await seedDatabase();

const app = createApp();
const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api`;

try {
  // 1. Health check
  const healthRes = await fetch(`${base}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, "connected");
  assert.ok(health.table_counts.universities >= 10);
  assert.ok(health.table_counts.students >= 3);

  // 2. Create student
  const createRes = await fetch(`${base}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Integration Test Student",
      email: `test.${Date.now()}@nu.edu.pk`,
      current_degree: "BS CS",
      field_of_study: "AI",
      cgpa: 3.6,
      cgpa_scale: 4.0,
      ielts_score: 7.0,
      budget_pkr: 4200000,
      gap_years: 0,
      target_countries: "Germany, UK",
      hec_equivalency_ready: true,
      academic_highlights: "Built an NLP chatbot",
    }),
  });
  assert.equal(createRes.status, 201);
  const student = await createRes.json();

  // 3. Match universities
  const matchRes = await fetch(`${base}/students/${student.id}/match?top_k=3`, { method: "POST" });
  assert.equal(matchRes.status, 200);
  const matches = await matchRes.json();
  assert.equal(matches.length, 3);

  // 4. Generate SOP
  const sopRes = await fetch(`${base}/sops/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      student_id: student.id,
      university_id: matches[0].university_id,
      tone: "Academic & Research-Focused",
    }),
  });
  assert.equal(sopRes.status, 201);

  // 5. Create Visa Audit
  const auditRes = await fetch(`${base}/visa-audits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      student_id: student.id,
      target_country: "Germany",
      bank_closing_balance_pkr: 4000000,
      tax_returns_verified: true,
      home_ties_strength: "Strong",
      sponsorship_type: "Parents",
    }),
  });
  assert.equal(auditRes.status, 201);

  // 6. Clean up test student
  const delRes = await fetch(`${base}/students/${student.id}`, { method: "DELETE" });
  assert.equal(delRes.status, 200);

  console.log("INTEGRATION_OK", JSON.stringify(health.table_counts));
} finally {
  await new Promise((resolve) => server.close(resolve));
  await conn.close();
}
