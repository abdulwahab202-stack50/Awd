# ScholarPilot — First Deliverable Guide (Frontend + MongoDB Connectivity)

Yeh file explain karti hai ke **First Deliverable (Dec 7–12 Evaluation)** mein kya kya features chal rahe hain, kaunsi files kya kaam karti hain, aur professor ke samne live demo kaise dikhana hai.

---

## 1. Is Deliverable Mein Kya Ho Raha Hai? (Overview)

Is stage par humne **MERN Stack (MongoDB, Express.js, React, Node.js)** par aik clean **White & Green theme** web app banayi hai jo aapke laptop ke local **MongoDB** database (`scholarpilot`) se live connected hai.

Is mein **4 main pages** hain jo ScholarPilot ke core idea ko prove karte hain:

1. **Home & Project Idea (`HomePage.jsx`)**
   - ScholarPilot ke 4 real-world solutions dikhata hai (Commission-Free Merit Matching, Tailored SOPs, Safe Portal Assistance, Visa & Financial Audit).
   - 5-Agent architecture dikhata hai (Counselor, University Hunter, SOP Crafter, Auto-Apply, Visa Auditor).
   - Top bar aur Home page par **live MongoDB connection status** (`MongoDB Connected · X docs`) aur har collection ke document counts show karta hai (`/api/health` se).

2. **Student Profile (`ProfilePage.jsx`)**
   - Student ka complete record MongoDB mein **Create, Read, Update, aur Delete (CRUD)** hota hai.
   - Fields: Name, Email, Current Degree, Field of Study, CGPA, IELTS, Annual Budget (PKR), Gap Years, Preferred Countries, Academic Highlights, aur HEC Equivalency checkbox.
   - Page refresh karne par bhi data MongoDB mein save rehta hai.

3. **Universities & Scholarships (`UniversitiesPage.jsx`)**
   - MongoDB ki `universities` collection se 10 pre-seeded commission-free universities & scholarships (DAAD, Chevening, Fulbright, Erasmus Mundus, Italy DSU, etc.) load hoti hain.
   - Country filter se universities filter hoti hain.
   - **"Find Best Matches"** button click karne par backend har university ke liye **Admission Probability (%)**, **Visa Probability (%)**, aur **Eligibility Status** (`Eligible` / `Borderline` / `Reach`) calculate karke `applications` collection mein save karta hai.
   - Shortlisted universities ka **Stage** (`Shortlisted` → `SOP Ready` → `Portal Review` → `Submitted`) update aur delete ho sakta hai.

4. **SOP & Visa Helper (`SopVisaPage.jsx`)**
   - **SOP Crafter (Left Side):** Selected student ke CGPA, IELTS, degree aur project highlights ko use karke target university ke liye tailored **Statement of Purpose (SOP)** generate karta hai, editor mein edit karne deta hai, aur versions (`v1`, `v2`, ...) ke sath MongoDB ki `sopdocuments` collection mein save karta hai.
   - **Visa Audit & Mock Q&A (Right Side):** Student ka **Bank Closing Balance (PKR)**, **FBR Tax Returns Verified**, **Home Ties Strength**, aur **Mock Visa Interview Answer** check karke **Visa Readiness Score (0–100)** aur **Risk Flags** calculate karta hai aur MongoDB ki `visaaudits` collection mein save karta hai.

---

## 2. Kaunsi File Kya Kaam Karti Hai?

### Proposal Files (`docs/`)
| File | Purpose |
|---|---|
| `docs/ScholarPilot_One_Page_Proposal.md` | Single-page semester project proposal (Markdown) |
| `docs/ScholarPilot_One_Page_Proposal.html` | Print-ready A4 single-page proposal (browser mein open karke PDF print karein) |
| `docs/First_Deliverable_Guide.md` | Yeh guide file (evaluation aur demo explanation ke liye) |

