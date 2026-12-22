import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const universitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    country: { type: String, required: true, index: true },
    city: { type: String, required: true },
    program_name: { type: String, required: true },
    degree_level: { type: String, default: "MS" },
    min_cgpa: { type: Number, default: 3.0 },
    min_ielts: { type: Number, default: 6.5 },
    tuition_usd_per_year: { type: Number, default: 0 },
    scholarship_name: { type: String, default: "" },
    scholarship_coverage: { type: String, default: "" },
    deadline: { type: String, default: "2027-03-15" },
    portal_url: { type: String, default: "" },
    is_commission_free: { type: Boolean, default: true },
    merit_tier: { type: String, default: "Competitive" },
  },
  baseSchemaOptions
);

export const University = mongoose.model("University", universitySchema);
