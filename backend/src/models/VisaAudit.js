import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const visaAuditSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    target_country: { type: String, required: true },
    bank_closing_balance_pkr: { type: Number, required: true, min: 0 },
    tax_returns_verified: { type: Boolean, required: true, default: false },
    home_ties_strength: { type: String, required: true, default: "Moderate" },
    sponsorship_type: { type: String, required: true, default: "Parents / Family" },
    mock_interview_qna: { type: String, default: "" },
    readiness_score: { type: Number, required: true, default: 70 },
    risk_flags: { type: String, default: "" },
    auditor_feedback: { type: String, default: "" },
  },
  baseSchemaOptions
);

export const VisaAudit = mongoose.model("VisaAudit", visaAuditSchema);
