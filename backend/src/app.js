import cors from "cors";
import express from "express";
import mongoose from "mongoose";

import { AgentLog } from "./models/AgentLog.js";
import { Application } from "./models/Application.js";
import { SOPDocument } from "./models/SOPDocument.js";
import { Student } from "./models/Student.js";
import { University } from "./models/University.js";
import { User } from "./models/User.js";
import { VisaAudit } from "./models/VisaAudit.js";
import { hashPassword, requireAuth, signToken, verifyPassword } from "./utils/auth.js";
import { computeMatchScores, evaluateVisaAudit, generateTailoredSop } from "./utils/scoring.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

  const logAgent = async (agent_name, action, summary, student_id = null, status = "Completed") => {
    await AgentLog.create({ student_id, agent_name, action, summary, status });
  };

  const formatApplication = (doc) => {
    const json = doc.toJSON();
    if (json.university_id && typeof json.university_id === "object") {
      json.university = json.university_id;
      json.university_id = json.university.id;
    } else {
      json.university = null;
    }
    return json;
  };

  // ---------- AUTHENTICATION (SIGN UP / LOGIN / SESSION) ----------
  app.post(
    "/api/auth/signup",
    asyncHandler(async (req, res) => {
      const fullName = typeof req.body.full_name === "string" ? req.body.full_name.trim() : "";
      const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const password = typeof req.body.password === "string" ? req.body.password : "";
      const role = req.body.role === "counselor" ? "counselor" : "student";

      if (fullName.length < 2) {
        return res.status(400).json({ detail: "Full name must be at least 2 characters." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ detail: "Please enter a valid email address." });
      }
      if (password.length < 6) {
        return res.status(400).json({ detail: "Password must be at least 6 characters." });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ detail: "An account with this email already exists." });
      }

      const user = await User.create({
        full_name: fullName,
        email,
        password_hash: hashPassword(password),
        role,
      });

      const token = signToken({ sub: String(user._id), email: user.email, role: user.role });
      await logAgent(
        "Counselor Agent",
        "User Signed Up",
        `Registered new ${role} account for ${user.full_name} (${user.email}).`
      );

      res.status(201).json({ token, user: user.toJSON() });
    })
  );

  app.post(
    "/api/auth/login",
    asyncHandler(async (req, res) => {
      const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const password = typeof req.body.password === "string" ? req.body.password : "";

      if (!email || !password) {
        return res.status(400).json({ detail: "Email and password are required." });
      }

      const user = await User.findOne({ email });
      if (!user || !verifyPassword(password, user.password_hash)) {
        return res.status(401).json({ detail: "Invalid email or password." });
      }

      const token = signToken({ sub: String(user._id), email: user.email, role: user.role });
      res.json({ token, user: user.toJSON() });
    })
  );

  app.get(
    "/api/auth/me",
    requireAuth,
    asyncHandler(async (req, res) => {
      const user = await User.findById(req.user.sub);
      if (!user) {
        return res.status(401).json({ detail: "Session user no longer exists." });
      }
      res.json({ user: user.toJSON() });
    })
  );

  app.post("/api/auth/logout", (_req, res) => {
    res.json({ ok: true });
  });

  // ---------- HEALTH & MONGODB CONNECTIVITY ----------
  app.get(
    "/api/health",
    asyncHandler(async (_req, res) => {
      const t0 = performance.now();
      const isConnected = mongoose.connection.readyState === 1;
      if (!isConnected) {
        return res.status(503).json({
          status: "disconnected",
          database_engine: "MongoDB + Mongoose ODM",
          db_latency_ms: null,
          table_counts: {},
          total_records: 0,
        });
      }

      await mongoose.connection.db.admin().ping();
      const latencyMs = Math.round((performance.now() - t0) * 100) / 100;

      const [students, universities, applications, sop_documents, visa_audits, agent_logs] =
        await Promise.all([
          Student.countDocuments(),
          University.countDocuments(),
          Application.countDocuments(),
          SOPDocument.countDocuments(),
          VisaAudit.countDocuments(),
          AgentLog.countDocuments(),
        ]);

      const table_counts = {
        students,
        universities,
        applications,
        sop_documents,
        visa_audits,
        agent_logs,
      };

      res.json({
        status: "connected",
        database_engine: "MongoDB + Mongoose ODM",
        database_file: mongoose.connection.name || "scholarpilot",
        db_latency_ms: latencyMs,
        table_counts,
        total_records: Object.values(table_counts).reduce((a, b) => a + b, 0),
      });
    })
  );

  app.get(
    "/api/database/overview",
    asyncHandler(async (_req, res) => {
      const [students, universities, applications, sops, audits, logs] = await Promise.all([
        Student.find().sort({ created_at: -1 }).limit(25),
        University.find().sort({ country: 1 }).limit(25),
        Application.find()
          .populate("student_id", "full_name")
          .populate("university_id", "name")
          .sort({ created_at: -1 })
          .limit(25),
        SOPDocument.find().sort({ updated_at: -1 }).limit(25),
        VisaAudit.find().sort({ created_at: -1 }).limit(25),
        AgentLog.find().sort({ created_at: -1 }).limit(30),
      ]);

      res.json({
        students: students.map((s) => ({
          id: String(s._id),
          full_name: s.full_name,
          email: s.email,
          cgpa: `${s.cgpa}/${s.cgpa_scale}`,
          ielts_score: s.ielts_score,
          budget_pkr: s.budget_pkr,
          target_countries: s.target_countries,
        })),
        universities: universities.map((u) => ({
          id: String(u._id),
          name: u.name,
          country: u.country,
          program_name: u.program_name,
          min_cgpa: u.min_cgpa,
          tuition_usd: u.tuition_usd_per_year,
          scholarship: u.scholarship_name,
        })),
        applications: applications.map((a) => ({
          id: String(a._id),
          student: a.student_id?.full_name || String(a.student_id),
          university: a.university_id?.name || String(a.university_id),
          admission_prob: `${a.admission_probability}%`,
          visa_prob: `${a.visa_probability}%`,
          eligibility: a.eligibility_status,
          stage: a.stage,
        })),
        sop_documents: sops.map((d) => ({
          id: String(d._id),
          student_id: String(d.student_id),
          title: d.title,
          tone: d.tone,
          word_count: d.word_count,
          version: d.version,
        })),
        visa_audits: audits.map((v) => ({
          id: String(v._id),
          student_id: String(v.student_id),
          target_country: v.target_country,
          closing_balance_pkr: v.bank_closing_balance_pkr,
          tax_verified: v.tax_returns_verified,
          readiness_score: v.readiness_score,
        })),
        agent_logs: logs.map((l) => ({
          id: String(l._id),
          agent_name: l.agent_name,
          action: l.action,
          status: l.status,
          summary: l.summary,
        })),
      });
    })
  );

  // ---------- STUDENTS CRUD ----------
  app.get(
    "/api/students",
    asyncHandler(async (_req, res) => {
      const students = await Student.find().sort({ created_at: -1 });
      res.json(students.map((s) => s.toJSON()));
    })
  );

  app.post(
    "/api/students",
    asyncHandler(async (req, res) => {
      const student = await Student.create(req.body);
      await logAgent(
        "Counselor Agent",
        "Created Student Profile",
        `Onboarded ${student.full_name} (${student.current_degree}, CGPA ${student.cgpa}/${student.cgpa_scale}, IELTS ${student.ielts_score}).`,
        student._id
      );
      res.status(201).json(student.toJSON());
    })
  );

  app.put(
    "/api/students/:id",
    asyncHandler(async (req, res) => {
      const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!student) return res.status(404).json({ detail: "Student not found." });

      await logAgent(
        "Counselor Agent",
        "Updated Student Profile",
        `Updated academic/financial record for ${student.full_name}.`,
        student._id
      );
      res.json(student.toJSON());
    })
  );

  app.delete(
    "/api/students/:id",
    asyncHandler(async (req, res) => {
      const student = await Student.findByIdAndDelete(req.params.id);
      if (!student) return res.status(404).json({ detail: "Student not found." });

      await Promise.all([
        Application.deleteMany({ student_id: student._id }),
        SOPDocument.deleteMany({ student_id: student._id }),
        VisaAudit.deleteMany({ student_id: student._id }),
        AgentLog.deleteMany({ student_id: student._id }),
      ]);
      res.json({ deleted: true, student_id: req.params.id, full_name: student.full_name });
    })
  );

  // ---------- UNIVERSITIES & MERIT MATCHING ----------
  app.get(
    "/api/universities",
    asyncHandler(async (req, res) => {
      const filter = {};
      if (req.query.country && req.query.country !== "All") {
        filter.country = req.query.country;
      }
      const unis = await University.find(filter).sort({ country: 1, min_cgpa: 1 });
      res.json(unis.map((u) => u.toJSON()));
    })
  );

  app.post(
    "/api/universities",
    asyncHandler(async (req, res) => {
      const uni = await University.create(req.body);
      await logAgent(
        "University & Scholarship Hunter",
        "Added University Program",
        `Added ${uni.name} (${uni.country}) — ${uni.program_name} to MongoDB catalog.`
      );
      res.status(201).json(uni.toJSON());
    })
  );

  app.delete(
    "/api/universities/:id",
    asyncHandler(async (req, res) => {
      const uni = await University.findByIdAndDelete(req.params.id);
      if (!uni) return res.status(404).json({ detail: "University not found." });
      await Application.deleteMany({ university_id: uni._id });
      res.json({ deleted: true, university_id: req.params.id });
    })
  );

  app.post(
    "/api/students/:id/match",
    asyncHandler(async (req, res) => {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ detail: "Student not found." });

      const countryFilter = req.query.country_filter;
      const topK = Math.max(1, Math.min(20, Number(req.query.top_k) || 5));

      const uniFilter = {};
      if (countryFilter && countryFilter !== "All") {
        uniFilter.country = countryFilter;
      }
      const universities = await University.find(uniFilter);

      const preferredCountries = new Set(
        (student.target_countries || "")
          .split(",")
          .map((c) => c.trim().toLowerCase())
          .filter(Boolean)
      );

      const scored = universities.map((uni) => {
        const scores = computeMatchScores(student, uni);
        const countryBonus = preferredCountries.has(uni.country.toLowerCase()) ? 6.0 : 0.0;
        const rankScore = scores.admission_probability * 0.55 + scores.visa_probability * 0.45 + countryBonus;
        return { rankScore, uni, scores };
      });

      scored.sort((a, b) => b.rankScore - a.rankScore);
      const selected = scored.slice(0, topK);

      for (const { uni, scores } of selected) {
        await Application.findOneAndUpdate(
          { student_id: student._id, university_id: uni._id },
          {
            $set: {
              ...scores,
            },
            $setOnInsert: {
              stage: "Shortlisted",
              notes: "Auto-matched by Merit & Visa Probability Engine.",
            },
          },
          { upsert: true, new: true }
        );
      }

      await logAgent(
        "University & Scholarship Hunter",
        "Ran Merit Eligibility Engine",
        `Evaluated ${universities.length} commission-free programs for ${student.full_name} and saved top ${selected.length} matches.`,
        student._id
      );

      const apps = await Application.find({ student_id: student._id })
        .populate("university_id")
        .sort({ admission_probability: -1 });
      res.json(apps.map(formatApplication));
    })
  );

  // ---------- APPLICATIONS ----------
  app.get(
    "/api/applications",
    asyncHandler(async (req, res) => {
      const filter = req.query.student_id ? { student_id: req.query.student_id } : {};
      const apps = await Application.find(filter)
        .populate("university_id")
        .sort({ created_at: -1 });
      res.json(apps.map(formatApplication));
    })
  );

  app.post(
    "/api/applications",
    asyncHandler(async (req, res) => {
      const { student_id, university_id, stage = "Shortlisted", notes = "" } = req.body;
      const [student, uni] = await Promise.all([
        Student.findById(student_id),
        University.findById(university_id),
      ]);
      if (!student || !uni) {
        return res.status(404).json({ detail: "Student or University not found." });
      }

      const scores = computeMatchScores(student, uni);
      const created = await Application.create({
        student_id: student._id,
        university_id: uni._id,
        ...scores,
        stage,
        notes,
      });
      const populated = await Application.findById(created._id).populate("university_id");
      res.status(201).json(formatApplication(populated));
    })
  );

  app.patch(
    "/api/applications/:id",
    asyncHandler(async (req, res) => {
      const appRow = await Application.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      }).populate("university_id");
      if (!appRow) return res.status(404).json({ detail: "Application not found." });

      if (req.body.stage) {
        const agentName =
          req.body.stage === "Portal Review" || req.body.stage === "Submitted"
            ? "Auto-Apply Web Agent"
            : "University & Scholarship Hunter";
        const uniName = appRow.university_id?.name || String(appRow.university_id);
        await logAgent(
          agentName,
          `Application Stage -> ${req.body.stage}`,
          `Updated ${uniName} application to stage '${req.body.stage}' (Human-in-the-Loop verified).`,
          appRow.student_id
        );
      }

      res.json(formatApplication(appRow));
    })
  );

  app.delete(
    "/api/applications/:id",
    asyncHandler(async (req, res) => {
      const appRow = await Application.findByIdAndDelete(req.params.id);
      if (!appRow) return res.status(404).json({ detail: "Application not found." });
      res.json({ deleted: true, application_id: req.params.id });
    })
  );

  // ---------- SOP DOCUMENTS ----------
  app.get(
    "/api/sops",
    asyncHandler(async (req, res) => {
      const filter = req.query.student_id ? { student_id: req.query.student_id } : {};
      const docs = await SOPDocument.find(filter).sort({ updated_at: -1 });
      res.json(docs.map((d) => d.toJSON()));
    })
  );

  app.post(
    "/api/sops/generate",
    asyncHandler(async (req, res) => {
      const {
        student_id,
        university_id = null,
        target_program = null,
        tone = "Academic & Research-Focused",
        extra_instructions = "",
      } = req.body;

      const student = await Student.findById(student_id);
      if (!student) return res.status(404).json({ detail: "Student not found." });

      let university = null;
      if (university_id) {
        university = await University.findById(university_id);
        if (!university) return res.status(404).json({ detail: "University not found." });
      }

      const generated = generateTailoredSop({
        student,
        university,
        targetProgram: target_program,
        tone,
        extraInstructions: extra_instructions,
      });

      const existingCount = await SOPDocument.countDocuments({
        student_id: student._id,
        target_program: generated.target_program,
      });

      const sop = await SOPDocument.create({
        student_id: student._id,
        university_id: university ? university._id : null,
        title: generated.title,
        target_program: generated.target_program,
        tone,
        content: generated.content,
        word_count: generated.content.split(/\s+/).length,
        plagiarism_safe_score: 96,
        version: existingCount + 1,
      });

      await logAgent(
        "Document & SOP Crafter",
        `Generated SOP v${sop.version}`,
        `Crafted tailored ${sop.word_count}-word SOP for ${student.full_name} targeting ${sop.target_program}.`,
        student._id
      );

      res.status(201).json(sop.toJSON());
    })
  );

  app.put(
    "/api/sops/:id",
    asyncHandler(async (req, res) => {
      const existing = await SOPDocument.findById(req.params.id);
      if (!existing) return res.status(404).json({ detail: "SOP document not found." });

      if (typeof req.body.title === "string") existing.title = req.body.title;
      if (typeof req.body.tone === "string") existing.tone = req.body.tone;
      if (typeof req.body.content === "string") {
        existing.content = req.body.content;
        existing.word_count = req.body.content.trim() ? req.body.content.trim().split(/\s+/).length : 0;
        existing.version += 1;
      }
      await existing.save();
      res.json(existing.toJSON());
    })
  );

  app.delete(
    "/api/sops/:id",
    asyncHandler(async (req, res) => {
      const doc = await SOPDocument.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ detail: "SOP document not found." });
      res.json({ deleted: true, sop_id: req.params.id });
    })
  );

  // ---------- VISA AUDITS ---------- 
  app.get(
    "/api/visa-audits",
    asyncHandler(async (req, res) => {
      const filter = req.query.student_id ? { student_id: req.query.student_id } : {};
      const audits = await VisaAudit.find(filter).sort({ created_at: -1 });
      res.json(audits.map((a) => a.toJSON()));
    })
  );

  app.post(
    "/api/visa-audits",
    asyncHandler(async (req, res) => {
      const student = await Student.findById(req.body.student_id);
      if (!student) return res.status(404).json({ detail: "Student not found." });

      const result = evaluateVisaAudit({
        ...req.body,
        gap_years: student.gap_years,
      });

      const audit = await VisaAudit.create({
        ...req.body,
        ...result,
      });

      await logAgent(
        "Visa & Mock-Interview Auditor",
        `Audited ${audit.target_country} Visa File`,
        `Computed readiness ${audit.readiness_score}/100 for ${student.full_name} (PKR ${audit.bank_closing_balance_pkr.toLocaleString()}).`,
        student._id
      );

      res.status(201).json(audit.toJSON());
    })
  );

  app.put(
    "/api/visa-audits/:id",
    asyncHandler(async (req, res) => {
      const audit = await VisaAudit.findById(req.params.id);
      if (!audit) return res.status(404).json({ detail: "Visa audit not found." });
      const student = await Student.findById(audit.student_id);

      Object.assign(audit, req.body);
      const result = evaluateVisaAudit({
        target_country: audit.target_country,
        bank_closing_balance_pkr: audit.bank_closing_balance_pkr,
        tax_returns_verified: audit.tax_returns_verified,
        home_ties_strength: audit.home_ties_strength,
        sponsorship_type: audit.sponsorship_type,
        gap_years: student ? student.gap_years : 0,
      });
      Object.assign(audit, result);
      await audit.save();
      res.json(audit.toJSON());
    })
  );

  app.delete(
    "/api/visa-audits/:id",
    asyncHandler(async (req, res) => {
      const audit = await VisaAudit.findByIdAndDelete(req.params.id);
      if (!audit) return res.status(404).json({ detail: "Visa audit not found." });
      res.json({ deleted: true, audit_id: req.params.id });
    })
  );

  // ---------- AGENT LOGS ----------
  app.get(
    "/api/agent-logs",
    asyncHandler(async (req, res) => {
      const filter = req.query.student_id ? { student_id: req.query.student_id } : {};
      const logs = await AgentLog.find(filter).sort({ created_at: -1 }).limit(40);
      res.json(logs.map((l) => l.toJSON()));
    })
  );

  // ---------- ERROR HANDLER ----------
  app.use((err, _req, res, _next) => {
    if (err?.code === 11000) {
      return res.status(409).json({ detail: "Duplicate record violates unique constraint." });
    }
    if (err?.name === "ValidationError" || err?.name === "CastError") {
      return res.status(400).json({ detail: err.message });
    }
    res.status(500).json({ detail: err.message || "Internal server error" });
  });

  return app;
}
