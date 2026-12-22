import React, { useEffect, useState } from "react";
import { PlusCircle, Save, Trash2, UserCheck } from "lucide-react";

const EMPTY_FORM = {
  full_name: "",
  email: "",
  phone: "+92-300-",
  current_degree: "BS Computer Science",
  target_degree: "MS",
  field_of_study: "Artificial Intelligence & Data Science",
  cgpa: 3.4,
  cgpa_scale: 4.0,
  ielts_score: 6.5,
  budget_pkr: 4000000,
  gap_years: 0,
  target_countries: "Germany, UK, Italy",
  hec_equivalency_ready: true,
  academic_highlights: "",
};

export default function ProfilePage({
  students,
  activeStudent,
  onSelectStudent,
  onCreateStudent,
  onUpdateStudent,
  onDeleteStudent,
  busy,
}) {
  const [mode, setMode] = useState("edit");
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && activeStudent) {
      setForm({ ...activeStudent });
    }
  }, [activeStudent, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      cgpa: Number(form.cgpa),
      cgpa_scale: Number(form.cgpa_scale),
      ielts_score: Number(form.ielts_score),
      budget_pkr: Number(form.budget_pkr),
      gap_years: Number(form.gap_years),
    };

    if (mode === "create") {
      await onCreateStudent(payload);
      setMode("edit");
    } else if (activeStudent) {
      await onUpdateStudent(activeStudent.id, payload);
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <UserCheck size={18} color="#059669" />
              Students in MongoDB ({students.length})
            </div>
            <div className="card-subtitle">Click a student to edit or delete</div>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setMode("create");
              setForm(EMPTY_FORM);
            }}
          >
            <PlusCircle size={15} />
            Add Student
          </button>
        </div>

        <div className="stack-sm">
          {students.map((s) => {
            const isActive = activeStudent?.id === s.id && mode === "edit";
            return (
              <div
                key={s.id}
                onClick={() => {
                  setMode("edit");
                  onSelectStudent(s.id);
                }}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border: isActive ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: isActive ? "#ecfdf5" : "#ffffff",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "var(--primary-dark)" }}>
                    {s.full_name}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                    {s.current_degree} · CGPA {s.cgpa}/{s.cgpa_scale} · IELTS {s.ielts_score}
                  </div>
                  <div className="row-gap" style={{ marginTop: "6px" }}>
                    <span className="badge badge-green">{s.target_countries}</span>
                    <span className="badge badge-slate">PKR {(s.budget_pkr / 1000000).toFixed(1)}M</span>
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  title="Delete student"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteStudent(s.id);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              {mode === "create" ? "Add New Student" : `Edit Profile: ${activeStudent?.full_name || ""}`}
            </div>
            <div className="card-subtitle">Saved directly to MongoDB `students` collection</div>
          </div>
          {mode === "create" && activeStudent && (
            <button className="btn btn-secondary btn-sm" onClick={() => setMode("edit")}>
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="e.g., Bilal Ahmed"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="bilal@university.edu.pk"
            />
          </div>
          <div className="form-group">
            <label>Current Degree</label>
            <input
              required
              value={form.current_degree}
              onChange={(e) => setForm({ ...form, current_degree: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Field of Study</label>
            <input
              required
              value={form.field_of_study}
              onChange={(e) => setForm({ ...form, field_of_study: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>CGPA (out of 4.0)</label>
            <input
              required
              type="number"
              step="0.01"
              min="0"
              max="4"
              value={form.cgpa}
              onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>IELTS Band</label>
            <input
              required
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={form.ielts_score}
              onChange={(e) => setForm({ ...form, ielts_score: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Annual Budget (PKR)</label>
            <input
              required
              type="number"
              min="0"
              step="100000"
              value={form.budget_pkr}
              onChange={(e) => setForm({ ...form, budget_pkr: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Gap Years</label>
            <input
              required
              type="number"
              min="0"
              max="15"
              value={form.gap_years}
              onChange={(e) => setForm({ ...form, gap_years: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label>Preferred Countries</label>
            <input
              required
              value={form.target_countries}
              onChange={(e) => setForm({ ...form, target_countries: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label>Academic Projects / Highlights</label>
            <textarea
              rows={2}
              value={form.academic_highlights}
              onChange={(e) => setForm({ ...form, academic_highlights: e.target.value })}
              placeholder="FYP, internships, or research work..."
            />
          </div>
          <div className="form-group full">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.hec_equivalency_ready}
                onChange={(e) => setForm({ ...form, hec_equivalency_ready: e.target.checked })}
              />
              HEC Equivalency / Attestation Ready
            </label>
          </div>
          <div className="form-group full">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <Save size={16} />
              {mode === "create" ? "Save Student to MongoDB" : "Update Student in MongoDB"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
