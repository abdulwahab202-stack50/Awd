# Semester Project Proposal (Single Page)

**Project Title:** **ScholarPilot** — An Autonomous Multi-Agent System for Global Higher Education Admission, SOP Generation, and Visa Guidance  
Fifth Semester :BSCS
Subject : AWD
**Instructor:M.Shahbaz | **Date:09 December 2026  

---

### Group Members (3–4 Students) & Role Division

| # | Student Name | Roll / Reg. No. | Assigned Module & Responsibilities |
|---|---|---|---|
| 1 | `[Member 1 Name]` | `[Roll No. 1]` | **MERN Backend & MongoDB Architecture:** Node.js + Express.js REST API, Mongoose schemas (`scholarpilot` MongoDB DB), Eligibility & Probability Engine |
| 2 | `[Member 2 Name]` | `[Roll No. 2]` | **React Frontend & UX:** React + Vite dashboard, Student Profile CRUD, University Shortlist & Human-in-the-Loop Portal Review, Live DB Inspector |
| 3 | `[Member 3 Name]` | `[Roll No. 3]` | **Custom AI/ML Models:** Dataset curation (HEC rules, SOPs, visa policies), QLoRA/DPO SLM fine-tuning, XGBoost Admission & Visa Probability Scorer |
| 4 | `[Member 4 Name (Optional)]` | `[Roll No. 4]` | **Web Automation & Visa Auditor:** Playwright auto-fill prototype, Bank Statement/Tax Return rule auditor & Mock Visa Interview module |

---

### 1. Problem Statement
Every year, thousands of Pakistani graduates waste millions of rupees on study-abroad consultants who push **commission-based universities** instead of merit-based fits. Students also face high rejection rates due to **generic AI-written Statements of Purpose (SOPs)**, manual errors on university admission portals, and **strict student visa refusals** caused by unverified financial documentation and poor visa interview preparation.

### 2. Proposed Solution & Multi-Agent Architecture
**ScholarPilot** is a transparent, commission-free multi-agent platform designed as a 5-agent pipeline rather than a simple API wrapper:
1. **Counselor Agent:** Conducts bilingual (English/Urdu) intake to extract CGPA, IELTS/PTE scores, gap years, PKR budget, and HEC equivalency readiness.
2. **University & Scholarship Hunter Agent:** Uses merit-first matching and GraphRAG/vector search to recommend eligible universities and scholarships (DAAD, Chevening, Fulbright, Erasmus Mundus) with exact deadlines.
3. **Document & SOP Crafter Agent:** Generates tailored, plagiarism-safe SOPs grounded in the student's actual academic projects, grades, and target program.
4. **Auto-Apply Web Agent (Human-in-the-Loop):** Uses Playwright to pre-fill admission portal forms while pausing for explicit student review and approval before final submission.
5. **Visa & Mock-Interview Auditor Agent:** Audits closing bank balance (PKR), FBR tax returns, and home-ties evidence, and runs mock visa officer interviews to flag refusal risks.

### 3. Custom AI / ML Modeling Plan (Technical Depth)
- **Custom Fine-Tuned SLM (`Llama-3-8B` / `Qwen-2.5-7B`):** Fine-tuned via QLoRA + Direct Preference Optimization (DPO) on HEC equivalency rules, target country visa policies (UK, Germany, Australia, USA, Italy), and curated successful SOPs to reduce hallucinations.
- **Admission & Visa Probability Scorer (`XGBoost` / Neural Collaborative Filtering):** Tabular ML model predicting `Admission Probability (%)` and `Visa Success Probability (%)` from CGPA, IELTS, budget, and gap years.

### 4. Tech Stack & Mid-Semester Deliverable (Dec 7–12 Check)
- **MERN Stack (Core Application):** **MongoDB** (Mongoose ODM), **Express.js**, **React 18** (+ Vite), **Node.js**
- **MongoDB Collections (6 Collections):** `students`, `universities`, `applications`, `sop_documents`, `visa_audits`, `agent_logs`
- **Completed for Checkpoint:** Full React frontend (4 core pages: Home/Idea, Student Profile CRUD, Universities & Scholarships Matching, SOP & Visa Helper) connected to local MongoDB via Express.js REST APIs, seeded with Pakistani student profiles and global scholarships.
