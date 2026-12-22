import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const sopDocumentSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    university_id: { type: mongoose.Schema.Types.ObjectId, ref: "University", default: null },
    title: { type: String, required: true },
    target_program: { type: String, required: true },
    tone: { type: String, required: true, default: "Academic & Research-Focused" },
    content: { type: String, required: true },
    word_count: { type: Number, required: true, default: 0 },
    plagiarism_safe_score: { type: Number, required: true, default: 96 },
    version: { type: Number, required: true, default: 1 },
  },
  baseSchemaOptions
);

export const SOPDocument = mongoose.model("SOPDocument", sopDocumentSchema);