### Backend Files (`backend/` — Node.js + Express + MongoDB)
| File | Purpose |
|---|---|
| `backend/.env` | Port (`8000`) aur local MongoDB URI (`mongodb://127.0.0.1:27017/scholarpilot`) |
| `backend/src/config/db.js` | Mongoose ke zariye local MongoDB se connection banata hai |
| `backend/src/server.js` | MongoDB connect karta hai, initial data seed karta hai, aur port `8000` par Express server start karta hai |
| `backend/src/app.js` | Saari REST APIs (`/api/health`, `/api/students`, `/api/universities`, `/api/students/:id/match`, `/api/applications`, `/api/sops`, `/api/visa-audits`, `/api/agent-logs`) |
| `backend/src/models/Student.js` | `students` collection ka Mongoose schema |
| `backend/src/models/University.js` | `universities` collection ka Mongoose schema |
| `backend/src/models/Application.js` | `applications` collection (student shortlist + admission/visa scores) |
| `backend/src/models/SOPDocument.js` | `sopdocuments` collection (generated & edited SOP versions) |
| `backend/src/models/VisaAudit.js` | `visaaudits` collection (PKR balance, FBR tax, readiness score, mock Q&A) |
| `backend/src/models/AgentLog.js` | `agentlogs` collection (har action ka activity log) |
| `backend/src/utils/scoring.js` | Admission %, Visa %, tailored SOP drafting, aur Visa audit logic |
| `backend/src/utils/seed.js` | Agar database empty ho to 10 universities, 3 sample students, matches, SOP aur visa audits auto-seed karta hai |
| `backend/tests/api.test.mjs` | Scoring/SOP/Visa logic ke unit tests |
| `backend/tests/integration.mjs` | Live MongoDB + Express API end-to-end test |

### Frontend Files (`frontend/` — React + Vite)
| File | Purpose |
|---|---|
| `frontend/vite.config.js` | `/api` requests ko `http://127.0.0.1:8000` (Express backend) par proxy karta hai |
| `frontend/src/index.css` | White & Emerald-Green responsive theme styling |
| `frontend/src/api.js` | Backend Express APIs call karne ke helper functions (`fetch`) |
| `frontend/src/App.jsx` | Main layout, top bar, active student selector, MongoDB status badge, aur 4-page navigation |
| `frontend/src/components/HomePage.jsx` | Page 1: Project idea, 5 agents, aur MongoDB collection counts |
| `frontend/src/components/ProfilePage.jsx` | Page 2: Student Profile CRUD (Add / Edit / Delete) |
| `frontend/src/components/UniversitiesPage.jsx` | Page 3: University catalog, merit matching, aur shortlist stages |
| `frontend/src/components/SopVisaPage.jsx` | Page 4: SOP generator/editor aur Visa readiness audit |

---

## 3. Professor Ke Samne Live Demo Steps (2–3 Minutes)

1. **Start Backend & Frontend:**
   - Terminal 1: `cd backend` → `npm start` (MongoDB connect aur seed hoga)
   - Terminal 2: `cd frontend` → `npm run dev`
   - Browser mein `http://127.0.0.1:5173` open karein.
2. **Home Page dikhayein:** Top-right par green badge `MongoDB Connected` aur collections ka count dikhayein.
3. **Student Profile (CRUD) dikhayein:** Aik naya student add karein (ya existing edit karein) aur page refresh karke dikhayein ke data MongoDB mein persist ho gaya.
4. **Universities & Scholarships dikhayein:** **"Find Best Matches"** click karein — system merit ke mutabiq Admission % aur Visa % calculate karke MongoDB mein shortlist save karega.
5. **SOP & Visa Helper dikhayein:** Aik university select karke **"Generate & Save SOP"** click karein, phir right side par PKR closing balance aur FBR tax check karke **"Check Readiness & Save to MongoDB"** click karein.

---

## 4. Note for Future Semester / FYP Extension
Is first deliverable mein **Frontend + Express Server + Local MongoDB Connectivity** complete hai. Agle phase (Final Deliverable / FYP) mein is architecture ke upar custom trained SLM (QLoRA/DPO), XGBoost probability model, aur Playwright auto-apply integration plug in ki ja sakti hai.
