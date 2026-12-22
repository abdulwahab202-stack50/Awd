const API_BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.detail) {
        message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  getHealth: () => request("/health"),
  getDatabaseOverview: () => request("/database/overview"),

  listStudents: () => request("/students"),
  createStudent: (payload) => request("/students", { method: "POST", body: JSON.stringify(payload) }),
  updateStudent: (id, payload) => request(`/students/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: "DELETE" }),

  listUniversities: (country) =>
    request(`/universities${country && country !== "All" ? `?country=${encodeURIComponent(country)}` : ""}`),
  createUniversity: (payload) => request("/universities", { method: "POST", body: JSON.stringify(payload) }),
  matchStudent: (studentId, countryFilter = "All", topK = 5) =>
    request(
      `/students/${studentId}/match?country_filter=${encodeURIComponent(countryFilter)}&top_k=${topK}`,
      { method: "POST" }
    ),

  listApplications: (studentId) =>
    request(`/applications${studentId ? `?student_id=${studentId}` : ""}`),
  createApplication: (payload) => request("/applications", { method: "POST", body: JSON.stringify(payload) }),
  updateApplication: (id, payload) =>
    request(`/applications/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteApplication: (id) => request(`/applications/${id}`, { method: "DELETE" }),

  listSops: (studentId) => request(`/sops${studentId ? `?student_id=${studentId}` : ""}`),
  generateSop: (payload) => request("/sops/generate", { method: "POST", body: JSON.stringify(payload) }),
  updateSop: (id, payload) => request(`/sops/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteSop: (id) => request(`/sops/${id}`, { method: "DELETE" }),

  listVisaAudits: (studentId) => request(`/visa-audits${studentId ? `?student_id=${studentId}` : ""}`),
  createVisaAudit: (payload) => request("/visa-audits", { method: "POST", body: JSON.stringify(payload) }),
  updateVisaAudit: (id, payload) =>
    request(`/visa-audits/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteVisaAudit: (id) => request(`/visa-audits/${id}`, { method: "DELETE" }),

  listAgentLogs: (studentId) => request(`/agent-logs${studentId ? `?student_id=${studentId}` : ""}`),
};
