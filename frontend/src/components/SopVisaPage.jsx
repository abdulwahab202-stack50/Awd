import React, { useEffect, useState } from "react";
import { FileText, Save, ShieldCheck, Sparkles, Trash2 } from "lucide-react";

export default function SopVisaPage({
  activeStudent,
  universities,
  sops,
  visaAudits,
  onGenerateSop,
  onUpdateSop,
  onDeleteSop,
  onCreateAudit,
  onDeleteAudit,
  busy,
}) {
  const [selectedUniId, setSelectedUniId] = useState("");
  const [tone, setTone] = useState("Academic & Research-Focused");
  const [activeSop, setActiveSop] = useState(null);
  const [editorText, setEditorText] = useState("");

  const [targetCountry, setTargetCountry] = useState("Germany");
  const [closingBalance, setClosingBalance] = useState(4000000);
  const [taxVerified, setTaxVerified] = useState(true);
  const [homeTies, setHomeTies] = useState("Strong");
  const [mockAnswer, setMockAnswer] = useState("");

  useEffect(() => {
    if (sops.length > 0 && (!activeSop || !sops.some((d) => d.id === activeSop.id))) {
      setActiveSop(sops[0]);
      setEditorText(sops[0].content);
    } else if (sops.length === 0) {
      setActiveSop(null);
      setEditorText("");
    }
  }, [sops]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!activeStudent) return;
    const created = await onGenerateSop({
      student_id: activeStudent.id,
      university_id: selectedUniId || null,
      tone,
    });
    if (created) {
      setActiveSop(created);
      setEditorText(created.content);
    }
  };

  const handleAudit = async (e) => {
    e.preventDefault();
    if (!activeStudent) return;
    await onCreateAudit({
      student_id: activeStudent.id,
      target_country: targetCountry,
      bank_closing_balance_pkr: Number(closingBalance),
      tax_returns_verified: taxVerified,
      home_ties_strength: homeTies,
      sponsorship_type: "Parents / Family",
      mock_interview_qna: mockAnswer,
    });
    setMockAnswer("");
  };

  return (
    <div className="grid-2">
      {/* SOP Generator & Editor */}
      <div className="card stack-sm">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="card-title">
              <FileText size={18} color="#059669" />
              SOP Crafter (Saved in MongoDB)
            </div>
            <div className="card-subtitle">
              Tailored SOPs using {activeStudent?.full_name || "student"}&apos;s profile &amp; projects
            </div>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="form-grid">
          <div className="form-group">
            <label>Target University</label>
            <select value={selectedUniId} onChange={(e) => setSelectedUniId(e.target.value)}>
              <option value="">General SOP</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.country})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Writing Tone</label>
            <select value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="Academic & Research-Focused">Academic &amp; Research-Focused</option>
              <option value="Scholarship Leadership (DAAD / Fulbright)">Scholarship Leadership</option>
              <option value="Industry & Applied Engineering">Industry &amp; Applied</option>
            </select>
          </div>
          <div className="form-group full">
            <button type="submit" className="btn btn-primary btn-sm" disabled={!activeStudent || busy}>
              <Sparkles size={15} />
              Generate &amp; Save SOP
            </button>
          </div>
        </form>

        {sops.length > 0 && (
          <div className="row-gap">
            {sops.map((doc) => (
              <button
                key={doc.id}
                type="button"
                className={`btn btn-sm ${activeSop?.id === doc.id ? "btn-primary" : "btn-secondary"}`}
                onClick={() => {
                  setActiveSop(doc);
                  setEditorText(doc.content);
                }}
              >
                v{doc.version} · {doc.word_count}w
              </button>
            ))}
            {activeSop && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDeleteSop(activeSop.id)}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )}

        <textarea
          rows={13}
          value={editorText}
          onChange={(e) => setEditorText(e.target.value)}
          disabled={!activeSop}
          placeholder="Click 'Generate & Save SOP' above to draft and edit an SOP..."
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid var(--border)",
            fontFamily: "inherit",
            fontSize: "0.85rem",
            lineHeight: 1.55,
          }}
        />

        {activeSop && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={busy}
            onClick={() => onUpdateSop(activeSop.id, { content: editorText })}
          >
            <Save size={14} />
            Save Edited SOP (v{activeSop.version + 1})
          </button>
        )}
      </div>

      {/* Visa Readiness & Mock Check */}
      <div className="card stack-sm">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="card-title">
              <ShieldCheck size={18} color="#059669" />
              Visa Document Audit &amp; Mock Q&amp;A
            </div>
            <div className="card-subtitle">
              Checks PKR closing balance, FBR tax returns &amp; home ties
            </div>
          </div>
        </div>

        <form onSubmit={handleAudit} className="form-grid">
          <div className="form-group">
            <label>Target Country</label>
            <select value={targetCountry} onChange={(e) => setTargetCountry(e.target.value)}>
              <option value="Germany">Germany</option>
              <option value="UK">UK</option>
              <option value="Australia">Australia</option>
              <option value="USA">USA</option>
              <option value="Italy">Italy</option>
            </select>
          </div>
          <div className="form-group">
            <label>Bank Closing Balance (PKR)</label>
            <input
              required
              type="number"
              min="0"
              step="100000"
              value={closingBalance}
              onChange={(e) => setClosingBalance(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Home Ties Strength</label>
            <select value={homeTies} onChange={(e) => setHomeTies(e.target.value)}>
              <option value="Strong">Strong</option>
              <option value="Moderate">Moderate</option>
              <option value="Weak">Weak</option>
            </select>
          </div>
          <div className="form-group" style={{ justifyContent: "flex-end" }}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={taxVerified}
                onChange={(e) => setTaxVerified(e.target.checked)}
              />
              FBR Tax Returns Verified
            </label>
          </div>
          <div className="form-group full">
            <label>Mock Visa Interview Answer (Why this country &amp; return plan?)</label>
            <textarea
              rows={2}
              value={mockAnswer}
              onChange={(e) => setMockAnswer(e.target.value)}
              placeholder="Write your practice answer for the visa officer..."
            />
          </div>
          <div className="form-group full">
            <button type="submit" className="btn btn-primary btn-sm" disabled={!activeStudent || busy}>
              <ShieldCheck size={15} />
              Check Readiness &amp; Save to MongoDB
            </button>
          </div>
        </form>

        <div className="stack-sm" style={{ marginTop: "6px" }}>
          {visaAudits.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "0.84rem" }}>
              No visa audits saved for this student yet.
            </p>
          ) : (
            visaAudits.map((audit) => (
              <div key={audit.id} className="agent-card">
                <div className="row-gap" style={{ justifyContent: "space-between" }}>
                  <strong>
                    {audit.target_country} · PKR {audit.bank_closing_balance_pkr.toLocaleString()}
                  </strong>
                  <div className="row-gap">
                    <span
                      className={`badge ${
                        audit.readiness_score >= 75
                          ? "badge-green"
                          : audit.readiness_score >= 55
                          ? "badge-amber"
                          : "badge-red"
                      }`}
                    >
                      Score: {audit.readiness_score}/100
                    </span>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteAudit(audit.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text)" }}>
                  <strong>Flags:</strong> {audit.risk_flags}
                </div>
                <div style={{ fontSize: "0.79rem", color: "var(--muted)" }}>
                  {audit.auditor_feedback}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
