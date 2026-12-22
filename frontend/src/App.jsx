import React, { useEffect, useState } from "react";
import { FileText, GraduationCap, Home, LogOut, Moon, Sun, University, UserCheck } from "lucide-react";
import { api, getAuthToken, setAuthToken } from "./api";
import AuthPage from "./components/AuthPage";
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
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("scholarpilot_theme") || "light");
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

  const loadInitialAppData = async () => {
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
    } else {
      setActiveStudentId(null);
      await loadStudentData(null);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        await refreshHealth();
        if (getAuthToken()) {
          try {
            const { user } = await api.getMe();
            setCurrentUser(user);
            await loadInitialAppData();
          } catch {
            setAuthToken(null);
            setCurrentUser(null);
          }
        }
      } catch (err) {
        setHealth({ status: "disconnected" });
        notify(`Backend/MongoDB not reachable: ${err.message}`, true);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  const handleLogin = async (credentials) => {
    setBusy(true);
    try {
      const { token, user } = await api.login(credentials);
      setAuthToken(token);
      setCurrentUser(user);
      await loadInitialAppData();
      notify(`Welcome back, ${user.full_name}!`);
    } finally {
      setBusy(false);
    }
  };

  const handleSignup = async (payload) => {
    setBusy(true);
    try {
      const { token, user } = await api.signup(payload);
      setAuthToken(token);
      setCurrentUser(user);
      await loadInitialAppData();
      notify(`Account created! Welcome, ${user.full_name}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore logout network errors
    }
    setAuthToken(null);
    setCurrentUser(null);
    setActivePage("home");
    notify("Signed out.");
  };

  const handleSelectStudent = async (id) => {
    setActiveStudentId(id);
    await loadStudentData(id);
  };

  const activeStudent = students.find((s) => s.id === activeStudentId) || null;
  const activePageMeta = PAGES.find((p) => p.id === activePage) || PAGES[0];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("scholarpilot_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const userInitials = (currentUser?.full_name || "SP")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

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

  const ambientLayer = (
    <div className="ambient-bg" aria-hidden="true">
      <div className="ambient-blob ambient-blob-1" />
      <div className="ambient-blob ambient-blob-2" />
      <div className="ambient-blob ambient-blob-3" />
    </div>
  );

  if (!authChecked) {
    return (
      <>
        {ambientLayer}
        <div className="auth-shell">
          <div className="card" style={{ padding: "24px 32px", fontWeight: 600, color: "var(--heading)" }}>
            Loading ScholarPilot...
          </div>
        </div>
      </>
    );
  }

  if (!currentUser) {
    return (
      <>
        {ambientLayer}
        <AuthPage health={health} onLogin={handleLogin} onSignup={handleSignup} busy={busy} />
        {toast && (
          <div className={`toast ${toast.isError ? "error" : ""}`}>{toast.message}</div>
        )}
      </>
    );
  }

  return (
    <div className="saas-shell">
      {ambientLayer}

      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon">
              <GraduationCap size={20} />
            </div>
            <div>
              <h1>ScholarPilot</h1>
              <p>AI Study &amp; Visa SaaS</p>
            </div>
          </div>

          <div>
            <div className="sidebar-section-label">Main Menu</div>
            <nav className="sidebar-nav">
              {PAGES.map((page) => {
                const Icon = page.icon;
                return (
                  <button
                    key={page.id}
                    className={`sidebar-link ${activePage === page.id ? "active" : ""}`}
                    onClick={() => setActivePage(page.id)}
                  >
                    <span className="sidebar-link-left">
                      <Icon size={16} />
                      <span>{page.label}</span>
                    </span>
                    {page.id === "universities" && applications.length > 0 && (
                      <span className="sidebar-pill">{applications.length}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="sidebar-section-label">Account</div>
            <div className="sidebar-nav">
              <button type="button" className="sidebar-link" onClick={handleLogout}>
                <span className="sidebar-link-left">
                  <LogOut size={16} />
                  <span>Logout</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="sidebar-user" title={currentUser.email}>
          <div className="user-avatar">{userInitials}</div>
          <div className="user-meta">
            <div className="user-name">{currentUser.full_name}</div>
            <div className="user-role">{currentUser.role || "student"}</div>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="page-header">
          <div className="page-title-block">
            <h2>{activePageMeta.label}</h2>
            <div className="page-breadcrumb">ScholarPilot / {activePageMeta.label}</div>
          </div>

          <div className="header-controls">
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
                ? `MongoDB · ${health.total_records} docs`
                : "MongoDB Offline"}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "light" ? "Switch to Forest Dark Glass" : "Switch to White & Green Glass"}
              aria-label="Toggle color theme"
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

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
      </div>

      {toast && (
        <div className={`toast ${toast.isError ? "error" : ""}`}>{toast.message}</div>
      )}
    </div>
  );
}
