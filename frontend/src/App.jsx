import React, { useEffect, useState } from "react";
import { FileText, GraduationCap, Home, University, UserCheck } from "lucide-react";
import { api } from "./api";
import HomePage from "./components/HomePage";
import ProfilePage from "./components/ProfilePage";
import UniversitiesPage from "./components/UniversitiesPage";
import SopVisaPage from "./components/SopVisaPage";

const PAGES = [
  { id: "home", label: "Home & Project Idea", icon: Home },
  { id: "profile", label: "Student Profile", icon: UserCheck },
  { id: "universities", label: "Universities & Scholarships", icon: University },
  { id: "sop-visa", label: "SOP & Visa Helper", icon: FileText },
];

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [health, setHealth] = useState(null);
  const [students, setStudents] = useState([]);
  const [activeStudentId, setActiveStudentId] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [sops, setSops] = useState([]);
  const [visaAudits, setVisaAudits] = useState([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3200);
  };

  const refreshHealth = async () => {
    try {
      const h = await api.getHealth();
      setHealth(h);
    } catch {
      setHealth({ status: "disconnected" });
    }
  };

  const loadStudentData = async (studentId) => {
    if (!studentId) {
      setApplications([]);
      setSops([]);
      setVisaAudits([]);
      return;
    }
    const [apps, docs, audits] = await Promise.all([
      api.listApplications(studentId),
      api.listSops(studentId),
      api.listVisaAudits(studentId),
    ]);
    setApplications(apps);
    setSops(docs);
    setVisaAudits(audits);
  };

  useEffect(() => {
    (async () => {
      try {
        const [h, stList, uniList] = await Promise.all([
          api.getHealth(),
          api.listStudents(),
          api.listUniversities(),
        ]);
        setHealth(h);
        setStudents(stList);
        setUniversities(uniList);
        if (stList.length > 0) {
          setActiveStudentId(stList[0].id);
          await loadStudentData(stList[0].id);
        }
      } catch (err) {
        setHealth({ status: "disconnected" });
        notify(`Backend/MongoDB not reachable: ${err.message}`, true);
      }
    })();
  }, []);

  const handleSelectStudent = async (id) => {
    setActiveStudentId(id);
    await loadStudentData(id);
  };

  const activeStudent = students.find((s) => s.id === activeStudentId) || null;

  const runAction = async (fn, msg) => {
    setBusy(true);
    try {
      const res = await fn();
      await refreshHealth();
      if (msg) notify(msg);
      return res;
    } catch (err) {
      notify(err.message, true);
      return null;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1>ScholarPilot</h1>
            <p>Multi-Agent Study Abroad, SOP &amp; Visa Guidance System</p>
          </div>
        </div>

        <div className="topbar-right">
          <div className="student-select-wrap">
            <span>Student:</span>
            <select
              value={activeStudentId || ""}
              onChange={(e) => handleSelectStudent(e.target.value)}
            >
              {students.length === 0 && <option value="">None</option>}
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.cgpa}/{s.cgpa_scale})
                </option>
              ))}
            </select>
          </div>

          <div className={`db-pill ${health?.status === "connected" ? "" : "offline"}`}>
            <span className="dot" />
            {health?.status === "connected"
              ? `MongoDB Connected · ${health.total_records} docs`
              : "MongoDB Offline"}
          </div>
        </div>
      </header>

      <nav className="nav-tabs">
        {PAGES.map((page) => {
          const Icon = page.icon;
          return (
            <button
              key={page.id}
              className={`nav-tab ${activePage === page.id ? "active" : ""}`}
              onClick={() => setActivePage(page.id)}
            >
              <Icon size={16} />
              {page.label}
            </button>
          );
        })}
      </nav>

      <main className="main-container">
        {activePage === "home" && (
          <HomePage
            health={health}
            activeStudent={activeStudent}
            applications={applications}
            sops={sops}
            visaAudits={visaAudits}
            onNavigate={setActivePage}
          />
        )}

        {activePage === "profile" && (
          <ProfilePage
            students={students}
            activeStudent={activeStudent}
            onSelectStudent={handleSelectStudent}
            onCreateStudent={(payload) =>
              runAction(async () => {
                const created = await api.createStudent(payload);
                const list = await api.listStudents();
                setStudents(list);
                setActiveStudentId(created.id);
                await loadStudentData(created.id);
              }, "Student saved to MongoDB!")
            }
            onUpdateStudent={(id, payload) =>
              runAction(async () => {
                const updated = await api.updateStudent(id, payload);
                setStudents((prev) => prev.map((s) => (s.id === id ? updated : s)));
                await loadStudentData(id);
              }, "Student updated in MongoDB!")
            }
            onDeleteStudent={(id) =>
              runAction(async () => {
                await api.deleteStudent(id);
                const list = await api.listStudents();
                setStudents(list);
                const nextId = list.length > 0 ? list[0].id : null;
                setActiveStudentId(nextId);
                await loadStudentData(nextId);
              }, "Student deleted from MongoDB.")
            }
            busy={busy}
          />
        )}

        {activePage === "universities" && (
          <UniversitiesPage
            activeStudent={activeStudent}
            universities={universities}
            applications={applications}
            onRunMatch={(country) =>
              runAction(async () => {
                await api.matchStudent(activeStudentId, country, 5);
                await loadStudentData(activeStudentId);
              }, "Matched top universities & saved to MongoDB!")
            }
            onShortlistUni={(uniId) =>
              runAction(async () => {
                await api.createApplication({
                  student_id: activeStudentId,
                  university_id: uniId,
                  stage: "Shortlisted",
                });
                await loadStudentData(activeStudentId);
              }, "Added to shortlist!")
            }
            onUpdateStage={(appId, stage) =>
              runAction(async () => {
                await api.updateApplication(appId, { stage });
                await loadStudentData(activeStudentId);
              }, `Stage updated to ${stage}.`)
            }
            onDeleteApplication={(appId) =>
              runAction(async () => {
                await api.deleteApplication(appId);
                await loadStudentData(activeStudentId);
              }, "Removed from shortlist.")
            }
            busy={busy}
          />
        )}

        {activePage === "sop-visa" && (
          <SopVisaPage
            activeStudent={activeStudent}
            universities={universities}
            sops={sops}
            visaAudits={visaAudits}
            onGenerateSop={(payload) =>
              runAction(async () => {
                const created = await api.generateSop(payload);
                await loadStudentData(activeStudentId);
                return created;
              }, "SOP generated & saved to MongoDB!")
            }
            onUpdateSop={(id, payload) =>
              runAction(async () => {
                await api.updateSop(id, payload);
                await loadStudentData(activeStudentId);
              }, "SOP edits saved!")
            }
            onDeleteSop={(id) =>
              runAction(async () => {
                await api.deleteSop(id);
                await loadStudentData(activeStudentId);
              }, "SOP deleted.")
            }
            onCreateAudit={(payload) =>
              runAction(async () => {
                await api.createVisaAudit(payload);
                await loadStudentData(activeStudentId);
              }, "Visa audit saved to MongoDB!")
            }
            onDeleteAudit={(id) =>
              runAction(async () => {
                await api.deleteVisaAudit(id);
                await loadStudentData(activeStudentId);
              }, "Visa audit deleted.")
            }
            busy={busy}
          />
        )}
      </main>

      {toast && (
        <div className={`toast ${toast.isError ? "error" : ""}`}>{toast.message}</div>
      )}
    </div>
  );
}
