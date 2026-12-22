import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const studentSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    current_degree: { type: String, required: true, default: "BS Computer Science" },
    target_degree: { type: String, required: true, default: "MS" },
    field_of_study: { type: String, required: true, default: "Artificial Intelligence & Data Science" },
    cgpa: { type: Number, required: true, min: 0, max: 5 },
    cgpa_scale: { type: Number, required: true, default: 4.0, min: 1, max: 10 },
    ielts_score: { type: Number, required: true, default: 6.5, min: 0, max: 9 },
    pte_score: { type: Number, default: null },
    budget_pkr: { type: Number, required: true, default: 3500000, min: 0 },
    gap_years: { type: Number, required: true, default: 0, min: 0, max: 20 },
    target_countries: { type: String, required: true, default: "Germany, UK, Italy" },
    hec_equivalency_ready: { type: Boolean, required: true, default: true },
    academic_highlights: { type: String, default: "" },
  },
  baseSchemaOptions
);

export const Student = mongoose.model("Student", studentSchema);
