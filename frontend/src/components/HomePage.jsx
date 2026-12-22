import React from "react";
import { ArrowRight, Award, Bot, CheckCircle2, Database, FileText, GraduationCap, ShieldCheck, UserCheck } from "lucide-react";

const PROBLEMS_SOLUTIONS = [
  {
    title: "1. Commission-Free Merit Matching",
    desc: "Replaces biased consultant picks with eligibility matching based on CGPA, IELTS/PTE, PKR budget & HEC rules.",
  },
  {
    title: "2. Tailored SOP & Document Crafter",
    desc: "Generates customized Statements of Purpose from the student's actual projects and grades instead of generic templates.",
  },
  {
    title: "3. Safe Portal Assistance",
    desc: "Prepares application profiles for university portals while keeping the student in control before final submission.",
  },
  {
    title: "4. Visa & Financial Audit",
    desc: "Checks closing bank balance (PKR), FBR tax returns, and home ties, plus mock visa interview preparation.",
  },
];

const AGENTS = [
  { step: "Agent 01", name: "Counselor Agent", desc: "Collects CGPA, IELTS, budget & HEC status." },
  { step: "Agent 02", name: "University Hunter", desc: "Finds merit-fit universities & scholarships." },
  { step: "Agent 03", name: "SOP Crafter", desc: "Drafts tailored, plagiarism-safe SOPs." },
  { step: "Agent 04", name: "Auto-Apply Agent", desc: "Pre-fills portal forms with student review." },
  { step: "Agent 05", name: "Visa Auditor", desc: "Audits bank statement, tax proof & mock Q&A." },
];

export default function HomePage({ health, activeStudent, applications, sops, visaAudits, onNavigate }) {
  return (
    <div className="stack-md">
      <div className="hero-banner">
        <div>
          <span className="badge badge-green" style={{ marginBottom: "8px" }}>
            MERN Stack Prototype · MongoDB + Express + React + Node.js
          </span>
          <h2>ScholarPilot: Autonomous Multi-Agent Study Abroad &amp; Visa Assistant</h2>
          <p>
            Helping Pakistani graduates find merit-based global universities &amp; scholarships (DAAD, Chevening,
            Fulbright, Erasmus), draft tailored SOPs, and prepare refusal-proof visa files without consultant bias.
          </p>
        </div>
        <div className="row-gap">
          <button className="btn btn-primary" onClick={() => onNavigate("profile")}>
            Manage Student Profile <ArrowRight size={15} />
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate("universities")}>
            Explore Universities
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-top">
            <div>
              <div className="stat-label">Active Student</div>
              <div className="stat-value" style={{ fontSize: "1.15rem", marginTop: "6px" }}>
                {activeStudent ? activeStudent.full_name : "None"}
              </div>
            </div>
            <div className="stat-icon-box">
              <UserCheck size={17} />
            </div>
          </div>
          <div className="stat-foot">
            {activeStudent
              ? `CGPA ${activeStudent.cgpa}/${activeStudent.cgpa_scale} · IELTS ${activeStudent.ielts_score}`
              : "Create a profile to begin"}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div>
              <div className="stat-label">Shortlisted Matches</div>
              <div className="stat-value" style={{ marginTop: "6px" }}>{applications.length}</div>
            </div>
            <div className="stat-icon-box warm">
              <Award size={17} />
            </div>
          </div>
          <div className="stat-foot">MongoDB applications</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div>
              <div className="stat-label">Saved SOP Drafts</div>
              <div className="stat-value" style={{ marginTop: "6px" }}>{sops.length}</div>
            </div>
            <div className="stat-icon-box">
              <FileText size={17} />
            </div>
          </div>
          <div className="stat-foot">MongoDB sopdocuments</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div>
              <div className="stat-label">MongoDB Status</div>
              <div className="stat-value" style={{ fontSize: "1.15rem", marginTop: "6px" }}>
                {health?.status === "connected" ? "Connected" : "Offline"}
              </div>
            </div>
            <div className="stat-icon-box">
              <Database size={17} />
            </div>
          </div>
          <div className="stat-foot">
            {health?.status === "connected"
              ? `${health.total_records} docs · ${health.db_latency_ms} ms`
              : "Start local MongoDB"}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <GraduationCap size={19} color="#059669" />
              Core Problems Solved by ScholarPilot
            </div>
            <div className="card-subtitle">Key modules demonstrated in this semester project</div>
          </div>
        </div>
        <div className="grid-2">
          {PROBLEMS_SOLUTIONS.map((item) => (
            <div className="agent-card" key={item.title}>
              <div className="agent-name">{item.title}</div>
              <div className="agent-desc">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <Bot size={19} color="#059669" />
              5-Agent Workflow Architecture
            </div>
            <div className="card-subtitle">Each step connects to the Express + MongoDB backend</div>
          </div>
        </div>
        <div className="grid-5">
          {AGENTS.map((a) => (
            <div className="agent-card" key={a.step}>
              <div className="agent-step">{a.step}</div>
              <div className="agent-name">{a.name}</div>
              <div className="agent-desc">{a.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <Database size={18} color="#059669" />
              MongoDB Connection Summary (`scholarpilot`)
            </div>
            <div className="card-subtitle">Live document counts across MongoDB collections</div>
          </div>
          <div className="row-gap">
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate("sop-visa")}>
              <FileText size={14} /> Open SOP &amp; Visa Helper
            </button>
          </div>
        </div>
        <div className="row-gap">
          {health?.table_counts ? (
            Object.entries(health.table_counts).map(([name, count]) => (
              <span key={name} className="badge badge-green" style={{ padding: "6px 12px", fontSize: "0.82rem" }}>
                <CheckCircle2 size={13} /> {name}: {count}
              </span>
            ))
          ) : (
            <span className="badge badge-red">
              <ShieldCheck size={13} /> Waiting for MongoDB connection...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
