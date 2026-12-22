import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const applicationSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    university_id: { type: mongoose.Schema.Types.ObjectId, ref: "University", required: true, index: true },
    admission_probability: { type: Number, required: true },
    visa_probability: { type: Number, required: true },
    eligibility_status: { type: String, required: true, default: "Eligible" },
    scholarship_fit: { type: String, default: "Merit Match" },
    stage: {
      type: String,
      enum: ["Shortlisted", "SOP Ready", "Portal Review", "Submitted"],
      default: "Shortlisted",
    },
    notes: { type: String, default: "" },
  },
  baseSchemaOptions
);

applicationSchema.index({ student_id: 1, university_id: 1 }, { unique: true });

export const Application = mongoose.model("Application", applicationSchema);
