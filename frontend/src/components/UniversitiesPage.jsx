import React, { useState } from "react";
import { Award, Sparkles, Trash2 } from "lucide-react";

const COUNTRIES = ["All", "Germany", "UK", "Italy", "USA", "Australia", "EU / Multi-Country"];
const STAGES = ["Shortlisted", "SOP Ready", "Portal Review", "Submitted"];

export default function UniversitiesPage({
  activeStudent,
  universities,
  applications,
  onRunMatch,
  onShortlistUni,
  onUpdateStage,
  onDeleteApplication,
  busy,
}) {
  const [countryFilter, setCountryFilter] = useState("All");

  const filteredUnis =
    countryFilter === "All"
      ? universities
      : universities.filter((u) => u.country === countryFilter);

  const shortlistedIds = new Set(applications.map((a) => a.university_id));

  return (
    <div className="stack-md">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <Award size={18} color="#059669" />
              Recommended Shortlist for {activeStudent?.full_name || "Student"} ({applications.length})
            </div>
            <div className="card-subtitle">
              Merit-based Admission % and Visa % scores persisted in MongoDB
            </div>
          </div>
          <div className="row-gap">
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                fontSize: "0.84rem",
              }}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary btn-sm"
              disabled={!activeStudent || busy}
              onClick={() => onRunMatch(countryFilter)}
            >
              <Sparkles size={15} />
              Find Best Matches
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>University &amp; Program</th>
                <th>Country</th>
                <th>Admission %</th>
                <th>Visa %</th>
                <th>Eligibility</th>
                <th>Stage</th>
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: "18px" }}>
                    No matches yet. Click &ldquo;Find Best Matches&rdquo; to score universities for this student.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.university?.name}</strong>
                      <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                        {app.university?.program_name}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-slate">{app.university?.country}</span>
                    </td>
                    <td>
                      <div className="prob-bar-wrap">
                        <div className="prob-bar">
                          <div className="prob-fill" style={{ width: `${app.admission_probability}%` }} />
                        </div>
                        <strong>{app.admission_probability}%</strong>
                      </div>
                    </td>
                    <td>
                      <div className="prob-bar-wrap">
                        <div className="prob-bar">
                          <div className="prob-fill" style={{ width: `${app.visa_probability}%` }} />
                        </div>
                        <strong>{app.visa_probability}%</strong>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          app.eligibility_status === "Eligible"
                            ? "badge-green"
                            : app.eligibility_status === "Borderline"
                            ? "badge-amber"
                            : "badge-red"
                        }`}
                      >
                        {app.eligibility_status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={app.stage}
                        onChange={(e) => onUpdateStage(app.id, e.target.value)}
                        style={{
                          padding: "5px 8px",
                          borderRadius: "6px",
                          border: "1px solid var(--border)",
                          fontSize: "0.8rem",
                        }}
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteApplication(app.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Commission-Free Universities &amp; Scholarships ({filteredUnis.length})</div>
            <div className="card-subtitle">Loaded from MongoDB `universities` collection</div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>University</th>
                <th>Country</th>
                <th>Program</th>
                <th>Min CGPA / IELTS</th>
                <th>Tuition / Yr</th>
                <th>Scholarship</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUnis.map((u) => {
                const already = shortlistedIds.has(u.id);
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.country}</td>
                    <td>{u.program_name}</td>
                    <td>
                      {u.min_cgpa} / {u.min_ielts}
                    </td>
                    <td>
                      {u.tuition_usd_per_year === 0 ? (
                        <span className="badge badge-green">Free ($0)</span>
                      ) : (
                        `$${u.tuition_usd_per_year.toLocaleString()}`
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "0.81rem" }}>{u.scholarship_name || "—"}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{u.scholarship_coverage}</div>
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={!activeStudent || already || busy}
                        onClick={() => onShortlistUni(u.id)}
                      >
                        {already ? "Added" : "+ Shortlist"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
